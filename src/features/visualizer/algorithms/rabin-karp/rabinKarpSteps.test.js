import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, HASH_BASE, HASH_MODULUS, INITIAL_STATE, hashCodePoints, rabinKarpSteps } from "./rabinKarpSteps.js";

const result = (text, pattern, options) => rabinKarpSteps(text, pattern, options).at(-1).result;

test("finds matches at the start, middle and end using zero-based positions", () => {
  assert.deepEqual(result("abcabc", "abc"), [0, 3]);
  assert.deepEqual(result("xabcy", "abc"), [1]);
  assert.deepEqual(result("ababa", "aba"), [0, 2]);
});

test("handles absent patterns, empty inputs and patterns longer than the text", () => {
  assert.deepEqual(result("abcdef", "xyz"), []);
  assert.deepEqual(result("", "a"), []);
  assert.deepEqual(result("abc", ""), [0, 1, 2, 3]);
  assert.deepEqual(result("", ""), [0]);
  assert.deepEqual(result("ab", "abc"), []);
});

test("finds repeated and overlapping matches", () => {
  assert.deepEqual(result("aaaaa", "aa"), [0, 1, 2, 3]);
  assert.deepEqual(result("abababa", "aba"), [0, 2, 4]);
});

test("uses the rolling hash and preserves Unicode code-point matching", () => {
  assert.equal(hashCodePoints("abc"), ((98 * 257 + 99) * 257 + 100) % 1_000_000_007);
  assert.deepEqual(result("🙂a🙂a", "a🙂"), [1]);
  assert.deepEqual(result("🙂🙂", "🙂"), [0, 1]);
});

test("verifies characters after a hash match and reports a collision", () => {
  const steps = rabinKarpSteps("ba", "ab", { base: 1, modulus: 2 });
  assert.equal(steps.find((step) => step.phase === "hash-check" && step.windowStart === 0).windowHash,
    steps.find((step) => step.phase === "hash-check" && step.windowStart === 0).patternHash);
  assert.ok(steps.some((step) => step.action === "collision" && step.windowStart === 0));
  assert.deepEqual(steps.at(-1).result, []);
});

test("rolling hash updates agree with direct hash recomputation", () => {
  const steps = rabinKarpSteps("abracadabra", "abra");
  for (const step of steps.filter((entry) => entry.phase === "roll")) {
    const chars = Array.from("abracadabra");
    assert.equal(step.windowHash, hashCodePoints(chars.slice(step.windowStart, step.windowStart + 4).join("")));
  }
});

test("rejects invalid inputs and hash parameters", () => {
  assert.throws(() => rabinKarpSteps(null, "a"), /both the text and pattern/);
  assert.throws(() => rabinKarpSteps("a", "a", { base: 0 }), /Hash base/);
  assert.throws(() => hashCodePoints(42), /Hash input/);
});

test("initial and generated states satisfy the visualizer render schema", () => {
  assert.deepEqual(INITIAL_STATE.matches, []);
  assert.equal(INITIAL_STATE.result, null);
  assert.equal(INITIAL_STATE.windowStart, null);
  for (const steps of [
    rabinKarpSteps("abracadabra", "abra"),
    rabinKarpSteps("abcdef", "xyz"),
    rabinKarpSteps("", ""),
    rabinKarpSteps("ab", "abc"),
    rabinKarpSteps("ba", "ab", { base: 1, modulus: 2 }),
  ]) {
    for (const step of steps) {
      assert.ok(Array.isArray(step.matches));
      assert.ok(step.result === null || Array.isArray(step.result));
      assert.equal(typeof step.windowHash, "number");
      assert.equal(typeof step.patternHash, "number");
    }
  }
  assert.equal(HASH_BASE, 257);
  assert.equal(HASH_MODULUS, 1_000_000_007);
});

test("each step has valid code lines and English and Hinglish narration", () => {
  for (const steps of [
    rabinKarpSteps("abracadabra", "abra"),
    rabinKarpSteps("abc", "xyz"),
    rabinKarpSteps("", ""),
    rabinKarpSteps("🙂a", "a🙂"),
    rabinKarpSteps("ba", "ab", { base: 1, modulus: 2 }),
  ]) {
    checkNarration(steps, CODE);
  }
});

test("Rabin-Karp has one curriculum entry and a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "rabin-karp").length, 1);
  assert.equal(hasVisualizer("rabin-karp"), true);
});
