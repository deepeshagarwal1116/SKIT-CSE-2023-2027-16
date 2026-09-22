import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { AuthShell, Field, PasswordField, SubmitButton, linkButton } from "./AuthShell";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const COPY = {
  login: { title: "Welcome back", hint: "Log in to open your dashboard.", submit: "Log in" },
  signup: { title: "Create your account", hint: "Sign up to open the visualizer.", submit: "Create account" },
  forgot: { title: "Reset your password", hint: "We will email you a link to choose a new one.", submit: "Send reset link" },
};

export default function AuthPage() {
  const { signIn, signUp, forgotPassword } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const copy = COPY[mode];

  const switchMode = (next) => {
    setMode(next);
    setPassword("");
    setError("");
    setNotice("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanEmail = email.trim().toLowerCase();
    if (mode === "signup" && !name.trim()) return setError("Enter your name.");
    if (!EMAIL_RE.test(cleanEmail)) return setError("Enter a valid email address.");
    if (mode !== "forgot") {
      if (!password) return setError("Enter your password.");
      if (mode === "signup" && password.length < 8) {
        return setError("Use at least 8 characters for your password.");
      }
    }

    setBusy(true);
    try {
      if (mode === "login") {
        await signIn({ email: cleanEmail, password });
      } else if (mode === "signup") {
        await signUp({ name: name.trim(), email: cleanEmail, password });
      } else {
        await forgotPassword(cleanEmail);
        setNotice("If an account exists for that email, a reset link is on its way.");
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      {mode !== "forgot" && (
        <div className="mb-6 flex gap-6 border-b border-slate-800" role="tablist" aria-label="Account">
          {[
            ["login", "Log in"],
            ["signup", "Sign up"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => switchMode(key)}
              className={`-mb-px border-b-2 pb-2 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                mode === key
                  ? "border-blue-400 text-slate-100"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} noValidate>
        <h2 className="text-2xl font-bold text-slate-100">{copy.title}</h2>
        <p className="mb-6 mt-1 text-slate-400">{copy.hint}</p>

        {mode === "signup" && (
          <Field
            id="name"
            label="Name"
            autoComplete="name"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <Field
          id="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {mode !== "forgot" && (
          <PasswordField
            id="password"
            label="Password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}

        {mode === "login" && (
          <div className="-mt-1 mb-4 text-right text-sm">
            <button type="button" className={linkButton} onClick={() => switchMode("forgot")}>
              Forgot password?
            </button>
          </div>
        )}

        <p role="alert" className="min-h-[1.5rem] text-sm text-rose-400">
          {error}
        </p>
        {notice && (
          <p role="status" className="mb-3 text-sm text-emerald-400">
            {notice}
          </p>
        )}

        <SubmitButton busy={busy}>{copy.submit}</SubmitButton>

        <p className="mt-5 text-sm text-slate-400">
          {mode === "login" && (
            <>
              New here?{" "}
              <button type="button" className={linkButton} onClick={() => switchMode("signup")}>
                Create an account
              </button>
            </>
          )}
          {mode === "signup" && (
            <>
              Already have an account?{" "}
              <button type="button" className={linkButton} onClick={() => switchMode("login")}>
                Log in
              </button>
            </>
          )}
          {mode === "forgot" && (
            <button type="button" className={linkButton} onClick={() => switchMode("login")}>
              Back to log in
            </button>
          )}
        </p>
      </form>
    </AuthShell>
  );
}
