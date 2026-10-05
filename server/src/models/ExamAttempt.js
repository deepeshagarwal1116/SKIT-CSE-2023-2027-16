import mongoose from "mongoose";

// One sitting of a topic exam. The paper (question order and option order) is stored so the
// attempt can be resumed after a refresh and reviewed later exactly as it was shown.
const paperSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    optionOrder: { type: [Number], required: true }, // optionOrder[i] = original index shown at position i
  },
  { _id: false }
);

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    selectedOption: { type: Number, default: null }, // original option index; null when unanswered
    correctOption: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const examAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    topicId: { type: String, required: true, trim: true },
    // in_progress -> submitted, or -> expired when the time ran out without a submission
    status: { type: String, enum: ["in_progress", "submitted", "expired"], default: "in_progress" },
    startedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    finishedAt: { type: Date, default: null },
    paper: { type: [paperSchema], default: [] },
    answers: { type: [answerSchema], default: [] },
    totalQuestions: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
    score: { type: Number, default: 0, min: 0, max: 100 }, // percentage
    timeTakenSeconds: { type: Number, default: null },
  },
  { timestamps: true }
);

examAttemptSchema.index({ user: 1, topicId: 1, startedAt: -1 });
examAttemptSchema.index({ user: 1, status: 1 });

export const ExamAttempt = mongoose.models.ExamAttempt || mongoose.model("ExamAttempt", examAttemptSchema);
