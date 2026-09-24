import crypto from "node:crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { User } from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { HttpError, parse } from "../utils/httpError.js";

const email = z
  .string({ required_error: "Enter your email address." })
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(254);

// bcrypt only uses the first 72 bytes, so refuse anything longer instead of silently cutting it.
const newPassword = z
  .string({ required_error: "Enter your password." })
  .min(8, "Use at least 8 characters for your password.")
  .refine((p) => Buffer.byteLength(p) <= 72, "Use 72 bytes or fewer for your password.");

const signupSchema = z.object({
  name: z.string({ required_error: "Enter your name." }).trim().min(1, "Enter your name.").max(60, "Use 60 characters or fewer for your name."),
  email,
  password: newPassword,
});
const loginSchema = z.object({
  email,
  password: z.string({ required_error: "Enter your password." }).min(1, "Enter your password.").max(200),
});
const forgotSchema = z.object({ email });
const resetSchema = z.object({
  token: z.string().min(20, "This reset link is invalid.").max(200),
  password: newPassword,
});

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const RESET_MINUTES = 30;

export function authRouter(config, mailer, requireAuthMw) {
  const router = Router();
  // Slows down password guessing and reset-email spam.
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: config.authRateLimitMax,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many attempts. Wait a few minutes and try again." },
  });
  // Compared against when the email is unknown, so timing does not reveal which emails exist.
  const dummyHash = bcrypt.hashSync(crypto.randomBytes(16).toString("hex"), config.bcryptRounds);

  const session = (user) => ({ token: signToken(config, user), user: user.toPublic() });

  router.post("/signup", limiter, async (req, res) => {
    const { name, email: address, password } = parse(signupSchema, req.body);
    if (await User.exists({ email: address })) {
      throw new HttpError(409, "An account with this email already exists. Log in instead.");
    }
    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    const user = await User.create({ name, email: address, passwordHash });
    res.status(201).json(session(user));
  });

  router.post("/login", limiter, async (req, res) => {
    const { email: address, password } = parse(loginSchema, req.body);
    const user = await User.findOne({ email: address }).select("+passwordHash");
    const ok = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
    if (!user || !ok) throw new HttpError(401, "Email or password is incorrect.");

    user.lastLoginAt = new Date();
    await user.save();

    res.json(session(user));
  });

  router.get("/me", requireAuthMw, (req, res) => {
    res.json({ user: req.user.toPublic() });
  });

  // Always answers the same way, so it cannot be used to find out who has an account.
  router.post("/forgot", limiter, async (req, res) => {
    const { email: address } = parse(forgotSchema, req.body);
    const user = await User.findOne({ email: address });
    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      await User.updateOne(
        { _id: user._id },
        {
          resetTokenHash: sha256(token),
          resetTokenExpires: new Date(Date.now() + RESET_MINUTES * 60 * 1000),
        }
      );
      const link = `${config.clientUrls[0]}/?reset=${token}`;
      mailer.sendPasswordReset(user.email, link).catch((e) => console.error("[mail] failed:", e.message));
    }
    res.json({ message: "If an account exists for that email, a reset link is on its way." });
  });

  router.post("/reset", limiter, async (req, res) => {
    const { token, password } = parse(resetSchema, req.body);
    const user = await User.findOne({
      resetTokenHash: sha256(token),
      resetTokenExpires: { $gt: new Date() },
    }).select("+resetTokenHash +resetTokenExpires");
    if (!user) throw new HttpError(400, "This reset link is invalid or has expired. Request a new one.");

    user.passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    user.tokenVersion += 1; // signs out every other device
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    res.json(session(user));
  });

  return router;
}
