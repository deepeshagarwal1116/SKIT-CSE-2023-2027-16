import { api } from "../../shared/api/client";

// Client for server/src/routes/quizzes.js. Question banks and grading live on the server,
// so correct answers are never sent to the browser before an attempt is submitted.

const enc = encodeURIComponent;

/** [{ algorithmId, title, questionCount, questionsPerAttempt }] */
export const listQuizzes = () => api("/api/quizzes").then((r) => r.quizzes);

/** A fresh set of questions: { algorithmId, title, questions: [{ id, prompt, options }] } */
export const startQuiz = (algorithmId) => api(`/api/quizzes/${enc(algorithmId)}`);

/** answers: [{ questionId, selectedIndex }]. Resolves with { attempt, results }. */
export const submitQuizAttempt = (algorithmId, answers) =>
  api(`/api/quizzes/${enc(algorithmId)}/attempts`, { method: "POST", body: { answers } });

/** The user's recent attempts for one algorithm, newest first. */
export const getQuizAttempts = (algorithmId) => api(`/api/quizzes/${enc(algorithmId)}/attempts`).then((r) => r.attempts);
