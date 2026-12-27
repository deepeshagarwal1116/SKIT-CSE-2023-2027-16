import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, frequencyCountingSteps, parseFrequencyArray } from "./frequencyCountingSteps.js";

test("counts every distinct value and identifies the highest frequency", () => {
  const result = frequencyCountingSteps([1, 3, 2, 1, 3, 1]).at(-1);
  assert.deepEqual(result.entries, [
    { key: 1, count: 3 },
    { key: 3, count: 2 },
    { key: 2, count: 1 },
  ]);
  assert.deepEqual(result.mostFrequent, { key: 1, count: 3 });
});

test("handles negative values, ties, and repeated values without mutation", () => {
  const input = [-2, 4, -2, 4];
  const original = [...input];
  const result = frequencyCountingSteps(input).at(-1);
  assert.deepEqual(result.mostFrequent, { key: -2, count: 2 });
  assert.deepEqual(input, original);
  assert.deepEqual(frequencyCountingSteps([7]).at(-1).mostFrequent, { key: 7, count: 1 });
});

test("matches a frequency oracle for small representative arrays", () => {
  for (let length = 1; length <= 5; length++) {
    for (let encoded = 0; encoded < 3 ** length; encoded++) {
      let value = encoded;
      const input = Array.from({ length }, () => {
        const part = value % 3 - 1;
        value = Math.floor(value / 3);
        return part;
      });
      const counts = new Map();
      for (const item of input) counts.set(item, (counts.get(item) ?? 0) + 1);
      let expected = null;
      let expectedCount = 0;
      for (const [key, count] of counts) {
        if (count > expectedCount) {
          expected = key;
          expectedCount = count;
        }
      }
      const result = frequencyCountingSteps(input).at(-1).mostFrequent;
      assert.deepEqual(result, { key: expected, count: expectedCount });
    }
  }
});

test("validates direct input and the visualizer parser", () => {
  assert.throws(() => frequencyCountingSteps([]), /at least one/);
  assert.throws(() => frequencyCountingSteps(Array(13).fill(1)), /12 numbers/);
  assert.throws(() => frequencyCountingSteps([1.5]), /whole numbers/);
  assert.throws(() => frequencyCountingSteps([1000]), /-999 to 999/);
  assert.deepEqual(parseFrequencyArray("-2, 1, 1"), [-2, 1, 1]);
  assert.throws(() => parseFrequencyArray(""), /at least one/);
  assert.throws(() => parseFrequencyArray("1, x"), /numbers only/);
});

test("all steps have valid English and Hinglish narration", () => {
  for (const array of [[1, 3, 1], [-2, 4, -2], [7]]) {
    checkNarration(frequencyCountingSteps(array), CODE);
  }
});

test("Frequency Counting has one curriculum entry and a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "frequency-counting").length, 1);
  assert.equal(hasVisualizer("frequency-counting"), true);
});
