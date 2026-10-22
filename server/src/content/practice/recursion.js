// Practice questions for the "recursion" topic.
export default {
  topicId: "recursion",
  problems: {
    "lc-509": { title: "Fibonacci Number", platform: "LeetCode", url: "https://leetcode.com/problems/fibonacci-number/", difficulty: "Easy" },
    "lc-70": { title: "Climbing Stairs", platform: "LeetCode", url: "https://leetcode.com/problems/climbing-stairs/", difficulty: "Easy" },
    "lc-50": { title: "Pow(x, n)", platform: "LeetCode", url: "https://leetcode.com/problems/powx-n/", difficulty: "Medium" },
    "lc-1137": { title: "N-th Tribonacci Number", platform: "LeetCode", url: "https://leetcode.com/problems/n-th-tribonacci-number/", difficulty: "Easy" },
    "lc-172": { title: "Factorial Trailing Zeroes", platform: "LeetCode", url: "https://leetcode.com/problems/factorial-trailing-zeroes/", difficulty: "Medium" },
    "gfg-tower-of-hanoi": { title: "Tower of Hanoi", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/tower-of-hanoi/1", difficulty: "Medium" },
    "hr-the-power-sum": { title: "The Power Sum", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/the-power-sum/problem", difficulty: "Medium" },
    "lc-779": { title: "K-th Symbol in Grammar", platform: "LeetCode", url: "https://leetcode.com/problems/k-th-symbol-in-grammar/", difficulty: "Medium" },
    "lc-78": { title: "Subsets", platform: "LeetCode", url: "https://leetcode.com/problems/subsets/", difficulty: "Medium" },
    "lc-90": { title: "Subsets II", platform: "LeetCode", url: "https://leetcode.com/problems/subsets-ii/", difficulty: "Medium" },
    "lc-39": { title: "Combination Sum", platform: "LeetCode", url: "https://leetcode.com/problems/combination-sum/", difficulty: "Medium" },
    "lc-46": { title: "Permutations", platform: "LeetCode", url: "https://leetcode.com/problems/permutations/", difficulty: "Medium" },
  },
  important: ["lc-509", "gfg-tower-of-hanoi", "lc-78"],
  sections: [
    { algorithmId: "factorial-fibonacci", problems: ["lc-509", "lc-70", "lc-50", "lc-1137", "lc-172"] },
    { algorithmId: "tower-of-hanoi", problems: ["gfg-tower-of-hanoi", "hr-the-power-sum", "lc-779"] },
    { algorithmId: "generate-subsets", problems: ["lc-78", "lc-90", "lc-39", "lc-46"] },
  ],
};
