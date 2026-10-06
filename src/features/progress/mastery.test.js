import test from "node:test";
import assert from "node:assert/strict";

import { computeBadges, computeMastery, masteryItems, masteryStats, MASTERY_SCORE, timeAgo } from "./mastery.js";
import { CURRICULUM, ALL_ALGORITHMS, QUIZ_ITEMS } from "../topics/curriculum.js";

const algorithms = [
  { id: "a", topicId: "t1", difficulty: "Easy" },
  { id: "b", topicId: "t1", difficulty: "Medium" },
  { id: "c", topicId: "t2", difficulty: "Hard" },
];

test("mastery counts only quiz scores at or above the threshold", () => {
  const m = computeMastery(algorithms, [
    { quizId: "a", bestScore: MASTERY_SCORE, attempts: 1 },
    { quizId: "b", bestScore: MASTERY_SCORE - 1, attempts: 3 },
  ]);
  assert.equal(m.mastered, 1);
  assert.equal(m.attempting, 1);
  assert.deepEqual(m.byDifficulty.Easy, { total: 1, mastered: 1 });
  assert.deepEqual(m.byTopic.t1, { total: 2, mastered: 1, attempted: 1 });
  assert.equal(m.statusOf("c"), "new");
});

test("badges reflect the analytics", () => {
  const m = computeMastery(algorithms, [{ quizId: "a", bestScore: 100, attempts: 1 }]);
  const badges = computeBadges(
    m,
    { totals: { attempts: 1 }, quizzes: [{ quizId: "a", bestScore: 100 }], exams: [] },
    { totalSolved: 3, activity: { maxStreak: 7, activeDays: 2 } }
  );
  const earned = badges.filter((b) => b.earned).map((b) => b.id);
  assert.deepEqual(earned, ["first-quiz", "first-solve", "perfect-score", "streak-7"]);
});

test("exam scores count towards their topic's mastery", () => {
  const stats = masteryStats({ quizzes: [{ quizId: "a", bestScore: 50 }], exams: [{ topicId: "t2", bestScore: 90 }] });
  const m = computeMastery([...algorithms, { id: "t2", topicId: "t2", difficulty: "Easy" }], stats);
  assert.equal(m.statusOf("t2"), "mastered");
  assert.equal(m.statusOf("a"), "attempted");
});

test("timeAgo picks the largest unit", () => {
  const now = Date.parse("2026-10-01T12:00:00Z");
  assert.equal(timeAgo("2026-10-01T11:59:30Z", now), "just now");
  assert.equal(timeAgo("2026-09-30T22:00:00Z", now), "14 hours ago");
  assert.equal(timeAgo("2026-08-01T12:00:00Z", now), "2 months ago");
});

test("curriculum ids are unique kebab-case and everything has a difficulty", () => {
  const ids = [...CURRICULUM.map((t) => t.id), ...ALL_ALGORITHMS.map((a) => a.id)];
  assert.equal(new Set(ids).size, ids.length, "topic and algorithm ids must be unique");
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
  for (const item of QUIZ_ITEMS) assert.ok(["Easy", "Medium", "Hard"].includes(item.difficulty), item.id);
});

test("algorithms without a quiz do not count towards mastery", () => {
  const items = [
    { id: "t1", kind: "topic" },
    { id: "a", kind: "algorithm" },
    { id: "b", kind: "algorithm" },
  ];
  assert.deepEqual(masteryItems(items, ["a"]).map((i) => i.id), ["t1", "a"]);
});
