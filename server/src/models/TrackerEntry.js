import mongoose from "mongoose";

export const TRACKER_STATUSES = ["todo", "in_progress", "solved", "revisit"];

// One row per student per problem on a tracker sheet, for example the sheet
// "strivers-a2z" and the problem "two-sum". The list of problems itself lives in the
// frontend catalog; the database only stores each student's status and notes.
const trackerEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sheetId: { type: String, required: true, maxlength: 100 },
    problemId: { type: String, required: true, maxlength: 100 },
    status: { type: String, enum: TRACKER_STATUSES, default: "todo" },
    notes: { type: String, default: "", maxlength: 2000 },
    solvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

trackerEntrySchema.index({ user: 1, sheetId: 1, problemId: 1 }, { unique: true });
trackerEntrySchema.index({ sheetId: 1, status: 1 });

export const TrackerEntry =
  mongoose.models.TrackerEntry || mongoose.model("TrackerEntry", trackerEntrySchema);
