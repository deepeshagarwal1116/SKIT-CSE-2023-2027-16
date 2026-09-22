import { Router } from "express";
import { z } from "zod";
import { TrackerEntry, TRACKER_STATUSES } from "../models/TrackerEntry.js";
import { User } from "../models/User.js";
import { requireRole } from "../middleware/auth.js";
import { parse } from "../utils/httpError.js";

const slug = z.string().regex(/^[A-Za-z0-9._:-]{1,100}$/, "Invalid sheet or problem id.");
const entrySchema = z
  .object({
    status: z.enum(TRACKER_STATUSES).optional(),
    notes: z.string().max(2000, "Notes can be up to 2000 characters.").optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, "Send a status or notes to save.");

const dto = (e) => ({
  problemId: e.problemId,
  status: e.status,
  notes: e.notes,
  solvedAt: e.solvedAt,
  updatedAt: e.updatedAt,
});

export function trackerRouter() {
  const router = Router();

  // The signed-in student's rows for one sheet, plus counts.
  router.get("/:sheetId", async (req, res) => {
    const sheetId = parse(slug, req.params.sheetId);
    const entries = await TrackerEntry.find({ user: req.user._id, sheetId }).lean();
    const summary = { solved: 0, inProgress: 0, revisit: 0, todo: 0 };
    for (const e of entries) {
      if (e.status === "solved") summary.solved++;
      else if (e.status === "in_progress") summary.inProgress++;
      else if (e.status === "revisit") summary.revisit++;
      else summary.todo++;
    }
    res.json({ sheetId, summary, entries: entries.map(dto) });
  });

  // Create or update one problem's status and/or notes.
  router.put("/:sheetId/:problemId", async (req, res) => {
    const sheetId = parse(slug, req.params.sheetId);
    const problemId = parse(slug, req.params.problemId);
    const patch = parse(entrySchema, req.body);

    const key = { user: req.user._id, sheetId, problemId };
    const entry = (await TrackerEntry.findOne(key)) ?? new TrackerEntry(key);
    if (patch.notes !== undefined) entry.notes = patch.notes;
    if (patch.status !== undefined && patch.status !== entry.status) {
      entry.status = patch.status;
      entry.solvedAt = patch.status === "solved" ? new Date() : null;
    }
    try {
      await entry.save();
    } catch (err) {
      // Two requests created the same row at once; the other one won, so apply ours on top of it.
      if (err.code !== 11000) throw err;
      const existing = await TrackerEntry.findOne(key);
      if (patch.notes !== undefined) existing.notes = patch.notes;
      if (patch.status !== undefined && patch.status !== existing.status) {
        existing.status = patch.status;
        existing.solvedAt = patch.status === "solved" ? new Date() : null;
      }
      await existing.save();
      return res.json({ entry: dto(existing) });
    }
    res.json({ entry: dto(entry) });
  });

  router.delete("/:sheetId/:problemId", async (req, res) => {
    const sheetId = parse(slug, req.params.sheetId);
    const problemId = parse(slug, req.params.problemId);
    await TrackerEntry.deleteOne({ user: req.user._id, sheetId, problemId });
    res.status(204).end();
  });

  // Teachers and admins: every student with their counts for one sheet.
  router.get("/:sheetId/students", requireRole("teacher", "admin"), async (req, res) => {
    const sheetId = parse(slug, req.params.sheetId);
    const [students, entries] = await Promise.all([
      User.find({ role: "student" }).select("name email createdAt").limit(2000).lean(),
      TrackerEntry.find({ sheetId }).select("user status updatedAt").lean(),
    ]);

    const byUser = new Map();
    for (const e of entries) {
      const k = String(e.user);
      const row = byUser.get(k) ?? { solved: 0, inProgress: 0, revisit: 0, lastActivity: null };
      if (e.status === "solved") row.solved++;
      else if (e.status === "in_progress") row.inProgress++;
      else if (e.status === "revisit") row.revisit++;
      if (!row.lastActivity || e.updatedAt > row.lastActivity) row.lastActivity = e.updatedAt;
      byUser.set(k, row);
    }

    const roster = students
      .map((s) => ({
        id: String(s._id),
        name: s.name,
        email: s.email,
        ...(byUser.get(String(s._id)) ?? { solved: 0, inProgress: 0, revisit: 0, lastActivity: null }),
      }))
      .sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name));

    res.json({ sheetId, students: roster });
  });

  return router;
}
