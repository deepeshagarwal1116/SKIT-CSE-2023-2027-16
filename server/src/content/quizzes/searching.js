// Topic quiz for "searching". One starter question for now; grow it to ~15.
export default {
  quizId: "searching",
  title: "Searching",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "search-01",
      prompt: "What is the worst-case time complexity of linear search on n elements?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      answer: 2,
      explanation: "If the target is last or missing, linear search has to look at every one of the n elements.",
    },
  ],
};
