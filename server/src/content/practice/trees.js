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
    "lc-102": { title: "Binary Tree Level Order Traversal", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-level-order-traversal/", difficulty: "Medium" },
    "lc-107": { title: "Binary Tree Level Order Traversal II", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-level-order-traversal-ii/", difficulty: "Medium" },
    "lc-103": { title: "Binary Tree Zigzag Level Order Traversal", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/", difficulty: "Medium" },
    "lc-199": { title: "Binary Tree Right Side View", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-right-side-view/", difficulty: "Medium" },
    "lc-111": { title: "Minimum Depth of Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/minimum-depth-of-binary-tree/", difficulty: "Easy" },
  },
  important: ["lc-94", "lc-144", "lc-145", "lc-102", "lc-103", "lc-199"],
  sections: [
    { algorithmId: "tree-traversals", problems: ["lc-94", "lc-144", "lc-145"] },
    { algorithmId: "level-order-traversal", problems: ["lc-102", "lc-107", "lc-103", "lc-199", "lc-111"] },
  ],
};
