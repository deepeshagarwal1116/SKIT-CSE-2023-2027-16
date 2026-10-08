// Quiz logic that does not touch the database, so it is easy to test:
// picking questions from a bank and grading a submitted attempt.
import { QUIZ_BANKS } from "../content/quizzes/index.js";
import { HttpError } from "../utils/httpError.js";

const BANKS = new Map(QUIZ_BANKS.map((bank) => [bank.quizId, bank]));

export const listQuizzes = () =>
  QUIZ_BANKS.map((bank) => ({
    quizId: bank.quizId,
    title: bank.title,
    questionCount: bank.questions.length,
    questionsPerAttempt: Math.min(bank.questionsPerAttempt, bank.questions.length),
    ...(bank.durationMinutes ? { durationMinutes: bank.durationMinutes } : {}),
  }));

export function getBank(quizId) {
  const bank = BANKS.get(quizId);
  if (!bank) throw new HttpError(404, "There is no quiz for this yet.");
  return bank;
}

function shuffle(list, random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick `count` questions, preferring the ones this user has seen least so that repeated
 * attempts rotate through the whole bank. Ties are broken randomly.
 *
 * @param questions   the bank's questions
 * @param count       how many to pick
 * @param seenCounts  Map of questionId -> times the user has already been asked it
 * @param random      injectable for tests
 */
export function selectQuestions(questions, count, seenCounts = new Map(), random = Math.random) {
  const seen = (q) => seenCounts.get(q.id) ?? 0;
  // Shuffle first so the stable sort leaves equally-seen questions in random order.
  const picked = shuffle(questions, random)
    .sort((a, b) => seen(a) - seen(b))
    .slice(0, count);
  return shuffle(picked, random);
}

/** The question as sent to the browser: no answer or explanation until it is graded. */
export const toPublicQuestion = ({ id, prompt, options }) => ({ id, prompt, options });

/**
 * Grade an attempt. `answers` is [{ questionId, selectedIndex }], where selectedIndex is
 * null for a skipped question. Throws a 400 if the answers do not match the bank.
 */
export function gradeAttempt(bank, answers) {
  const limit = Math.min(bank.questionsPerAttempt, bank.questions.length);
  if (!Array.isArray(answers) || answers.length === 0 || answers.length > limit) {
    throw new HttpError(400, `Answer between 1 and ${limit} questions.`);
  }

  const byId = new Map(bank.questions.map((q) => [q.id, q]));
  const used = new Set();

  const results = answers.map(({ questionId, selectedIndex }) => {
    const question = byId.get(questionId);
    if (!question || used.has(questionId)) throw new HttpError(400, "This quiz attempt is not valid. Start it again.");
    used.add(questionId);

    const answered = Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < question.options.length;
    return {
      questionId,
      selectedIndex: answered ? selectedIndex : null,
      correctIndex: question.answer,
      isCorrect: answered && selectedIndex === question.answer,
      explanation: question.explanation,
    };
  });

  const correctCount = results.filter((r) => r.isCorrect).length;
  return {
    results,
    totalQuestions: results.length,
    correctCount,
    incorrectCount: results.length - correctCount,
    score: Math.round((correctCount / results.length) * 100),
  };
}
