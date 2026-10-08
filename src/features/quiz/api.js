import { api } from "../../shared/api/client";

// Client for server/src/routes/quizzes.js. Question banks and grading live on the server,
// so correct answers are never sent to the browser before an attempt is submitted.

const enc = encodeURIComponent;

/** [{ quizId, title, questionCount, questionsPerAttempt, durationMinutes? }] */
export const listQuizzes = () => api("/api/quizzes").then((r) => r.quizzes);

/** A fresh set of questions: { quizId, title, durationMinutes?, questions: [{ id, prompt, options }] } */
export const startQuiz = (quizId) => api(`/api/quizzes/${enc(quizId)}`);

/** answers: [{ questionId, selectedIndex }]. Resolves with { attempt, results }. */
export const submitQuizAttempt = (quizId, answers) =>
  api(`/api/quizzes/${enc(quizId)}/attempts`, { method: "POST", body: { answers } });

/** The user's recent attempts for one quiz (a topic or an algorithm), newest first. */
export const getQuizAttempts = (quizId) => api(`/api/quizzes/${enc(quizId)}/attempts`).then((r) => r.attempts);
