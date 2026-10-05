// Topic exam for "dynamic-programming": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "dynamic-programming",
  title: "Dynamic Programming",
  durationMinutes: 30,
  questions: [
    {
      id: "dp-01",
      prompt: "Which algorithm design technique does Floyd-Warshall's All-Pairs Shortest Path use?",
      options: ["Greedy Approach", "Divide and Conquer", "Dynamic Programming", "Backtracking"],
      answer: 2,
      explanation: "Floyd-Warshall builds shortest paths incrementally using subproblems, storing results in a 2D matrix (Dynamic Programming).",
    },
  ],
};
