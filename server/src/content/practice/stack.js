// Practice questions for the "stack" topic.
//
// `problems` defines each question once. `important` and `sections` list question ids, so
// a question can appear in several places and ticking it as solved ticks it everywhere.
// A section is either an algorithm's questions ({ algorithmId }) or a titled topic-level
// group ({ title }). Question ids are global: the same id must mean the same question in
// every topic file (the server tests check this).
export default {
  topicId: "stack",
  problems: {
    "gfg-stack-using-array": { title: "Implement Stack Using Array", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/implement-stack-using-array/1", difficulty: "Easy" },
    "lc-155": { title: "Min Stack", platform: "LeetCode", url: "https://leetcode.com/problems/min-stack/", difficulty: "Medium" },
    "lc-20": { title: "Valid Parentheses", platform: "LeetCode", url: "https://leetcode.com/problems/valid-parentheses/", difficulty: "Easy" },
    "lc-921": { title: "Minimum Add to Make Parentheses Valid", platform: "LeetCode", url: "https://leetcode.com/problems/minimum-add-to-make-parentheses-valid/", difficulty: "Medium" },
    "lc-225": { title: "Implement Stack using Queues", platform: "LeetCode", url: "https://leetcode.com/problems/implement-stack-using-queues/", difficulty: "Easy" },
    "lc-496": { title: "Next Greater Element I", platform: "LeetCode", url: "https://leetcode.com/problems/next-greater-element-i/", difficulty: "Easy" },
    "lc-739": { title: "Daily Temperatures", platform: "LeetCode", url: "https://leetcode.com/problems/daily-temperatures/", difficulty: "Medium" },
    "gfg-infix-to-postfix": { title: "Infix to Postfix", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/infix-to-postfix-1587115620/1", difficulty: "Medium" },
    "lc-150": { title: "Evaluate Reverse Polish Notation", platform: "LeetCode", url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/", difficulty: "Medium" },
  },
  important: ["lc-20", "lc-155", "lc-739"],
  sections: [
    { algorithmId: "stack-operations", problems: ["gfg-stack-using-array", "lc-155"] },
    { algorithmId: "balanced-parentheses", problems: ["lc-20", "lc-921"] },
    { algorithmId: "stack-using-queues", problems: ["lc-225"] },
    { algorithmId: "monotonic-stack", problems: ["lc-496", "lc-739"] },
    { algorithmId: "infix-to-postfix", problems: ["gfg-infix-to-postfix", "lc-150"] },
  ],
};
