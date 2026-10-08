// External practice problems, keyed by topic or algorithm id (see src/features/topics/curriculum.js).
// UI components read from here; never hardcode links inside components.
//
// Shape of one problem (mirrors the planned PracticeProblem model in docs/architecture/database-design.md):
//   { id, title, platform: "LeetCode" | "GeeksforGeeks" | string, url, difficulty: "Easy" | "Medium" | "Hard" }
//
// `id` must be unique across the whole file; it is what bookmarks/submissions will refer to.

export const PRACTICE_PROBLEMS = {
  // Topics
  "binary-search": [
    { id: "lc-35", title: "Search Insert Position", platform: "LeetCode", url: "https://leetcode.com/problems/search-insert-position/", difficulty: "Easy" },
    { id: "gfg-floor-sorted-array", title: "Floor in Sorted Array", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/floor-in-a-sorted-array-1587115620/1", difficulty: "Easy" },
    { id: "lc-34", title: "Find First and Last Position of Element in Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", difficulty: "Medium" },
    { id: "lc-33", title: "Search in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/", difficulty: "Medium" },
    { id: "lc-153", title: "Find Minimum in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/", difficulty: "Medium" },
    { id: "lc-875", title: "Koko Eating Bananas", platform: "LeetCode", url: "https://leetcode.com/problems/koko-eating-bananas/", difficulty: "Medium" },
  ],
  "linked-list": [
    { id: "lc-234", title: "Palindrome Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/palindrome-linked-list/", difficulty: "Easy" },
    { id: "lc-19", title: "Remove Nth Node From End of List", platform: "LeetCode", url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/", difficulty: "Medium" },
    { id: "lc-160", title: "Intersection of Two Linked Lists", platform: "LeetCode", url: "https://leetcode.com/problems/intersection-of-two-linked-lists/", difficulty: "Easy" },
  ],
  hashing: [
    { id: "lc-1", title: "Two Sum", platform: "LeetCode", url: "https://leetcode.com/problems/two-sum/", difficulty: "Easy" },
  ],
  stack: [
    { id: "lc-20", title: "Valid Parentheses", platform: "LeetCode", url: "https://leetcode.com/problems/valid-parentheses/", difficulty: "Easy" },
  ],
  graphs: [
    { id: "lc-200", title: "Number of Islands", platform: "LeetCode", url: "https://leetcode.com/problems/number-of-islands/", difficulty: "Medium" },
  ],
  "dynamic-programming": [
    { id: "lc-70", title: "Climbing Stairs", platform: "LeetCode", url: "https://leetcode.com/problems/climbing-stairs/", difficulty: "Easy" },
  ],

  // Algorithms
  "classic-binary-search": [
    { id: "lc-704", title: "Binary Search", platform: "LeetCode", url: "https://leetcode.com/problems/binary-search/", difficulty: "Easy" },
    { id: "gfg-first-occurrence-sorted", title: "First Occurrence in Sorted", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/binary-search-1587115620/1", difficulty: "Easy" },
    { id: "lc-4", title: "Median of Two Sorted Arrays", platform: "LeetCode", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/", difficulty: "Hard" },
  ],
  "singly-linked-list": [
    { id: "lc-707", title: "Design Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/design-linked-list/", difficulty: "Medium" },
    { id: "gfg-singly-list-traversal", title: "Traversal of Singly Linked List", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/linked-list-insertion-1587115620/1", difficulty: "Easy" },
  ],
  "reverse-linked-list": [
    { id: "lc-206", title: "Reverse Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list/", difficulty: "Easy" },
    { id: "lc-92", title: "Reverse Linked List II", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list-ii/", difficulty: "Medium" },
    { id: "lc-25", title: "Reverse Nodes in k-Group", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/", difficulty: "Hard" },
  ],
  "merge-two-sorted-lists": [
    { id: "lc-21", title: "Merge Two Sorted Lists", platform: "LeetCode", url: "https://leetcode.com/problems/merge-two-sorted-lists/", difficulty: "Easy" },
    { id: "gfg-merge-sorted-lists", title: "Merge Two Sorted Linked Lists", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/merge-two-sorted-linked-lists/1", difficulty: "Easy" },
  ],
  "floyd-cycle-detection": [
    { id: "lc-141", title: "Linked List Cycle", platform: "LeetCode", url: "https://leetcode.com/problems/linked-list-cycle/", difficulty: "Easy" },
    { id: "lc-142", title: "Linked List Cycle II", platform: "LeetCode", url: "https://leetcode.com/problems/linked-list-cycle-ii/", difficulty: "Medium" },
  ],
  "doubly-linked-list": [
    { id: "gfg-doubly-list", title: "Doubly Linked List Insertion", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/insert-a-node-in-doubly-linked-list/1", difficulty: "Easy" },
  ],
};

export const getPracticeProblems = (id) => PRACTICE_PROBLEMS[id] ?? [];
