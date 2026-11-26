// Practice questions for the "binary-search" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "binary-search",
  problems: {
    "lc-704": { title: "Binary Search", platform: "LeetCode", url: "https://leetcode.com/problems/binary-search/", difficulty: "Easy" },
    "gfg-first-occurrence-sorted": { title: "First Occurrence in Sorted", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/binary-search-1587115620/1", difficulty: "Easy" },
    "lc-4": { title: "Median of Two Sorted Arrays", platform: "LeetCode", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/", difficulty: "Hard" },
    "lc-35": { title: "Search Insert Position", platform: "LeetCode", url: "https://leetcode.com/problems/search-insert-position/", difficulty: "Easy" },
    "gfg-search-in-rotated-array": { title: "Search in Rotated Sorted Array", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/search-in-a-rotated-array-1587115621/1", difficulty: "Medium" },
    "gfg-floor-sorted-array": { title: "Floor in Sorted Array", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/floor-in-a-sorted-array-1587115620/1", difficulty: "Easy" },
    "lc-34": { title: "Find First and Last Position of Element in Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", difficulty: "Medium" },
    "lc-33": { title: "Search in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/", difficulty: "Medium" },
    "lc-153": { title: "Find Minimum in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/", difficulty: "Medium" },
    "lc-875": { title: "Koko Eating Bananas", platform: "LeetCode", url: "https://leetcode.com/problems/koko-eating-bananas/", difficulty: "Medium" },
    "lc-74": { title: "Search a 2D Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/search-a-2d-matrix/", difficulty: "Medium" },
    "lc-240": { title: "Search a 2D Matrix II", platform: "LeetCode", url: "https://leetcode.com/problems/search-a-2d-matrix-ii/", difficulty: "Medium" },
    "lc-1351": { title: "Count Negative Numbers in a Sorted Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/count-negative-numbers-in-a-sorted-matrix/", difficulty: "Easy" },
  },
  important: ["lc-704", "lc-35", "lc-34", "lc-33", "lc-153", "lc-875", "lc-4", "lc-74"],
  sections: [
    { algorithmId: "classic-binary-search", problems: ["lc-704", "gfg-first-occurrence-sorted", "lc-4"] },
    { algorithmId: "lower-upper-bound", problems: ["lc-35", "gfg-floor-sorted-array", "lc-34"] },
    { algorithmId: "rotated-array-search", problems: ["lc-33", "lc-153", "gfg-search-in-rotated-array"] },
    { algorithmId: "binary-search-on-answer", problems: ["lc-875"] },
    { algorithmId: "matrix-binary-search", problems: ["lc-74", "lc-240", "lc-1351"] },
    { title: "More practice", problems: ["lc-35", "gfg-floor-sorted-array", "lc-34", "lc-33", "lc-153", "lc-875"] },
  ],
};
