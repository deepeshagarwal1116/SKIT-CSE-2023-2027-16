// Topic exam logic that does not touch the database, so it is easy to test: building a
// shuffled paper, showing it without answers, grading it and building the review.
import { EXAMS } from "../content/exams/index.js";
import { HttpError } from "../utils/httpError.js";

/** Target size of a finished exam; smaller exams still work and are shown as "in progress". */
export const EXAM_TARGET_QUESTIONS = 30;
/** Extra seconds accepted after the timer ends (network delay on auto-submit). */
export const EXAM_GRACE_SECONDS = 60;

const BY_TOPIC = new Map(EXAMS.map((exam) => [exam.topicId, exam]));

export function getExam(topicId) {
  const exam = BY_TOPIC.get(topicId);
  if (!exam) throw new HttpError(404, "There is no exam for this topic yet.");
  return exam;
}

export const examInfo = (exam) => ({
  topicId: exam.topicId,
  title: exam.title,
  durationMinutes: exam.durationMinutes,
  questionCount: exam.questions.length,
  targetQuestions: EXAM_TARGET_QUESTIONS,
});

function shuffle(list, random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * A new paper: every question of the exam in a random order, each with its options in a
 * random order. `optionOrder[i]` is the original index of the option shown at position i.
 */
export function buildPaper(exam, random = Math.random) {
  return shuffle(exam.questions, random).map((q) => ({
    questionId: q.id,
    optionOrder: shuffle(
      q.options.map((_, i) => i),
      random
    ),
  }));
}

const questionMap = (exam) => new Map(exam.questions.map((q) => [q.id, q]));

/** The paper as sent to the browser: no answers or explanations. */
export function publicPaper(exam, paper) {
  const byId = questionMap(exam);
  return paper
    .filter((p) => byId.has(p.questionId))
    .map(({ questionId, optionOrder }) => {
      const q = byId.get(questionId);
      return { id: q.id, prompt: q.prompt, options: optionOrder.map((i) => q.options[i]) };
    });
}

/**
 * Grade a submission. `answers` is [{ questionId, selectedIndex }] where selectedIndex is the
 * position the student saw (or null). Questions they did not answer count as incorrect.
 * Stored answers use original option indexes so they stay valid for the review.
 */
export function gradeExam(exam, paper, answers = []) {
  const byId = questionMap(exam);
  const inPaper = new Map(paper.map((p) => [p.questionId, p]));
  const chosen = new Map();
  for (const { questionId, selectedIndex } of answers) {
    if (!inPaper.has(questionId) || chosen.has(questionId)) {
      throw new HttpError(400, "These answers do not match this exam attempt.");
    }
    chosen.set(questionId, selectedIndex);
  }

  const results = paper
    .filter((p) => byId.has(p.questionId))
    .map(({ questionId, optionOrder }) => {
      const q = byId.get(questionId);
      const shown = chosen.get(questionId);
      const valid = Number.isInteger(shown) && shown >= 0 && shown < optionOrder.length;
      const selectedOption = valid ? optionOrder[shown] : null;
      return { questionId, selectedOption, correctOption: q.answer, isCorrect: selectedOption === q.answer };
    });

  const correctCount = results.filter((r) => r.isCorrect).length;
  const totalQuestions = results.length;
  return {
    results,
    totalQuestions,
    correctCount,
    incorrectCount: totalQuestions - correctCount,
    score: totalQuestions ? Math.round((correctCount / totalQuestions) * 100) : 0,
  };
}

/** Full review of a finished attempt: each question as it was shown, the student's answer, the correct answer. */
export function reviewQuestions(exam, attempt) {
  const byId = questionMap(exam);
  const answerById = new Map((attempt.answers || []).map((a) => [a.questionId, a]));
  return attempt.paper.map(({ questionId, optionOrder }, position) => {
    const q = byId.get(questionId);
    if (!q) return { id: questionId, position: position + 1, missing: true };
    const a = answerById.get(questionId);
    const shownIndex = (original) => (original === null || original === undefined ? null : optionOrder.indexOf(original));
    return {
      id: q.id,
      position: position + 1,
      prompt: q.prompt,
      options: optionOrder.map((i) => q.options[i]),
      selectedIndex: shownIndex(a?.selectedOption ?? null),
      correctIndex: shownIndex(q.answer),
      isCorrect: Boolean(a?.isCorrect),
      explanation: q.explanation,
    };
  });
}
