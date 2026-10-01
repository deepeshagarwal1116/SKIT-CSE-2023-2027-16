// Starter bank for "hash-table", carried over from the old Concept Arena quiz. Grow it to ~15 questions.
export default {
  algorithmId: "hash-table",
  title: "Hash Table Operations",
  questionsPerAttempt: 5,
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
