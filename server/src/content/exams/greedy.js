// Topic exam for "greedy": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "greedy",
  title: "Greedy",
  durationMinutes: 30,
  questions: [
    {
      id: "greedy-01",
      prompt: "In the activity selection problem, which greedy choice gives the maximum number of non-overlapping activities?",
      options: ["Pick the activity that starts first", "Pick the shortest activity", "Pick the activity that finishes first", "Pick the activity with the fewest overlaps"],
      answer: 2,
      explanation: "Choosing the activity that ends earliest leaves the most room for the remaining ones, and this can be proven optimal.",
    },
  ],
};
