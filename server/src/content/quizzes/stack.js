// Topic quiz for "stack". One starter question for now; grow it to ~15.
export default {
  quizId: "stack",
  title: "Stack",
  questionsPerAttempt: 5,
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
