// Topic quiz for "math". One starter question for now; grow it to ~15.
export default {
  quizId: "math",
  title: "Mathematical & Miscellaneous",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "math-01",
      prompt: "Using the Euclidean algorithm, what is gcd(48, 18)?",
      options: ["2", "3", "6", "9"],
      answer: 2,
      explanation: "gcd(48, 18) = gcd(18, 12) = gcd(12, 6) = gcd(6, 0) = 6.",
    },
  ],
};
