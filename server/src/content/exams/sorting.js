// Topic exam for "sorting": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "sorting",
  title: "Sorting",
  durationMinutes: 30,
  questions: [
    {
      id: "sort-01",
      prompt: "Which of these sorting algorithms is O(n log n) even in the worst case?",
      options: ["Quick Sort", "Merge Sort", "Bubble Sort", "Insertion Sort"],
      answer: 1,
      explanation: "Merge Sort always splits the array in half and merges in linear time, so it is O(n log n) in every case. Quick Sort degrades to O(n²) with bad pivots.",
    },
  ],
};
