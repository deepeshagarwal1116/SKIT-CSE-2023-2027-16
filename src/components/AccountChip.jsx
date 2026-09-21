import React, { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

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
      className="group px-6 py-3 bg-gradient-to-r from-rose-500/15 to-orange-500/15 rounded-2xl border border-rose-500/40 backdrop-blur-sm hover:scale-110 hover:shadow-lg hover:shadow-rose-500/20 transition-all duration-300 cursor-pointer disabled:opacity-60"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-blue-400 to-purple-500 text-sm font-bold text-slate-950">
          {initial}
        </span>
        <LogOut className="h-5 w-5 text-rose-400" />
        <span className="text-base font-semibold text-gray-200">Log out</span>
      </div>
    </button>
  );
}
