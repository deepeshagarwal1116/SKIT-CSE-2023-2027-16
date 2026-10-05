import { useMemo } from "react";
import { getPracticeStats, getQuizAnalytics } from "./api";
import { computeMastery, masteryStats } from "./mastery";
import { QUIZ_ITEMS } from "../topics/topics";
import { useApi } from "../../shared/hooks/useApi";

const load = () => Promise.all([getQuizAnalytics(), getPracticeStats()]).then(([analytics, practice]) => ({ analytics, practice }));

/**
 * Everything the progress views need:
 *   analytics  quiz + exam results and history (mastery)
 *   practice   solved questions, calendar and streak (the streak counts solved questions only)
 *   mastery    computed against the curriculum
 */
export function useProgress() {
  const { data, error, loading, reload } = useApi(load, []);
  const mastery = useMemo(() => computeMastery(QUIZ_ITEMS, masteryStats(data?.analytics)), [data]);
  return { analytics: data?.analytics ?? null, practice: data?.practice ?? null, mastery, error, loading, reload };
}
