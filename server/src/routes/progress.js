import { Router } from "express";
import { z } from "zod";
import { Progress } from "../models/Progress.js";
import { parse } from "../utils/httpError.js";

const id = z.string().max(100);
const putSchema = z.object({
  starred: z.array(id).max(5000),
  quizScore: z.number().int().min(0).max(10_000_000),
  completedQuizzes: z.array(z.union([id, z.number().finite()])).max(5000),
});

const dto = (p) => ({
  starred: p?.starred ?? [],
  quizScore: p?.quizScore ?? 0,
  completedQuizzes: p?.completedQuizzes ?? [],
});

export function progressRouter() {
  const router = Router();

  router.get("/", async (req, res) => {
    const p = await Progress.findOne({ user: req.user._id }).lean();
    res.json({ progress: dto(p) });
  });

  // Replaces the saved progress with what the browser sends. The browser merges before it sends.
  router.put("/", async (req, res) => {
    const body = parse(putSchema, req.body);
    const update = {
      starred: [...new Set(body.starred)],
      quizScore: body.quizScore,
      completedQuizzes: [...new Set(body.completedQuizzes)],
    };
    const p = await Progress.findOneAndUpdate({ user: req.user._id }, { $set: update }, {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
      runValidators: true,
    }).lean();
    res.json({ progress: dto(p) });
  });

  return router;
}
