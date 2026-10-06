// Pure helpers that turn quiz/exam results and solved questions into learning progress.
// No React, so they are unit-tested in mastery.test.js.
//
// A topic counts as "mastered" once the learner's best score on its exam reaches
// MASTERY_SCORE; an algorithm, once its quiz does. Opening a visualization never counts on
// its own. The daily streak is separate: it comes from solved practice questions only.

export const MASTERY_SCORE = 80;
export const DIFFICULTIES = ["Easy", "Medium", "Hard"];

// LeetCode colours. `text` classes are written out in full so Tailwind generates them.
export const DIFFICULTY_COLORS = {
  Easy: { stroke: "#1cbaba", text: "text-[#1cbaba]" },
  Medium: { stroke: "#ffb700", text: "text-[#ffb700]" },
  Hard: { stroke: "#f63737", text: "text-[#f63737]" },
};

/**
 * What counts towards mastery: every topic (each has an exam) and the algorithms that have
 * a quiz. Algorithms still being built are left out so they do not inflate the totals.
 */
export const masteryItems = (items, quizIds) => {
  const withQuiz = new Set(quizIds);
  return items.filter((item) => item.kind === "topic" || withQuiz.has(item.id));
};

/** Per-item best scores from analytics: algorithm quizzes plus topic exams (keyed by topic id). */
export const masteryStats = (analytics) => [
  ...(analytics?.quizzes ?? []),
  ...(analytics?.exams ?? []).map(({ topicId, ...rest }) => ({ quizId: topicId, ...rest })),
];

/**
 * @param items  everything with a quiz or exam (topics and algorithms): [{ id, topicId, difficulty }]
 * @param stats  masteryStats(analytics): [{ quizId, bestScore, attempts, ... }]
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
export function computeBadges(mastery, analytics, practice) {
  const { totals } = analytics;
  const scores = masteryStats(analytics);
  const activity = practice?.activity ?? { maxStreak: 0, activeDays: 0 };
  const solved = practice?.totalSolved ?? 0;
  const topicsCompleted = Object.values(mastery.byTopic).filter((t) => t.total > 0 && t.mastered === t.total).length;
  const coversAllLevels = Object.values(mastery.byDifficulty).every((d) => d.mastered > 0);

  return [
    { id: "first-quiz", title: "First Steps", description: "Complete your first quiz or exam", earned: totals.attempts >= 1 },
    { id: "first-solve", title: "Problem Solver", description: "Solve your first practice question", earned: solved >= 1 },
    { id: "perfect-score", title: "Perfectionist", description: "Score 100% on a quiz or exam", earned: scores.some((q) => q.bestScore === 100) },
    { id: "mastered-5", title: "Rising Learner", description: "Master 5 topics or algorithms", earned: mastery.mastered >= 5 },
    { id: "all-levels", title: "Well Rounded", description: "Master something Easy, Medium and Hard", earned: coversAllLevels },
    { id: "streak-7", title: "Week Warrior", description: "Solve questions 7 days in a row", earned: activity.maxStreak >= 7 },
    { id: "solved-25", title: "Question Crusher", description: "Solve 25 practice questions", earned: solved >= 25 },
    { id: "topic-champion", title: "Topic Champion", description: "Master a topic and all of its algorithms", earned: topicsCompleted >= 1 },
    { id: "active-30", title: "Consistent Learner", description: "Solve questions on 30 different days", earned: activity.activeDays >= 30 },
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
