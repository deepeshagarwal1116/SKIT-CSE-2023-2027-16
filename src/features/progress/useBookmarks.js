import { useCallback, useState } from "react";
import { getBookmarks, toggleBookmark } from "./bookmarks";

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(getBookmarks);
  const toggle = useCallback((id) => setBookmarks(toggleBookmark(id)), []);
  return { bookmarks, isBookmarked: (id) => bookmarks.includes(id), toggle };
}
