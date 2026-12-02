// Practice questions for the "searching" topic.
export default {
  topicId: "searching",
  problems: {
    "lc-704": { title: "Binary Search", platform: "LeetCode", url: "https://leetcode.com/problems/binary-search/", difficulty: "Easy" },
    "lc-35": { title: "Search Insert Position", platform: "LeetCode", url: "https://leetcode.com/problems/search-insert-position/", difficulty: "Easy" },
    "lc-278": { title: "First Bad Version", platform: "LeetCode", url: "https://leetcode.com/problems/first-bad-version/", difficulty: "Easy" },
    "gfg-linear-search": { title: "Linear Search", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/search-an-element-in-an-array-1587115620/1", difficulty: "Easy" },
    "lc-349": { title: "Intersection of Two Arrays", platform: "LeetCode", url: "https://leetcode.com/problems/intersection-of-two-arrays/", difficulty: "Easy" },
    "lc-69": { title: "Sqrt(x)", platform: "LeetCode", url: "https://leetcode.com/problems/sqrtx/", difficulty: "Easy" },
    "gfg-jump-search": { title: "Jump Search", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/jump-search0940/1", difficulty: "Easy" },
    "lc-744": { title: "Find Smallest Letter Greater Than Target", platform: "LeetCode", url: "https://leetcode.com/problems/find-smallest-letter-greater-than-target/", difficulty: "Easy" },
    "gfg-interpolation-search": { title: "Interpolation Search", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/interpolation-search/1", difficulty: "Medium" },
    "lc-367": { title: "Valid Perfect Square", platform: "LeetCode", url: "https://leetcode.com/problems/valid-perfect-square/", difficulty: "Easy" },
    "lc-1011": { title: "Capacity To Ship Packages Within D Days", platform: "LeetCode", url: "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/", difficulty: "Medium" },
    "gfg-exponential-search": { title: "Exponential Search", platform: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/problems/exponential-search/1", difficulty: "Medium" },
    "lc-875": { title: "Koko Eating Bananas", platform: "LeetCode", url: "https://leetcode.com/problems/koko-eating-bananas/", difficulty: "Medium" },
  },
  important: ["lc-704", "lc-35", "lc-278", "gfg-linear-search", "lc-69", "lc-744", "lc-367", "lc-875"],
  sections: [
    { algorithmId: "linear-search", problems: ["gfg-linear-search", "lc-349", "lc-35"] },
    { algorithmId: "jump-search", problems: ["gfg-jump-search", "lc-744", "lc-278"] },
    { algorithmId: "interpolation-search", problems: ["gfg-interpolation-search", "lc-69", "lc-367"] },
    { algorithmId: "exponential-search", problems: ["gfg-exponential-search", "lc-704", "lc-1011", "lc-875"] },
  ],
};
