import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, INITIAL_STATE, anagramCheckSteps } from "./anagramCheckSteps.js";

test("initial and generated states satisfy the visualizer render schema", () => {
  assert.deepEqual(INITIAL_STATE.frequencies, []);
  assert.equal(INITIAL_STATE.result, null);
  for (const steps of [
    anagramCheckSteps("listen", "silent"),
    anagramCheckSteps("abc", "ab"),
    anagramCheckSteps("aab", "abb"),
    anagramCheckSteps("", ""),
  ]) {
    for (const step of steps) {
      assert.ok(Array.isArray(step.frequencies));
      assert.ok(step.result === null || typeof step.result === "boolean");
    }
  }
});

test("checks empty, identical and repeated-character anagrams", () => {
  for (const [first, second] of [["", ""], ["listen", "listen"], ["aabbcc", "abcabc"]]) {
    assert.equal(anagramCheckSteps(first, second).at(-1).result, true, `${first} / ${second}`);
  }
});

test("rejects unequal lengths and different character frequencies", () => {
  const unequal = anagramCheckSteps("abc", "ab");
  assert.equal(unequal.at(-1).result, false);
  assert.equal(unequal.at(-1).line, 3);

  const differentCounts = anagramCheckSteps("aab", "abb");
  assert.equal(differentCounts.at(-1).result, false);
  assert.equal(differentCounts.at(-1).line, 9);
});

test("comparison is case-sensitive and preserves spaces and punctuation", () => {
  assert.equal(anagramCheckSteps("Ab", "ab").at(-1).result, false);
  assert.equal(anagramCheckSteps("a b", "ab!").at(-1).result, false);
  assert.equal(anagramCheckSteps("a!b", "b!a").at(-1).result, true);
});

test("counts Unicode code points consistently", () => {
  assert.equal(anagramCheckSteps("🙂a🙂", "a🙂🙂").at(-1).result, true);
  assert.equal(anagramCheckSteps("🙂", "🙃").at(-1).result, false);
  assert.equal(anagramCheckSteps("e\u0301", "é").at(-1).result, false);
});

test("frequency-map steps increment and decrement repeated-character counts", () => {
  const steps = anagramCheckSteps("aab", "aba");
  const increments = steps.filter((step) => step.action === "increment");
  const decrements = steps.filter((step) => step.action === "decrement");
  assert.deepEqual(increments.map((step) => step.frequencies), [[["a", 1]], [["a", 2]], [["a", 2], ["b", 1]]]);
  assert.deepEqual(decrements.map((step) => step.frequencies), [
    [["a", 1], ["b", 1]],
    [["a", 1], ["b", 0]],
    [["a", 0], ["b", 0]],
  ]);
  assert.equal(steps.at(-1).result, true);
});

test("every generated step has valid code and English and Hinglish narration", () => {
  for (const steps of [anagramCheckSteps("", ""), anagramCheckSteps("listen", "silent"), anagramCheckSteps("aab", "abb"), anagramCheckSteps("ab", "a")]) {
    checkNarration(steps, CODE);
  }
  assert.throws(() => anagramCheckSteps("only one"), /both strings/);
});

test("anagram check is present once in curriculum and has a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "anagram-check").length, 1);
  assert.equal(hasVisualizer("anagram-check"), true);
});
