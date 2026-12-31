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
    "gfg-bellman-ford": { title: "Bellman Ford", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/distance-from-the-source-bellman-ford-algorithm/1", difficulty: "Medium" },
    "gfg-negative-weight-cycle": { title: "Negative Weight Cycle", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/negative-weight-cycle3504/1", difficulty: "Medium" },
    "lc-743": { title: "Network Delay Time", platform: "LeetCode", url: "https://leetcode.com/problems/network-delay-time/", difficulty: "Medium" },
    "lc-787": { title: "Cheapest Flights Within K Stops", platform: "LeetCode", url: "https://leetcode.com/problems/cheapest-flights-within-k-stops/", difficulty: "Medium" },
    "lc-1514": { title: "Path with Maximum Probability", platform: "LeetCode", url: "https://leetcode.com/problems/path-with-maximum-probability/", difficulty: "Medium" },
    "lc-1334": { title: "Find the City With the Smallest Number of Neighbors at a Threshold Distance", platform: "LeetCode", url: "https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/", difficulty: "Medium" },
  },
  important: ["lc-1926", "lc-1091", "lc-1293", "gfg-bellman-ford", "lc-787"],
  sections: [
    { algorithmId: "grid-bfs", problems: ["lc-1926", "lc-1091", "lc-542", "lc-994", "lc-934", "lc-1293"] },
    { algorithmId: "bellman-ford", problems: ["gfg-bellman-ford", "gfg-negative-weight-cycle", "lc-743", "lc-787", "lc-1514", "lc-1334"] },
  ],
};
