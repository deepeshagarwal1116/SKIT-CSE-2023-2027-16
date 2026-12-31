import test from "node:test";
import assert from "node:assert/strict";

import { PRACTICE_TOPICS } from "../src/content/practice/index.js";
import { CURRICULUM, ALL_ALGORITHMS } from "../../src/features/topics/curriculum.js";
import { topicPractice, totalProblems } from "../src/services/practiceService.js";

test("practice files are consistent with the curriculum and with each other", () => {
  const topics = new Set(CURRICULUM.map((t) => t.id));
  const algorithmTopic = new Map(ALL_ALGORITHMS.map((a) => [a.id, a.topicId]));
  const seen = new Map();
  const seenTopics = new Set();

  for (const t of PRACTICE_TOPICS) {
    assert.ok(topics.has(t.topicId), `${t.topicId}: unknown topic`);
    assert.ok(!seenTopics.has(t.topicId), `${t.topicId}: duplicate file`);
    seenTopics.add(t.topicId);

    for (const [id, p] of Object.entries(t.problems)) {
      assert.match(id, /^[a-z0-9-]+$/, `${id}: ids are kebab-case`);
      assert.ok(p.title && p.platform && ["Easy", "Medium", "Hard"].includes(p.difficulty), `${id}: incomplete`);
      assert.match(p.url, /^https:\/\//, `${id}: url must be https`);
      if (seen.has(id)) assert.deepEqual(p, seen.get(id), `${id}: the same id must mean the same question in every file`);
      seen.set(id, p);
    }

    const listed = [...t.important, ...t.sections.flatMap((s) => s.problems)];
    for (const id of listed) assert.ok(t.problems[id], `${t.topicId}: ${id} is listed but not defined`);
    for (const s of t.sections) {
      assert.ok(Boolean(s.algorithmId) !== Boolean(s.title), `${t.topicId}: a section has either algorithmId or title`);
      if (s.algorithmId) assert.equal(algorithmTopic.get(s.algorithmId), t.topicId, `${s.algorithmId}: not an algorithm of ${t.topicId}`);
    }
  }
});

test("Bubble Sort practice uses LeetCode and GeeksforGeeks in difficulty order", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const bubbleSort = sorting.sections.find((section) => section.algorithmId === "bubble-sort");
  const problems = bubbleSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium", "Hard"]);
  assert.ok(problems.some((problem) => problem.platform === "LeetCode"));
  assert.ok(problems.some((problem) => problem.platform === "GeeksforGeeks"));
  assert.ok(problems.every((problem) => ["LeetCode", "GeeksforGeeks"].includes(problem.platform)));
  assert.ok(problems.every((problem) => /^https:\/\//.test(problem.url)));
});

test("Selection Sort practice includes sorting and order-statistic challenges", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const selectionSort = sorting.sections.find((section) => section.algorithmId === "selection-sort");
  const problems = selectionSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium", "Medium", "Medium"]);
  assert.ok(problems.some((problem) => problem.platform === "LeetCode"));
  assert.ok(problems.some((problem) => problem.platform === "GeeksforGeeks"));
  assert.ok(problems.some((problem) => problem.title === "Selection Sort"));
  assert.ok(problems.some((problem) => problem.title.includes("Kth")));
});

test("Insertion Sort practice links to array and linked-list versions", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const insertionSort = sorting.sections.find((section) => section.algorithmId === "insertion-sort");
  const problems = insertionSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium"]);
  assert.deepEqual(problems.map((problem) => problem.platform), ["GeeksforGeeks", "LeetCode"]);
  assert.ok(problems.every((problem) => /^https:\/\//.test(problem.url)));
});

test("Merge Sort practice includes a direct exercise and a merge-based challenge", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const mergeSort = sorting.sections.find((section) => section.algorithmId === "merge-sort");
  const problems = mergeSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium", "Hard"]);
  assert.ok(problems.some((problem) => problem.title === "Merge Sort"));
  assert.ok(problems.some((problem) => problem.title === "Sort an Array"));
  assert.ok(problems.some((problem) => problem.title === "Count Inversions"));
  assert.ok(problems.every((problem) => ["LeetCode", "GeeksforGeeks"].includes(problem.platform)));
});

test("Quick Sort practice includes a direct exercise and sorting applications", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const quickSort = sorting.sections.find((section) => section.algorithmId === "quick-sort");
  const problems = quickSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium", "Medium"]);
  assert.ok(problems.some((problem) => problem.title === "Quick Sort"));
  assert.ok(problems.some((problem) => problem.title === "Sort an Array"));
  assert.ok(problems.some((problem) => problem.title === "Kth Largest Element in an Array"));
  assert.ok(problems.every((problem) => ["LeetCode", "GeeksforGeeks"].includes(problem.platform)));
});

