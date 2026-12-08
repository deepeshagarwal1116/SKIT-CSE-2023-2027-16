import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, dutchNationalFlagSteps, parseDutchNationalFlagArray } from "./dutchNationalFlagSteps.js";

const verifyInvariant = (step) => {
  for (let index = 0; index < step.low; index++) assert.equal(step.array[index], 0);
  for (let index = step.low; index < step.mid; index++) assert.equal(step.array[index], 1);
  for (let index = step.high + 1; index < step.array.length; index++) assert.equal(step.array[index], 2);
};

test("sorts the sample array and reports classifications and exchanges", () => {
  const steps = dutchNationalFlagSteps([2, 0, 2, 1, 1, 0]);
  const result = steps.at(-1);
  assert.deepEqual(result.result, [0, 0, 1, 1, 2, 2]);
  assert.equal(result.classifications, 6);
  assert.equal(result.event, "complete");
});

test("keeps mid in place after swapping a 2 from the high boundary", () => {
  const steps = dutchNationalFlagSteps([2, 1, 0]);
  const shrink = steps.find((step) => step.event === "shrink-high");
  assert.equal(shrink.mid, 0);
  assert.equal(shrink.high, 1);
  assert.equal(shrink.array[shrink.mid], 0);
});

test("preserves the three partition invariants throughout the trace", () => {
  for (const step of dutchNationalFlagSteps([2, 0, 2, 1, 1, 0, 2, 0])) {
    verifyInvariant(step);
  }
});

test("sorts all representative 0/1/2 arrays without mutating the input", () => {
  for (let length = 1; length <= 5; length++) {
    const combinations = 3 ** length;
    for (let encoded = 0; encoded < combinations; encoded++) {
      const input = Array.from({ length }, (_, index) => Math.floor(encoded / (3 ** index)) % 3);
      const original = [...input];
      const result = dutchNationalFlagSteps(input).at(-1).result;
      assert.deepEqual(result, [...input].sort(), `input ${original}`);
      assert.deepEqual(input, original, "the input array is not mutated");
    }
  }
});

test("handles single values and arrays containing only one category", () => {
  assert.deepEqual(dutchNationalFlagSteps([0]).at(-1).result, [0]);
  assert.deepEqual(dutchNationalFlagSteps([1, 1, 1]).at(-1).result, [1, 1, 1]);
  assert.deepEqual(dutchNationalFlagSteps([2, 2, 2]).at(-1).result, [2, 2, 2]);
});

test("rejects invalid direct inputs", () => {
  assert.throws(() => dutchNationalFlagSteps([]), /at least one/);
  assert.throws(() => dutchNationalFlagSteps(Array(13).fill(0)), /12 numbers/);
  assert.throws(() => dutchNationalFlagSteps([0, -1]), /only 0, 1, or 2/);
  assert.throws(() => dutchNationalFlagSteps([0, 3]), /only 0, 1, or 2/);
  assert.throws(() => dutchNationalFlagSteps([0, 1.5]), /only 0, 1, or 2/);
});

test("parses valid arrays and rejects malformed or unsupported values", () => {
  assert.deepEqual(parseDutchNationalFlagArray("2, 0 1"), [2, 0, 1]);
  assert.throws(() => parseDutchNationalFlagArray(""), /at least one/);
  assert.throws(() => parseDutchNationalFlagArray("0, x"), /numbers only/);
  assert.throws(() => parseDutchNationalFlagArray("1.5"), /whole numbers/);
  assert.throws(() => parseDutchNationalFlagArray("3"), /from 0 to 2/);
  assert.throws(() => parseDutchNationalFlagArray(Array(13).fill("1").join(",")), /12 numbers/);
});

test("every generated step has valid English and Hinglish narration", () => {
  for (const values of [[2, 0, 1], [1, 1], [2, 2], [0, 1, 2]]) {
    checkNarration(dutchNationalFlagSteps(values), CODE);
  }
});

test("Dutch National Flag has one curriculum entry and a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "dutch-national-flag").length, 1);
  assert.equal(hasVisualizer("dutch-national-flag"), true);
});
