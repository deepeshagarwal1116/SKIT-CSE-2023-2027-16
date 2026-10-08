import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { askTutor } from "../services/chatService.js";
import { parse } from "../utils/httpError.js";

// AI tutor chat, answered by Google Gemini (free tier). The API key stays on the server.
//
// POST /api/chat
//   { message, history?: [{ role: "user"|"assistant", content }], context?: { algorithmTitle,
//     topicTitle, currentStep, totalSteps, explanation, detail, codeLine } }
//   -> { reply }
//
// Signed-in users only, and limited per user so the free quota is shared fairly.

const text = (max) => z.string().trim().max(max);

const chatSchema = z.object({
  message: text(600).min(1, "Type a question first."),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: text(1500).min(1) }))
    .max(6)
    .optional(),
  context: z
    .object({
      algorithmTitle: text(80).optional(),
      topicTitle: text(80).optional(),
      currentStep: z.number().int().min(0).max(100000).optional(),
      totalSteps: z.number().int().min(0).max(100000).optional(),
      explanation: text(400).optional(),
      detail: text(200).optional(),
      codeLine: text(200).optional(),
    })
    .optional(),
});

export function chatRouter(config, requireAuthMw, { fetchImpl = fetch, wait } = {}) {
  const router = Router();
  router.use(requireAuthMw);
  router.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: config.chatRateLimitPerMinute ?? 12,
      keyGenerator: (req) => String(req.user?._id ?? "anonymous"),
      validate: { keyGeneratorIpFallback: false },
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { error: "You are asking too fast. Wait a few seconds and try again." },
    })
  );

  router.get("/status", (_req, res) => res.json({ available: Boolean(config.geminiApiKey) }));

  router.post("/", async (req, res) => {
    const input = parse(chatSchema, req.body);
    const reply = await askTutor(config, input, { fetchImpl, wait });
    res.json({ reply });
  });

  return router;
}
