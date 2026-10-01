import { Router } from "express";
import { QuizAttempt } from "../models/QuizAttempt.js";
import { addDays, calculateStreak, dateKey } from "../utils/activity.js";

// Learning progress, computed from quiz attempts. The server returns raw per-algorithm
// numbers; the frontend combines them with the curriculum (difficulty, topic) to decide
// what is "mastered" (see src/features/progress/mastery.js).
//
// GET /api/analytics/quizzes
//   {
//     totals:     { attempts, questionsAnswered, correctAnswers, accuracy },
//     algorithms: [{ algorithmId, attempts, bestScore, lastScore, lastAttemptAt }],
//     activity:   { calendar: [{ date: "YYYY-MM-DD", count }] (last 365 days, oldest first),
//                   attemptsInYear, activeDays, currentStreak, maxStreak },
//     recent:     [{ id, algorithmId, score, correctCount, totalQuestions, createdAt }]  newest first
//   }
export function analyticsRouter(requireAuthMw) {
  const router = Router();
  router.use(requireAuthMw);

  router.get("/quizzes", async (req, res) => {
    const user = req.user._id;

    const [algorithmRows, dayRows, recent] = await Promise.all([
      QuizAttempt.aggregate([
        { $match: { user } },
        { $sort: { createdAt: 1 } },
        {
          $group: {
            _id: "$algorithmId",
            attempts: { $sum: 1 },
            bestScore: { $max: "$score" },
            lastScore: { $last: "$score" },
            lastAttemptAt: { $last: "$createdAt" },
            questionsAnswered: { $sum: "$totalQuestions" },
            correctAnswers: { $sum: "$correctCount" },
          },
        },
      ]),
      QuizAttempt.aggregate([
        { $match: { user } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
            count: { $sum: 1 },
          },
        },
      ]),
      QuizAttempt.find({ user }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const sum = (key) => algorithmRows.reduce((n, row) => n + row[key], 0);
    const questionsAnswered = sum("questionsAnswered");
    const correctAnswers = sum("correctAnswers");

    // Calendar for the last 365 days, including empty days so the heatmap is easy to draw.
    const perDay = new Map(dayRows.map((row) => [row._id, row.count]));
    const today = dateKey(new Date());
    const calendar = [];
    for (let i = 364; i >= 0; i--) {
      const date = addDays(today, -i);
      calendar.push({ date, count: perDay.get(date) ?? 0 });
    }
    const { currentStreak, longestStreak } = calculateStreak([...perDay.keys()]);

    res.json({
      totals: {
        attempts: sum("attempts"),
        questionsAnswered,
        correctAnswers,
        accuracy: questionsAnswered ? Math.round((correctAnswers / questionsAnswered) * 100) : 0,
      },
      algorithms: algorithmRows.map(({ _id, attempts, bestScore, lastScore, lastAttemptAt }) => ({
        algorithmId: _id,
        attempts,
        bestScore,
        lastScore,
        lastAttemptAt,
      })),
      activity: {
        calendar,
        attemptsInYear: calendar.reduce((n, d) => n + d.count, 0),
        activeDays: calendar.filter((d) => d.count > 0).length,
        currentStreak,
        maxStreak: longestStreak,
      },
      recent: recent.map((a) => ({
        id: a._id.toString(),
        algorithmId: a.algorithmId,
        score: a.score,
        correctCount: a.correctCount,
        totalQuestions: a.totalQuestions,
        createdAt: a.createdAt,
      })),
    });
  });

  return router;
}
