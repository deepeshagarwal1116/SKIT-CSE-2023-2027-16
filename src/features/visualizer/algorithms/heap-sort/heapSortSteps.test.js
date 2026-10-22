import test from "node:test";
import assert from "node:assert/strict";

import { CODE, heapSortCode, heapSortSteps, heapTreeForStep } from "./heapSortSteps.js";
import { checkNarration } from "../stepChecks.js";

test("builds a max-heap, extracts its maxima, and sorts ascending", () => {
  const steps = heapSortSteps([12, 4, 17, 8, 3, 10, 6, 15]);
  const built = steps.find((step) => step.event === "heap-built");
  const last = steps.at(-1);

  assert.ok(built);
  for (let parent = 0; parent < Math.floor(built.heapSize / 2); parent++) {
    const left = 2 * parent + 1;
    const right = left + 1;
    assert.ok(built.array[parent] >= built.array[left]);
    if (right < built.heapSize) assert.ok(built.array[parent] >= built.array[right]);
  }
  assert.deepEqual(last.array, [3, 4, 6, 8, 10, 12, 15, 17]);
  assert.equal(last.heapSize, 0);
  assert.equal(last.sortedFrom, 0);
});

test("builds a min-heap and extracts minima to sort descending", () => {
  const steps = heapSortSteps([12, 4, 17, 8, 3, 10, 6, 15], "descending");
  const built = steps.find((step) => step.event === "heap-built");
  const last = steps.at(-1);

  assert.equal(built.order, "descending");
  for (let parent = 0; parent < Math.floor(built.heapSize / 2); parent++) {
    const left = 2 * parent + 1;
    const right = left + 1;
    assert.ok(built.array[parent] <= built.array[left]);
    if (right < built.heapSize) assert.ok(built.array[parent] <= built.array[right]);
  }
  assert.deepEqual(last.array, [17, 15, 12, 10, 8, 6, 4, 3]);
  assert.equal(last.narration.includes("descending"), true);
});

test("counts value comparisons and physical swaps", () => {
  const last = heapSortSteps([3, 1, 2]).at(-1);

  assert.equal(last.comparisons, 3);
  assert.equal(last.swaps, 2);
});

test("marks every extracted maximum in a sorted suffix", () => {
  const steps = heapSortSteps([7, 2, 9, 1, 5, 3]);
  const extractions = steps.filter((step) => step.event === "extract");

  assert.equal(extractions.length, 5);
  for (const step of extractions) {
    const suffix = step.array.slice(step.sortedFrom);
    assert.deepEqual(suffix, suffix.toSorted((a, b) => a - b));
    assert.equal(step.heapSize, step.sortedFrom);
  }
});

test("marks every extracted minimum in a descending sorted suffix", () => {
  const steps = heapSortSteps([7, 2, 9, 1, 5, 3], "descending");
  const extractions = steps.filter((step) => step.event === "extract");

  assert.equal(extractions.length, 5);
  for (const step of extractions) {
    const suffix = step.array.slice(step.sortedFrom);
    assert.deepEqual(suffix, suffix.toSorted((a, b) => b - a));
    assert.equal(step.heapSize, step.sortedFrom);
  }
});

test("provides mode-specific code and rejects unsupported sort orders", () => {
  assert.match(heapSortCode("ascending")[13], />/);
  assert.match(heapSortCode("descending")[13], /</);
  assert.match(heapSortCode("descending")[21], /descending/);
  assert.throws(() => heapSortSteps([2, 1], "sideways"), /Unsupported Heap Sort order/);
  assert.throws(() => heapSortCode("sideways"), /Unsupported Heap Sort order/);
});

test("represents the active heap as a complete tree with stable array indices", () => {
  const steps = heapSortSteps([12, 4, 17, 8, 3, 10, 6, 15]);
  const built = steps.find((step) => step.event === "heap-built");
  const heap = heapTreeForStep(built);

  assert.equal(heap.root, "0");
  assert.equal(Object.keys(heap.nodes).length, built.heapSize);
  for (let index = 0; index < built.heapSize; index++) {
    assert.equal(heap.nodes[index].value, built.array[index]);
    assert.equal(heap.nodes[index].left, 2 * index + 1 < built.heapSize ? String(2 * index + 1) : null);
    assert.equal(heap.nodes[index].right, 2 * index + 2 < built.heapSize ? String(2 * index + 2) : null);
  }

  const extracted = steps.find((step) => step.event === "extract-sift");
  assert.equal(Object.keys(heapTreeForStep(extracted).nodes).length, extracted.heapSize);
  assert.equal(heapTreeForStep(steps.at(-1)).root, null);
});

test("handles negative values, duplicates, sorted input, and a single value", () => {
  assert.deepEqual(heapSortSteps([-4, 2, -4, 0, 9]).at(-1).array, [-4, -4, 0, 2, 9]);
  assert.deepEqual(heapSortSteps([1, 2, 3, 4]).at(-1).array, [1, 2, 3, 4]);
  assert.deepEqual(heapSortSteps([5, 5, 5]).at(-1).array, [5, 5, 5]);
  assert.deepEqual(heapSortSteps([7]).at(-1).array, [7]);
  assert.deepEqual(heapSortSteps([]).at(-1).array, []);
  assert.deepEqual(heapSortSteps([-4, 2, -4, 0, 9], "descending").at(-1).array, [9, 2, 0, -4, -4]);
  assert.deepEqual(heapSortSteps([7], "descending").at(-1).array, [7]);
  assert.deepEqual(heapSortSteps([], "descending").at(-1).array, []);
});

test("does not mutate its input and sorts varied deterministic samples", () => {
  const input = [9, -3, 6, 0, 14, -8];
  const original = input.slice();
  assert.deepEqual(heapSortSteps(input).at(-1).array, input.toSorted((a, b) => a - b));
  assert.deepEqual(input, original);

  for (let length = 0; length <= 10; length++) {
    const sample = Array.from({ length }, (_, index) => ((index * 17 + length * 7) % 19) - 9);
    assert.deepEqual(heapSortSteps(sample).at(-1).array, sample.toSorted((a, b) => a - b));
    assert.deepEqual(heapSortSteps(sample, "descending").at(-1).array, sample.toSorted((a, b) => b - a));
  }
});

test("every step has a valid code line and English and Hinglish narration", () => {
  for (const order of ["ascending", "descending"]) {
    const steps = heapSortSteps([4, 3, 2, 1], order);
    checkNarration(steps, heapSortCode(order));
    assert.match(steps[0].narration, /complete binary tree/);
    assert.match(steps[0].authored.hinglish.text, /complete binary tree/);
    assert.match(steps[0].authored.hinglish.speech, /कम्प्लीट बाइनरी ट्री/);
    assert.match(steps[0].authored.hinglish.speech, /हर पेरेंट अपने दोनों चिल्ड्रन से/);
  }

  const ascending = heapSortSteps([4, 3, 2, 1]);
  const comparison = ascending.find((step) => step.event === "compare");
  const sift = ascending.find((step) => step.event === "sift-continue");
  assert.match(comparison.authored.hinglish.text, /abhi wale/);
  assert.doesNotMatch(comparison.authored.hinglish.speech, /करंट/);
  assert.match(sift.authored.hinglish.speech, /शिफ्ट/);
});
