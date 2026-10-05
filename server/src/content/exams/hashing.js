// Topic exam for "hashing": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "hashing",
  title: "Hashing",
  durationMinutes: 30,
  questions: [
    {
      id: "hash-01",
      prompt: "What is the worst-case time complexity of searching in a Hash Table?",
      options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
      answer: 2,
      explanation: "While average search time is O(1), the worst-case is O(N) when all keys hash to the same bucket (severe collision/chaining).",
    },
  ],
};
