import express from "express";
import mongoose from "mongoose";
import { Submission } from "../models/Submission.js";

const router = express.Router();

const VALID_STATUSES = new Set([
  "accepted",
  "wrong_answer",
  "runtime_error",
  "compile_error",
]);

/*
 * Convert a Date into a YYYY-MM-DD key.
 *
 * For the prototype we use UTC.
 * Later we can make this user-timezone aware.
 */
function dateKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

function addDays(dateString, amount) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return dateKey(date);
}

/*
 * Calculate current and longest streak from active dates.
 */
function calculateStreak(activeDates) {
  if (!activeDates.length) {
    return {
      currentStreak: 0,
      longestStreak: 0,
    };
  }

  const dates = [...new Set(activeDates)].sort();

  const dateSet = new Set(dates);

  let longestStreak = 0;
  let currentRun = 0;

  for (let i = 0; i < dates.length; i++) {
    if (i === 0 || dates[i] === addDays(dates[i - 1], 1)) {
      currentRun += 1;
    } else {
      currentRun = 1;
    }

    longestStreak = Math.max(longestStreak, currentRun);
  }

  /*
   * Current streak is the consecutive run ending today.
   * If there was no activity today, we also allow yesterday
   * to represent the current streak.
   */
  const today = dateKey(new Date());
  const yesterday = addDays(today, -1);

  let currentStreak = 0;

  let cursor;

  if (dateSet.has(today)) {
    cursor = today;
  } else if (dateSet.has(yesterday)) {
    cursor = yesterday;
  } else {
    cursor = null;
  }

  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    currentStreak,
    longestStreak,
  };
}

/*
 * POST /api/submissions
 *
 * Creates one submission for the logged-in user.
 *
 * Body:
 * {
 *   "programId": "strivers-dsa",
 *   "problemId": "two-sum",
 *   "status": "accepted"
 * }
 */
router.post("/", async (req, res, next) => {
  try {
    const { programId, problemId, status } = req.body;

    if (!programId || typeof programId !== "string") {
      return res.status(400).json({
        error: "programId is required.",
      });
    }

    if (!problemId || typeof problemId !== "string") {
      return res.status(400).json({
        error: "problemId is required.",
      });
    }

    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({
        error:
          "Invalid status. Use accepted, wrong_answer, runtime_error, or compile_error.",
      });
    }

    const submission = await Submission.create({
      userId: req.user._id,
      programId: programId.trim(),
      problemId: problemId.trim(),
      status,
    });

    return res.status(201).json({
      submission: {
        id: submission._id.toString(),
        programId: submission.programId,
        problemId: submission.problemId,
        status: submission.status,
        submittedAt: submission.submittedAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

/*
 * GET /api/submissions
 *
 * Returns the logged-in user's recent submissions.
 *
 * Optional:
 * ?limit=50
 */
router.get("/", async (req, res, next) => {
  try {
    let limit = Number.parseInt(req.query.limit, 10);

    if (!Number.isFinite(limit) || limit <= 0) {
      limit = 50;
    }

    limit = Math.min(limit, 200);

    const submissions = await Submission.find({
      userId: req.user._id,
    })
      .sort({ submittedAt: -1 })
      .limit(limit)
      .lean();

    return res.json({
      submissions: submissions.map((submission) => ({
        id: submission._id.toString(),
        programId: submission.programId,
        problemId: submission.problemId,
        status: submission.status,
        submittedAt: submission.submittedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/*
 * GET /api/submissions/stats
 *
 * Returns:
 * - current streak
 * - longest streak
 * - total submissions
 * - total solved problems
 * - active days
 * - last 365 days of heatmap data
 */
router.get("/stats", async (req, res, next) => {
  try {
    const userId = req.user._id;

    /*
     * Get all dates on which the user made at least one submission.
     */
    const activeDateRows = await Submission.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$submittedAt",
              timezone: "UTC",
            },
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    const activeDates = activeDateRows.map((row) => row._id);

    const { currentStreak, longestStreak } =
      calculateStreak(activeDates);

    /*
     * Total submissions.
     */
    const totalSubmissions = await Submission.countDocuments({
      userId,
    });

    /*
     * A problem is considered solved when the user has
     * at least one accepted submission for that problem.
     */
    const solvedProblemIds = await Submission.distinct("problemId", {
      userId,
      status: "accepted",
    });

    /*
     * Daily heatmap for the previous 365 days.
     */
    const today = dateKey(new Date());
    const startDate = new Date(
      `${addDays(today, -364)}T00:00:00.000Z`
    );

    const heatmapRows = await Submission.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          submittedAt: {
            $gte: startDate,
          },
        },
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$submittedAt",
                timezone: "UTC",
              },
            },
            problemId: "$problemId",
          },
          submissions: {
            $sum: 1,
          },
          accepted: {
            $max: {
              $cond: [
                {
                  $eq: ["$status", "accepted"],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $group: {
          _id: "$_id.date",
          submissions: {
            $sum: "$submissions",
          },
          solved: {
            $sum: "$accepted",
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    /*
     * Convert aggregation result into a lookup map.
     */
    const heatmapMap = new Map(
      heatmapRows.map((row) => [
        row._id,
        {
          submissions: row.submissions,
          solved: row.solved,
        },
      ])
    );

    /*
     * Always return all 365 dates, including zero-activity days.
     * This makes the frontend heatmap much easier to render.
     */
    const heatmap = [];

    for (let i = 364; i >= 0; i--) {
      const date = addDays(today, -i);

      const data = heatmapMap.get(date);

      heatmap.push({
        date,
        submissions: data?.submissions || 0,
        solved: data?.solved || 0,
      });
    }

    return res.json({
      currentStreak,
      longestStreak,
      totalSubmissions,
      totalSolved: solvedProblemIds.length,
      activeDays: activeDates.length,
      heatmap,
    });
  } catch (err) {
    next(err);
  }
});

export const submissionRouter = (auth) => {
  const protectedRouter = express.Router();

  /*
   * Every submission endpoint requires login.
   */
  protectedRouter.use(auth);

  protectedRouter.use(router);

  return protectedRouter;
};