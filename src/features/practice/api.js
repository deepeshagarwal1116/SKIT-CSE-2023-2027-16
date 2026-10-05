import { api } from "../../shared/api/client";

// Client for server/src/routes/practice.js. Questions live in server/src/content/practice.

const enc = encodeURIComponent;

/** A topic's questions: { important: [...], sections: [{ algorithmId? | title?, problems }], total, solvedCount } */
export const getTopicPractice = (topicId) => api(`/api/practice/${enc(topicId)}`);

/** Totals for the whole platform: { totalProblems, topics: { topicId: count }, solved: [ids] } */
export const getPracticeOverview = () => api("/api/practice");

/** Solved count, past-year calendar and streaks (the learning streak comes from these ticks). */
export const getPracticeStats = () => api("/api/practice/stats");

/** Tick or untick a question as solved. */
export const setSolved = (problemId, solved) =>
  api(`/api/practice/problems/${enc(problemId)}`, { method: "PUT", body: { solved } });
