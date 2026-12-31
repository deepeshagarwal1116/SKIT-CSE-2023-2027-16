import test from "node:test";
import assert from "node:assert/strict";

import { MAX_TEXTS, createBatchTranslator } from "./batches.js";
import { bubbleSortSteps } from "../visualizer/algorithms/bubble-sort/bubbleSortSteps.js";

function setup(options) {
  const calls = [];
  let running = 0;
  const translate = createBatchTranslator(async (texts, lang) => {
    assert.equal(running, 0, "batches must not overlap");
    running += 1;
    await new Promise((r) => setTimeout(r, 1));
    running -= 1;
    calls.push({ texts, lang });
    return texts.map((t) => `${lang}:${t}`);
  }, options);
  return { calls, translate };
}

test("a short lesson is one request, with repeated texts sent once", async () => {
  const { calls, translate } = setup();
  assert.deepEqual(await translate(["a", "b", "a"], "hi"), ["hi:a", "hi:b", "hi:a"]);
  assert.deepEqual(calls.map((c) => c.texts), [["a", "b"]]);
});

test("a long lesson is split into batches the server accepts, in order", async () => {
  const { calls, translate } = setup();
  const texts = Array.from({ length: 120 }, (_, i) => `t${i}`);
  assert.deepEqual(await translate(texts, "hi"), texts.map((t) => `hi:${t}`));
  assert.deepEqual(calls.map((c) => c.texts.length), [MAX_TEXTS, MAX_TEXTS, 20]);
});

test("a real lesson with more than 50 different explanations is fully translated", async () => {
  const { calls, translate } = setup();
  const texts = bubbleSortSteps([9, 8, 7, 6, 5, 4, 3, 2, 1]).map((s) => s.narration);
  assert.ok(new Set(texts).size > MAX_TEXTS);
  assert.deepEqual(await translate(texts, "hi"), texts.map((t) => `hi:${t}`));
  assert.ok(calls.length > 1 && calls.every((c) => c.texts.length <= MAX_TEXTS));
});

test("known texts are not sent again, but each language is kept apart", async () => {
  const { calls, translate } = setup();
  await translate(["a", "b"], "hi");
  await translate(["b", "a"], "hi");
  assert.equal(calls.length, 1);
  assert.deepEqual(await translate(["b", "c"], "hi"), ["hi:b", "hi:c"]);
  assert.deepEqual(calls[1].texts, ["c"]);
  assert.deepEqual(await translate(["a"], "ta"), ["ta:a"]);
});

test("after a failure, the batches that worked are not repeated", async () => {
  let fail = true;
  const sizes = [];
  const translate = createBatchTranslator(async (texts) => {
    sizes.push(texts.length);
    if (sizes.length === 2 && fail) throw new Error("down");
    return texts.map((t) => t.toUpperCase());
  });
  const texts = Array.from({ length: 70 }, (_, i) => `t${i}`);
  await assert.rejects(translate(texts, "hi"), /down/);
  fail = false;
  assert.deepEqual(await translate(texts, "hi"), texts.map((t) => t.toUpperCase()));
  assert.deepEqual(sizes, [50, 20, 20]);
});

test("a full cache never loses translations of the lesson being prepared", async () => {
  const { translate } = setup({ limit: 3 });
  const texts = ["a", "b", "c", "d", "e"];
  await translate(["a", "b"], "hi");
  assert.deepEqual(await translate(texts, "hi"), texts.map((t) => `hi:${t}`));
});
