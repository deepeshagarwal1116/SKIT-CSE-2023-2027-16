// Bookmarked (starred) topic ids. Stored in localStorage and mirrored to MongoDB by
// cloudSync.js, so they follow the account across devices.
import { STORAGE_KEYS, scheduleCloudPush } from "./cloudSync";

export const getBookmarks = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.starred) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

/** Add or remove `id`; returns the new list. */
export const toggleBookmark = (id) => {
  const current = getBookmarks();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  localStorage.setItem(STORAGE_KEYS.starred, JSON.stringify(next));
  scheduleCloudPush();
  return next;
};
