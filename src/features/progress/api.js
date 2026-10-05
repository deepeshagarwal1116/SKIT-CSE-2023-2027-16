import { api } from "../../shared/api/client";

/** Quiz and exam results (mastery + history). See server/src/routes/analytics.js for the shape. */
export const getQuizAnalytics = () => api("/api/analytics/quizzes");

export { getPracticeStats } from "../practice/api";
