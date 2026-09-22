import { HttpError } from "../utils/httpError.js";

export const notFound = (_req, res) => res.status(404).json({ error: "Not found." });

// Express only treats a function as an error handler when it has four parameters, so keep `_next`.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (config) => (err, _req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON." });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request is too large." });
  if (err.name === "ValidationError") {
    const first = Object.values(err.errors || {})[0];
    return res.status(400).json({ error: first?.message || "Invalid data." });
  }
  if (err.code === 11000) return res.status(409).json({ error: "That already exists." });

  console.error("[error]", config.isProd ? err.message : err);
  res.status(500).json({ error: "Something went wrong on the server. Try again." });
};
