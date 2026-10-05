// Topic exam for "bit-manipulation": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "bit-manipulation",
  title: "Bit Manipulation",
  durationMinutes: 30,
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
