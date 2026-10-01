// Topic quiz for "strings". One starter question for now; grow it to ~15.
export default {
  quizId: "strings",
  title: "Strings",
  questionsPerAttempt: 5,
  questions: [
    {
      id: "str-01",
      prompt: "Which approach checks whether two strings are anagrams in O(n) time?",
      options: ["Sort both strings and compare", "Count character frequencies and compare the counts", "Compare every pair of characters", "Binary search each character"],
      answer: 1,
      explanation: "Counting characters takes one pass over each string. Sorting works too, but costs O(n log n).",
    },
  ],
};
