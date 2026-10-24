import test from "node:test";
import assert from "node:assert/strict";

import { CURRICULUM, QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, INITIAL_STATE, kmpSteps } from "./kmpSteps.js";

const finalStep = (text, pattern) => kmpSteps(text, pattern).at(-1);
const matches = (text, pattern) => finalStep(text, pattern).result;
const lps = (pattern) => finalStep("", pattern).lps;

test("initial and generated states satisfy the visualizer render schema", () => {
  assert.deepEqual(INITIAL_STATE.lps, []);
  assert.deepEqual(INITIAL_STATE.matches, []);
  assert.equal(INITIAL_STATE.result, null);
  for (const steps of [
    kmpSteps("ABABABAC", "ABABAC"),
    kmpSteps("abcdef", "xyz"),
    kmpSteps("", ""),
    kmpSteps("ab", "abc"),
  ]) {
    for (const step of steps) {
      assert.ok(Array.isArray(step.lps));
      assert.ok(Array.isArray(step.matches));
      assert.ok(step.result === null || Array.isArray(step.result));
    }
  }
});

test("builds LPS arrays for repeated and bordered patterns", () => {
  assert.deepEqual(lps("abab"), [0, 0, 1, 2]);
  assert.deepEqual(lps("aaaaa"), [0, 1, 2, 3, 4]);
  assert.deepEqual(lps("ABABAC"), [0, 0, 1, 2, 3, 0]);
  assert.deepEqual(lps("ABABCABAB"), [0, 0, 1, 2, 0, 1, 2, 3, 4]);
});

test("builds zero LPS values when no non-empty proper prefix is also a suffix", () => {
  assert.deepEqual(lps("abcd"), [0, 0, 0, 0]);
  assert.deepEqual(lps("a"), [0]);
});

test("finds matches at the start, middle and end and returns all positions", () => {
  assert.deepEqual(matches("abcxabc", "abc"), [0, 4]);
  assert.deepEqual(matches("xabcxyz", "abc"), [1]);
  assert.deepEqual(matches("xyzabc", "abc"), [3]);
});

test("returns no positions when the pattern does not occur or is longer than text", () => {
  assert.deepEqual(matches("abcdef", "xyz"), []);
  assert.deepEqual(matches("ab", "abc"), []);
  assert.deepEqual(matches("", "a"), []);
});

test("finds repeated and overlapping occurrences", () => {
  assert.deepEqual(matches("aaaaa", "aa"), [0, 1, 2, 3]);
  assert.deepEqual(matches("ababa", "aba"), [0, 2]);
  assert.deepEqual(matches("abababa", "aba"), [0, 2, 4]);
});

test("an empty pattern matches every text boundary, including for empty text", () => {
  assert.deepEqual(matches("abc", ""), [0, 1, 2, 3]);
  assert.deepEqual(matches("", ""), [0]);
});

test("mismatch fallback reuses the LPS and retries the same text index", () => {
  const steps = kmpSteps("ABABABAC", "ABABAC");
  const fallbackIndex = steps.findIndex((step) =>
    step.phase === "search" && step.action === "fallback" &&
    step.comparedTextIndex === 5 && step.fallbackFrom === 5 && step.fallbackTo === 3);
  assert.notEqual(fallbackIndex, -1);
  const nextComparison = steps.slice(fallbackIndex + 1).find((step) => step.action === "compare");
  assert.equal(nextComparison.comparedTextIndex, 5);
  assert.equal(nextComparison.comparedPatternIndex, 3);
  assert.deepEqual(steps.at(-1).result, [2]);
});

test("validates inputs and narrates both KMP phases in English and Hinglish", () => {
  assert.throws(() => kmpSteps(null, "a"), /both the text and pattern/);
  assert.throws(() => kmpSteps("a", 1), /both the text and pattern/);
  for (const steps of [
    kmpSteps("ABABABAC", "ABABAC"),
    kmpSteps("aaaaa", "aa"),
    kmpSteps("abcdef", "xyz"),
    kmpSteps("", ""),
    kmpSteps("abc", "abcd"),
  ]) {
    checkNarration(steps, CODE);
  }
});

test("KMP has exactly one curriculum entry and a lazy visualizer", () => {
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms)
    .filter((algorithm) => algorithm.id === "kmp-pattern-matching").length, 1);
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "kmp-pattern-matching").length, 1);
  assert.equal(hasVisualizer("kmp-pattern-matching"), true);
});

test("KMP quiz has 20 unique, valid questions in the required difficulty distribution", () => {
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === "kmp-pattern-matching");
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
