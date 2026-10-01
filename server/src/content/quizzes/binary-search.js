// Topic quiz for "binary-search". One starter question for now; grow it to ~15.
export default {
  quizId: "binary-search",
  title: "Binary Search",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "bsearch-01",
      prompt: "What is the worst-case time complexity of binary search on a sorted array of n elements?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 1,
      explanation: "Every comparison halves the remaining range, so at most about log2(n) + 1 comparisons are needed.",
    },
  ],
};
