import { Router } from "express";
import { z } from "zod";
import { Submission } from "../models/Submission.js";
import { PRACTICE_PROGRAM, problemExists, topicPractice, topicTotals, totalProblems } from "../services/practiceService.js";
import { addDays, calculateStreak, dateKey } from "../utils/activity.js";
import { HttpError, parse } from "../utils/httpError.js";

// Practice questions and "Solved" ticks. Questions live in src/content/practice. A tick is
// stored as an accepted Submission (program "algovisualizer"), so it reuses the submission
// history; unticking removes it. The learning streak is built from these ticks only.
//
// GET /api/practice                     totals per topic + ids you have solved
// GET /api/practice/stats               solved count, past-year calendar, active days, streaks
// GET /api/practice/:topicId            the topic's Important list and sections, with solved flags
// PUT /api/practice/problems/:problemId { solved: true | false }

const tickSchema = z.object({ solved: z.boolean({ required_error: "Send solved: true or false." }) });

const solvedIds = async (userId) =>
  new Set(await Submission.distinct("problemId", { userId, programId: PRACTICE_PROGRAM, status: "accepted" }));

export function practiceRouter(requireAuthMw) {
  const router = Router();
  router.use(requireAuthMw);

  router.get("/", async (req, res) => {
    res.json({ totalProblems: totalProblems(), topics: topicTotals(), solved: [...(await solvedIds(req.user._id))] });
  });

  router.get("/stats", async (req, res) => {
    const userId = req.user._id;
    const solved = await solvedIds(userId);
    const days = await Submission.aggregate([
      { $match: { userId, programId: PRACTICE_PROGRAM, status: "accepted" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$submittedAt", timezone: "UTC" } },
          problems: { $addToSet: "$problemId" },
        },
      },
    ]);
    const perDay = new Map(days.map((d) => [d._id, d.problems.length]));
    const today = dateKey(new Date());
    const calendar = [];
    for (let i = 364; i >= 0; i--) {
      const date = addDays(today, -i);
      calendar.push({ date, count: perDay.get(date) ?? 0 });
    }
    const { currentStreak, longestStreak } = calculateStreak([...perDay.keys()]);

    res.json({
      totalSolved: solved.size,
      totalProblems: totalProblems(),
      activity: {
        calendar,
        solvedInYear: calendar.reduce((n, d) => n + d.count, 0),
        activeDays: calendar.filter((d) => d.count > 0).length,
        currentStreak,
        maxStreak: longestStreak,
      },
    });
  });

  router.put("/problems/:problemId", async (req, res) => {
    const { problemId } = req.params;
    if (!problemExists(problemId)) throw new HttpError(404, "Unknown question.");
    const { solved } = parse(tickSchema, req.body);
    const key = { userId: req.user._id, programId: PRACTICE_PROGRAM, problemId, status: "accepted" };

    if (solved) {
      const tick = await Submission.findOneAndUpdate(
        key,
        { $setOnInsert: { ...key, submittedAt: new Date() } },
        { upsert: true, new: true }
      );
      return res.json({ problemId, solved: true, solvedAt: tick.submittedAt });
    }
    await Submission.deleteMany(key);
    res.json({ problemId, solved: false, solvedAt: null });
  });

  router.get("/:topicId", async (req, res) => {
    res.json(topicPractice(req.params.topicId, await solvedIds(req.user._id)));
  });

  return router;
}
