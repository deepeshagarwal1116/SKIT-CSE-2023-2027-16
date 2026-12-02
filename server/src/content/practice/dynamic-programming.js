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
  },
  important: ["lc-70", "lc-322"],
  sections: [
    { algorithmId: "fibonacci-dp", problems: ["lc-509", "lc-70", "lc-746"] },
    { algorithmId: "coin-change", problems: ["lc-322", "lc-518", "lc-279"] },
  ],
};
