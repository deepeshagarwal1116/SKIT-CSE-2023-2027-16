// Topic quiz for "dynamic-programming". One starter question for now; grow it to ~15.
export default {
  quizId: "dynamic-programming",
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
