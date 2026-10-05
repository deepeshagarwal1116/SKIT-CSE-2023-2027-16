// Topic exam for "queue": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "queue",
  title: "Queue",
  durationMinutes: 30,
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
