import { Router } from "express";
import { z } from "zod";
import { QuizAttempt } from "../models/QuizAttempt.js";
import { getBank, gradeAttempt, listQuizzes, selectQuestions, toPublicQuestion } from "../services/quizService.js";
import { parse } from "../utils/httpError.js";

const attemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1).max(100),
        selectedIndex: z.number().int().min(0).max(20).nullable(),
      })
    )
    .min(1, "Answer at least one question.")
    .max(50),
});

const toAttemptSummary = (a) => ({
  id: a._id.toString(),
  algorithmId: a.algorithmId,
  totalQuestions: a.totalQuestions,
  correctCount: a.correctCount,
  incorrectCount: a.incorrectCount,
  score: a.score,
  createdAt: a.createdAt,
});

// GET  /api/quizzes                           quizzes that exist
// GET  /api/quizzes/:algorithmId              start an attempt: a fresh set of questions
// POST /api/quizzes/:algorithmId/attempts     submit answers, get them graded and saved
// GET  /api/quizzes/:algorithmId/attempts     the user's recent attempts for this algorithm
export function quizRouter(requireAuthMw) {
  const router = Router();
  router.use(requireAuthMw);

  router.get("/", (_req, res) => {
    res.json({ quizzes: listQuizzes() });
  });

  router.get("/:algorithmId", async (req, res) => {
    const bank = getBank(req.params.algorithmId);

    // How often has this user already been asked each question? Used to rotate the bank.
    const seenRows = await QuizAttempt.aggregate([
      { $match: { user: req.user._id, algorithmId: bank.algorithmId } },
      { $unwind: "$answers" },
      { $group: { _id: "$answers.questionId", count: { $sum: 1 } } },
    ]);
    const seenCounts = new Map(seenRows.map((row) => [row._id, row.count]));

    const questions = selectQuestions(bank.questions, bank.questionsPerAttempt, seenCounts);
    res.json({
      algorithmId: bank.algorithmId,
      title: bank.title,
      questions: questions.map(toPublicQuestion),
    });
  });

  router.post("/:algorithmId/attempts", async (req, res) => {
    const bank = getBank(req.params.algorithmId);
    const { answers } = parse(attemptSchema, req.body);
    const graded = gradeAttempt(bank, answers);

    const attempt = await QuizAttempt.create({
      user: req.user._id,
      algorithmId: bank.algorithmId,
      answers: graded.results.map(({ questionId, selectedIndex, correctIndex, isCorrect }) => ({
        questionId,
        selectedIndex,
        correctIndex,
        isCorrect,
      })),
      totalQuestions: graded.totalQuestions,
      correctCount: graded.correctCount,
      incorrectCount: graded.incorrectCount,
      score: graded.score,
    });

    res.status(201).json({ attempt: toAttemptSummary(attempt), results: graded.results });
  });

  router.get("/:algorithmId/attempts", async (req, res) => {
    const bank = getBank(req.params.algorithmId);
    const attempts = await QuizAttempt.find({ user: req.user._id, algorithmId: bank.algorithmId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json({ attempts: attempts.map(toAttemptSummary) });
  });

  return router;
}
