import { api } from "../../shared/api/client";
import { mergeProgress } from "./progressMerge";

// The app keeps user progress in localStorage. This module mirrors it to the server
// (MongoDB) so it follows the account across devices.
export const STORAGE_KEYS = {
  starred: "algoVisualizerStarred",
  quizScore: "dsa_quiz_score",
  completed: "dsa_completed_quizzes",
  owner: "algoVisualizerOwner", // id of the account this browser data belongs to
};

let currentUserId = null; // who is logged in right now
let syncedUserId = null; // whose data we have successfully pulled
let timer = null;

const parseList = (raw) => {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export const readLocalProgress = () => ({
  starred: parseList(localStorage.getItem(STORAGE_KEYS.starred)),
  quizScore: parseInt(localStorage.getItem(STORAGE_KEYS.quizScore) || "0", 10) || 0,
  completedQuizzes: parseList(localStorage.getItem(STORAGE_KEYS.completed)),
});

function writeLocalProgress(p) {
  localStorage.setItem(STORAGE_KEYS.starred, JSON.stringify(p.starred));
  localStorage.setItem(STORAGE_KEYS.quizScore, String(p.quizScore));
  localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(p.completedQuizzes));
}

async function pushProgress(p) {
  try {
    await api("/api/progress", { method: "PUT", body: p });
  } catch (e) {
    console.warn("[sync] could not save progress:", e.message);
  }
}

export function setCloudUser(userId) {
  currentUserId = userId;
  if (!userId) {
    syncedUserId = null;
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }
}

/** Load the user's saved progress into localStorage. Call once after login. */
export async function pullAndMerge(userId) {
  let remote;
  try {
    ({ progress: remote } = await api("/api/progress"));
  } catch (e) {
    console.warn("[sync] could not load progress:", e.message);
    return; // stay local-only rather than overwrite the saved copy with less data
  }

  const owner = localStorage.getItem(STORAGE_KEYS.owner);
  const merged = mergeProgress(readLocalProgress(), remote, owner, userId);
  writeLocalProgress(merged);
  localStorage.setItem(STORAGE_KEYS.owner, userId);
  syncedUserId = userId;

  // When the saved copy "won" it is already correct; otherwise save the merge.
  if (owner !== userId) await pushProgress(merged);
}

/** Call after any change to starred problems or quiz progress. Debounced. */
export function scheduleCloudPush() {
  if (!currentUserId || syncedUserId !== currentUserId) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    pushProgress(readLocalProgress());
  }, 800);
}

/** Send any pending change immediately (used right before logging out). */
export async function flushCloudPush() {
  if (!timer) return;
  clearTimeout(timer);
  timer = null;
  if (currentUserId && syncedUserId === currentUserId) {
    await pushProgress(readLocalProgress());
  }
}

/** Remove this account's data from the browser so the next user starts clean. */
export function clearLocalUserData() {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
}
