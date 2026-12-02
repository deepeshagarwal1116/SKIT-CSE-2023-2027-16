// Practice questions for the "backtracking" topic.
export default {
  topicId: "backtracking",
  problems: {
    "lc-46": { title: "Permutations", platform: "LeetCode", url: "https://leetcode.com/problems/permutations/", difficulty: "Medium" },
    "lc-47": { title: "Permutations II", platform: "LeetCode", url: "https://leetcode.com/problems/permutations-ii/", difficulty: "Medium" },
    "gfg-permutations-string": { title: "Permutations of a Given String", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/permutations-of-a-given-string2041/1", difficulty: "Medium" },
    "lc-39": { title: "Combination Sum", platform: "LeetCode", url: "https://leetcode.com/problems/combination-sum/", difficulty: "Medium" },
    "lc-40": { title: "Combination Sum II", platform: "LeetCode", url: "https://leetcode.com/problems/combination-sum-ii/", difficulty: "Medium" },
    "lc-216": { title: "Combination Sum III", platform: "LeetCode", url: "https://leetcode.com/problems/combination-sum-iii/", difficulty: "Medium" },
    "gfg-rat-in-a-maze": { title: "Rat in a Maze Problem - I", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/rat-in-a-maze-problem/1", difficulty: "Medium" },
    "lc-79": { title: "Word Search", platform: "LeetCode", url: "https://leetcode.com/problems/word-search/", difficulty: "Medium" },
    "lc-980": { title: "Unique Paths III", platform: "LeetCode", url: "https://leetcode.com/problems/unique-paths-iii/", difficulty: "Hard" },
    "lc-51": { title: "N-Queens", platform: "LeetCode", url: "https://leetcode.com/problems/n-queens/", difficulty: "Hard" },
    "lc-52": { title: "N-Queens II", platform: "LeetCode", url: "https://leetcode.com/problems/n-queens-ii/", difficulty: "Hard" },
    "gfg-n-queens": { title: "N-Queen Problem", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/n-queen-problem0315/1", difficulty: "Hard" },
    "lc-37": { title: "Sudoku Solver", platform: "LeetCode", url: "https://leetcode.com/problems/sudoku-solver/", difficulty: "Hard" },
    "gfg-sudoku-solver": { title: "Solve the Sudoku", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/solve-the-sudoku/0", difficulty: "Medium" },
    "lc-36": { title: "Valid Sudoku", platform: "LeetCode", url: "https://leetcode.com/problems/valid-sudoku/", difficulty: "Medium" },
  },
  important: ["lc-46", "lc-39", "gfg-rat-in-a-maze", "lc-51", "lc-37"],
  sections: [
    { algorithmId: "permutations", problems: ["lc-46", "lc-47", "gfg-permutations-string"] },
    { algorithmId: "combination-sum", problems: ["lc-39", "lc-40", "lc-216"] },
    { algorithmId: "rat-in-a-maze", problems: ["gfg-rat-in-a-maze", "lc-79", "lc-980"] },
    { algorithmId: "n-queens", problems: ["lc-51", "lc-52", "gfg-n-queens"] },
    { algorithmId: "sudoku-solver", problems: ["lc-37", "gfg-sudoku-solver", "lc-36"] },
  ],
};
