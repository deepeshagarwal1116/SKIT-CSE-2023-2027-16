import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

export function signToken(config, user) {
  return jwt.sign({ sub: user.id, v: user.tokenVersion }, config.jwtSecret, {
    algorithm: "HS256",
    expiresIn: config.jwtExpiresIn,
  });
}

/** Requires `Authorization: Bearer <token>` and loads the user into req.user. */
export const requireAuth = (config) => async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Log in to continue.");

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw new HttpError(401, "Your session has expired. Log in again.");
  }

  if (!mongoose.isValidObjectId(payload.sub)) throw new HttpError(401, "Log in to continue.");
  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.v) {
    throw new HttpError(401, "Your session has expired. Log in again.");
  }
  req.user = user;
  next();
};

export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) throw new HttpError(403, "You do not have access to this.");
    next();
  };
