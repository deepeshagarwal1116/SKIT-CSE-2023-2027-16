// Practice questions for the "heaps" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "heaps",
  problems: {
    "gfg-binary-heap-operations": { title: "Operations on Binary Min Heap", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/operations-on-binary-min-heap/1", difficulty: "Easy" },
    "lc-1046": { title: "Last Stone Weight", platform: "LeetCode", url: "https://leetcode.com/problems/last-stone-weight/", difficulty: "Easy" },
    "lc-703": { title: "Kth Largest Element in a Stream", platform: "LeetCode", url: "https://leetcode.com/problems/kth-largest-element-in-a-stream/", difficulty: "Easy" },
    "lc-2558": { title: "Take Gifts From the Richest Pile", platform: "LeetCode", url: "https://leetcode.com/problems/take-gifts-from-the-richest-pile/", difficulty: "Easy" },
    "lc-215": { title: "Kth Largest Element in an Array", platform: "LeetCode", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/", difficulty: "Medium" },
    "gfg-does-array-represent-heap": { title: "Does Array Represent Heap", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/does-array-represent-heap4345/1", difficulty: "Easy" },
    "gfg-heap-sort": { title: "Heap Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/heap-sort/1", difficulty: "Easy" },
    "lc-912": { title: "Sort an Array", platform: "LeetCode", url: "https://leetcode.com/problems/sort-an-array/", difficulty: "Medium" },
    "lc-347": { title: "Top K Frequent Elements", platform: "LeetCode", url: "https://leetcode.com/problems/top-k-frequent-elements/", difficulty: "Medium" },
    "lc-973": { title: "K Closest Points to Origin", platform: "LeetCode", url: "https://leetcode.com/problems/k-closest-points-to-origin/", difficulty: "Medium" },
    "lc-692": { title: "Top K Frequent Words", platform: "LeetCode", url: "https://leetcode.com/problems/top-k-frequent-words/", difficulty: "Medium" },
    "lc-21": { title: "Merge Two Sorted Lists", platform: "LeetCode", url: "https://leetcode.com/problems/merge-two-sorted-lists/", difficulty: "Easy" },
    "lc-23": { title: "Merge k Sorted Lists", platform: "LeetCode", url: "https://leetcode.com/problems/merge-k-sorted-lists/", difficulty: "Hard" },
    "gfg-merge-k-sorted-arrays": { title: "Merge k Sorted Arrays", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/merge-k-sorted-arrays/1", difficulty: "Medium" },
    "lc-378": { title: "Kth Smallest Element in a Sorted Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/", difficulty: "Medium" },
    "lc-373": { title: "Find K Pairs with Smallest Sums", platform: "LeetCode", url: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/", difficulty: "Medium" },
    "lc-632": { title: "Smallest Range Covering Elements from K Lists", platform: "LeetCode", url: "https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/", difficulty: "Hard" },
  },
  important: ["lc-1046", "lc-703", "lc-215", "lc-347", "lc-973", "lc-23", "lc-378"],
  sections: [
    { algorithmId: "binary-heap", problems: ["gfg-binary-heap-operations", "lc-1046", "lc-703", "lc-2558", "lc-215"] },
    { algorithmId: "build-heap", problems: ["gfg-does-array-represent-heap", "gfg-heap-sort", "lc-912"] },
    { algorithmId: "top-k-elements", problems: ["lc-703", "lc-215", "lc-347", "lc-973", "lc-692"] },
    { algorithmId: "merge-k-sorted-lists", problems: ["lc-21", "gfg-merge-k-sorted-arrays", "lc-23", "lc-378", "lc-373", "lc-632"] },
  ],
};
