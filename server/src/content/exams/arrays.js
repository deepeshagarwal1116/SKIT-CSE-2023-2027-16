// Topic exam for "arrays": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "arrays",
  title: "Arrays",
  durationMinutes: 30,
  questions: [
    {
      id: "arr-01",
      prompt: "What is the time complexity of reading arr[i] from an array?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      answer: 0,
      explanation: "Array elements sit in contiguous memory, so the address of arr[i] is computed directly: constant time.",
    },
  ],
};
