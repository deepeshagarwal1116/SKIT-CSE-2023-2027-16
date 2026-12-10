// Practice questions for the "graphs" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "graphs",
  problems: {
    "lc-200": { title: "Number of Islands", platform: "LeetCode", url: "https://leetcode.com/problems/number-of-islands/", difficulty: "Medium" },
    "lc-994": { title: "Rotting Oranges", platform: "LeetCode", url: "https://leetcode.com/problems/rotting-oranges/", difficulty: "Medium" },
    "lc-127": { title: "Word Ladder", platform: "LeetCode", url: "https://leetcode.com/problems/word-ladder/", difficulty: "Hard" },
    "lc-1971": { title: "Find if Path Exists in Graph", platform: "LeetCode", url: "https://leetcode.com/problems/find-if-path-exists-in-graph/", difficulty: "Easy" },
    "lc-542": { title: "01 Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/01-matrix/", difficulty: "Medium" },
    "lc-1091": { title: "Shortest Path in Binary Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/shortest-path-in-binary-matrix/", difficulty: "Medium" },
    "lc-733": { title: "Flood Fill", platform: "LeetCode", url: "https://leetcode.com/problems/flood-fill/", difficulty: "Easy" },
    "lc-547": { title: "Number of Provinces", platform: "LeetCode", url: "https://leetcode.com/problems/number-of-provinces/", difficulty: "Medium" },
    "lc-695": { title: "Max Area of Island", platform: "LeetCode", url: "https://leetcode.com/problems/max-area-of-island/", difficulty: "Medium" },
    "lc-797": { title: "All Paths From Source to Target", platform: "LeetCode", url: "https://leetcode.com/problems/all-paths-from-source-to-target/", difficulty: "Medium" },
    "lc-133": { title: "Clone Graph", platform: "LeetCode", url: "https://leetcode.com/problems/clone-graph/", difficulty: "Medium" },
    "gfg-topological-sort": { title: "Topological Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/topological-sort/1", difficulty: "Medium" },
    "lc-207": { title: "Course Schedule", platform: "LeetCode", url: "https://leetcode.com/problems/course-schedule/", difficulty: "Medium" },
    "lc-210": { title: "Course Schedule II", platform: "LeetCode", url: "https://leetcode.com/problems/course-schedule-ii/", difficulty: "Medium" },
    "lc-802": { title: "Find Eventual Safe States", platform: "LeetCode", url: "https://leetcode.com/problems/find-eventual-safe-states/", difficulty: "Medium" },
    "lc-1462": { title: "Course Schedule IV", platform: "LeetCode", url: "https://leetcode.com/problems/course-schedule-iv/", difficulty: "Medium" },
    "lc-684": { title: "Redundant Connection", platform: "LeetCode", url: "https://leetcode.com/problems/redundant-connection/", difficulty: "Medium" },
    "lc-990": { title: "Satisfiability of Equality Equations", platform: "LeetCode", url: "https://leetcode.com/problems/satisfiability-of-equality-equations/", difficulty: "Medium" },
    "lc-1319": { title: "Number of Operations to Make Network Connected", platform: "LeetCode", url: "https://leetcode.com/problems/number-of-operations-to-make-network-connected/", difficulty: "Medium" },
    "lc-721": { title: "Accounts Merge", platform: "LeetCode", url: "https://leetcode.com/problems/accounts-merge/", difficulty: "Medium" },
  },
  important: ["lc-200", "lc-994", "lc-1091", "lc-547", "lc-133", "lc-127", "lc-207", "lc-210", "lc-684"],
  sections: [
    { algorithmId: "bfs", problems: ["lc-1971", "lc-200", "lc-994", "lc-542", "lc-1091", "lc-127"] },
    { algorithmId: "dfs", problems: ["lc-733", "lc-1971", "lc-200", "lc-547", "lc-695", "lc-797", "lc-133"] },
    { algorithmId: "topological-sort", problems: ["gfg-topological-sort", "lc-207", "lc-210", "lc-802", "lc-1462"] },
    { algorithmId: "union-find", problems: ["lc-547", "lc-684", "lc-990", "lc-1319", "lc-721"] },
  ],
};
