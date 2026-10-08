import { api } from "../../shared/api/client";

// Client for server/src/routes/exams.js (timed topic exams). Questions and answers stay on
// the server; the browser only receives them for review after submitting.

const enc = encodeURIComponent;

/** { exam: { title, durationMinutes, questionCount, targetQuestions }, inProgress, attempts } */
export const getExam = (topicId) => api(`/api/exams/${enc(topicId)}`);

/** Start or resume: { attemptId, resumed, expiresAt, serverTime, exam, questions: [{ id, prompt, options }] } */
export const startExam = (topicId) => api(`/api/exams/${enc(topicId)}/start`, { method: "POST" });

/** answers: [{ questionId, selectedIndex }] as shown on screen. Resolves with the review. */
export const submitExam = (attemptId, answers) =>
  api(`/api/exams/attempts/${enc(attemptId)}/submit`, { method: "POST", body: { answers } });

/** { attempt, title, questions: [{ prompt, options, selectedIndex, correctIndex, isCorrect, explanation }] } */
export const getExamReview = (attemptId) => api(`/api/exams/attempts/${enc(attemptId)}`);

/** "12m 05s" */
export const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined) return "–";
  const m = Math.floor(seconds / 60);
  const s = String(Math.max(0, seconds % 60)).padStart(2, "0");
  return `${m}m ${s}s`;
};
