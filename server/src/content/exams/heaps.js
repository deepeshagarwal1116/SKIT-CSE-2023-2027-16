// Topic exam for "heaps": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "heaps",
  title: "Heaps",
  durationMinutes: 30,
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
