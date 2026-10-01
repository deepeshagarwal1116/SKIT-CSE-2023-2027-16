// Starter bank for "dynamic-programming", carried over from the old Concept Arena quiz. Grow it to ~15 questions.
export default {
  topicId: "dynamic-programming",
  title: "Dynamic Programming",
  questionsPerAttempt: 5,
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
