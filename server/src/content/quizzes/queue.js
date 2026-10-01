// Topic quiz for "queue". One starter question for now; grow it to ~15.
export default {
  quizId: "queue",
  title: "Queue",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "queue-01",
      prompt: "In which order does a queue remove elements?",
      options: ["Last in, first out (LIFO)", "First in, first out (FIFO)", "Smallest element first", "Random order"],
      answer: 1,
      explanation: "A queue removes elements in the order they were added: first in, first out.",
    },
  ],
};
