// Topic exam for "pathfinding": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "pathfinding",
  title: "Pathfinding",
  durationMinutes: 30,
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
