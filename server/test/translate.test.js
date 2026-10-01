import test from "node:test";
import assert from "node:assert/strict";
import express from "express";

import { translateRouter } from "../src/routes/translate.js";
import { errorHandler } from "../src/middleware/errors.js";

// Starts the router on a random port with a fake IndicTrans2 service behind it.
async function start(fakeService) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, body: init?.body ? JSON.parse(init.body) : null });
    return fakeService(url, init);
  };
  const app = express();
  app.use(express.json());
  app.use("/api/translate", translateRouter({ translatorUrl: "http://svc" }, (_req, _res, next) => next(), { fetchImpl }));
  app.use(errorHandler({ isProd: true }));
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}/api/translate`;
  const post = (body) =>
    fetch(base, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({
      status: r.status,
      body: await r.json(),
    }));
  return { calls, post, status: () => fetch(`${base}/status`).then((r) => r.json()), close: () => server.close() };
}

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const echoHindi = (_url, init) => json({ translations: JSON.parse(init.body).texts.map((t) => `hi:${t}`) });

test("translates, keeps order and caches repeated texts", async () => {
  const t = await start(echoHindi);
  try {
    let r = await t.post({ lang: "hin_Deva", texts: ["a", "b", "a"] });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.translations, ["hi:a", "hi:b", "hi:a"]);
    assert.deepEqual(t.calls[0].body.texts, ["a", "b"]); // duplicates sent once

    r = await t.post({ lang: "hin_Deva", texts: ["b", "c"] });
    assert.deepEqual(r.body.translations, ["hi:b", "hi:c"]);
    assert.deepEqual(t.calls[1].body.texts, ["c"]); // "b" came from the cache
  } finally {
    t.close();
  }
});

test("rejects unsupported languages and bad input", async () => {
  const t = await start(echoHindi);
  try {
    assert.equal((await t.post({ lang: "fra_Latn", texts: ["a"] })).status, 400);
    assert.equal((await t.post({ lang: "hin_Deva", texts: [] })).status, 400);
    assert.equal(t.calls.length, 0);
  } finally {
    t.close();
  }
});

test("reports a stopped service as 503 and as unavailable", async () => {
  const t = await start(async () => {
    throw new Error("ECONNREFUSED");
  });
  try {
    const r = await t.post({ lang: "hin_Deva", texts: ["a"] });
    assert.equal(r.status, 503);
    assert.match(r.body.error, /not running/);
    assert.equal((await t.status()).available, false);
  } finally {
    t.close();
  }
});
