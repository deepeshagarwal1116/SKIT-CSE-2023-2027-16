import test from "node:test";
import assert from "node:assert/strict";

import { KINDS, MODES, heapCode, heapHeight, heapSteps, heapTree, isHeap } from "./heapSteps.js";
import { checkNarration } from "../stepChecks.js";

const last = (...args) => heapSteps(...args).steps.at(-1);

// Small seeded generator so the random tests are repeatable.
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}
const randomValues = (rand, count) => Array.from({ length: count }, () => Math.floor(rand() * 100));

test("inserting into a max-heap sifts each value up to the right place", () => {
  const end = last([15, 40, 30, 50, 10, 45], "insert", "max");
  assert.deepEqual(end.array, [50, 40, 45, 15, 10, 30]);
  assert.ok(isHeap(end.array, "max"));
});

test("inserting into a min-heap keeps the smallest value on top", () => {
  const end = last([40, 20, 30, 10, 50, 5], "insert", "min");
  assert.deepEqual(end.array, [5, 20, 10, 40, 50, 30]);
  assert.ok(isHeap(end.array, "min"));
});

test("every step of an insert run is a valid heap once its sift has finished", () => {
  const { steps } = heapSteps([3, 9, 2, 7, 8, 1, 6], "insert", "max");
  // The steps that end a sift (stop, reached root, first value) must show a valid heap.
  const ends = steps.filter((s) => /stop|new root/.test(s.message));
  assert.equal(ends.length, 7);
  for (const s of ends) assert.ok(isHeap(s.array, "max"), s.message);
});

test("a value that is already in order makes no swaps", () => {
  const { steps } = heapSteps([50, 40, 30], "insert", "max");
  assert.equal(steps.at(-1).swaps, 0);
  assert.equal(steps.at(-1).comparisons, 2);
});

test("extracting from a max-heap returns values from largest to smallest", () => {
  const end = last([15, 40, 30, 50, 10, 45], "extract", "max", 3);
  assert.deepEqual(end.extracted, [50, 45, 40]);
  assert.deepEqual(end.array.slice().sort((x, y) => x - y), [10, 15, 30]);
  assert.ok(isHeap(end.array, "max"));
});

test("extracting everything sorts the values, duplicates included", () => {
  const values = [5, 3, 5, 1, 9, 3, 7];
  assert.deepEqual(last(values, "extract", "max", values.length).extracted, [9, 7, 5, 5, 3, 3, 1]);
  assert.deepEqual(last(values, "extract", "min", values.length).extracted, [1, 3, 3, 5, 5, 7, 9]);
});

test("the extract count is clamped to the heap size", () => {
  assert.deepEqual(last([4, 8], "extract", "max", 10).extracted, [8, 4]);
  assert.deepEqual(last([4, 8], "extract", "max", 0).extracted, [8]);
});

test("a single value: insert makes it the root, extract empties the heap", () => {
  assert.deepEqual(last([7], "insert", "max").array, [7]);
  const end = last([7], "extract", "min", 1);
  assert.deepEqual(end.array, []);
  assert.deepEqual(end.extracted, [7]);
});

test("random runs always end in a valid heap and extract in sorted order", () => {
  const rand = rng(16);
  for (let run = 0; run < 200; run += 1) {
    const values = randomValues(rand, 1 + Math.floor(rand() * 10));
    for (const kind of Object.keys(KINDS)) {
      assert.ok(isHeap(last(values, "insert", kind).array, kind), `${kind} insert ${values}`);
      const all = last(values, "extract", kind, values.length).extracted;
      const sorted = values.slice().sort((x, y) => (kind === "max" ? y - x : x - y));
      assert.deepEqual(all, sorted, `${kind} extract ${values}`);
    }
  }
});

test("rising input is the worst case: every insert sifts all the way to the root", () => {
  const { steps } = heapSteps([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "insert", "max");
  // Index i sits at depth floor(log2(i + 1)), and that is how many swaps its insert makes.
  const depths = Array.from({ length: 10 }, (_, i) => Math.floor(Math.log2(i + 1)));
  assert.equal(steps.at(-1).swaps, depths.reduce((x, y) => x + y, 0));
  assert.ok(Math.max(...depths) <= heapHeight(10) - 1);
  assert.equal(heapHeight(10), 4);
});

test("heapTree links each index to 2i+1 and 2i+2", () => {
  const { nodes, root } = heapTree([9, 7, 8, 1]);
  assert.equal(root, 0);
  assert.deepEqual(nodes[0], { value: 9, left: 1, right: 2 });
  assert.deepEqual(nodes[1], { value: 7, left: 3, right: null });
  assert.deepEqual(nodes[3], { value: 1, left: null, right: null });
  assert.equal(heapTree([]).root, null);
});

test("every mode and kind has narration and valid code lines", () => {
  for (const mode of Object.keys(MODES)) {
    for (const kind of Object.keys(KINDS)) {
      for (const values of [[7], [15, 40, 30, 50, 10, 45], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [5, 5, 5]]) {
        checkNarration(heapSteps(values, mode, kind, values.length).steps, heapCode(mode, kind));
      }
    }
  }
});
