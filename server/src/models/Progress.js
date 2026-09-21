import mongoose from "mongoose";

// What the app used to keep only in localStorage: starred problems and quiz progress.
const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    starred: { type: [String], default: [] },
    quizScore: { type: Number, default: 0, min: 0 },
    // Quiz ids are numbers in the current app, so keep whatever type was sent.
    completedQuizzes: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

export const Progress = mongoose.models.Progress || mongoose.model("Progress", progressSchema);
