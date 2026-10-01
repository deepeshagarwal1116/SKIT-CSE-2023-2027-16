// External practice problems, keyed by algorithm id (see src/features/topics/curriculum.js).
// UI components read from here; never hardcode links inside components.
//
// Shape of one problem (mirrors the planned PracticeProblem model in docs/architecture/database-design.md):
//   { id, title, platform: "LeetCode" | "GeeksforGeeks" | string, url, difficulty: "Easy" | "Medium" | "Hard" }
//
// `id` must be unique across the whole file; it is what bookmarks/submissions will refer to.

export const PRACTICE_PROBLEMS = {
  "classic-binary-search": [
    { id: "lc-704", title: "Binary Search", platform: "LeetCode", url: "https://leetcode.com/problems/binary-search/", difficulty: "Easy" },
    { id: "gfg-first-occurrence-sorted", title: "First Occurrence in Sorted", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/binary-search-1587115620/1", difficulty: "Easy" },
    { id: "lc-4", title: "Median of Two Sorted Arrays", platform: "LeetCode", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/", difficulty: "Hard" },
  ],
  "lower-upper-bound": [
    { id: "lc-35", title: "Search Insert Position", platform: "LeetCode", url: "https://leetcode.com/problems/search-insert-position/", difficulty: "Easy" },
    { id: "gfg-floor-sorted-array", title: "Floor in Sorted Array", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/floor-in-a-sorted-array-1587115620/1", difficulty: "Easy" },
    { id: "lc-34", title: "Find First and Last Position of Element in Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", difficulty: "Medium" },
  ],
  "rotated-array-search": [
    { id: "lc-33", title: "Search in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/", difficulty: "Medium" },
    { id: "lc-153", title: "Find Minimum in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/", difficulty: "Medium" },
  ],
  "binary-search-on-answer": [
    { id: "lc-875", title: "Koko Eating Bananas", platform: "LeetCode", url: "https://leetcode.com/problems/koko-eating-bananas/", difficulty: "Medium" },
  ],
  "hash-table": [
    { id: "lc-1", title: "Two Sum", platform: "LeetCode", url: "https://leetcode.com/problems/two-sum/", difficulty: "Easy" },
  ],
  "balanced-parentheses": [
    { id: "lc-20", title: "Valid Parentheses", platform: "LeetCode", url: "https://leetcode.com/problems/valid-parentheses/", difficulty: "Easy" },
  ],
  bfs: [
    { id: "lc-200", title: "Number of Islands", platform: "LeetCode", url: "https://leetcode.com/problems/number-of-islands/", difficulty: "Medium" },
  ],
  "fibonacci-dp": [
    { id: "lc-70", title: "Climbing Stairs", platform: "LeetCode", url: "https://leetcode.com/problems/climbing-stairs/", difficulty: "Easy" },
  ],
};

export const getPracticeProblems = (algorithmId) => PRACTICE_PROBLEMS[algorithmId] ?? [];
