// Topic exam for "math": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "math",
  title: "Mathematical & Miscellaneous",
  durationMinutes: 30,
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
