// Practice questions for the "hashing" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "hashing",
  problems: {
    "lc-1": { title: "Two Sum", platform: "LeetCode", url: "https://leetcode.com/problems/two-sum/", difficulty: "Easy" },
    "lc-706": { title: "Design HashMap", platform: "LeetCode", url: "https://leetcode.com/problems/design-hashmap/", difficulty: "Easy" },
    "lc-217": { title: "Contains Duplicate", platform: "LeetCode", url: "https://leetcode.com/problems/contains-duplicate/", difficulty: "Easy" },
    "lc-242": { title: "Valid Anagram", platform: "LeetCode", url: "https://leetcode.com/problems/valid-anagram/", difficulty: "Easy" },
    "lc-49": { title: "Group Anagrams", platform: "LeetCode", url: "https://leetcode.com/problems/group-anagrams/", difficulty: "Medium" },
    "lc-705": { title: "Design HashSet", platform: "LeetCode", url: "https://leetcode.com/problems/design-hashset/", difficulty: "Easy" },
  },
  important: ["lc-1", "lc-706", "lc-49"],
  sections: [
    { algorithmId: "hash-table", problems: ["lc-706", "lc-217", "lc-242"] },
    { algorithmId: "frequency-counting", problems: ["lc-1", "lc-49"] },
    { algorithmId: "separate-chaining", problems: ["lc-705", "lc-706", "lc-49"] },
    { title: "More practice", problems: ["lc-1"] },
  ],
};
