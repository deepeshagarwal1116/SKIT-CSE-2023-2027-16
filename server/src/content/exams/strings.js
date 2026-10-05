// Topic exam for "strings": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "strings",
  title: "Strings",
  durationMinutes: 30,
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
