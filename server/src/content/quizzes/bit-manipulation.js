// Topic quiz for "bit-manipulation". One starter question for now; grow it to ~15.
export default {
  quizId: "bit-manipulation",
  title: "Bit Manipulation",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "bit-01",
      prompt: "For n > 0, what does (n & (n - 1)) == 0 tell you?",
      options: ["n is odd", "n is a power of two", "n is prime", "n is divisible by 4"],
      answer: 1,
      explanation: "n - 1 flips the lowest set bit and every bit below it. The AND is zero only when n has exactly one set bit, i.e. n is a power of two.",
    },
  ],
};
