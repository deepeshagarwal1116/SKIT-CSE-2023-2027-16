// Practice questions for the "linked-list" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "linked-list",
  problems: {
    "lc-206": { title: "Reverse Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list/", difficulty: "Easy" },
    "lc-92": { title: "Reverse Linked List II", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list-ii/", difficulty: "Medium" },
    "lc-25": { title: "Reverse Nodes in k-Group", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/", difficulty: "Hard" },
  },
  important: ["lc-206", "lc-92"],
  sections: [
    { algorithmId: "reverse-linked-list", problems: ["lc-206", "lc-92", "lc-25"] },
  ],
};
