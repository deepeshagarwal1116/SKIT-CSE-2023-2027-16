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
    "lc-700": { title: "Search in a Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/search-in-a-binary-search-tree/", difficulty: "Easy" },
    "lc-701": { title: "Insert into a Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/insert-into-a-binary-search-tree/", difficulty: "Medium" },
    "lc-450": { title: "Delete Node in a BST", platform: "LeetCode", url: "https://leetcode.com/problems/delete-node-in-a-bst/", difficulty: "Medium" },
    "lc-98": { title: "Validate Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/validate-binary-search-tree/", difficulty: "Medium" },
    "lc-230": { title: "Kth Smallest Element in a BST", platform: "LeetCode", url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/", difficulty: "Medium" },
    "lc-235": { title: "Lowest Common Ancestor of a Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/", difficulty: "Medium" },
    "lc-236": { title: "Lowest Common Ancestor of a Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/", difficulty: "Medium" },
    "lc-1123": { title: "Lowest Common Ancestor of Deepest Leaves", platform: "LeetCode", url: "https://leetcode.com/problems/lowest-common-ancestor-of-deepest-leaves/", difficulty: "Medium" },
    "lc-110": { title: "Balanced Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/balanced-binary-tree/", difficulty: "Easy" },
    "lc-108": { title: "Convert Sorted Array to Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/", difficulty: "Easy" },
    "lc-109": { title: "Convert Sorted List to Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/convert-sorted-list-to-binary-search-tree/", difficulty: "Medium" },
    "lc-1382": { title: "Balance a Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/balance-a-binary-search-tree/", difficulty: "Medium" },
  },
  important: ["lc-94", "lc-144", "lc-145", "lc-102", "lc-103", "lc-199", "lc-98", "lc-450", "lc-235", "lc-236", "lc-110"],
  sections: [
    { algorithmId: "tree-traversals", problems: ["lc-94", "lc-144", "lc-145"] },
    { algorithmId: "level-order-traversal", problems: ["lc-102", "lc-107", "lc-103", "lc-199", "lc-111"] },
    { algorithmId: "bst-operations", problems: ["lc-700", "lc-701", "lc-450", "lc-98", "lc-230"] },
    { algorithmId: "lowest-common-ancestor", problems: ["lc-235", "lc-236", "lc-1123"] },
    { algorithmId: "avl-tree", problems: ["lc-110", "lc-108", "lc-1382", "lc-109"] },
  ],
};
