import { useCallback, useEffect, useState } from "react";
import { getTopicPractice, setSolved } from "./api";

const mark = (problems, id, solved) => problems.map((p) => (p.id === id ? { ...p, solved } : p));

/** Recount from the lists so a question listed in several places is counted once. */
function withCounts(data) {
  const solved = new Map();
  for (const p of [...data.important, ...data.sections.flatMap((s) => s.problems)]) solved.set(p.id, p.solved);
  return { ...data, solvedCount: [...solved.values()].filter(Boolean).length };
}

/**
 * A topic's practice questions with "Solved" ticks. Ticking updates every place the question
 * appears straight away, then saves; if saving fails the tick is rolled back.
 */
export function useTopicPractice(topicId) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    let active = true;
    setState({ data: null, error: null, loading: true });
    getTopicPractice(topicId)
      .then((data) => active && setState({ data, error: null, loading: false }))
      .catch((error) => active && setState({ data: null, error, loading: false }));
    return () => {
      active = false;
    };
  }, [topicId]);

  const toggle = useCallback(async (id, solved) => {
    const apply = (value) =>
      setState((s) =>
        s.data
          ? {
              ...s,
              data: withCounts({
                ...s.data,
                important: mark(s.data.important, id, value),
                sections: s.data.sections.map((sec) => ({ ...sec, problems: mark(sec.problems, id, value) })),
              }),
            }
          : s
      );

    setSaveError(null);
    apply(solved);
    try {
      await setSolved(id, solved);
    } catch (err) {
      apply(!solved);
      setSaveError(err);
    }
  }, []);

  return { ...state, saveError, toggle };
}
