import test from "node:test";
import assert from "node:assert/strict";

import { GOALS, topKCode, topKSteps } from "./topKSteps.js";
import { isHeap } from "../binary-heap/heapSteps.js";
import { checkNarration } from "../stepChecks.js";

const last = (...args) => topKSteps(...args).steps.at(-1);
const sorted = (xs) => xs.slice().sort((x, y) => x - y);

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test("the 3 largest of 7, 2, 9, 4, 11, 5, 8", () => {
  const end = last([7, 2, 9, 4, 11, 5, 8], 3, "largest");
  assert.deepEqual(sorted(end.heap), [8, 9, 11]);
  assert.equal(end.heap[0], 8, "the root is the 3rd largest");
  assert.ok(isHeap(end.heap, "min"));
});

test("the 2 smallest use a max-heap and keep its root as the 2nd smallest", () => {
  const end = last([7, 2, 9, 4, 11, 1], 2, "smallest");
  assert.deepEqual(sorted(end.heap), [1, 2]);
  assert.equal(end.heap[0], 2);
  assert.ok(isHeap(end.heap, "max"));
});

test("values that cannot be in the answer are skipped without touching the heap", () => {
  const { steps } = topKSteps([10, 20, 30, 5, 1], 3, "largest");
  const skipped = steps.filter((s) => s.message.endsWith("skip")).map((s) => s.at);
  assert.deepEqual(skipped, [3, 4]);
});

test("a replaced root that sinks to a leaf is narrated as reaching a leaf", () => {
  const { steps } = topKSteps([7, 2, 9, 4, 11], 3, "largest");
  const settle = steps.filter((s) => s.line === 5 && s.message.startsWith("root ="));
  assert.match(settle.at(-1).narration, /^11 reached a leaf/);
  assert.match(settle[0].narration, /^4 is at most as large as its children/);
});

test("k is clamped to 1..n", () => {
  assert.deepEqual(sorted(last([3, 1, 2], 10, "largest").heap), [1, 2, 3]);
  assert.deepEqual(last([3, 1, 2], 0, "largest").heap, [3]);
});

test("random runs match sorting the whole input", () => {
  const rand = rng(11);
  for (let run = 0; run < 200; run += 1) {
    const values = Array.from({ length: 1 + Math.floor(rand() * 10) }, () => Math.floor(rand() * 100));
    const k = 1 + Math.floor(rand() * values.length);
    for (const goal of Object.keys(GOALS)) {
      const end = last(values, k, goal);
      const want = goal === "largest" ? sorted(values).slice(-k) : sorted(values).slice(0, k);
      assert.deepEqual(sorted(end.heap), want, `${goal} k=${k} ${values}`);
      assert.ok(isHeap(end.heap, GOALS[goal].kind));
    }
  }
});

test("every goal has narration and valid code lines", () => {
  for (const goal of Object.keys(GOALS)) {
    for (const [values, k] of [[[7], 1], [[7, 2, 9, 4, 11, 5, 8], 3], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 4], [[5, 5, 5], 2]]) {
      checkNarration(topKSteps(values, k, goal).steps, topKCode(goal));
    }
  }
});
