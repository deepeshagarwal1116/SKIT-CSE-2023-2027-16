import test from "node:test";
import assert from "node:assert/strict";

import { EXAMS } from "../src/content/exams/index.js";
import { QUIZ_BANKS } from "../src/content/quizzes/index.js";
import { CURRICULUM } from "../../src/features/topics/curriculum.js";
import { buildPaper, gradeExam, publicPaper, reviewQuestions } from "../src/services/examService.js";

const exam = {
  topicId: "demo",
  title: "Demo",
  durationMinutes: 30,
  questions: [
    { id: "e1", prompt: "1?", options: ["a", "b", "c"], answer: 2, explanation: "x1" },
    { id: "e2", prompt: "2?", options: ["a", "b"], answer: 0, explanation: "x2" },
  ],
};

test("every topic has exactly one exam, and exams are well formed", () => {
  assert.deepEqual(EXAMS.map((e) => e.topicId).sort(), CURRICULUM.map((t) => t.id).sort());
  const ids = new Set(QUIZ_BANKS.flatMap((b) => b.questions.map((q) => q.id)));
  for (const e of EXAMS) {
    assert.ok(e.durationMinutes > 0, `${e.topicId}: durationMinutes`);
    assert.ok(e.questions.length >= 1 && e.questions.length <= 60, `${e.topicId}: question count`);
    assert.equal(e.questions.length, 30, `${e.topicId}: every topic exam must contain 30 questions`);
    for (const q of e.questions) {
      assert.ok(!ids.has(q.id), `${q.id}: question ids must be unique across quizzes and exams`);
      ids.add(q.id);
      assert.ok(q.prompt && q.explanation, `${q.id}: prompt and explanation are required`);
      assert.ok(q.options.length >= 2, `${q.id}: at least two options`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${q.id}: answer out of range`);
    }
  }
});

test("the Binary Search exam is complete: 30 questions, 30 minutes", () => {
  const bs = EXAMS.find((e) => e.topicId === "binary-search");
  assert.equal(bs.questions.length, 30);
  assert.equal(bs.durationMinutes, 30);
});

test("the Sorting exam is complete: 30 questions, 30 minutes", () => {
  const sorting = EXAMS.find((e) => e.topicId === "sorting");
  assert.equal(sorting.questions.length, 30);
  assert.equal(sorting.durationMinutes, 30);
});

test("the Arrays exam covers the full topic: 30 questions, 30 minutes", () => {
  const arrays = EXAMS.find((e) => e.topicId === "arrays");
  assert.equal(arrays.questions.length, 30);
  assert.equal(arrays.durationMinutes, 30);
  for (const prefix of ["arr-tp-", "arr-ps-", "arr-rot-", "arr-kad-", "arr-dnf-", "arr-bm-"]) {
    assert.equal(arrays.questions.filter((q) => q.id.startsWith(prefix)).length, 5, `${prefix} coverage`);
  }
});

test("the Linked List exam is complete: 30 questions, 30 minutes", () => {
  const linkedList = EXAMS.find((e) => e.topicId === "linked-list");
  assert.equal(linkedList.questions.length, 30);
  assert.equal(linkedList.durationMinutes, 30);
});

test("the Recursion exam is complete: 30 questions, 30 minutes", () => {
  const recursion = EXAMS.find((e) => e.topicId === "recursion");
  assert.equal(recursion.questions.length, 30);
  assert.equal(recursion.durationMinutes, 30);
});

test("the Stack exam is complete: 30 questions, 30 minutes", () => {
  const stack = EXAMS.find((e) => e.topicId === "stack");
  assert.equal(stack.questions.length, 30);
  assert.equal(stack.durationMinutes, 30);
});

test("the Searching exam is complete: 30 questions, 30 minutes", () => {
  const searching = EXAMS.find((e) => e.topicId === "searching");
  assert.equal(searching.questions.length, 30);
  assert.equal(searching.durationMinutes, 30);
});

test("the Backtracking exam is complete: 30 questions, 30 minutes", () => {
  const backtracking = EXAMS.find((e) => e.topicId === "backtracking");
  assert.equal(backtracking.questions.length, 30);
  assert.equal(backtracking.durationMinutes, 30);
});

test("a paper contains every question once, each with every option once", () => {
  const paper = buildPaper(exam);
  assert.deepEqual(paper.map((p) => p.questionId).sort(), ["e1", "e2"]);
  for (const p of paper) {
    const q = exam.questions.find((x) => x.id === p.questionId);
    assert.deepEqual([...p.optionOrder].sort(), q.options.map((_, i) => i));
  }
});

test("the public paper shows shuffled options and hides answers", () => {
  const paper = [{ questionId: "e1", optionOrder: [2, 0, 1] }, { questionId: "e2", optionOrder: [1, 0] }];
  const shown = publicPaper(exam, paper);
  assert.deepEqual(shown[0], { id: "e1", prompt: "1?", options: ["c", "a", "b"] });
});

test("grading maps the shown position back to the original option", () => {
  const paper = [{ questionId: "e1", optionOrder: [2, 0, 1] }, { questionId: "e2", optionOrder: [1, 0] }];
  // e1: position 0 shows option 2, which is correct. e2 is left unanswered.
  const graded = gradeExam(exam, paper, [{ questionId: "e1", selectedIndex: 0 }]);
  assert.equal(graded.correctCount, 1);
  assert.equal(graded.totalQuestions, 2);
  assert.equal(graded.score, 50);
  assert.deepEqual(graded.results[0], { questionId: "e1", selectedOption: 2, correctOption: 2, isCorrect: true });
  assert.equal(graded.results[1].selectedOption, null);
});

test("grading rejects answers that do not belong to the paper", () => {
  const paper = buildPaper(exam);
  assert.throws(() => gradeExam(exam, paper, [{ questionId: "nope", selectedIndex: 0 }]), { status: 400 });
  assert.throws(
    () => gradeExam(exam, paper, [{ questionId: "e1", selectedIndex: 0 }, { questionId: "e1", selectedIndex: 1 }]),
    { status: 400 }
  );
});

test("the Trees exam is complete: 30 questions, 30 minutes", () => {
  const trees = EXAMS.find((e) => e.topicId === "trees");
  assert.equal(trees.questions.length, 30);
  assert.equal(trees.durationMinutes, 30);
});

test("the review shows the attempt exactly as it was presented", () => {
  const paper = [{ questionId: "e2", optionOrder: [1, 0] }, { questionId: "e1", optionOrder: [2, 0, 1] }];
  const graded = gradeExam(exam, paper, [{ questionId: "e2", selectedIndex: 0 }, { questionId: "e1", selectedIndex: 0 }]);
  const review = reviewQuestions(exam, { paper, answers: graded.results });
  assert.equal(review[0].id, "e2");
  assert.deepEqual(review[0].options, ["b", "a"]);
  assert.equal(review[0].selectedIndex, 0); // picked "b"
  assert.equal(review[0].correctIndex, 1); // "a" is correct
  assert.equal(review[0].isCorrect, false);
  assert.equal(review[1].correctIndex, 0);
  assert.equal(review[1].isCorrect, true);
});
