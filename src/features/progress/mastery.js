// Pure helpers that turn quiz analytics into learning progress. No React, so they are
// unit-tested in mastery.test.js.
//
// A topic or algorithm counts as "mastered" once the learner's best score on its quiz reaches
// MASTERY_SCORE. Opening a visualization never counts on its own.

export const MASTERY_SCORE = 80;
export const DIFFICULTIES = ["Easy", "Medium", "Hard"];

// LeetCode colours. `text` classes are written out in full so Tailwind generates them.
export const DIFFICULTY_COLORS = {
  Easy: { stroke: "#1cbaba", text: "text-[#1cbaba]" },
  Medium: { stroke: "#ffb700", text: "text-[#ffb700]" },
  Hard: { stroke: "#f63737", text: "text-[#f63737]" },
};

/**
 * @param items  everything with a quiz (topics and algorithms): [{ id, topicId, difficulty }]
 * @param stats  analytics.quizzes: [{ quizId, bestScore, attempts, ... }]
 */
export function computeMastery(items, stats = []) {
  const statById = new Map(stats.map((s) => [s.quizId, s]));
  const statusOf = (id) => {
    const s = statById.get(id);
    if (!s) return "new";
    return s.bestScore >= MASTERY_SCORE ? "mastered" : "attempted";
  };

  const byDifficulty = Object.fromEntries(DIFFICULTIES.map((d) => [d, { total: 0, mastered: 0 }]));
  const byTopic = {};
  let mastered = 0;
  let attempting = 0;

  for (const a of items) {
    const status = statusOf(a.id);
    const topic = (byTopic[a.topicId] ??= { total: 0, mastered: 0, attempted: 0 });
    topic.total += 1;
    byDifficulty[a.difficulty].total += 1;
    if (status === "mastered") {
      mastered += 1;
      topic.mastered += 1;
      byDifficulty[a.difficulty].mastered += 1;
    } else if (status === "attempted") {
      attempting += 1;
      topic.attempted += 1;
    }
  }

  return { total: items.length, mastered, attempting, byDifficulty, byTopic, statusOf, stat: (id) => statById.get(id) ?? null };
}

/** Milestone badges. `earned` decides how each one is shown. */
export function computeBadges(mastery, analytics) {
  const { totals, activity, quizzes } = analytics;
  const topicsCompleted = Object.values(mastery.byTopic).filter((t) => t.total > 0 && t.mastered === t.total).length;
  const coversAllLevels = Object.values(mastery.byDifficulty).every((d) => d.mastered > 0);

  return [
    { id: "first-quiz", title: "First Steps", description: "Complete your first quiz", earned: totals.attempts >= 1 },
    { id: "perfect-score", title: "Perfectionist", description: "Score 100% on a quiz", earned: quizzes.some((q) => q.bestScore === 100) },
    { id: "mastered-5", title: "Rising Learner", description: "Master 5 topics or algorithms", earned: mastery.mastered >= 5 },
    { id: "all-levels", title: "Well Rounded", description: "Master something Easy, Medium and Hard", earned: coversAllLevels },
    { id: "streak-7", title: "Week Warrior", description: "Take quizzes 7 days in a row", earned: activity.maxStreak >= 7 },
    { id: "topic-champion", title: "Topic Champion", description: "Master a topic and all of its algorithms", earned: topicsCompleted >= 1 },
    { id: "active-30", title: "Consistent Learner", description: "Be active on 30 different days", earned: activity.activeDays >= 30 },
    { id: "mastered-25", title: "Algorithm Adept", description: "Master 25 topics or algorithms", earned: mastery.mastered >= 25 },
  ];
}

const UNITS = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "14 hours ago", "2 months ago", "just now". */
export function timeAgo(date, now = Date.now()) {
  const seconds = Math.round((now - new Date(date).getTime()) / 1000);
  for (const [unit, size] of UNITS) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
    }
  }
  return "just now";
}
