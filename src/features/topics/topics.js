// The list of DSA topics on the platform. This is the single source of truth for topic
// ids: visualizers, practice problems and the server's quiz banks are all keyed by `id`.
//
// To add a topic, append an entry here. Keep `id` stable once released, because quiz
// attempts and bookmarks stored in MongoDB refer to it.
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

/**
 * @typedef {object} Topic
 * @property {string} id          stable kebab-case id, used in URLs and the database
 * @property {string} name
 * @property {string} description
 * @property {"Fundamentals"|"Data Structures"|"Techniques"|"Advanced"} category
 * @property {"Easy"|"Medium"|"Hard"} difficulty
 * @property {import("react").ComponentType} icon
 * @property {keyof ACCENTS} accent
 */

/** @type {Topic[]} */
export const TOPICS = [
  { id: "sorting", name: "Sorting", category: "Fundamentals", difficulty: "Easy", icon: ArrowDownUp, accent: "amber",
    description: "Arrange data efficiently using algorithms like QuickSort, MergeSort, and BubbleSort." },
  { id: "arrays", name: "Arrays", category: "Data Structures", difficulty: "Easy", icon: Brackets, accent: "sky",
    description: "Contiguous data, two-pointers, and traversals." },
  { id: "binary-search", name: "Binary Search", category: "Fundamentals", difficulty: "Easy", icon: SearchCode, accent: "teal",
    description: "Logarithmic time search in sorted data." },
  { id: "strings", name: "Strings", category: "Data Structures", difficulty: "Easy", icon: Type, accent: "purple",
    description: "Text manipulation, pattern matching, and character operations." },
  { id: "searching", name: "Searching", category: "Fundamentals", difficulty: "Easy", icon: Search, accent: "teal",
    description: "Find elements using efficient search logic." },
  { id: "hashing", name: "Hashing", category: "Data Structures", difficulty: "Easy", icon: Hash, accent: "red",
    description: "Key-value pairs, hash maps, and collision resolution." },
  { id: "linked-list", name: "Linked List", category: "Data Structures", difficulty: "Medium", icon: GitBranch, accent: "blue",
    description: "Nodes, pointers, cycle detection, and list manipulation." },
  { id: "recursion", name: "Recursion", category: "Techniques", difficulty: "Medium", icon: Repeat, accent: "indigo",
    description: "Solve problems by breaking them into smaller instances." },
  { id: "bit-manipulation", name: "Bit Manipulation", category: "Techniques", difficulty: "Medium", icon: Binary, accent: "slate",
    description: "Work with data at the binary level for ultimate efficiency." },
  { id: "stack", name: "Stack", category: "Data Structures", difficulty: "Easy", icon: Layers, accent: "violet",
    description: "LIFO-based problems, expression evaluation, and histograms." },
  { id: "queue", name: "Queue", category: "Data Structures", difficulty: "Easy", icon: ArrowRightLeft, accent: "cyan",
    description: "FIFO principle, breadth-first search, and schedulers." },
  { id: "sliding-window", name: "Sliding Window", category: "Techniques", difficulty: "Medium", icon: ScanLine, accent: "fuchsia",
    description: "Optimize subarray processing with two-pointer window logic." },
  { id: "heaps", name: "Heaps", category: "Data Structures", difficulty: "Medium", icon: Workflow, accent: "orange",
    description: "Prioritize data with heaps, priority queues, and ordering tricks." },
  { id: "trees", name: "Trees", category: "Data Structures", difficulty: "Medium", icon: Share2, accent: "emerald",
    description: "Navigate rooted structures, traversals, and recursive reasoning." },
  { id: "graphs", name: "Graphs", category: "Advanced", difficulty: "Hard", icon: Network, accent: "sky",
    description: "Represent connections, traversals, and shortest-path problems." },
  { id: "pathfinding", name: "Pathfinding", category: "Advanced", difficulty: "Hard", icon: Navigation, accent: "indigo",
    description: "Traverse graphs efficiently with BFS, DFS, and shortest-path logic." },
  { id: "greedy", name: "Greedy", category: "Techniques", difficulty: "Medium", icon: Target, accent: "lime",
    description: "Choose locally optimal moves to solve global optimization problems." },
  { id: "backtracking", name: "Backtracking", category: "Techniques", difficulty: "Hard", icon: CheckCircle, accent: "pink",
    description: "Explore possibilities recursively and prune invalid branches." },
  { id: "dynamic-programming", name: "Dynamic Programming", category: "Advanced", difficulty: "Hard", icon: Zap, accent: "violet",
    description: "Break down complex problems into overlapping subproblems and optimal states." },
  { id: "design", name: "Data Structure Design", category: "Advanced", difficulty: "Hard", icon: Wrench, accent: "orange",
    description: "Build and reason about custom structures like LRU caches, heaps, and maps." },
  { id: "math", name: "Mathematical & Miscellaneous", category: "Fundamentals", difficulty: "Medium", icon: Calculator, accent: "blue",
    description: "Master the numerical foundations and essential utilities for efficient problem-solving." },
];

const BY_ID = new Map(TOPICS.map((t) => [t.id, t]));

export const getTopic = (id) => BY_ID.get(id) ?? null;
export const accentOf = (topic) => ACCENTS[topic?.accent] ?? ACCENTS.slate;
