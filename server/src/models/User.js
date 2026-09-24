import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    // "student" is the default. Promote people with: npm run set-role -- someone@example.com teacher
    role: { type: String, enum: ["student", "teacher", "admin"], default: "student" },
    // Bumped when the password changes, which signs the person out everywhere.
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: { type: Date, default: null },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    lastLoginAt: this.lastLoginAt ? this.lastLoginAt.toISOString() : null,
    createdAt: this.createdAt ? this.createdAt.toISOString() : null,
  };
};

export const User = mongoose.models.User || mongoose.model("User", userSchema);
