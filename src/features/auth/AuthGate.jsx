import React from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AuthPage from "./AuthPage";
import ResetPassword from "./ResetPassword";

const Spinner = ({ label }) => (
  <div
    role="status"
    className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-950 text-slate-300"
  >
    <Loader2 className="h-8 w-8 animate-spin text-blue-400" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

export default function AuthGate({ children }) {
  const { loading, user, synced, resetToken } = useAuth();

  if (loading) return <Spinner label="Loading…" />;
  if (resetToken) return <ResetPassword />;
  if (!user) return <AuthPage />;
  if (!synced) return <Spinner label="Loading your progress…" />;
  return children;
}
