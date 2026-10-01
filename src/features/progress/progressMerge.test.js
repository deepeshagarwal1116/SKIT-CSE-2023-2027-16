// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeProgress, EMPTY_PROGRESS } from "./progressMerge.js";

const local = { starred: ["a", "b"], quizScore: 100, completedQuizzes: [1, 2] };
const remote = { starred: ["b", "c"], quizScore: 50, completedQuizzes: [2, 3] };

test("first login on a browser merges local and saved progress", () => {
  const r = mergeProgress(local, remote, null, "u1");
  assert.deepEqual(r.starred.sort(), ["a", "b", "c"]);
  assert.equal(r.quizScore, 100);
  assert.deepEqual(r.completedQuizzes.sort(), [1, 2, 3]);
});

test("same account: the server copy wins", () => {
  assert.deepEqual(mergeProgress(local, remote, "u1", "u1"), remote);
});

test("another account's leftovers never leak", () => {
  assert.deepEqual(mergeProgress(local, remote, "u2", "u1").starred, ["b", "c"]);
  assert.deepEqual(mergeProgress(local, null, "u2", "u1"), EMPTY_PROGRESS);
});

test("no saved progress keeps local progress", () => {
  assert.deepEqual(mergeProgress(local, null, null, "u1"), local);
});

test("malformed server data is normalised", () => {
  const r = mergeProgress(local, { starred: "x", quizScore: "7", completedQuizzes: null }, "u1", "u1");
  assert.deepEqual(r, { starred: [], quizScore: 7, completedQuizzes: [] });
});
