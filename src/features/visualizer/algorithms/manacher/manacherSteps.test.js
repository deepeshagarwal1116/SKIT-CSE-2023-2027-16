import test from "node:test";
import assert from "node:assert/strict";

import { CURRICULUM, QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, INITIAL_STATE, manacherSteps } from "./manacherSteps.js";

const result = (input) => manacherSteps(input).at(-1).result;

test("initial and generated states satisfy the visualizer render schema", () => {
  assert.deepEqual(INITIAL_STATE.transformed, []);
  assert.deepEqual(INITIAL_STATE.radii, []);
  assert.equal(INITIAL_STATE.result, null);
  for (const input of ["racecar", "cbbd", "abc", ""]) {
    for (const step of manacherSteps(input)) {
      assert.ok(Array.isArray(step.transformed));
      assert.ok(Array.isArray(step.radii));
      assert.ok(step.result === null || typeof step.result?.substring === "string");
    }
  }
});

test("handles empty and single-character strings", () => {
  assert.deepEqual(result(""), { substring: "", startIndex: 0, endIndex: -1 });
  assert.deepEqual(result("x"), { substring: "x", startIndex: 0, endIndex: 0 });
});

test("finds odd- and even-length palindromes with original inclusive indices", () => {
  assert.deepEqual(result("racecar"), { substring: "racecar", startIndex: 0, endIndex: 6 });
  assert.deepEqual(result("cbbd"), { substring: "bb", startIndex: 1, endIndex: 2 });
  assert.deepEqual(result("xxabbaq"), { substring: "abba", startIndex: 2, endIndex: 5 });
});

test("returns the earliest of multiple longest palindromes", () => {
  assert.deepEqual(result("babad"), { substring: "bab", startIndex: 0, endIndex: 2 });
  assert.deepEqual(result("abacdfgdcaba"), { substring: "aba", startIndex: 0, endIndex: 2 });
});

test("handles repeated characters and inputs without a multi-character palindrome", () => {
  assert.deepEqual(result("aaaaa"), { substring: "aaaaa", startIndex: 0, endIndex: 4 });
  assert.deepEqual(result("abc"), { substring: "a", startIndex: 0, endIndex: 0 });
});

test("uses mirrored radii and expands beyond the current right boundary", () => {
  const steps = manacherSteps("abacaba");
  assert.ok(steps.some((step) => step.action === "reuse" && step.mirror !== null));
  assert.ok(steps.some((step) => step.action === "right-update" && step.right > step.center));
  assert.ok(steps.some((step) => step.action === "expand"));
});

test("records the final radii, maximum center and extracted substring", () => {
  const steps = manacherSteps("abba");
  const final = steps.at(-1);
  assert.equal(final.result.substring, "abba");
  assert.equal(final.result.startIndex, 0);
  assert.equal(final.result.endIndex, 3);
  assert.equal(final.bestRadius, 4);
  assert.equal(final.bestCenter, 5);
  assert.equal(final.radii[final.bestCenter], final.bestRadius);
});

test("preserves exact Unicode code points and does not mutate input", () => {
  const input = "🙂a🙂x";
  const original = input;
  assert.deepEqual(result(input), { substring: "🙂a🙂", startIndex: 0, endIndex: 2 });
  assert.equal(input, original);
});

test("validates input and narrates each algorithm step in English and Hinglish", () => {
  assert.throws(() => manacherSteps(null), /Enter text/);
  for (const steps of [
    manacherSteps("babad"),
    manacherSteps("cbbd"),
    manacherSteps("aaaa"),
    manacherSteps("abc"),
    manacherSteps(""),
  ]) {
    checkNarration(steps, CODE);
  }
});

test("Manacher has one curriculum entry and a lazy visualizer", () => {
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms)
    .filter((algorithm) => algorithm.id === "manacher").length, 1);
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "manacher").length, 1);
  assert.equal(hasVisualizer("manacher"), true);
});

test("Manacher quiz has 20 unique, valid questions in the required difficulty distribution", () => {
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === "manacher");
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
