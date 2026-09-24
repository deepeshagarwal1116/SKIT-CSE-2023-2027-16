import { Router } from "express";
import { z } from "zod";
import { UserProgress } from "../models/UserProgress.js";
import { parse } from "../utils/httpError.js";

const progressItem = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.undefined(),
]);

const progressSchema = z.object({
  starred: z.array(progressItem).default([]),
  quizScore: z.coerce.number().int().nonnegative().default(0),
  completedQuizzes: z.array(progressItem).default([]),
});

const sanitizeList = (value) => {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const items = [];

  for (const item of value) {
    if (item === undefined || item === null) continue;
    const text = String(item).trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    items.push(text);
  }

  return items;
};

export function normalizeProgressInput(raw = {}) {
  const safe = raw && typeof raw === "object" ? raw : {};
  const quizScore = Number(safe.quizScore);

  return {
    starred: sanitizeList(safe.starred),
    quizScore: Number.isFinite(quizScore) && quizScore > 0 ? Math.floor(quizScore) : 0,
    completedQuizzes: sanitizeList(safe.completedQuizzes),
  };
}

export function progressRouter(_config, requireAuthMw) {
  const router = Router();

  router.get("/", requireAuthMw, async (req, res) => {
    const record = await UserProgress.findOne({ user: req.user._id }).lean();
    res.json({ progress: normalizeProgressInput(record ?? {}) });
  });

  router.put("/", requireAuthMw, async (req, res) => {
    const payload = normalizeProgressInput(parse(progressSchema, req.body));

    const progress = await UserProgress.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        ...payload,
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    );

    res.json({ progress: normalizeProgressInput(progress ?? {}) });
  });

  return router;
}
