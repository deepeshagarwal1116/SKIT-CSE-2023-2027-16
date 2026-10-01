// Topic quiz for "trees". One starter question for now; grow it to ~15.
export default {
  quizId: "trees",
  title: "Trees",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "tree-01",
      prompt: "What does an in-order traversal of a binary search tree produce?",
      options: ["The keys in ascending order", "The keys level by level", "The root first, then the leaves", "The keys in random order"],
      answer: 0,
      explanation: "In-order visits left subtree, node, right subtree. In a BST everything on the left is smaller, so the keys come out sorted.",
    },
  ],
};
