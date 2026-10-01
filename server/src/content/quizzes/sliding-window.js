// Topic quiz for "sliding-window". One starter question for now; grow it to ~15.
export default {
  quizId: "sliding-window",
  title: "Sliding Window",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "sw-01",
      prompt: "Using a sliding window, what is the time complexity of finding the maximum sum of any k consecutive elements in an array of n elements?",
      options: ["O(n · k)", "O(n)", "O(k)", "O(n log n)"],
      answer: 1,
      explanation: "Compute the first window once, then for each step add the new element and subtract the one leaving: one pass, O(n).",
    },
  ],
};
