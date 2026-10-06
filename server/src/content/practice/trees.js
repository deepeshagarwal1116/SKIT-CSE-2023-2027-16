// Practice questions for the "trees" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "trees",
  problems: {
    "lc-94": { title: "Binary Tree Inorder Traversal", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-inorder-traversal/", difficulty: "Easy" },
    "lc-144": { title: "Binary Tree Preorder Traversal", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-preorder-traversal/", difficulty: "Easy" },
    "lc-145": { title: "Binary Tree Postorder Traversal", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-postorder-traversal/", difficulty: "Easy" },
  },
  important: ["lc-94", "lc-144", "lc-145"],
  sections: [
    { algorithmId: "tree-traversals", problems: ["lc-94", "lc-144", "lc-145"] },
  ],
};
