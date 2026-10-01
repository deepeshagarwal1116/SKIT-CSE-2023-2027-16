import { Router } from "express";
import { QuizAttempt } from "../models/QuizAttempt.js";

// Learning progress, computed from quiz attempts.
//
// GET /api/analytics/quizzes
//   {
//     totals:  { attempts, averageScore, questionsAnswered, correctAnswers },
//     topics:  [{ topicId, attempts, bestScore, averageScore, lastScore, lastAttemptAt, questionsAnswered, correctAnswers }],
//     recent:  [{ topicId, score, createdAt }]   newest first, for "performance over time" charts
//   }
export function analyticsRouter(requireAuthMw) {
  const router = Router();
  router.use(requireAuthMw);

  router.get("/quizzes", async (req, res) => {
    const user = req.user._id;

    const [topicRows, recent] = await Promise.all([
      QuizAttempt.aggregate([
        { $match: { user } },
        { $sort: { createdAt: 1 } },
        {
          $group: {
            _id: "$topicId",
            attempts: { $sum: 1 },
            bestScore: { $max: "$score" },
            averageScore: { $avg: "$score" },
            lastScore: { $last: "$score" },
            lastAttemptAt: { $last: "$createdAt" },
            questionsAnswered: { $sum: "$totalQuestions" },
            correctAnswers: { $sum: "$correctCount" },
          },
        },
        { $sort: { lastAttemptAt: -1 } },
      ]),
      QuizAttempt.find({ user }).sort({ createdAt: -1 }).limit(30).select("topicId score createdAt").lean(),
    ]);

    const topics = topicRows.map(({ _id, averageScore, ...rest }) => ({
      topicId: _id,
      averageScore: Math.round(averageScore),
      ...rest,
    }));

    const attempts = topics.reduce((n, t) => n + t.attempts, 0);
    const questionsAnswered = topics.reduce((n, t) => n + t.questionsAnswered, 0);
    const correctAnswers = topics.reduce((n, t) => n + t.correctAnswers, 0);

    res.json({
      totals: {
        attempts,
        questionsAnswered,
        correctAnswers,
        averageScore: questionsAnswered ? Math.round((correctAnswers / questionsAnswered) * 100) : 0,
      },
      topics,
      recent: recent.map(({ topicId, score, createdAt }) => ({ topicId, score, createdAt })),
    });
  });

  return router;
}
