import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_BANKS } from "../src/content/quizzes/index.js";
import { QUIZ_ITEMS } from "../../src/features/topics/curriculum.js";
import { gradeAttempt, listQuizzes, selectQuestions, toPublicQuestion } from "../src/services/quizService.js";

const bank = {
  quizId: "demo",
  title: "Demo",
  questionsPerAttempt: 2,
  questions: [
    { id: "q1", prompt: "1?", options: ["a", "b"], answer: 0, explanation: "e1" },
    { id: "q2", prompt: "2?", options: ["a", "b"], answer: 1, explanation: "e2" },
    { id: "q3", prompt: "3?", options: ["a", "b"], answer: 1, explanation: "e3" },
  ],
};

test("every question bank is well formed", () => {
  const bankIds = new Set();
  const questionIds = new Set();
  const itemIds = new Set(QUIZ_ITEMS.map((item) => item.id));
  for (const b of QUIZ_BANKS) {
    assert.ok(itemIds.has(b.quizId), `${b.quizId}: not a topic or algorithm in src/features/topics/curriculum.js`);
    assert.ok(!bankIds.has(b.quizId), `${b.quizId}: duplicate bank`);
    bankIds.add(b.quizId);
    assert.ok(b.questionsPerAttempt >= 1, `${b.quizId}: questionsPerAttempt`);
    for (const q of b.questions) {
      assert.ok(!questionIds.has(q.id), `${q.id}: question ids must be unique`);
      questionIds.add(q.id);
      assert.ok(q.prompt && q.explanation, `${q.id}: prompt and explanation are required`);
      assert.ok(q.options.length >= 2, `${q.id}: needs at least two options`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${q.id}: answer out of range`);
    }
  }
});

test("algorithm quiz banks belong to algorithms (topics use exams instead)", () => {
  const algorithms = new Set(QUIZ_ITEMS.filter((i) => i.kind === "algorithm").map((i) => i.id));
  for (const b of QUIZ_BANKS) assert.ok(algorithms.has(b.quizId), `${b.quizId} is not an algorithm`);
});

test("listQuizzes caps questionsPerAttempt at the bank size", () => {
  const binarySearch = listQuizzes().find((q) => q.quizId === "classic-binary-search");
  assert.equal(binarySearch.questionCount, 15);
  assert.equal(binarySearch.questionsPerAttempt, 5);
  const bubbleSort = listQuizzes().find((q) => q.quizId === "bubble-sort");
  assert.equal(bubbleSort.questionCount, 15);
  assert.equal(bubbleSort.questionsPerAttempt, 5);
  const selectionSort = listQuizzes().find((q) => q.quizId === "selection-sort");
  assert.equal(selectionSort.questionCount, 15);
  assert.equal(selectionSort.questionsPerAttempt, 5);
  const insertionSort = listQuizzes().find((q) => q.quizId === "insertion-sort");
  assert.equal(insertionSort.questionCount, 15);
  assert.equal(insertionSort.questionsPerAttempt, 5);
  const mergeSort = listQuizzes().find((q) => q.quizId === "merge-sort");
  assert.equal(mergeSort.questionCount, 15);
  assert.equal(mergeSort.questionsPerAttempt, 5);
  const quickSort = listQuizzes().find((q) => q.quizId === "quick-sort");
  assert.equal(quickSort.questionCount, 15);
  assert.equal(quickSort.questionsPerAttempt, 5);
  const heapSort = listQuizzes().find((q) => q.quizId === "heap-sort");
  assert.equal(heapSort.questionCount, 15);
  assert.equal(heapSort.questionsPerAttempt, 5);
  const countingSort = listQuizzes().find((q) => q.quizId === "counting-sort");
  assert.equal(countingSort.questionCount, 15);
  assert.equal(countingSort.questionsPerAttempt, 5);
  const radixSort = listQuizzes().find((q) => q.quizId === "radix-sort");
  assert.equal(radixSort.questionCount, 15);
  assert.equal(radixSort.questionsPerAttempt, 5);
});

test("Linked List algorithm quizzes are available without changing Binary Search", () => {
  for (const quizId of ["singly-linked-list", "reverse-linked-list", "merge-two-sorted-lists", "floyd-cycle-detection", "doubly-linked-list"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 15);
    assert.equal(quiz.questionsPerAttempt, 5);
  }
  const binarySearch = listQuizzes().find((item) => item.quizId === "classic-binary-search");
  assert.equal(binarySearch.questionCount, 15);
  assert.equal(binarySearch.questionsPerAttempt, 5);
});

test("every recursion algorithm has a complete quiz bank", () => {
  for (const quizId of ["factorial-fibonacci", "tower-of-hanoi", "generate-subsets"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 15, `${quizId}: question count`);
    assert.equal(quiz.questionsPerAttempt, 5, `${quizId}: questions per attempt`);
  }
});

test("every Stack algorithm has a complete quiz bank", () => {
  for (const quizId of ["stack-operations", "balanced-parentheses", "stack-using-queues", "monotonic-stack", "infix-to-postfix"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 15, `${quizId}: question count`);
    assert.equal(quiz.questionsPerAttempt, 5, `${quizId}: questions per attempt`);
  }
});

test("every Backtracking algorithm has a complete quiz bank", () => {
  for (const quizId of ["permutations", "combination-sum", "rat-in-a-maze", "n-queens", "sudoku-solver"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 30, `${quizId}: question count`);
    assert.equal(quiz.questionsPerAttempt, 5, `${quizId}: questions per attempt`);
  }
});

test("Fibonacci and Coin Change DP algorithms have complete quiz banks", () => {
  for (const quizId of ["fibonacci-dp", "coin-change"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 15, `${quizId}: question count`);
    assert.equal(quiz.questionsPerAttempt, 5, `${quizId}: questions per attempt`);
  }
});

test("0/1 Knapsack has a complete algorithm quiz bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "knapsack-01");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("LIS and Edit Distance DP algorithms have complete quiz banks", () => {
  for (const quizId of ["longest-increasing-subsequence", "edit-distance"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 15, `${quizId}: question count`);
    assert.equal(quiz.questionsPerAttempt, 5, `${quizId}: questions per attempt`);
  }
});

test("Hashing algorithm quizzes are available", () => {
  for (const quizId of ["hash-table", "frequency-counting", "separate-chaining"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 15, `${quizId}: question count`);
    assert.equal(quiz.questionsPerAttempt, 5, `${quizId}: questions per attempt`);
  }
});

test("LFU Cache quiz is available", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "lfu-cache");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Dijkstra quiz is available", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "dijkstra");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Union-Find quiz has 20 four-option questions in the required difficulty mix", () => {
  const quizBank = QUIZ_BANKS.find((item) => item.quizId === "union-find");
  assert.ok(quizBank);
  assert.equal(quizBank.questions.length, 20);
  assert.equal(new Set(quizBank.questions.map((question) => question.id)).size, 20);
  assert.deepEqual(
    Object.fromEntries(["Easy", "Medium", "Hard"].map((difficulty) => [
      difficulty,
      quizBank.questions.filter((question) => question.difficulty === difficulty).length,
    ])),
    { Easy: 7, Medium: 7, Hard: 6 }
  );
  for (const question of quizBank.questions) {
    assert.equal(question.options.length, 4, `${question.id} must have four options`);
    assert.ok(question.explanation.length > 40, `${question.id} needs a detailed explanation`);
  }
});

test("every Searching algorithm has a complete quiz bank", () => {
  for (const quizId of ["linear-search", "jump-search", "interpolation-search", "exponential-search"]) {
    const quiz = listQuizzes().find((item) => item.quizId === quizId);
    assert.equal(quiz.questionCount, 15, `${quizId}: question count`);
    assert.equal(quiz.questionsPerAttempt, 5, `${quizId}: questions per attempt`);
  }
});

test("Palindrome Check quiz is available", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "palindrome-check");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Two Pointers quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "two-pointers");
  assert.equal(quiz.questionCount, 20);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Prefix Sum quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "prefix-sum");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Array Rotation quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "array-rotation");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Kadane's Algorithm quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "kadanes-algorithm");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Dutch National Flag quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "dutch-national-flag");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Boyer–Moore Majority Vote quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "boyer-moore-majority-vote");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("Matrix Binary Search quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "matrix-binary-search");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("selectQuestions picks distinct questions and prefers unseen ones", () => {
  const seen = new Map([["q1", 3], ["q2", 1]]);
  const picked = selectQuestions(bank.questions, 2, seen).map((q) => q.id).sort();
  assert.deepEqual(picked, ["q2", "q3"]);
});

test("selectQuestions never returns more than the bank holds", () => {
  assert.equal(selectQuestions(bank.questions, 10).length, 3);
});

test("public questions hide the answer and explanation", () => {
  assert.deepEqual(Object.keys(toPublicQuestion(bank.questions[0])).sort(), ["id", "options", "prompt"]);
});

test("AVL Tree Rotations quiz is available with a complete question bank", () => {
  const quiz = listQuizzes().find((item) => item.quizId === "avl-tree");
  assert.equal(quiz.questionCount, 15);
  assert.equal(quiz.questionsPerAttempt, 5);
});

test("gradeAttempt scores answers and treats skips as incorrect", () => {
  const graded = gradeAttempt(bank, [
    { questionId: "q1", selectedIndex: 0 },
    { questionId: "q2", selectedIndex: null },
  ]);
  assert.equal(graded.correctCount, 1);
  assert.equal(graded.incorrectCount, 1);
  assert.equal(graded.score, 50);
  assert.equal(graded.results[1].correctIndex, 1);
  assert.equal(graded.results[1].selectedIndex, null);
});

test("gradeAttempt rejects unknown, repeated or too many questions", () => {
  assert.throws(() => gradeAttempt(bank, [{ questionId: "nope", selectedIndex: 0 }]), { status: 400 });
  assert.throws(
    () => gradeAttempt(bank, [{ questionId: "q1", selectedIndex: 0 }, { questionId: "q1", selectedIndex: 0 }]),
    { status: 400 }
  );
  assert.throws(
    () => gradeAttempt(bank, bank.questions.map((q) => ({ questionId: q.id, selectedIndex: 0 }))),
    { status: 400 }
  );
  assert.throws(() => gradeAttempt(bank, []), { status: 400 });
});
