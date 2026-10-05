// Topic exam for "graphs": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "graphs",
  title: "Graphs",
  durationMinutes: 30,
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
