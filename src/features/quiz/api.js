import { api } from "../../shared/api/client";

// Client for server/src/routes/quizzes.js. Question banks and grading live on the server,
// so correct answers are never sent to the browser before an attempt is submitted.

const enc = encodeURIComponent;

/** [{ topicId, title, questionCount, questionsPerAttempt }] */
export const listQuizzes = () => api("/api/quizzes").then((r) => r.quizzes);

/** A fresh set of questions: { topicId, title, questions: [{ id, prompt, options }] } */
export const startQuiz = (topicId) => api(`/api/quizzes/${enc(topicId)}`);

/** answers: [{ questionId, selectedIndex }]. Resolves with { attempt, results }. */
export const submitQuizAttempt = (topicId, answers) =>
  api(`/api/quizzes/${enc(topicId)}/attempts`, { method: "POST", body: { answers } });

/** The user's recent attempts for one topic, newest first. */
export const getQuizAttempts = (topicId) => api(`/api/quizzes/${enc(topicId)}/attempts`).then((r) => r.attempts);
