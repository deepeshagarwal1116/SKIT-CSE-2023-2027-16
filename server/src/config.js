// Reads and validates environment variables. Takes `env` as a parameter so tests can pass their own.
export function loadConfig(env = process.env) {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Copy server/.env.example to server/.env and fill it in.");
  }
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    throw new Error(
      "JWT_SECRET must be at least 32 characters. Generate one with:\n" +
        "  node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
    );
  }

  const isProd = env.NODE_ENV === "production";
  const smtpPort = Number(env.SMTP_PORT) || 587;

  return {
    isProd,
    port: Number(env.PORT) || 5000,
    mongoUri: env.MONGODB_URI,
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN || "7d",
    // Browser origins allowed to call the API. The first one is used in password reset links.
    clientUrls: (env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((s) => s.trim().replace(/\/$/, ""))
      .filter(Boolean),
    // Number of reverse proxies in front of the app (Render, Railway and Vercel each add one).
    trustProxy: env.TRUST_PROXY !== undefined ? Number(env.TRUST_PROXY) : isProd ? 1 : 0,
    bcryptRounds: Number(env.BCRYPT_ROUNDS) || 12,
    authRateLimitMax: Number(env.AUTH_RATE_LIMIT_MAX) || 20,
    // Local IndicTrans2 service (see /translator). Optional: without it, narration stays in English.
    translatorUrl: (env.TRANSLATOR_URL || "http://127.0.0.1:8001").replace(/\/$/, ""),
    // AI tutor (Google Gemini free tier). Optional: without a key the chat button says it is not set up.
    geminiApiKey: env.GEMINI_API_KEY || "",
    // Main model: measured fastest on the free tier (about 1.5 s). Google retires named models
    // over time, so the fallback is the "-latest" alias, which always points at a current one.
    geminiModel: env.GEMINI_MODEL || "gemini-3.5-flash",
    geminiFallbackModel: env.GEMINI_FALLBACK_MODEL || "gemini-flash-latest",
    // Last resort when both of the above are overloaded (they can take 40 s or answer 503 at busy
    // times); the lite models still reply in about a second.
    geminiLiteModel: env.GEMINI_LITE_MODEL || "gemini-flash-lite-latest",
    chatRateLimitPerMinute: Number(env.CHAT_RATE_LIMIT_PER_MINUTE) || 12,
    smtp: env.SMTP_HOST
      ? {
          host: env.SMTP_HOST,
          port: smtpPort,
          secure: smtpPort === 465,
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
          from: env.MAIL_FROM || env.SMTP_USER,
        }
      : null,
  };
}
