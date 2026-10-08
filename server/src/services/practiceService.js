// Practice questions (LeetCode / GfG links) from content/practice, with lookups by topic
// and by question id. A question id means the same question in every topic file.
import { PRACTICE_TOPICS } from "../content/practice/index.js";
import { HttpError } from "../utils/httpError.js";

/** Solved ticks are stored as accepted Submissions under this program id. */
export const PRACTICE_PROGRAM = "algovisualizer";

const BY_TOPIC = new Map(PRACTICE_TOPICS.map((t) => [t.topicId, t]));
const PROBLEMS = new Map();
for (const topic of PRACTICE_TOPICS) {
  for (const [id, problem] of Object.entries(topic.problems)) {
    if (!PROBLEMS.has(id)) PROBLEMS.set(id, { id, ...problem });
  }
}

export const problemExists = (id) => PROBLEMS.has(id);
export const totalProblems = () => PROBLEMS.size;

/** Number of distinct questions per topic, for progress totals. */
export const topicTotals = () =>
  Object.fromEntries(PRACTICE_TOPICS.map((t) => [t.topicId, Object.keys(t.problems).length]));

/**
 * A topic's questions with each one's solved state. Topics without a file get empty lists.
 * @param solved Set of solved question ids for the current user
 */
export function topicPractice(topicId, solved = new Set()) {
  if (!/^[a-z0-9-]+$/.test(topicId)) throw new HttpError(400, "Invalid topic.");
  const topic = BY_TOPIC.get(topicId);
  if (!topic) return { topicId, important: [], sections: [], total: 0, solvedCount: 0 };

  const expand = (ids) => ids.map((id) => ({ id, ...topic.problems[id], solved: solved.has(id) }));
  const ids = Object.keys(topic.problems);
  return {
    topicId,
    important: expand(topic.important),
    sections: topic.sections.map(({ problems, ...section }) => ({ ...section, problems: expand(problems) })),
    total: ids.length,
    solvedCount: ids.filter((id) => solved.has(id)).length,
  };
}
