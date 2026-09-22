// Pure helpers for reconciling progress stored in this browser (localStorage)
// with progress stored in the database. Kept free of imports so it is easy to test.

export const EMPTY_PROGRESS = Object.freeze({
  starred: [],
  quizScore: 0,
  completedQuizzes: [],
});

export const union = (a = [], b = []) => [...new Set([...a, ...b])];

export function normalizeProgress(raw) {
  return {
    starred: Array.isArray(raw?.starred) ? raw.starred : [],
    quizScore: Math.max(0, Number(raw?.quizScore) || 0),
    completedQuizzes: Array.isArray(raw?.completedQuizzes) ? raw.completedQuizzes : [],
  };
}

/**
 * Decide what progress a browser should hold right after `userId` logs in.
 *
 * @param local   progress currently in localStorage
 * @param remote  the user's saved progress from the server, or null
 * @param owner   id of the account that last synced this browser, or null if never
 * @param userId  the account that just logged in
 */
export function mergeProgress(local, remote, owner, userId) {
  const cloud = remote ? normalizeProgress(remote) : null;

  // Leftovers from a different account: never leak them into this one.
  if (owner && owner !== userId) return cloud || { ...EMPTY_PROGRESS };

  // Nothing saved yet: keep whatever this browser has.
  if (!cloud) return local;

  // Same account as last time: the server is the source of truth, so a
  // star removed on another device stays removed.
  if (owner === userId) return cloud;

  // First login on this browser: adopt progress made before signing up.
  return {
    starred: union(local.starred, cloud.starred),
    quizScore: Math.max(local.quizScore, cloud.quizScore),
    completedQuizzes: union(local.completedQuizzes, cloud.completedQuizzes),
  };
}
