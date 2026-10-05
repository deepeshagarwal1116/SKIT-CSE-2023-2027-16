// Topic exam for "recursion": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "recursion",
  title: "Recursion",
  durationMinutes: 30,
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
