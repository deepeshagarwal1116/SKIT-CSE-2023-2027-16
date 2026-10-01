// Topic quiz for "pathfinding". One starter question for now; grow it to ~15.
export default {
  quizId: "pathfinding",
  title: "Pathfinding",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "path-01",
      prompt: "When does Dijkstra's algorithm fail to give correct shortest paths?",
      options: ["When the graph is directed", "When some edges have negative weights", "When the graph has cycles", "When the graph is disconnected"],
      answer: 1,
      explanation: "Dijkstra finalises a node once it is popped, assuming no later path can be shorter. Negative edges break that assumption; use Bellman-Ford instead.",
    },
  ],
};
