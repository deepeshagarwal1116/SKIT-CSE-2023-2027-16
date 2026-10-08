// Practice questions for the "sorting" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "sorting",
  problems: {
    "lc-912": { title: "Sort an Array", platform: "LeetCode", url: "https://leetcode.com/problems/sort-an-array/", difficulty: "Medium" },
    "lc-75": { title: "Sort Colors", platform: "LeetCode", url: "https://leetcode.com/problems/sort-colors/", difficulty: "Medium" },
    "gfg-bubble-sort": { title: "Bubble Sort", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/bubble-sort/1", difficulty: "Easy" },
    "gfg-count-inversions": { title: "Count Inversions", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1", difficulty: "Hard" },
  },
  important: ["lc-912", "lc-75"],
  sections: [
    { algorithmId: "bubble-sort", problems: ["gfg-bubble-sort", "lc-912", "gfg-count-inversions"] },
    { title: "More practice", problems: ["lc-75"] },
  ],
};
