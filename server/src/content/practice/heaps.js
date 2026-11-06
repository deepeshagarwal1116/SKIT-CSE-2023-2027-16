// Practice questions for the "heaps" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "heaps",
  problems: {
    "gfg-binary-heap-operations": { title: "Operations on Binary Min Heap", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/operations-on-binary-min-heap/1", difficulty: "Easy" },
    "lc-1046": { title: "Last Stone Weight", platform: "LeetCode", url: "https://leetcode.com/problems/last-stone-weight/", difficulty: "Easy" },
    "lc-703": { title: "Kth Largest Element in a Stream", platform: "LeetCode", url: "https://leetcode.com/problems/kth-largest-element-in-a-stream/", difficulty: "Easy" },
    "lc-2558": { title: "Take Gifts From the Richest Pile", platform: "LeetCode", url: "https://leetcode.com/problems/take-gifts-from-the-richest-pile/", difficulty: "Easy" },
    "lc-215": { title: "Kth Largest Element in an Array", platform: "LeetCode", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/", difficulty: "Medium" },
  },
  important: ["lc-1046", "lc-703", "lc-215"],
  sections: [{ algorithmId: "binary-heap", problems: ["gfg-binary-heap-operations", "lc-1046", "lc-703", "lc-2558", "lc-215"] }],
};
