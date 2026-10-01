// Topic quiz for "greedy". One starter question for now; grow it to ~15.
export default {
  quizId: "greedy",
  title: "Greedy",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "greedy-01",
      prompt: "In the activity selection problem, which greedy choice gives the maximum number of non-overlapping activities?",
      options: ["Pick the activity that starts first", "Pick the shortest activity", "Pick the activity that finishes first", "Pick the activity with the fewest overlaps"],
      answer: 2,
      explanation: "Choosing the activity that ends earliest leaves the most room for the remaining ones, and this can be proven optimal.",
    },
  ],
};
