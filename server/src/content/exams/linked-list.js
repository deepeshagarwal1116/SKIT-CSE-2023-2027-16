// Topic exam for "linked-list": a fixed set of questions covering the whole topic.
// Starter content for now; grow it to 30 questions (see binary-search.js).
export default {
  topicId: "linked-list",
  title: "Linked List",
  durationMinutes: 30,
  questions: [
    {
      id: "ll-01",
      prompt: "Which technique detects a cycle in a linked list using O(1) extra space?",
      options: ["Store visited nodes in a hash set", "Slow and fast pointers (Floyd's algorithm)", "Reverse the list", "Sort the nodes"],
      answer: 1,
      explanation: "The fast pointer moves two steps for every one step of the slow pointer; they meet only if there is a cycle. No extra storage is needed.",
    },
  ],
};
