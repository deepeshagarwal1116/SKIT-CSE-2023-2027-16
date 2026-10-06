import { useMemo } from "react";
import { getPracticeStats, getQuizAnalytics } from "./api";
import { computeMastery, masteryItems, masteryStats } from "./mastery";
import { QUIZ_ITEMS } from "../topics/topics";
import { listQuizzes } from "../quiz/api";
import { useApi } from "../../shared/hooks/useApi";

const load = () =>
  Promise.all([getQuizAnalytics(), getPracticeStats(), listQuizzes()]).then(([analytics, practice, quizzes]) => ({
    analytics,
    practice,
    quizIds: quizzes.map((q) => q.quizId),
  }));

/**
 * Everything the progress views need:
 *   analytics  quiz + exam results and history (mastery)
 *   practice   solved questions, calendar and streak (the streak counts solved questions only)
 *   mastery    computed against the curriculum; algorithms count once their quiz exists
 */
export function useProgress() {
  const { data, error, loading, reload } = useApi(load, []);
  const mastery = useMemo(
    () => computeMastery(masteryItems(QUIZ_ITEMS, data?.quizIds ?? []), masteryStats(data?.analytics)),
    [data]
  );
  return { analytics: data?.analytics ?? null, practice: data?.practice ?? null, mastery, error, loading, reload };
}
