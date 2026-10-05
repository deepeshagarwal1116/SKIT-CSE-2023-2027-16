// Topic exam for "sliding-window": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "sliding-window",
  title: "Sliding Window",
  durationMinutes: 30,
  questions: [
    {
      id: "sw-01",
      prompt: "Using a sliding window, what is the time complexity of finding the maximum sum of any k consecutive elements in an array of n elements?",
      options: ["O(n · k)", "O(n)", "O(k)", "O(n log n)"],
      answer: 1,
      explanation: "Compute the first window once, then for each step add the new element and subtract the one leaving: one pass, O(n).",
    },
  ],
};
