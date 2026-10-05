import { Router } from "express";
import { QuizAttempt } from "../models/QuizAttempt.js";
import { ExamAttempt } from "../models/ExamAttempt.js";
import { listQuizzes } from "../services/quizService.js";

// Learning progress from quiz and exam results. The server returns raw per-quiz and per-exam
// numbers; the frontend combines them with the curriculum to decide what is "mastered"
// (src/features/progress/mastery.js). The streak is NOT computed here: it comes from solved
// practice questions (GET /api/practice/stats).
//
// GET /api/analytics/quizzes
//   {
//     totals:  { attempts, questionsAnswered, correctAnswers, accuracy },   quizzes + exams
//     quizzes: [{ quizId, attempts, bestScore, lastScore, lastAttemptAt }]  algorithm quizzes
//     exams:   [{ topicId, attempts, bestScore, lastScore, lastAttemptAt }] topic exams
//     recent:  [{ kind: "quiz" | "exam", id, itemId, score, correctCount, totalQuestions, status, createdAt }]
//   }

const perItem = (model, field, match) =>
  model.aggregate([
    { $match: match },
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: `$${field}`,
        attempts: { $sum: 1 },
        bestScore: { $max: "$score" },
        lastScore: { $last: "$score" },
        lastAttemptAt: { $last: "$createdAt" },
        questionsAnswered: { $sum: "$totalQuestions" },
        correctAnswers: { $sum: "$correctCount" },
      },
    },
  ]);

export function analyticsRouter(requireAuthMw) {
  const router = Router();
  router.use(requireAuthMw);

  router.get("/quizzes", async (req, res) => {
    const user = req.user._id;
    // Only quizzes that still exist: topic quizzes from before the topic exams are ignored.
    const quizMatch = { user, quizId: { $in: listQuizzes().map((q) => q.quizId) } };
    const finishedExams = { user, status: { $in: ["submitted", "expired"] } };

    const [quizRows, examRows, recentQuizzes, recentExams] = await Promise.all([
      perItem(QuizAttempt, "quizId", quizMatch),
      perItem(ExamAttempt, "topicId", finishedExams),
      QuizAttempt.find(quizMatch).sort({ createdAt: -1 }).limit(20).lean(),
      ExamAttempt.find(finishedExams).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const rows = [...quizRows, ...examRows];
    const sum = (key) => rows.reduce((n, row) => n + row[key], 0);
    const questionsAnswered = sum("questionsAnswered");
    const correctAnswers = sum("correctAnswers");
    const stat = (idKey) => ({ _id, attempts, bestScore, lastScore, lastAttemptAt }) => ({
      [idKey]: _id,
      attempts,
      bestScore,
      lastScore,
      lastAttemptAt,
    });

    const recent = [
      ...recentQuizzes.map((a) => ({ kind: "quiz", id: a._id.toString(), itemId: a.quizId, status: "submitted", createdAt: a.createdAt, ...pick(a) })),
      ...recentExams.map((a) => ({ kind: "exam", id: a._id.toString(), itemId: a.topicId, status: a.status, createdAt: a.finishedAt ?? a.createdAt, ...pick(a) })),
    ]
      .sort((x, y) => new Date(y.createdAt) - new Date(x.createdAt))
      .slice(0, 20);

    res.json({
      totals: {
        attempts: sum("attempts"),
        questionsAnswered,
        correctAnswers,
        accuracy: questionsAnswered ? Math.round((correctAnswers / questionsAnswered) * 100) : 0,
      },
      quizzes: quizRows.map(stat("quizId")),
      exams: examRows.map(stat("topicId")),
      recent,
    });
  });

  return router;
}

const pick = ({ score, correctCount, totalQuestions }) => ({ score, correctCount, totalQuestions });
