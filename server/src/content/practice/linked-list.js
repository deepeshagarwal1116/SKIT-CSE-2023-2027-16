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
    "lc-707": { title: "Design Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/design-linked-list/", difficulty: "Medium" },
    "gfg-singly-list-traversal": { title: "Traversal of Singly Linked List", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/linked-list-insertion-1587115620/1", difficulty: "Easy" },
    "lc-206": { title: "Reverse Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list/", difficulty: "Easy" },
    "lc-92": { title: "Reverse Linked List II", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list-ii/", difficulty: "Medium" },
    "lc-25": { title: "Reverse Nodes in k-Group", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/", difficulty: "Hard" },
    "lc-21": { title: "Merge Two Sorted Lists", platform: "LeetCode", url: "https://leetcode.com/problems/merge-two-sorted-lists/", difficulty: "Easy" },
    "gfg-merge-sorted-lists": { title: "Merge Two Sorted Linked Lists", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/merge-two-sorted-linked-lists/1", difficulty: "Easy" },
    "lc-141": { title: "Linked List Cycle", platform: "LeetCode", url: "https://leetcode.com/problems/linked-list-cycle/", difficulty: "Easy" },
    "lc-142": { title: "Linked List Cycle II", platform: "LeetCode", url: "https://leetcode.com/problems/linked-list-cycle-ii/", difficulty: "Medium" },
    "gfg-doubly-list": { title: "Doubly Linked List Insertion", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/insert-a-node-in-doubly-linked-list/1", difficulty: "Easy" },
  },
  important: ["lc-206", "lc-707", "lc-21", "lc-141", "gfg-doubly-list"],
  sections: [
    { algorithmId: "singly-linked-list", problems: ["lc-707", "gfg-singly-list-traversal"] },
    { algorithmId: "reverse-linked-list", problems: ["lc-206", "lc-92", "lc-25"] },
    { algorithmId: "merge-two-sorted-lists", problems: ["lc-21", "gfg-merge-sorted-lists"] },
    { algorithmId: "floyd-cycle-detection", problems: ["lc-141", "lc-142"] },
    { algorithmId: "doubly-linked-list", problems: ["gfg-doubly-list"] },
  ],
};
