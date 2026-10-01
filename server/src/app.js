import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import { authRouter } from "./routes/auth.js";
import { profileRouter } from "./routes/profile.js";
import { progressRouter } from "./routes/progress.js";
import { submissionRouter } from "./routes/submissions.js";
import { quizRouter } from "./routes/quizzes.js";
import { analyticsRouter } from "./routes/analytics.js";
import { translateRouter } from "./routes/translate.js";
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

  // Auth & user: signup, login, forgot/reset password, /me, profile
  app.use("/api/auth", authRouter(config, mailer, auth));
  app.use("/api/profile", profileRouter(config, auth));
  // Bookmarks and legacy quiz points synced from the browser (see src/features/progress/cloudSync.js)
  app.use("/api/progress", progressRouter(config, auth));
  // Quizzes: question banks live in src/content/quizzes
  app.use("/api/quizzes", quizRouter(auth));
  // Learning progress computed from quiz attempts
  app.use("/api/analytics", analyticsRouter(auth));
  // English -> Indian language translation for narration, via the local /translator service
  app.use("/api/translate", translateRouter(config, auth));
  // Practice submissions with streak and heatmap stats (no frontend yet)
  app.use("/api/submissions", submissionRouter(auth));

  app.use(notFound);
  app.use(errorHandler(config));

  return app;
}
