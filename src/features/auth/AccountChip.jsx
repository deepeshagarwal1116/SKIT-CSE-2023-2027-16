import React, { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "./AuthContext";

export default function AccountChip() {
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);

  const name = user?.name || user?.email || "Account";
  const initial = name.trim()[0]?.toUpperCase() || "?";

  const handleLogout = async () => {
    setBusy(true);
    try {
      await signOut();
    } catch (e) {
      console.warn("[auth] sign out failed:", e);
      setBusy(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={busy}
      title={user?.email ? `Signed in as ${user.email}` : "Log out"}
      aria-label={`Log out ${name}`}
      className="group px-3 py-1.5 bg-gradient-to-r from-rose-500/15 to-orange-500/15 rounded-xl border border-rose-500/40 hover:shadow-lg hover:shadow-rose-500/20 transition-all duration-300 cursor-pointer disabled:opacity-60"
    >
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-blue-400 to-purple-500 text-sm font-bold text-slate-950">
          {initial}
        </span>
        <LogOut className="h-4 w-4 text-rose-400" />
        <span className="hidden text-sm font-semibold text-gray-200 sm:inline">Log out</span>
      </div>
    </button>
  );
}
