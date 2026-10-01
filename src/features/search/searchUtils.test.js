import test from "node:test";
import assert from "node:assert/strict";

import { buildSearchIndex, rankSearchResults } from "./searchUtils.js";

const topics = [
  {
    id: "binary-search",
    name: "Binary Search",
    description: "Search in sorted data.",
  },
  {
    id: "dynamic-programming",
    name: "Dynamic Programming",
    description: "Optimize recursive states.",
  },
];

const problems = [
  {
    label: "Search in Rotated Sorted Array",
    topicId: "binary-search",
    keywords: ["binary search", "rotated", "sorted array"],
    tags: ["pivot"],
    number: "33",
    platforms: ["LeetCode #33"],
  },
  {
    label: "Unique Paths",
    topicId: "dynamic-programming",
    keywords: ["dp", "grid"],
    tags: ["counting"],
    number: "62",
    platforms: ["LeetCode #62"],
  },
];

test("search index includes topics and problem entries", () => {
  const index = buildSearchIndex(topics, problems);
  assert.equal(index.length, 4);
  assert.equal(index[0].type, "topic");
  assert.equal(index[2].category, "Binary Search");
  assert.equal(index[2].type, "problem");
});

test("exact topic names rank above general matches", () => {
  const results = rankSearchResults(buildSearchIndex(topics, problems), "binary search");
  assert.equal(results[0].type, "topic");
  assert.equal(results[0].label, "Binary Search");
});

test("multi-token queries still match the intended problem", () => {
  const results = rankSearchResults(buildSearchIndex(topics, problems), "rotated sorted array");
  assert.equal(results[0].label, "Search in Rotated Sorted Array");
});

test("empty query returns no results", () => {
  assert.deepEqual(rankSearchResults(buildSearchIndex(topics, problems), "   "), []);
});

test("problems whose topic is unknown are left out", () => {
  const index = buildSearchIndex(topics, [{ label: "Orphan", topicId: "nope" }]);
  assert.equal(index.length, 2);
});
