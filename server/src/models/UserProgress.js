import mongoose from "mongoose";

const userProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    starred: {
      type: [String],
      default: [],
    },
    quizScore: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedQuizzes: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export const UserProgress =
  mongoose.models.UserProgress || mongoose.model("UserProgress", userProgressSchema);
