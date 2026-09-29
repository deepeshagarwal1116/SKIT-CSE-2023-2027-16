import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import { authRouter } from "./routes/auth.js";
import { profileRouter } from "./routes/profile.js";
import { progressRouter } from "./routes/progress.js";
import { submissionRouter } from "./routes/submissions.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/errors.js";

export function createApp(config, { mailer }) {
  const app = express();

  app.disable("x-powered-by");

  if (config.trustProxy) {
    app.set("trust proxy", config.trustProxy);
  }

  app.use(helmet());

  app.use(
    cors({
      origin: config.clientUrls,
      methods: ["GET", "POST", "PUT", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
      maxAge: 600,
    })
  );

  app.use(express.json({ limit: "100kb" }));

  app.use(
    "/api",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 600,
      standardHeaders: "draft-7",
      legacyHeaders: false,
    })
  );

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      db: mongoose.connection.readyState === 1,
    });
  });

  const auth = requireAuth(config);

  // Authentication routes:
  // signup, login, forgot/reset password, /me
  app.use("/api/auth", authRouter(config, mailer, auth));
  app.use("/api/profile", profileRouter(config, auth));
  app.use("/api/progress", progressRouter(config, auth));

  // Submission tracking:
  // POST /api/submissions
  // GET  /api/submissions
  // GET  /api/submissions/stats
  app.use("/api/submissions", submissionRouter(auth));

  app.use(notFound);
  app.use(errorHandler(config));

  return app;
}