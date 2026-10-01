// Topic quiz for "backtracking". One starter question for now; grow it to ~15.
export default {
  quizId: "backtracking",
  title: "Backtracking",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "bt-01",
      prompt: "What does a backtracking algorithm do when a partial solution breaks a constraint?",
      options: ["Restarts the whole search", "Undoes the last choice and tries the next option", "Keeps going and fixes it at the end", "Stops and reports no solution"],
      answer: 1,
      explanation: "Backtracking abandons the invalid branch, reverts the most recent choice, and continues with the next candidate.",
    },
  ],
};
