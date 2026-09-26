import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    // The authenticated user who made the submission
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Program/sheet this problem belongs to
    programId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    // Stable problem identifier
    problemId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    // Result of the submission
    status: {
      type: String,
      enum: [
        "accepted",
        "wrong_answer",
        "runtime_error",
        "compile_error",
      ],
      required: true,
    },

    // When the submission happened
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Useful for fetching a user's submissions efficiently
submissionSchema.index({
  userId: 1,
  submittedAt: -1,
});

// Useful when checking submissions for a particular problem
submissionSchema.index({
  userId: 1,
  problemId: 1,
  submittedAt: -1,
});

export const Submission =
  mongoose.models.Submission ||
  mongoose.model("Submission", submissionSchema);