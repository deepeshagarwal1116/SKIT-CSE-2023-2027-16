import { api } from "../../shared/api/client";

/** Learning progress computed from quiz attempts. See server/src/routes/analytics.js for the shape. */
export const getQuizAnalytics = () => api("/api/analytics/quizzes");
