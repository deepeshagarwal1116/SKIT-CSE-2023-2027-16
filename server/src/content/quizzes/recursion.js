// Topic quiz for "recursion". One starter question for now; grow it to ~15.
export default {
  quizId: "recursion",
  title: "Recursion",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "rec-01",
      prompt: "What stops a recursive function from calling itself forever?",
      options: ["A base case", "A global variable", "A loop inside the function", "Returning a value"],
      answer: 0,
      explanation: "The base case answers the smallest input directly; every recursive call must move closer to it.",
    },
  ],
};
