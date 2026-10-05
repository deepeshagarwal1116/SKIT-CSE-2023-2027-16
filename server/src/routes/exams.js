import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { ExamAttempt } from "../models/ExamAttempt.js";
import {
  EXAM_GRACE_SECONDS,
  buildPaper,
  examInfo,
  getExam,
  gradeExam,
  publicPaper,
  reviewQuestions,
} from "../services/examService.js";
import { HttpError, parse } from "../utils/httpError.js";

// Timed topic exams. Questions live in src/content/exams.
//
// GET  /api/exams/:topicId                       exam info, your attempts, any attempt in progress
// POST /api/exams/:topicId/start                 start (or resume) an attempt: shuffled paper, no answers
// POST /api/exams/attempts/:attemptId/submit     submit answers before the time runs out; returns the review
// GET  /api/exams/attempts/:attemptId            review a finished attempt

const submitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1).max(100),
        selectedIndex: z.number().int().min(0).max(20).nullable(),
      })
    )
    .max(200),
});

const summary = (a) => ({
  id: a._id.toString(),
  topicId: a.topicId,
  status: a.status,
  startedAt: a.startedAt,
  finishedAt: a.finishedAt,
  totalQuestions: a.totalQuestions,
  correctCount: a.correctCount,
  incorrectCount: a.incorrectCount,
  score: a.score,
  timeTakenSeconds: a.timeTakenSeconds,
});

const graceEnd = (attempt) => new Date(attempt.expiresAt.getTime() + EXAM_GRACE_SECONDS * 1000);

/** Close attempts whose time ran out without a submission: everything counts as unanswered. */
async function expireStale(filter) {
  const stale = await ExamAttempt.find({ ...filter, status: "in_progress", expiresAt: { $lt: new Date(Date.now() - EXAM_GRACE_SECONDS * 1000) } });
  for (const attempt of stale) {
    const exam = getExam(attempt.topicId);
    finish(attempt, gradeExam(exam, attempt.paper, []), "expired", attempt.expiresAt);
    await attempt.save();
  }
}

function finish(attempt, graded, status, finishedAt) {
  attempt.status = status;
  attempt.finishedAt = finishedAt;
  attempt.answers = graded.results;
  attempt.totalQuestions = graded.totalQuestions;
  attempt.correctCount = graded.correctCount;
  attempt.incorrectCount = graded.incorrectCount;
  attempt.score = graded.score;
  attempt.timeTakenSeconds = Math.round((Math.min(finishedAt, attempt.expiresAt) - attempt.startedAt) / 1000);
}

async function ownAttempt(req) {
  const { attemptId } = req.params;
  if (!mongoose.isValidObjectId(attemptId)) throw new HttpError(404, "Exam attempt not found.");
  const attempt = await ExamAttempt.findOne({ _id: attemptId, user: req.user._id });
  if (!attempt) throw new HttpError(404, "Exam attempt not found.");
  return attempt;
}

const reviewBody = (exam, attempt) => ({ attempt: summary(attempt), title: exam.title, questions: reviewQuestions(exam, attempt) });

export function examRouter(requireAuthMw) {
  const router = Router();
  router.use(requireAuthMw);

  router.post("/attempts/:attemptId/submit", async (req, res) => {
    const { answers } = parse(submitSchema, req.body);
    const attempt = await ownAttempt(req);
    const exam = getExam(attempt.topicId);

    if (attempt.status !== "in_progress") throw new HttpError(409, "This exam attempt is already finished.");
    const now = new Date();
    if (now > graceEnd(attempt)) {
      finish(attempt, gradeExam(exam, attempt.paper, []), "expired", attempt.expiresAt);
      await attempt.save();
      throw new HttpError(409, "Time is up. This attempt was closed without your answers.");
    }

    finish(attempt, gradeExam(exam, attempt.paper, answers), "submitted", now);
    await attempt.save();
    res.json(reviewBody(exam, attempt));
  });

  router.get("/attempts/:attemptId", async (req, res) => {
    await expireStale({ user: req.user._id });
    const attempt = await ownAttempt(req);
    if (attempt.status === "in_progress") throw new HttpError(409, "This exam is still in progress.");
    res.json(reviewBody(getExam(attempt.topicId), attempt));
  });

  router.get("/:topicId", async (req, res) => {
    const exam = getExam(req.params.topicId);
    await expireStale({ user: req.user._id, topicId: exam.topicId });
    const attempts = await ExamAttempt.find({ user: req.user._id, topicId: exam.topicId }).sort({ startedAt: -1 }).limit(50);
    const inProgress = attempts.find((a) => a.status === "in_progress");
    res.json({
      exam: examInfo(exam),
      inProgress: inProgress ? { id: inProgress._id.toString(), expiresAt: inProgress.expiresAt } : null,
      attempts: attempts.filter((a) => a.status !== "in_progress").map(summary),
    });
  });

  router.post("/:topicId/start", async (req, res) => {
    const exam = getExam(req.params.topicId);
    await expireStale({ user: req.user._id, topicId: exam.topicId });

    // Resume an unfinished attempt instead of starting a second one (e.g. after a refresh).
    let attempt = await ExamAttempt.findOne({ user: req.user._id, topicId: exam.topicId, status: "in_progress" });
    const resumed = Boolean(attempt);
    if (!attempt) {
      const startedAt = new Date();
      attempt = await ExamAttempt.create({
        user: req.user._id,
        topicId: exam.topicId,
        startedAt,
        expiresAt: new Date(startedAt.getTime() + exam.durationMinutes * 60 * 1000),
        paper: buildPaper(exam),
      });
    }

    res.status(resumed ? 200 : 201).json({
      attemptId: attempt._id.toString(),
      resumed,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      serverTime: new Date(),
      exam: examInfo(exam),
      questions: publicPaper(exam, attempt.paper),
    });
  });

  return router;
}
