import test from "node:test";
import assert from "node:assert/strict";
import express from "express";

import { chatRouter } from "../src/routes/chat.js";
import { buildRequest, describeContext, readReply } from "../src/services/chatService.js";
import { errorHandler } from "../src/middleware/errors.js";

const ok = (text) => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) });
const fail = (status) => ({ ok: false, status, json: async () => ({}) });

async function start(fakeGemini, config = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return fakeGemini(calls.length);
  };
  const app = express();
  app.use(express.json());
  const fakeAuth = (req, _res, next) => {
    req.user = { _id: "u1" };
    next();
  };
  app.use(
    "/api/chat",
    chatRouter({ geminiApiKey: "test-key", geminiModel: "test-model", geminiFallbackModel: "backup-model", chatRateLimitPerMinute: 100, ...config }, fakeAuth, { fetchImpl, wait: async () => {} })
  );
  app.use(errorHandler({ isProd: true }));
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}/api/chat`;
  const post = (body) =>
    fetch(base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({
      status: r.status,
      body: await r.json(),
    }));
  return { calls, post, status: () => fetch(`${base}/status`).then((r) => r.json()), close: () => server.close() };
}

test("answers a question using the step on screen", async () => {
  const s = await start(() => ok("Because 3 is bigger than 2."));
  const r = await s.post({
    message: "why swap?",
    history: [{ role: "assistant", content: "Hi" }],
    context: { algorithmTitle: "Bubble Sort", currentStep: 4, totalSteps: 12, explanation: "Swap 3 and 2" },
  });
  s.close();
  assert.equal(r.status, 200);
  assert.equal(r.body.reply, "Because 3 is bigger than 2.");
  const sent = s.calls[0];
  assert.match(sent.url, /test-model:generateContent$/);
  assert.equal(sent.init.headers["x-goog-api-key"], "test-key");
  assert.ok(!sent.url.includes("test-key"), "the key must not be in the URL");
  assert.deepEqual(sent.body.contents.map((c) => c.role), ["model", "user"]);
  assert.match(sent.body.systemInstruction.parts[0].text, /Algorithm: Bubble Sort/);
  assert.match(sent.body.systemInstruction.parts[0].text, /step: 5 of 12/);
});

test("rejects empty, oversized and malformed input", async () => {
  const s = await start(() => ok("x"));
  assert.equal((await s.post({ message: "   " })).status, 400);
  assert.equal((await s.post({ message: "a".repeat(601) })).status, 400);
  assert.equal((await s.post({ message: "hi", history: Array(7).fill({ role: "user", content: "a" }) })).status, 400);
  assert.equal((await s.post({ message: "hi", history: [{ role: "system", content: "a" }] })).status, 400);
  s.close();
  assert.equal(s.calls.length, 0);
});

test("falls back to another model on a temporary failure, then reports it", async () => {
  const s = await start((n) => (n === 1 ? fail(503) : ok("recovered")));
  assert.equal((await s.post({ message: "hi" })).body.reply, "recovered");
  const busy = await start(() => fail(429));
  const r = await busy.post({ message: "hi" });
  s.close();
  busy.close();
  assert.equal(r.status, 429);
  assert.equal(busy.calls.length, 3);
  assert.match(busy.calls[1].url, /backup-model/);
});

test("uses the lite model as a last resort when both bigger models are overloaded", async () => {
  const s = await start((n) => (n <= 2 ? fail(503) : ok("from lite")), { geminiLiteModel: "lite-model" });
  const r = await s.post({ message: "hi" });
  s.close();
  assert.equal(r.body.reply, "from lite");
  assert.deepEqual(
    s.calls.map((c) => c.url.match(/models\/([^:]+)/)[1]),
    ["test-model", "backup-model", "lite-model"]
  );
});

test("says the service is slow when every model times out", async () => {
  const timeout = () => {
    throw Object.assign(new Error("aborted"), { name: "TimeoutError" });
  };
  const s = await start(timeout, { geminiLiteModel: "lite-model" });
  const r = await s.post({ message: "hi" });
  const offline = await start(() => {
    throw new TypeError("fetch failed");
  });
  const r2 = await offline.post({ message: "hi" });
  s.close();
  offline.close();
  assert.equal(r.status, 503);
  assert.match(r.body.error ?? r.body.message, /very slow/);
  assert.match(r2.body.error ?? r2.body.message, /internet connection/);
});

test("uses the fallback model when the main model name does not exist", async () => {
  const s = await start((n) => (n === 1 ? fail(404) : ok("from backup")));
  const r = await s.post({ message: "hi" });
  s.close();
  assert.equal(r.body.reply, "from backup");
  assert.match(s.calls[1].url, /backup-model/);
});

test("asks the main model not to think, and retries without it if refused", async () => {
  const s = await start((n) => (n === 1 ? fail(400) : ok("fine")));
  const r = await s.post({ message: "hi" });
  s.close();
  assert.equal(r.body.reply, "fine");
  assert.equal(s.calls[0].body.generationConfig.thinkingConfig.thinkingBudget, 0);
  assert.equal(s.calls[1].body.generationConfig.thinkingConfig, undefined);
  assert.match(s.calls[1].url, /test-model/);
});

test("says so when the server has no key", async () => {
  const s = await start(() => ok("x"), { geminiApiKey: "" });
  const r = await s.post({ message: "hi" });
  const st = await s.status();
  s.close();
  assert.equal(r.status, 503);
  assert.equal(st.available, false);
  assert.equal(s.calls.length, 0);
});

test("limits how often one user can ask", async () => {
  const s = await start(() => ok("x"), { chatRateLimitPerMinute: 2 });
  const statuses = [];
  for (let i = 0; i < 3; i++) statuses.push((await s.post({ message: "hi" })).status);
  s.close();
  assert.deepEqual(statuses, [200, 200, 429]);
});

test("helpers cap the context and handle blocked or empty answers", () => {
  assert.match(describeContext({}), /not looking at a visualizer/);
  assert.ok(describeContext({ explanation: "x".repeat(5000) }).length < 500);
  assert.throws(() => readReply({ promptFeedback: { blockReason: "SAFETY" } }), /could not be answered/);
  assert.throws(() => readReply({ candidates: [] }), /did not return/);
  const req = buildRequest({ message: "hi", context: { algorithmTitle: "BFS" } });
  assert.equal(req.contents.at(-1).parts[0].text, "hi");
});
