import test from "node:test";
import assert from "node:assert/strict";

import { CODE, lcsSteps } from "./lcsSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const finalStep = (text1, text2) => lcsSteps(text1, text2).at(-1);
const isSubsequence = (candidate, text) => {
  let index = 0;
  for (const char of text) if (char === candidate[index]) index++;
  return index === Array.from(candidate).length;
};

test("computes a valid LCS and fills the table in row-major order", () => {
  const steps = lcsSteps("ABCBDAB", "BDCABA");
  const cells = steps.filter((step) => step.phase === "compute");
  assert.equal(cells.length, 7 * 6);
  assert.deepEqual(cells.map(({ i, j }) => [i, j]), Array.from({ length: 42 }, (_, k) => [
    Math.floor(k / 6) + 1,
    (k % 6) + 1,
  ]));
  const result = steps.at(-1);
  assert.equal(result.length, 4);
  assert.equal(Array.from(result.subsequence).length, result.length);
  assert.ok(isSubsequence(result.subsequence, "ABCBDAB"));
  assert.ok(isSubsequence(result.subsequence, "BDCABA"));
  assert.deepEqual(result.dp.at(-1).at(-1), result.length);
});

test("records diagonal matching and upper/left non-matching transitions", () => {
  const steps = lcsSteps("AB", "AC").filter((step) => step.phase === "compute");
  assert.equal(steps.find((step) => step.i === 1 && step.j === 1).transition, "diagonal");
  assert.equal(steps.find((step) => step.i === 1 && step.j === 2).transition, "left");
  assert.equal(steps.find((step) => step.i === 2 && step.j === 1).transition, "upper");
  for (const step of steps) {
    assert.equal(step.sources.length, step.transition === "diagonal" ? 1 : 2);
    assert.equal(step.sources.filter((source) => source.selected).length, 1);
  }
});

test("handles empty inputs, identical strings, no matches, and different lengths", () => {
  assert.deepEqual(finalStep("", "").subsequence, "");
  assert.equal(finalStep("", "abc").length, 0);
  assert.equal(finalStep("abc", "").length, 0);
  assert.equal(finalStep("same", "same").subsequence, "same");
  assert.equal(finalStep("abc", "XYZ").subsequence, "");
  assert.equal(finalStep("longer", "on").length, 2);
});

test("reconstructs repeated characters and deterministically breaks backtracking ties upward", () => {
  const repeated = finalStep("aaaa", "aa");
  assert.equal(repeated.subsequence, "aa");
  assert.equal(finalStep("ABC", "BAC").length, 2);

  const tied = lcsSteps("ABC", "BAC").filter((step) => step.phase === "backtrack");
  assert.ok(tied.some((step) => step.transition === "up" && step.message.startsWith("Tie")));
  assert.ok(tied.every((step) => step.transition !== "up" || step.sources[0].selected));
});

test("compares exact Unicode code points and preserves input strings", () => {
  const result = finalStep("A🙂 ", "🙂A ");
  assert.equal(result.text1, "A🙂 ");
  assert.equal(result.text2, "🙂A ");
  assert.equal(Array.from(result.text1Chars).length, 3);
  assert.equal(result.length, 2);
  assert.throws(() => lcsSteps(null, "abc"), TypeError);
});

test("every generated state has a complete table, safe arrays, and valid transitions", () => {
  for (const [text1, text2] of [["", ""], ["ABC", "AC"], ["aaaa", "aa"], ["AB", "CD"]]) {
    const steps = lcsSteps(text1, text2);
    const rowCount = Array.from(text1).length + 1;
    const columnCount = Array.from(text2).length + 1;
    for (const step of steps) {
      assert.equal(step.dp.length, rowCount);
      assert.ok(step.dp.every((row) => row.length === columnCount));
      assert.ok(Array.isArray(step.sources));
      assert.ok(Array.isArray(step.backtrackPath));
      assert.ok(Array.isArray(step.collected));
      assert.ok(["start", "initialize", "compute", "backtrack", "done"].includes(step.phase));
      assert.ok(step.dp.every((row) => row.every((value) => value === null || Number.isInteger(value))));
    }
    const result = steps.at(-1);
    assert.ok(result.dp.every((row) => row.every(Number.isInteger)));
    assert.ok(result.dp.every((row, i) => row.every((value, j) =>
      (i === 0 || j === 0) ? value === 0 : value >= result.dp[i - 1][j - 1]
    )));
  }
});

test("every step has code and English/Hinglish narration", () => {
  checkNarration(lcsSteps("ABC", "BAC"), CODE);
  checkNarration(lcsSteps("A🙂", "\n🙂"), CODE);
});

test("LCS visualizer, curriculum entry, and quiz bank use the canonical id once", () => {
  const id = "longest-common-subsequence";
  assert.equal(hasVisualizer(id), true);
  const entries = CURRICULUM.flatMap((topic) => topic.algorithms.filter((algorithm) => algorithm.id === id));
  assert.equal(entries.length, 1);
  assert.equal(entries[0].name, "Longest Common Subsequence");
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === id);
  assert.equal(banks.length, 1);

  const { questions } = banks[0];
  assert.equal(questions.length, 20);
  assert.equal(new Set(questions.map((question) => question.id)).size, 20);
  const distribution = questions.reduce((counts, question) => {
    counts[question.difficulty] = (counts[question.difficulty] ?? 0) + 1;
    return counts;
  }, {});
  assert.deepEqual(distribution, { Easy: 7, Medium: 7, Hard: 6 });
  for (const question of questions) {
    assert.ok(question.prompt && question.explanation);
    assert.ok(question.options.length >= 2);
    assert.ok(Number.isInteger(question.answer));
    assert.ok(question.answer >= 0 && question.answer < question.options.length);
  }
});
