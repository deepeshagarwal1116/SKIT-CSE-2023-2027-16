import test from "node:test";
import assert from "node:assert/strict";

import { addDays, calculateStreak, dateKey } from "../src/utils/activity.js";

test("calculateStreak finds the longest run and the run ending today", () => {
  const today = dateKey(new Date());
  const days = [addDays(today, -10), addDays(today, -9), addDays(today, -8), addDays(today, -1), today];
  assert.deepEqual(calculateStreak(days), { currentStreak: 2, longestStreak: 3 });
});

test("calculateStreak with no activity", () => {
  assert.deepEqual(calculateStreak([]), { currentStreak: 0, longestStreak: 0 });
});
