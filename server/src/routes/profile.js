import { Router } from "express";
import { z } from "zod";
import { User } from "../models/User.js";
import { parse } from "../utils/httpError.js";

const profileUpdateSchema = z.object({
  name: z
    .string({ required_error: "Enter your name." })
    .trim()
    .min(1, "Enter your name.")
    .max(60, "Use 60 characters or fewer for your name."),
});

export function sanitizeProfileInput(raw) {
  if (!raw || typeof raw !== "object") return { name: "" };
  const name = typeof raw.name === "string" ? raw.name.trim() : "";

  return {
    name: name.slice(0, 60),
  };
}

export function profileRouter(_config, requireAuthMw) {
  const router = Router();

  router.get("/", requireAuthMw, async (req, res) => {
    const user = await User.findById(req.user._id).lean();
    res.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt).toISOString() : null,
        createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
      },
    });
  });

  router.put("/", requireAuthMw, async (req, res) => {
    const { name } = parse(profileUpdateSchema, sanitizeProfileInput(req.body));

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true }
    );

    res.json({ user: user.toPublic() });
  });

  return router;
}
