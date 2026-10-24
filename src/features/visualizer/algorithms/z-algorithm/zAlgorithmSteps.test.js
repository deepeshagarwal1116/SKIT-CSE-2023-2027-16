import test from "node:test";
import assert from "node:assert/strict";

import { CURRICULUM, QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, INITIAL_STATE, computeZArray, zAlgorithmSteps } from "./zAlgorithmSteps.js";

const finalStep = (text, pattern) => zAlgorithmSteps(text, pattern).at(-1);
const matches = (text, pattern) => finalStep(text, pattern).result;

test("initial and generated states satisfy the visualizer render schema", () => {
  assert.deepEqual(INITIAL_STATE.combined, []);
  assert.deepEqual(INITIAL_STATE.z, []);
  assert.deepEqual(INITIAL_STATE.matches, []);
  assert.equal(INITIAL_STATE.result, null);
  for (const steps of [
    zAlgorithmSteps("ababcababc", "ababc"),
    zAlgorithmSteps("abcdef", "xyz"),
    zAlgorithmSteps("", ""),
    zAlgorithmSteps("ab", "abc"),
  ]) {
    for (const step of steps) {
      assert.ok(Array.isArray(step.combined));
      assert.ok(Array.isArray(step.separator));
      assert.ok(Array.isArray(step.z));
      assert.ok(Array.isArray(step.matches));
      assert.ok(step.result === null || Array.isArray(step.result));
    }
  }
});

test("computes Z arrays with Z[0] = 0 for representative and repeated strings", () => {
  assert.deepEqual(computeZArray("a"), [0]);
  assert.deepEqual(computeZArray("aaaaa"), [0, 4, 3, 2, 1]);
  assert.deepEqual(computeZArray("ababab"), [0, 0, 4, 0, 2, 0]);
  assert.deepEqual(computeZArray("aabcaabxaaaz"), [0, 1, 0, 0, 3, 1, 0, 0, 2, 2, 1, 0]);
  assert.deepEqual(computeZArray(""), []);
});

test("uses Z-box values and extends from the box boundary without losing values", () => {
  const steps = zAlgorithmSteps("aaaaa", "aaa");
  const reuse = steps.find((step) => step.action === "reuse");
  assert.ok(reuse);
  assert.equal(reuse.index, reuse.left + reuse.reuseIndex);
  assert.equal(reuse.z[reuse.index], Math.min(reuse.right - reuse.index + 1, reuse.z[reuse.reuseIndex]));
  assert.ok(steps.some((step) => step.action === "box-update" && step.right > step.previousR));
  assert.deepEqual(computeZArray("aaaaa"), [0, 4, 3, 2, 1]);
});

test("finds patterns at the beginning, middle, and end", () => {
  assert.deepEqual(matches("abcxyz", "abc"), [0]);
  assert.deepEqual(matches("xabcxyz", "abc"), [1]);
  assert.deepEqual(matches("xyzabc", "abc"), [3]);
});

test("returns every overlapping match and handles repeated characters", () => {
  assert.deepEqual(matches("aaaaa", "aa"), [0, 1, 2, 3]);
  assert.deepEqual(matches("ababa", "aba"), [0, 2]);
  assert.deepEqual(matches("abababa", "aba"), [0, 2, 4]);
});

test("returns no matches for absent patterns and patterns longer than text", () => {
  assert.deepEqual(matches("abcdef", "xyz"), []);
  assert.deepEqual(matches("ab", "abc"), []);
  assert.deepEqual(matches("", "a"), []);
});

test("empty pattern matches every boundary, including empty text", () => {
  assert.deepEqual(matches("abc", ""), [0, 1, 2, 3]);
  assert.deepEqual(matches("", ""), [0]);
});

test("selects a separator absent from both inputs", () => {
  const text = "\0bc\0";
  const pattern = "\0b";
  const steps = zAlgorithmSteps(text, pattern);
  const separator = steps[1].separator.join("");
  assert.ok(!Array.from(text).includes(separator));
  assert.ok(!Array.from(pattern).includes(separator));
  assert.deepEqual(steps.at(-1).result, [0]);
});

test("validates inputs and narrates the Z scan in English and Hinglish", () => {
  assert.throws(() => zAlgorithmSteps(null, "a"), /both the text and pattern/);
  assert.throws(() => computeZArray(42), /Z input/);
  for (const steps of [
    zAlgorithmSteps("ababcababc", "ababc"),
    zAlgorithmSteps("aaaaa", "aa"),
    zAlgorithmSteps("abcdef", "xyz"),
    zAlgorithmSteps("", ""),
    zAlgorithmSteps("abc", "abcd"),
    zAlgorithmSteps("\0bc\0", "\0b"),
  ]) {
    checkNarration(steps, CODE);
  }
});

test("Z-Algorithm has one curriculum entry and a lazy visualizer", () => {
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms)
    .filter((algorithm) => algorithm.id === "z-algorithm").length, 1);
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "z-algorithm").length, 1);
  assert.equal(hasVisualizer("z-algorithm"), true);
});

test("Z-Algorithm quiz has 20 unique, valid questions in the required difficulty distribution", () => {
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === "z-algorithm");
  assert.equal(banks.length, 1);
  const [bank] = banks;
  assert.equal(bank.questions.length, 20);
  const ids = new Set();
  const distribution = { Easy: 0, Medium: 0, Hard: 0 };
  for (const question of bank.questions) {
    assert.ok(question.id && !ids.has(question.id), `duplicate or empty question id: ${question.id}`);
    ids.add(question.id);
    assert.ok(question.prompt);
    assert.ok(question.explanation);
    assert.ok(Array.isArray(question.options) && question.options.length >= 2);
    assert.ok(Number.isInteger(question.answer));
    assert.ok(question.answer >= 0 && question.answer < question.options.length);
    assert.ok(Object.hasOwn(distribution, question.difficulty), `invalid difficulty: ${question.difficulty}`);
    distribution[question.difficulty] += 1;
  }
  assert.deepEqual(distribution, { Easy: 7, Medium: 7, Hard: 6 });
});