test("Recursion practice has questions for every recursion algorithm", () => {
  const recursion = PRACTICE_TOPICS.find((topic) => topic.topicId === "recursion");
  const algorithmIds = recursion.sections.map((section) => section.algorithmId);
  assert.deepEqual(algorithmIds.sort(), ["factorial-fibonacci", "generate-subsets", "tower-of-hanoi"]);
  assert.ok(recursion.sections.every((section) => section.problems.length > 0));
});

test("Backtracking practice has questions for every algorithm", () => {
  const backtracking = PRACTICE_TOPICS.find((topic) => topic.topicId === "backtracking");
  const algorithmIds = backtracking.sections.map((section) => section.algorithmId);
  assert.deepEqual(algorithmIds.sort(), ["combination-sum", "n-queens", "permutations", "rat-in-a-maze", "sudoku-solver"]);
  assert.ok(backtracking.sections.every((section) => section.problems.length > 0));
  assert.ok(backtracking.important.length >= 3);
  assert.ok(backtracking.important.every((id) => backtracking.problems[id]));
});

test("Dynamic Programming practice covers every implemented algorithm card", () => {
  const dynamicProgramming = PRACTICE_TOPICS.find((topic) => topic.topicId === "dynamic-programming");
  assert.deepEqual(
    dynamicProgramming.sections.map((section) => section.algorithmId),
    ["fibonacci-dp", "coin-change", "knapsack-01", "longest-common-subsequence", "longest-increasing-subsequence", "edit-distance"]
  );
  assert.ok(dynamicProgramming.sections.every((section) => section.problems.length > 0));
  assert.ok(dynamicProgramming.sections[1].problems.includes("lc-322"));
  assert.ok(dynamicProgramming.sections[2].problems.includes("gfg-0-1-knapsack"));
  assert.ok(dynamicProgramming.sections[3].problems.includes("lc-1143"));
});

test("Stack practice has questions for every stack algorithm", () => {
  const stack = PRACTICE_TOPICS.find((topic) => topic.topicId === "stack");
  const algorithmIds = ALL_ALGORITHMS.filter((algorithm) => algorithm.topicId === "stack").map((algorithm) => algorithm.id);
  const sections = stack.sections.filter((section) => section.algorithmId);

  assert.deepEqual(sections.map((section) => section.algorithmId).sort(), algorithmIds.sort());
  assert.ok(sections.every((section) => section.problems.length > 0));
});

