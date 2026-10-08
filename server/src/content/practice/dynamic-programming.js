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
  },
  important: ["lc-70"],
  sections: [
    { algorithmId: "fibonacci-dp", problems: ["lc-509", "lc-70", "lc-746"] },
  ],
};
