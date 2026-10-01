// Topic quiz for "design". One starter question for now; grow it to ~15.
export default {
  quizId: "design",
  title: "Data Structure Design",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "design-01",
      prompt: "Which combination gives an LRU cache O(1) get and put?",
      options: ["Array + binary search", "Hash map + doubly linked list", "Min-heap + stack", "Two queues"],
      answer: 1,
      explanation: "The hash map finds a node in O(1); the doubly linked list moves it to the front or evicts the tail in O(1).",
    },
  ],
};