test("Heap Sort practice includes a direct exercise and heap applications", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const heapSort = sorting.sections.find((section) => section.algorithmId === "heap-sort");
  const problems = heapSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium", "Medium"]);
  assert.deepEqual(problems.map((problem) => problem.title), ["Heap Sort", "Kth Largest Element in an Array", "Sort an Array"]);
  assert.deepEqual(problems.map((problem) => problem.platform), ["GeeksforGeeks", "LeetCode", "LeetCode"]);
  assert.ok(problems.every((problem) => /^https:\/\//.test(problem.url)));
});

test("Counting Sort practice includes a direct exercise and key-based sorting applications", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const countingSort = sorting.sections.find((section) => section.algorithmId === "counting-sort");
  const problems = countingSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium", "Medium"]);
  assert.deepEqual(problems.map((problem) => problem.title), ["Counting Sort", "Sort Colors", "Sort an Array"]);
  assert.deepEqual(problems.map((problem) => problem.platform), ["GeeksforGeeks", "LeetCode", "LeetCode"]);
  assert.ok(problems.every((problem) => /^https:\/\//.test(problem.url)));
});

test("Radix Sort practice includes the direct algorithm and sorting applications", () => {
  const sorting = PRACTICE_TOPICS.find((topic) => topic.topicId === "sorting");
  const radixSort = sorting.sections.find((section) => section.algorithmId === "radix-sort");
  const problems = radixSort.problems.map((id) => sorting.problems[id]);

  assert.deepEqual(problems.map((problem) => problem.difficulty), ["Easy", "Medium", "Medium"]);
  assert.deepEqual(problems.map((problem) => problem.title), ["Radix Sort", "Maximum Gap", "Sort an Array"]);
  assert.deepEqual(problems.map((problem) => problem.platform), ["GeeksforGeeks", "LeetCode", "LeetCode"]);
  assert.ok(problems.every((problem) => /^https:\/\//.test(problem.url)));
});

test("Arrays practice covers every curriculum algorithm and has an Important list", () => {
  const arrays = PRACTICE_TOPICS.find((topic) => topic.topicId === "arrays");
  const arrayAlgorithms = CURRICULUM.find((topic) => topic.id === "arrays").algorithms;

  assert.deepEqual(
    arrays.sections.filter((section) => section.algorithmId).map((section) => section.algorithmId).sort(),
    arrayAlgorithms.map((algorithm) => algorithm.id).sort()
  );
  assert.ok(arrays.important.length >= 5);
  assert.ok(arrays.important.every((id) => arrays.problems[id]));
  assert.ok(arrays.sections.find((section) => section.algorithmId === "prefix-sum").problems.includes("lc-560"));
  assert.ok(arrays.sections.find((section) => section.algorithmId === "array-rotation").problems.includes("lc-189"));
  assert.ok(arrays.sections.find((section) => section.algorithmId === "kadanes-algorithm").problems.includes("lc-53"));
  assert.ok(arrays.sections.find((section) => section.algorithmId === "dutch-national-flag").problems.includes("lc-75"));
  const majorityVote = arrays.sections.find((section) => section.algorithmId === "boyer-moore-majority-vote");
  assert.ok(majorityVote.problems.includes("lc-169"));
  assert.ok(majorityVote.problems.includes("lc-229"));
});

test("Prefix Sum practice includes core range-query and prefix applications", () => {
  const arrays = PRACTICE_TOPICS.find((topic) => topic.topicId === "arrays");
  const prefixSum = arrays.sections.find((section) => section.algorithmId === "prefix-sum");
  const problems = prefixSum.problems.map((id) => arrays.problems[id]);

  assert.deepEqual(prefixSum.problems, ["lc-1480", "lc-303", "lc-724", "lc-560", "lc-974"]);
  assert.ok(problems.some((problem) => problem.title === "Running Sum of 1d Array"));
  assert.ok(problems.some((problem) => problem.title === "Range Sum Query - Immutable"));
  assert.ok(problems.some((problem) => problem.title === "Subarray Sum Equals K"));
  assert.ok(problems.every((problem) => problem.platform === "LeetCode"));
});

test("topicPractice marks a solved question everywhere it appears", () => {
  const bs = topicPractice("binary-search", new Set(["lc-704"]));
  assert.equal(bs.important.find((p) => p.id === "lc-704").solved, true);
  const classic = bs.sections.find((s) => s.algorithmId === "classic-binary-search");
  assert.equal(classic.problems.find((p) => p.id === "lc-704").solved, true);
  assert.equal(bs.solvedCount, 1);
  assert.equal(bs.total, 13);
});

test("topics without questions return empty lists", () => {
  assert.deepEqual(topicPractice("queue"), { topicId: "queue", important: [], sections: [], total: 0, solvedCount: 0 });
  assert.ok(totalProblems() >= 13);
});

test("Frequency Counting practice lists direct and duplicate-count applications", () => {
  const hashing = PRACTICE_TOPICS.find((topic) => topic.topicId === "hashing");
  const frequencyCounting = hashing.sections.find((section) => section.algorithmId === "frequency-counting");
  const problems = frequencyCounting.problems.map((id) => hashing.problems[id]);

  assert.deepEqual(frequencyCounting.problems, ["lc-1", "lc-49"]);
  assert.deepEqual(problems.map((problem) => problem.title), ["Two Sum", "Group Anagrams"]);
  assert.ok(problems.every((problem) => /^https:\/\//.test(problem.url)));
});

test("Separate Chaining practice lists hash-set and collision applications", () => {
  const hashing = PRACTICE_TOPICS.find((topic) => topic.topicId === "hashing");
  const separateChaining = hashing.sections.find((section) => section.algorithmId === "separate-chaining");
  const problems = separateChaining.problems.map((id) => hashing.problems[id]);

  assert.deepEqual(separateChaining.problems, ["lc-705", "lc-706", "lc-49"]);
  assert.deepEqual(problems.map((problem) => problem.title), ["Design HashSet", "Design HashMap", "Group Anagrams"]);
  assert.ok(problems.every((problem) => /^https:\/\//.test(problem.url)));
});

test("Searching practice covers every curriculum algorithm and has an Important list", () => {
  const searching = PRACTICE_TOPICS.find((topic) => topic.topicId === "searching");
  const searchingAlgorithms = CURRICULUM.find((topic) => topic.id === "searching").algorithms;

  assert.deepEqual(
    searching.sections.filter((section) => section.algorithmId).map((section) => section.algorithmId).sort(),
    searchingAlgorithms.map((algorithm) => algorithm.id).sort()
  );
  assert.ok(searching.important.length >= 5);
  assert.ok(searching.important.every((id) => searching.problems[id]));
  assert.ok(searching.sections.every((section) => section.problems.length > 0));
});
