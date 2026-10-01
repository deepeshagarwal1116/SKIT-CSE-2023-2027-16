import { useMemo } from "react";
import { getQuizAnalytics } from "./api";
import { computeMastery } from "./mastery";
import { ALL_ALGORITHMS } from "../topics/topics";
import { useApi } from "../../shared/hooks/useApi";

/** Quiz analytics from the server plus mastery computed against the curriculum. */
export function useProgress() {
  const { data, error, loading, reload } = useApi(getQuizAnalytics, []);
  const mastery = useMemo(() => computeMastery(ALL_ALGORITHMS, data?.algorithms), [data]);
  return { analytics: data, mastery, error, loading, reload };
}
