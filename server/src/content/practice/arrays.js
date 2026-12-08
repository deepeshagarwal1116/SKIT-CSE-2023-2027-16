// Practice questions for the "arrays" topic.
// Questions are defined once and referenced from the Important list and algorithm sections.
export default {
  topicId: "arrays",
  problems: {
    "lc-167": { title: "Two Sum II - Input Array Is Sorted", platform: "LeetCode", url: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/", difficulty: "Medium" },
    "lc-11": { title: "Container With Most Water", platform: "LeetCode", url: "https://leetcode.com/problems/container-with-most-water/", difficulty: "Medium" },
    "lc-15": { title: "3Sum", platform: "LeetCode", url: "https://leetcode.com/problems/3sum/", difficulty: "Medium" },
    "lc-42": { title: "Trapping Rain Water", platform: "LeetCode", url: "https://leetcode.com/problems/trapping-rain-water/", difficulty: "Hard" },

    "lc-1480": { title: "Running Sum of 1d Array", platform: "LeetCode", url: "https://leetcode.com/problems/running-sum-of-1d-array/", difficulty: "Easy" },
    "lc-303": { title: "Range Sum Query - Immutable", platform: "LeetCode", url: "https://leetcode.com/problems/range-sum-query-immutable/", difficulty: "Easy" },
    "lc-724": { title: "Find Pivot Index", platform: "LeetCode", url: "https://leetcode.com/problems/find-pivot-index/", difficulty: "Easy" },
    "lc-560": { title: "Subarray Sum Equals K", platform: "LeetCode", url: "https://leetcode.com/problems/subarray-sum-equals-k/", difficulty: "Medium" },
    "lc-974": { title: "Subarray Sums Divisible by K", platform: "LeetCode", url: "https://leetcode.com/problems/subarray-sums-divisible-by-k/", difficulty: "Medium" },

    "lc-189": { title: "Rotate Array", platform: "LeetCode", url: "https://leetcode.com/problems/rotate-array/", difficulty: "Medium" },
    "lc-1752": { title: "Check if Array Is Sorted and Rotated", platform: "LeetCode", url: "https://leetcode.com/problems/check-if-array-is-sorted-and-rotated/", difficulty: "Easy" },
    "lc-396": { title: "Rotate Function", platform: "LeetCode", url: "https://leetcode.com/problems/rotate-function/", difficulty: "Medium" },

    "lc-53": { title: "Maximum Subarray", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-subarray/", difficulty: "Medium" },
    "lc-918": { title: "Maximum Sum Circular Subarray", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-sum-circular-subarray/", difficulty: "Medium" },
    "lc-152": { title: "Maximum Product Subarray", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-product-subarray/", difficulty: "Medium" },
    "lc-1749": { title: "Maximum Absolute Sum of Any Subarray", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-absolute-sum-of-any-subarray/", difficulty: "Medium" },

    "lc-75": { title: "Sort Colors", platform: "LeetCode", url: "https://leetcode.com/problems/sort-colors/", difficulty: "Medium" },
    "lc-905": { title: "Sort Array By Parity", platform: "LeetCode", url: "https://leetcode.com/problems/sort-array-by-parity/", difficulty: "Easy" },
    "lc-2161": { title: "Partition Array According to Given Pivot", platform: "LeetCode", url: "https://leetcode.com/problems/partition-array-according-to-given-pivot/", difficulty: "Medium" },
    "lc-27": { title: "Remove Element", platform: "LeetCode", url: "https://leetcode.com/problems/remove-element/", difficulty: "Easy" },
    "lc-283": { title: "Move Zeroes", platform: "LeetCode", url: "https://leetcode.com/problems/move-zeroes/", difficulty: "Easy" },

    "lc-26": { title: "Remove Duplicates from Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/", difficulty: "Easy" },
    "lc-88": { title: "Merge Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/merge-sorted-array/", difficulty: "Easy" },
    "lc-238": { title: "Product of Array Except Self", platform: "LeetCode", url: "https://leetcode.com/problems/product-of-array-except-self/", difficulty: "Medium" },
    "lc-169": { title: "Majority Element", platform: "LeetCode", url: "https://leetcode.com/problems/majority-element/", difficulty: "Easy" },
    "lc-229": { title: "Majority Element II", platform: "LeetCode", url: "https://leetcode.com/problems/majority-element-ii/", difficulty: "Medium" },
  },
  important: ["lc-167", "lc-11", "lc-560", "lc-724", "lc-189", "lc-53", "lc-918", "lc-75", "lc-2161", "lc-238", "lc-169"],
  sections: [
    { algorithmId: "two-pointers", problems: ["lc-167", "lc-11", "lc-15", "lc-42"] },
    { algorithmId: "prefix-sum", problems: ["lc-1480", "lc-303", "lc-724", "lc-560", "lc-974"] },
    { algorithmId: "array-rotation", problems: ["lc-189", "lc-1752", "lc-396"] },
    { algorithmId: "kadanes-algorithm", problems: ["lc-53", "lc-918", "lc-152", "lc-1749"] },
    { algorithmId: "dutch-national-flag", problems: ["lc-75", "lc-905", "lc-2161", "lc-27", "lc-283"] },
    { algorithmId: "boyer-moore-majority-vote", problems: ["lc-169", "lc-229"] },
    { title: "More array practice", problems: ["lc-26", "lc-88", "lc-238"] },
  ],
};
