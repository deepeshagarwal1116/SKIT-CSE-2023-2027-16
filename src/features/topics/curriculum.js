// The platform's curriculum: topics, and the algorithms inside each topic.
// Plain data only (no React, no icons) so the server tests can check quiz banks against it.
//
//   Topic (e.g. Sorting)       -> its own Quiz and Practice, plus a list of algorithms
//   Algorithm (e.g. Merge Sort) -> its own Visualize / Quiz / Practice tabs
//
// Algorithms are intentionally sparse for now; the team will decide the list per topic.
// Add one with algo(id, name, difficulty, description).
//
// Ids are permanent once released: quiz attempts and bookmarks in MongoDB refer to them.
// Every id (topic or algorithm) must be unique across the whole file.

/**
 * @typedef {"Easy"|"Medium"|"Hard"} Difficulty
 * @typedef {{ id: string, name: string, difficulty: Difficulty, description: string }} Algorithm
 * @typedef {{ id: string, name: string, difficulty: Difficulty, category: string, description: string, algorithms: Algorithm[] }} Topic
 */

const algo = (id, name, difficulty, description) => ({ id, name, difficulty, description });

/** @type {Topic[]} */
export const CURRICULUM = [
  {
    id: "sorting", difficulty: "Easy", name: "Sorting", category: "Fundamentals",
    description: "Arrange data efficiently using algorithms like QuickSort, MergeSort, and BubbleSort.",
    algorithms: [],
  },
  {
    id: "arrays", difficulty: "Easy", name: "Arrays", category: "Data Structures",
    description: "Contiguous data, two-pointers, and traversals.",
    algorithms: [],
  },
  {
    id: "binary-search", difficulty: "Easy", name: "Binary Search", category: "Fundamentals",
    description: "Logarithmic time search in sorted data.",
    algorithms: [
      algo("classic-binary-search", "Classic Binary Search", "Easy", "Halve a sorted range until the target is found or the range is empty."),
    ],
  },
  {
    id: "strings", difficulty: "Easy", name: "Strings", category: "Data Structures",
    description: "Text manipulation, pattern matching, and character operations.",
    algorithms: [],
  },
  {
    id: "searching", difficulty: "Easy", name: "Searching", category: "Fundamentals",
    description: "Find elements using efficient search logic.",
    algorithms: [],
  },
  {
    id: "hashing", difficulty: "Easy", name: "Hashing", category: "Data Structures",
    description: "Key-value pairs, hash maps, and collision resolution.",
    algorithms: [],
  },
  {
    id: "linked-list", difficulty: "Medium", name: "Linked List", category: "Data Structures",
    description: "Nodes, pointers, cycle detection, and list manipulation.",
    algorithms: [
      algo("singly-linked-list", "Singly Linked List Operations", "Easy", "Traverse nodes by following next pointers."),
      algo("reverse-linked-list", "Reverse a Linked List", "Easy", "Reverse every next pointer in one pass using three pointers."),
      algo("merge-two-sorted-lists", "Merge Two Sorted Lists", "Easy", "Combine two sorted lists by repeatedly choosing the smaller head."),
      algo("floyd-cycle-detection", "Cycle Detection (Floyd)", "Medium", "Detect a cycle with slow and fast pointers in constant space."),
      algo("doubly-linked-list", "Doubly Linked List", "Medium", "Maintain next and previous links for forward and backward traversal."),
    ],
  },
  {
    id: "recursion", difficulty: "Medium", name: "Recursion", category: "Techniques",
    description: "Solve problems by breaking them into smaller instances.",
    algorithms: [],
  },
  {
    id: "bit-manipulation", difficulty: "Medium", name: "Bit Manipulation", category: "Techniques",
    description: "Work with data at the binary level for ultimate efficiency.",
    algorithms: [],
  },
  {
    id: "stack", difficulty: "Easy", name: "Stack", category: "Data Structures",
    description: "LIFO-based problems, expression evaluation, and histograms.",
    algorithms: [],
  },
  {
    id: "queue", difficulty: "Easy", name: "Queue", category: "Data Structures",
    description: "FIFO principle, breadth-first search, and schedulers.",
    algorithms: [],
  },
  {
    id: "sliding-window", difficulty: "Medium", name: "Sliding Window", category: "Techniques",
    description: "Optimize subarray processing with two-pointer window logic.",
    algorithms: [],
  },
  {
    id: "heaps", difficulty: "Medium", name: "Heaps", category: "Data Structures",
    description: "Prioritize data with heaps, priority queues, and ordering tricks.",
    algorithms: [],
  },
  {
    id: "trees", difficulty: "Medium", name: "Trees", category: "Data Structures",
    description: "Navigate rooted structures, traversals, and recursive reasoning.",
    algorithms: [],
  },
  {
    id: "graphs", difficulty: "Hard", name: "Graphs", category: "Advanced",
    description: "Represent connections, traversals, and shortest-path problems.",
    algorithms: [],
  },
  {
    id: "pathfinding", difficulty: "Hard", name: "Pathfinding", category: "Advanced",
    description: "Traverse graphs efficiently with BFS, DFS, and shortest-path logic.",
    algorithms: [],
  },
  {
    id: "greedy", difficulty: "Medium", name: "Greedy", category: "Techniques",
    description: "Choose locally optimal moves to solve global optimization problems.",
    algorithms: [],
  },
  {
    id: "backtracking", difficulty: "Hard", name: "Backtracking", category: "Techniques",
    description: "Explore possibilities recursively and prune invalid branches.",
    algorithms: [],
  },
  {
    id: "dynamic-programming", difficulty: "Hard", name: "Dynamic Programming", category: "Advanced",
    description: "Break down complex problems into overlapping subproblems and optimal states.",
    algorithms: [],
  },
  {
    id: "design", difficulty: "Hard", name: "Data Structure Design", category: "Advanced",
    description: "Build and reason about custom structures like LRU caches, heaps, and maps.",
    algorithms: [],
  },
  {
    id: "math", difficulty: "Medium", name: "Mathematical & Miscellaneous", category: "Fundamentals",
    description: "Master the numerical foundations and essential utilities for efficient problem-solving.",
    algorithms: [],
  },
];

export const ALL_ALGORITHMS = CURRICULUM.flatMap((topic) =>
  topic.algorithms.map((a) => ({ ...a, topicId: topic.id }))
);

/**
 * Everything that can have a quiz and count towards progress: every topic and every
 * algorithm. `topicId` is the topic itself for topic entries.
 */
export const QUIZ_ITEMS = [
  ...CURRICULUM.map(({ id, name, difficulty }) => ({ id, name, difficulty, topicId: id, kind: "topic" })),
  ...ALL_ALGORITHMS.map(({ id, name, difficulty, topicId }) => ({ id, name, difficulty, topicId, kind: "algorithm" })),
];
