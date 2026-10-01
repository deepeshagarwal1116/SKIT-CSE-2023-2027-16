import test from "node:test";
import assert from "node:assert/strict";

import { buildSearchIndex, rankSearchResults } from "./searchUtils.js";

const categories = [
  {
    name: "Binary Search",
    page: "BinarySearch",
    description: "Search in sorted data.",
  },
  {
    name: "Dynamic Programming",
    page: "DynamicProgramming",
    description: "Optimize recursive states.",
  },
];

const problems = [
  {
    label: "Search in Rotated Sorted Array",
    category: "BinarySearch",
    subpage: "SearchInRotatedSortedArray",
    keywords: ["binary search", "rotated", "sorted array"],
    tags: ["pivot"],
    number: "33",
    platforms: ["LeetCode #33"],
  },
  {
    label: "Unique Paths",
    category: "DynamicProgramming",
    subpage: "UniquePaths",
    keywords: ["dp", "grid"],
    tags: ["counting"],
    number: "62",
    platforms: ["LeetCode #62"],
  },
];

test("search index includes categories and problem entries", () => {
  const index = buildSearchIndex(categories, problems);
  assert.equal(index.length, 4);
  assert.equal(index[0].type, "category");
  assert.equal(index[2].type, "problem");
});

test("exact category names rank above general matches", () => {
  const results = rankSearchResults(buildSearchIndex(categories, problems), "binary search");
  assert.equal(results[0].type, "category");
  assert.equal(results[0].label, "Binary Search");
});

test("multi-token queries still match the intended problem", () => {
  const results = rankSearchResults(buildSearchIndex(categories, problems), "rotated sorted array");
  assert.equal(results[0].label, "Search in Rotated Sorted Array");
});

test("empty query returns no results", () => {
  assert.deepEqual(rankSearchResults(buildSearchIndex(categories, problems), "   "), []);
});
