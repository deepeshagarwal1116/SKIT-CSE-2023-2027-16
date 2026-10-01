import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken, clearToken, setUnauthorizedHandler } from "../../shared/api/client";
import { pullAndMerge, setCloudUser, flushCloudPush, clearLocalUserData } from "../progress/cloudSync";

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { id, name, email, role }
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  const [synced, setSynced] = useState(false); // saved progress loaded for this user
  // Set when the person opened the link from a password reset email (?reset=...).
  const [resetToken, setResetToken] = useState(() => new URLSearchParams(window.location.search).get("reset"));

  // 1. Restore the session from a saved token.
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    if (!getToken()) return () => setUnauthorizedHandler(null);

    let active = true;
    api("/api/auth/me")
      .then(({ user: me }) => active && setUser(me))
      .catch(() => {}) // a 401 already cleared the token
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      setUnauthorizedHandler(null);
    };
  }, []);

  // 2. When a user logs in, load their saved progress before showing the app.
  const userId = user?.id;
  useEffect(() => {
    setCloudUser(userId ?? null);
    if (!userId) {
      setSynced(false);
      return;
    }
    let cancelled = false;
    setSynced(false);
    pullAndMerge(userId)
      .catch((e) => console.warn("[sync]", e))
      .finally(() => {
        if (!cancelled) setSynced(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const value = useMemo(() => {
    const startSession = ({ token, user: me }) => {
      setToken(token);
      setUser(me);
    };
    const leaveResetLink = () => {
      setResetToken(null);
      window.history.replaceState({}, "", window.location.pathname);
    };

    return {
      loading,
      user,
      synced,
      resetToken,

      async signUp({ name, email, password }) {
        startSession(await api("/api/auth/signup", { method: "POST", body: { name, email, password }, auth: false }));
      },

      async signIn({ email, password }) {
        startSession(await api("/api/auth/login", { method: "POST", body: { email, password }, auth: false }));
      },

      async signOut() {
        await flushCloudPush();
        setCloudUser(null);
        clearLocalUserData();
        clearToken();
        setUser(null);
      },

      async forgotPassword(email) {
        await api("/api/auth/forgot", { method: "POST", body: { email }, auth: false });
      },

      async resetPassword(password) {
        startSession(await api("/api/auth/reset", { method: "POST", body: { token: resetToken, password }, auth: false }));
        leaveResetLink();
      },

      leaveResetLink,
    };
  }, [loading, user, synced, resetToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
