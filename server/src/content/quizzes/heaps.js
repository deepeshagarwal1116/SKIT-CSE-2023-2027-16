// Topic quiz for "heaps". One starter question for now; grow it to ~15.
export default {
  quizId: "heaps",
  title: "Heaps",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "heap-01",
      prompt: "What is the time complexity of reading the minimum element of a min-heap (without removing it)?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 0,
      explanation: "The smallest element is always at the root, so peeking at it is constant time. Removing it costs O(log n).",
    },
  ],
};
