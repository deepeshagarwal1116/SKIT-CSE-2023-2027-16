// Topic quiz for "graphs". One starter question for now; grow it to ~15.
export default {
  quizId: "graphs",
  title: "Graphs",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "graph-01",
      prompt: "Which data structure is typically used to implement Breadth-First Search (BFS) on a graph?",
      options: ["Stack", "Queue", "Priority Queue", "Min-Heap"],
      answer: 1,
      explanation: "BFS explores neighbors level-by-level, which follows First-In-First-Out (FIFO) logic, implemented using a Queue.",
    },
  ],
};
