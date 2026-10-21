// Practice questions for the "sorting" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "sorting",
  problems: {
    "lc-912": { title: "Sort an Array", platform: "LeetCode", url: "https://leetcode.com/problems/sort-an-array/", difficulty: "Medium" },
    "lc-75": { title: "Sort Colors", platform: "LeetCode", url: "https://leetcode.com/problems/sort-colors/", difficulty: "Medium" },
    "gfg-bubble-sort": { title: "Bubble Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/bubble-sort/1", difficulty: "Easy" },
    "gfg-count-inversions": { title: "Count Inversions", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1", difficulty: "Hard" },
    "lc-215": { title: "Kth Largest Element in an Array", platform: "LeetCode", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/", difficulty: "Medium" },
    "gfg-selection-sort": { title: "Selection Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/selection-sort/1", difficulty: "Easy" },
    "gfg-kth-smallest": { title: "Kth Smallest Element", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/kth-smallest-element5635/1", difficulty: "Medium" },
    "gfg-insertion-sort": { title: "Insertion Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/insertion-sort/1", difficulty: "Easy" },
    "lc-147": { title: "Insertion Sort List", platform: "LeetCode", url: "https://leetcode.com/problems/insertion-sort-list/", difficulty: "Medium" },
    "gfg-merge-sort": { title: "Merge Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/merge-sort/1", difficulty: "Easy" },
    "gfg-quick-sort": { title: "Quick Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/quick-sort/1", difficulty: "Easy" },
    "gfg-heap-sort": { title: "Heap Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/heap-sort/1", difficulty: "Easy" },
    "gfg-counting-sort": { title: "Counting Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/counting-sort/1", difficulty: "Easy" },
    "gfg-radix-sort": { title: "Radix Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/radix-sort/1", difficulty: "Easy" },
    "lc-164": { title: "Maximum Gap", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-gap/", difficulty: "Medium" },
  },
  important: ["lc-912", "lc-75"],
  sections: [
    { algorithmId: "bubble-sort", problems: ["gfg-bubble-sort", "lc-912", "gfg-count-inversions"] },
    { algorithmId: "selection-sort", problems: ["gfg-selection-sort", "lc-912", "lc-215", "gfg-kth-smallest"] },
    { algorithmId: "insertion-sort", problems: ["gfg-insertion-sort", "lc-147"] },
    { algorithmId: "merge-sort", problems: ["gfg-merge-sort", "lc-912", "gfg-count-inversions"] },
    { algorithmId: "quick-sort", problems: ["gfg-quick-sort", "lc-912", "lc-215"] },
    { algorithmId: "heap-sort", problems: ["gfg-heap-sort", "lc-215", "lc-912"] },
    { algorithmId: "counting-sort", problems: ["gfg-counting-sort", "lc-75", "lc-912"] },
    { algorithmId: "radix-sort", problems: ["gfg-radix-sort", "lc-164", "lc-912"] },
    { title: "More practice", problems: ["lc-75"] },
  ],
};
