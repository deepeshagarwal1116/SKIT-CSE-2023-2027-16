// Topic quiz for "arrays". One starter question for now; grow it to ~15.
export default {
  quizId: "arrays",
  title: "Arrays",
  questionsPerAttempt: 5,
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
