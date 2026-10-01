import mongoose from "mongoose";

// One finished quiz. Progress and analytics are computed from these documents, so a
// learner's progress reflects what they answered correctly, not which pages they opened.
const answerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    selectedIndex: { type: Number, default: null }, // null when skipped
    correctIndex: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quizId: { type: String, required: true, trim: true }, // a topic or algorithm id from src/features/topics/curriculum.js
    answers: { type: [answerSchema], default: [] },
    totalQuestions: { type: Number, required: true, min: 1 },
    correctCount: { type: Number, required: true, min: 0 },
    incorrectCount: { type: Number, required: true, min: 0 },
    score: { type: Number, required: true, min: 0, max: 100 }, // percentage
  },
  { timestamps: true } // createdAt is when the attempt was submitted
);

quizAttemptSchema.index({ user: 1, quizId: 1, createdAt: -1 });
quizAttemptSchema.index({ user: 1, createdAt: -1 });

export const QuizAttempt = mongoose.models.QuizAttempt || mongoose.model("QuizAttempt", quizAttemptSchema);
