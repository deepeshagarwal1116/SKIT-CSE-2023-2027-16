// Topic exam for "searching": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "searching",
  title: "Searching",
  durationMinutes: 30,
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
