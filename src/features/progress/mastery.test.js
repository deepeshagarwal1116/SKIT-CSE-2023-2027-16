import test from "node:test";
import assert from "node:assert/strict";

import { computeBadges, computeMastery, MASTERY_SCORE, timeAgo } from "./mastery.js";
import { CURRICULUM, ALL_ALGORITHMS } from "../topics/curriculum.js";

const algorithms = [
  { id: "a", topicId: "t1", difficulty: "Easy" },
  { id: "b", topicId: "t1", difficulty: "Medium" },
  { id: "c", topicId: "t2", difficulty: "Hard" },
];

test("mastery counts only quiz scores at or above the threshold", () => {
  const m = computeMastery(algorithms, [
    { algorithmId: "a", bestScore: MASTERY_SCORE, attempts: 1 },
    { algorithmId: "b", bestScore: MASTERY_SCORE - 1, attempts: 3 },
  ]);
  assert.equal(m.mastered, 1);
  assert.equal(m.attempting, 1);
  assert.deepEqual(m.byDifficulty.Easy, { total: 1, mastered: 1 });
  assert.deepEqual(m.byTopic.t1, { total: 2, mastered: 1, attempted: 1 });
  assert.equal(m.statusOf("c"), "new");
});

test("badges reflect the analytics", () => {
  const m = computeMastery(algorithms, [{ algorithmId: "a", bestScore: 100, attempts: 1 }]);
  const badges = computeBadges(m, {
    totals: { attempts: 1 },
    activity: { maxStreak: 1, activeDays: 1 },
    algorithms: [{ algorithmId: "a", bestScore: 100 }],
  });
  const earned = badges.filter((b) => b.earned).map((b) => b.id);
  assert.deepEqual(earned, ["first-quiz", "perfect-score"]);
});

test("timeAgo picks the largest unit", () => {
  const now = Date.parse("2026-10-01T12:00:00Z");
  assert.equal(timeAgo("2026-10-01T11:59:30Z", now), "just now");
  assert.equal(timeAgo("2026-09-30T22:00:00Z", now), "14 hours ago");
  assert.equal(timeAgo("2026-08-01T12:00:00Z", now), "2 months ago");
});

test("curriculum ids are unique kebab-case and every topic has algorithms", () => {
  const ids = [...CURRICULUM.map((t) => t.id), ...ALL_ALGORITHMS.map((a) => a.id)];
  assert.equal(new Set(ids).size, ids.length, "topic and algorithm ids must be unique");
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
  for (const t of CURRICULUM) assert.ok(t.algorithms.length > 0, `${t.id} has no algorithms`);
  for (const a of ALL_ALGORITHMS) assert.ok(["Easy", "Medium", "Hard"].includes(a.difficulty), a.id);
});
