// Topic exam for "backtracking": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "backtracking",
  title: "Backtracking",
  durationMinutes: 30,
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
