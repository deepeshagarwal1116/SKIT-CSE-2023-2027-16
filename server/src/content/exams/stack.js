// Topic exam for "stack": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "stack",
  title: "Stack",
  durationMinutes: 30,
  questions: [
    {
      id: "stack-01",
      prompt: "What is the minimum number of queues required to implement a Stack?",
      options: ["1", "2", "3", "None (Stacks cannot be implemented with queues)"],
      answer: 1,
      explanation: "You need 2 queues to implement a stack (either by making push operation costly or pop operation costly).",
    },
  ],
};
