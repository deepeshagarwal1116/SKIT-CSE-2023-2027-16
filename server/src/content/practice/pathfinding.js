// Practice questions for the "pathfinding" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids.
// Question ids are global: the same id must mean the same question in every topic file.
export default {
  topicId: "pathfinding",
  problems: {
    "lc-1926": { title: "Nearest Exit from Entrance in Maze", platform: "LeetCode", url: "https://leetcode.com/problems/nearest-exit-from-entrance-in-maze/", difficulty: "Medium" },
    "lc-1091": { title: "Shortest Path in Binary Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/shortest-path-in-binary-matrix/", difficulty: "Medium" },
    "lc-542": { title: "01 Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/01-matrix/", difficulty: "Medium" },
    "lc-994": { title: "Rotting Oranges", platform: "LeetCode", url: "https://leetcode.com/problems/rotting-oranges/", difficulty: "Medium" },
    "lc-934": { title: "Shortest Bridge", platform: "LeetCode", url: "https://leetcode.com/problems/shortest-bridge/", difficulty: "Medium" },
    "lc-1293": { title: "Shortest Path in a Grid with Obstacles Elimination", platform: "LeetCode", url: "https://leetcode.com/problems/shortest-path-in-a-grid-with-obstacles-elimination/", difficulty: "Hard" },
  },
  important: ["lc-1926", "lc-1091", "lc-1293"],
  sections: [
    { algorithmId: "grid-bfs", problems: ["lc-1926", "lc-1091", "lc-542", "lc-994", "lc-934", "lc-1293"] },
  ],
};
