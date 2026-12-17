// Practice questions for the "dynamic-programming" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "dynamic-programming",
  problems: {
    "lc-70": { title: "Climbing Stairs", platform: "LeetCode", url: "https://leetcode.com/problems/climbing-stairs/", difficulty: "Easy" },
    "lc-509": { title: "Fibonacci Number", platform: "LeetCode", url: "https://leetcode.com/problems/fibonacci-number/", difficulty: "Easy" },
    "lc-746": { title: "Min Cost Climbing Stairs", platform: "LeetCode", url: "https://leetcode.com/problems/min-cost-climbing-stairs/", difficulty: "Easy" },
    "lc-322": { title: "Coin Change", platform: "LeetCode", url: "https://leetcode.com/problems/coin-change/", difficulty: "Medium" },
    "lc-518": { title: "Coin Change II", platform: "LeetCode", url: "https://leetcode.com/problems/coin-change-ii/", difficulty: "Medium" },
    "lc-279": { title: "Perfect Squares", platform: "LeetCode", url: "https://leetcode.com/problems/perfect-squares/", difficulty: "Medium" },
    "gfg-0-1-knapsack": { title: "0/1 Knapsack Problem", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/0-1-knapsack-problem0945/1", difficulty: "Medium" },
    "lc-416": { title: "Partition Equal Subset Sum", platform: "LeetCode", url: "https://leetcode.com/problems/partition-equal-subset-sum/", difficulty: "Medium" },
    "lc-494": { title: "Target Sum", platform: "LeetCode", url: "https://leetcode.com/problems/target-sum/", difficulty: "Medium" },
    "lc-1049": { title: "Last Stone Weight II", platform: "LeetCode", url: "https://leetcode.com/problems/last-stone-weight-ii/", difficulty: "Medium" },
    "lc-1143": { title: "Longest Common Subsequence", platform: "LeetCode", url: "https://leetcode.com/problems/longest-common-subsequence/", difficulty: "Medium" },
    "lc-1035": { title: "Uncrossed Lines", platform: "LeetCode", url: "https://leetcode.com/problems/uncrossed-lines/", difficulty: "Medium" },
    "lc-1092": { title: "Shortest Common Supersequence", platform: "LeetCode", url: "https://leetcode.com/problems/shortest-common-supersequence/", difficulty: "Hard" },
    "lc-300": { title: "Longest Increasing Subsequence", platform: "LeetCode", url: "https://leetcode.com/problems/longest-increasing-subsequence/", difficulty: "Medium" },
    "lc-673": { title: "Number of Longest Increasing Subsequences", platform: "LeetCode", url: "https://leetcode.com/problems/number-of-longest-increasing-subsequences/", difficulty: "Medium" },
    "lc-354": { title: "Russian Doll Envelopes", platform: "LeetCode", url: "https://leetcode.com/problems/russian-doll-envelopes/", difficulty: "Hard" },
    "lc-72": { title: "Edit Distance", platform: "LeetCode", url: "https://leetcode.com/problems/edit-distance/", difficulty: "Hard" },
    "lc-583": { title: "Delete Operation for Two Strings", platform: "LeetCode", url: "https://leetcode.com/problems/delete-operation-for-two-strings/", difficulty: "Medium" },
    "lc-712": { title: "Minimum ASCII Delete Sum for Two Strings", platform: "LeetCode", url: "https://leetcode.com/problems/minimum-ascii-delete-sum-for-two-strings/", difficulty: "Medium" },
  },
  important: ["lc-70", "lc-322", "lc-416", "lc-1143"],
  sections: [
    { algorithmId: "fibonacci-dp", problems: ["lc-509", "lc-70", "lc-746"] },
    { algorithmId: "coin-change", problems: ["lc-322", "lc-518", "lc-279"] },
    { algorithmId: "knapsack-01", problems: ["gfg-0-1-knapsack", "lc-416", "lc-494", "lc-1049"] },
    { algorithmId: "longest-common-subsequence", problems: ["lc-1143", "lc-1035", "lc-583", "lc-1092"] },
    { algorithmId: "longest-increasing-subsequence", problems: ["lc-300", "lc-673", "lc-354"] },
    { algorithmId: "edit-distance", problems: ["lc-72", "lc-583", "lc-712"] },
  ],
};
