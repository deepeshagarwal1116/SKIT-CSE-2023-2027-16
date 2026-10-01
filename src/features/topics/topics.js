// Topics and algorithms as the UI uses them: curriculum.js data plus icon and colour.
// Edit curriculum.js to add topics or algorithms; edit TOPIC_LOOK below for their appearance.
import {
  ArrowDownUp,
  ArrowRightLeft,
  Binary,
  Brackets,
  Calculator,
  CheckCircle,
  GitBranch,
  Hash,
  Layers,
  Navigation,
  Network,
  Repeat,
  ScanLine,
  Search,
  SearchCode,
  Share2,
  Target,
  Type,
  Workflow,
  Wrench,
  Zap,
} from "lucide-react";
import { CURRICULUM, ALL_ALGORITHMS, QUIZ_ITEMS } from "./curriculum";

// Tailwind only ships classes it can find written out in full, so colours are listed here
// rather than built from strings like `text-${color}-400`.
export const ACCENTS = {
  amber: { gradient: "from-amber-500 to-yellow-600", iconBg: "bg-amber-500/20", iconColor: "text-amber-400", border: "border-amber-500/30" },
  sky: { gradient: "from-sky-500 to-blue-600", iconBg: "bg-sky-500/20", iconColor: "text-sky-400", border: "border-sky-500/30" },
  teal: { gradient: "from-teal-500 to-emerald-600", iconBg: "bg-teal-500/20", iconColor: "text-teal-400", border: "border-teal-500/30" },
  purple: { gradient: "from-purple-500 to-pink-600", iconBg: "bg-purple-500/20", iconColor: "text-purple-400", border: "border-purple-500/30" },
  red: { gradient: "from-red-500 to-orange-600", iconBg: "bg-red-500/20", iconColor: "text-red-400", border: "border-red-500/30" },
  blue: { gradient: "from-blue-500 to-indigo-600", iconBg: "bg-blue-500/20", iconColor: "text-blue-400", border: "border-blue-500/30" },
  indigo: { gradient: "from-indigo-500 to-blue-600", iconBg: "bg-indigo-500/20", iconColor: "text-indigo-400", border: "border-indigo-500/30" },
  slate: { gradient: "from-slate-500 to-gray-600", iconBg: "bg-slate-500/20", iconColor: "text-slate-400", border: "border-slate-500/30" },
  violet: { gradient: "from-violet-500 to-purple-600", iconBg: "bg-violet-500/20", iconColor: "text-violet-400", border: "border-violet-500/30" },
  cyan: { gradient: "from-cyan-500 to-blue-600", iconBg: "bg-cyan-500/20", iconColor: "text-cyan-400", border: "border-cyan-500/30" },
  fuchsia: { gradient: "from-fuchsia-500 to-violet-600", iconBg: "bg-fuchsia-500/20", iconColor: "text-fuchsia-400", border: "border-fuchsia-500/30" },
  orange: { gradient: "from-orange-500 to-amber-600", iconBg: "bg-orange-500/20", iconColor: "text-orange-400", border: "border-orange-500/30" },
  emerald: { gradient: "from-emerald-500 to-green-600", iconBg: "bg-emerald-500/20", iconColor: "text-emerald-400", border: "border-emerald-500/30" },
  lime: { gradient: "from-lime-500 to-green-600", iconBg: "bg-lime-500/20", iconColor: "text-lime-400", border: "border-lime-500/30" },
  pink: { gradient: "from-pink-500 to-rose-600", iconBg: "bg-pink-500/20", iconColor: "text-pink-400", border: "border-pink-500/30" },
};


const TOPIC_LOOK = {
  sorting: { icon: ArrowDownUp, accent: "amber" },
  arrays: { icon: Brackets, accent: "sky" },
  "binary-search": { icon: SearchCode, accent: "teal" },
  strings: { icon: Type, accent: "purple" },
  searching: { icon: Search, accent: "teal" },
  hashing: { icon: Hash, accent: "red" },
  "linked-list": { icon: GitBranch, accent: "blue" },
  recursion: { icon: Repeat, accent: "indigo" },
  "bit-manipulation": { icon: Binary, accent: "slate" },
  stack: { icon: Layers, accent: "violet" },
  queue: { icon: ArrowRightLeft, accent: "cyan" },
  "sliding-window": { icon: ScanLine, accent: "fuchsia" },
  heaps: { icon: Workflow, accent: "orange" },
  trees: { icon: Share2, accent: "emerald" },
  graphs: { icon: Network, accent: "sky" },
  pathfinding: { icon: Navigation, accent: "indigo" },
  greedy: { icon: Target, accent: "lime" },
  backtracking: { icon: CheckCircle, accent: "pink" },
  "dynamic-programming": { icon: Zap, accent: "violet" },
  design: { icon: Wrench, accent: "orange" },
  math: { icon: Calculator, accent: "blue" },
};

export const TOPICS = CURRICULUM.map((topic) => ({ icon: Layers, accent: "slate", ...TOPIC_LOOK[topic.id], ...topic }));

const TOPIC_BY_ID = new Map(TOPICS.map((t) => [t.id, t]));
const ALGORITHM_BY_ID = new Map(ALL_ALGORITHMS.map((a) => [a.id, a]));

export { ALL_ALGORITHMS, QUIZ_ITEMS };
export const getTopic = (id) => TOPIC_BY_ID.get(id) ?? null;
/** The algorithm with its `topicId`, or null. */
export const getAlgorithm = (id) => ALGORITHM_BY_ID.get(id) ?? null;
const QUIZ_ITEM_BY_ID = new Map(QUIZ_ITEMS.map((i) => [i.id, i]));

/** A topic or algorithm (anything with a quiz) plus the page it lives on, or null. */
export const getQuizItem = (id) => {
  const item = QUIZ_ITEM_BY_ID.get(id);
  if (!item) return null;
  return { ...item, to: item.kind === "topic" ? `/topics/${item.id}` : `/topics/${item.topicId}/${item.id}` };
};
export const accentOf = (topic) => ACCENTS[topic?.accent] ?? ACCENTS.slate;
