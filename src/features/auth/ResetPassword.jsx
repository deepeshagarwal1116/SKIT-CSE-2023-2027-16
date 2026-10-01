import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { AuthShell, PasswordField, SubmitButton, linkButton } from "./AuthShell";

export default function ResetPassword() {
  const { resetPassword, leaveResetLink } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    if (password !== confirm) return setError("The two passwords do not match.");
    setBusy(true);
    try {
      await resetPassword(password); // on success the gate opens the app
    } catch (err) {
      setError(err?.message || "Could not update your password. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <form onSubmit={submit} noValidate>
        <h2 className="text-2xl font-bold text-slate-100">Choose a new password</h2>
        <p className="mb-6 mt-1 text-slate-400">You will stay logged in after saving it.</p>
        <PasswordField
          id="new-password"
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <p role="alert" className="min-h-[1.5rem] text-sm text-rose-400">
          {error}
        </p>
        <SubmitButton busy={busy}>Save password</SubmitButton>
        <p className="mt-5 text-sm text-slate-400">
          <button type="button" className={linkButton} onClick={leaveResetLink}>
            Back to log in
          </button>
        </p>
      </form>
    </AuthShell>
  );
}
