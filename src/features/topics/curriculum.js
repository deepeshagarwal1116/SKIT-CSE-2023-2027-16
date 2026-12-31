// The platform's curriculum: topics, and the algorithms inside each topic.
// Plain data only (no React, no icons) so the server tests can check quiz banks against it.
//
//   Topic (e.g. Sorting)       -> its own Quiz and Practice, plus a list of algorithms
//   Algorithm (e.g. Merge Sort) -> its own Visualize / Quiz / Practice tabs
//
// This is the full list the platform covers. A card appears for every algorithm; its
// Visualize / Quiz / Questions chips light up as each part is built (see
// `npm run status` and docs/visualizer-guide.md). Add one with algo(id, name, difficulty, description).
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
    algorithms: [
      algo("bubble-sort", "Bubble Sort", "Easy", "Repeatedly swap adjacent elements that are out of order."),
      algo("selection-sort", "Selection Sort", "Easy", "Select the smallest remaining element and move it into place."),
      algo("insertion-sort", "Insertion Sort", "Easy", "Grow a sorted prefix by inserting each new element into position."),
      algo("merge-sort", "Merge Sort", "Medium", "Divide the array in half, sort both halves, then merge them."),
      algo("quick-sort", "Quick Sort", "Medium", "Partition around a pivot and sort each side recursively."),
      algo("heap-sort", "Heap Sort", "Medium", "Build a max-heap and repeatedly extract the largest element."),
      algo("counting-sort", "Counting Sort", "Medium", "Count occurrences of each key to sort integers in linear time."),
      algo("radix-sort", "Radix Sort", "Medium", "Sort non-negative integers stably one decimal digit at a time."),
    ],
  },
  {
    id: "arrays", difficulty: "Easy", name: "Arrays", category: "Data Structures",
    description: "Contiguous data, two-pointers, and traversals.",
    algorithms: [
      algo("two-pointers", "Two Pointers", "Easy", "Move two indices towards each other to scan a sorted array."),
      algo("prefix-sum", "Prefix Sum", "Easy", "Precompute running totals to answer range-sum queries in O(1)."),
      algo("array-rotation", "Array Rotation", "Easy", "Rotate an array by k positions using reversals."),
      algo("kadanes-algorithm", "Kadane's Algorithm", "Medium", "Find the maximum subarray sum in a single pass."),
      algo("dutch-national-flag", "Dutch National Flag", "Medium", "Sort an array of 0s, 1s and 2s in one pass with three pointers."),
      algo("boyer-moore-majority-vote", "Boyer–Moore Majority Vote", "Medium", "Find an element occurring more than half the time using cancellation and candidate verification."),
    ],
  },
  {
    id: "binary-search", difficulty: "Easy", name: "Binary Search", category: "Fundamentals",
    description: "Logarithmic time search in sorted data.",
    algorithms: [
      algo("classic-binary-search", "Classic Binary Search", "Easy", "Halve a sorted range until the target is found or the range is empty."),
      algo("lower-upper-bound", "Lower & Upper Bound", "Easy", "Find the first position not less than / greater than a target."),
      algo("rotated-array-search", "Search in Rotated Array", "Medium", "Binary search when a sorted array has been rotated at a pivot."),
      algo("binary-search-on-answer", "Binary Search on Answer", "Medium", "Search over the answer space using a monotonic feasibility check."),
      algo("matrix-binary-search", "Matrix Binary Search", "Medium", "Search a sorted matrix by mapping the middle index to a row and column."),
    ],
  },
  {
    id: "strings", difficulty: "Easy", name: "Strings", category: "Data Structures",
    description: "Text manipulation, pattern matching, and character operations.",
    algorithms: [
      algo("palindrome-check", "Palindrome Check", "Easy", "Compare exact, case-sensitive characters from both ends towards the middle."),
      algo("anagram-check", "Anagram Check", "Easy", "Compare character frequencies of two strings."),
      algo("rabin-karp", "Rabin-Karp", "Medium", "Match patterns using a rolling hash."),
      algo("kmp-pattern-matching", "KMP Pattern Matching", "Hard", "Match patterns in linear time using the prefix function."),
      algo("z-algorithm", "Z-Algorithm", "Hard", "Find pattern occurrences in linear time using prefix-match Z values."),
      algo("manacher", "Manacher's Algorithm", "Hard", "Find the longest palindromic substring in linear time using mirrored palindrome radii."),
    ],
  },
  {
    id: "searching", difficulty: "Easy", name: "Searching", category: "Fundamentals",
    description: "Find elements using efficient search logic.",
    algorithms: [
      algo("linear-search", "Linear Search", "Easy", "Check every element one by one."),
      algo("jump-search", "Jump Search", "Easy", "Jump ahead in fixed blocks, then scan linearly."),
      algo("interpolation-search", "Interpolation Search", "Medium", "Guess the position from the value for uniformly distributed data."),
      algo("exponential-search", "Exponential Search", "Medium", "Double the range until it contains the target, then binary search."),
      algo("a-star", "A* Search", "Hard", "Best-first search that combines known path cost with a heuristic estimate to the goal."),
    ],
  },
  {
    id: "hashing", difficulty: "Easy", name: "Hashing", category: "Data Structures",
    description: "Key-value pairs, hash maps, and collision resolution.",
    algorithms: [
      algo("hash-table", "Hash Table Operations", "Easy", "Insert, look up and delete keys through a hash function."),
      algo("frequency-counting", "Frequency Counting", "Easy", "Count occurrences of items with a hash map."),
      algo("separate-chaining", "Separate Chaining", "Medium", "Resolve collisions by storing a list in each bucket."),
      algo("open-addressing", "Open Addressing", "Medium", "Resolve collisions by probing for the next free slot."),
    ],
  },
  {
    id: "linked-list", difficulty: "Medium", name: "Linked List", category: "Data Structures",
    description: "Nodes, pointers, cycle detection, and list manipulation.",
    algorithms: [
      algo("singly-linked-list", "Singly Linked List Operations", "Easy", "Traverse, insert at the head, tail, or a position, and delete by position or value."),
      algo("reverse-linked-list", "Reverse a Linked List", "Easy", "Turn every next pointer around in one pass with three pointers."),
      algo("merge-two-sorted-lists", "Merge Two Sorted Lists", "Easy", "Splice two sorted lists into one sorted list."),
      algo("floyd-cycle-detection", "Cycle Detection (Floyd)", "Medium", "Detect a loop with slow and fast pointers."),
      algo("doubly-linked-list", "Doubly Linked List", "Medium", "Maintain both next and previous pointers."),
    ],
  },
  {
    id: "recursion", difficulty: "Medium", name: "Recursion", category: "Techniques",
    description: "Solve problems by breaking them into smaller instances.",
    algorithms: [
      algo("factorial-fibonacci", "Factorial & Fibonacci", "Easy", "See the call stack grow and unwind for simple recurrences."),
      algo("tower-of-hanoi", "Tower of Hanoi", "Medium", "Move n disks using a recursive three-step plan."),
      algo("generate-subsets", "Generate Subsets", "Medium", "Include or exclude each element to build every subset."),
    ],
  },
  {
    id: "bit-manipulation", difficulty: "Medium", name: "Bit Manipulation", category: "Techniques",
    description: "Work with data at the binary level for ultimate efficiency.",
    algorithms: [
      algo("bit-basics", "Set, Clear & Toggle Bits", "Easy", "Use masks with AND, OR and XOR to change single bits."),
      algo("count-set-bits", "Count Set Bits", "Easy", "Count 1-bits with Brian Kernighan's trick."),
      algo("xor-tricks", "XOR Tricks", "Easy", "Find the single number and swap values using XOR."),
      algo("power-of-two", "Power of Two Check", "Easy", "Check n & (n - 1) to test for a single set bit."),
    ],
  },
  {
    id: "stack", difficulty: "Easy", name: "Stack", category: "Data Structures",
    description: "LIFO-based problems, expression evaluation, and histograms.",
    algorithms: [
      algo("stack-operations", "Stack Operations", "Easy", "Push, pop and peek on a last-in-first-out structure."),
      algo("balanced-parentheses", "Balanced Parentheses", "Easy", "Match opening and closing brackets with a stack."),
      algo("stack-using-queues", "Stack Using Queues", "Easy", "Build LIFO behaviour from FIFO queues."),
      algo("monotonic-stack", "Monotonic Stack", "Medium", "Find the next greater element for every item."),
      algo("infix-to-postfix", "Infix to Postfix", "Medium", "Convert expressions with operator precedence using a stack."),
    ],
  },
  {
    id: "queue", difficulty: "Easy", name: "Queue", category: "Data Structures",
    description: "FIFO principle, breadth-first search, and schedulers.",
    algorithms: [
      algo("queue-operations", "Queue Operations", "Easy", "Enqueue and dequeue on a first-in-first-out structure."),
      algo("queue-using-stacks", "Queue Using Stacks", "Easy", "Build FIFO behaviour from two stacks."),
      algo("circular-queue", "Circular Queue", "Medium", "Reuse freed slots by wrapping indices around a fixed array."),
      algo("deque", "Double-Ended Queue", "Medium", "Insert and remove at both ends."),
    ],
  },
  {
    id: "sliding-window", difficulty: "Medium", name: "Sliding Window", category: "Techniques",
    description: "Optimize subarray processing with two-pointer window logic.",
    algorithms: [
      algo("fixed-size-window", "Fixed-Size Window", "Easy", "Slide a window of length k, updating the result incrementally."),
      algo("variable-size-window", "Variable-Size Window", "Medium", "Grow and shrink a window to satisfy a condition."),
      algo("sliding-window-maximum", "Sliding Window Maximum", "Hard", "Track window maxima with a monotonic deque."),
    ],
  },
  {
    id: "heaps", difficulty: "Medium", name: "Heaps", category: "Data Structures",
    description: "Prioritize data with heaps, priority queues, and ordering tricks.",
    algorithms: [
      algo("binary-heap", "Binary Heap Insert & Extract", "Medium", "Sift up after insert and sift down after extract."),
      algo("build-heap", "Build Heap (Heapify)", "Medium", "Turn an array into a heap in O(n)."),
      algo("top-k-elements", "Top K Elements", "Medium", "Keep the k best items with a size-k heap."),
      algo("merge-k-sorted-lists", "Merge K Sorted Lists", "Hard", "Merge many sorted lists with a min-heap."),
    ],
  },
  {
    id: "trees", difficulty: "Medium", name: "Trees", category: "Data Structures",
    description: "Navigate rooted structures, traversals, and recursive reasoning.",
    algorithms: [
      algo("tree-traversals", "In-order, Pre-order & Post-order", "Easy", "Visit every node of a binary tree in the three depth-first orders."),
      algo("level-order-traversal", "Level Order Traversal", "Easy", "Visit nodes level by level with a queue."),
      algo("bst-operations", "BST Insert, Search & Delete", "Medium", "Use the ordering property of a binary search tree."),
      algo("lowest-common-ancestor", "Lowest Common Ancestor", "Medium", "Use recursive DFS to find the deepest common ancestor in a general binary tree."),
      algo("binary-tree-maximum-path-sum", "Binary Tree Maximum Path Sum", "Hard", "Use postorder DFS to find the highest-sum path between any two nodes."),
      algo("binary-tree-boundary-traversal", "Binary Tree Boundary Traversal", "Medium", "Traverse the root, left boundary, leaves, and reversed right boundary in anti-clockwise order."),
      algo("binary-tree-views", "Binary Tree Views", "Medium", "Compute left, right, top, and bottom views with BFS and DFS where appropriate."),
      algo("binary-tree-serialization", "Serialize & Deserialize Binary Tree", "Medium", "Encode a binary tree with null markers and reconstruct it using preorder recursion or a level-order queue."),
      algo("binary-tree-to-dll", "Binary Tree to Doubly Linked List", "Medium", "Convert a binary tree in inorder, reusing left and right pointers as prev and next links."),
      algo("morris-traversal", "Morris Traversal", "Medium", "Traverse in inorder or preorder using temporary predecessor threads and O(1) auxiliary space."),
      algo("threaded-binary-tree", "Threaded Binary Tree", "Medium", "Replace null child pointers with inorder predecessor/successor threads for stack-free forward or reverse traversal."),
      algo("vertical-order-traversal", "Vertical Order Traversal", "Hard", "Use BFS coordinates, then order columns by column, row, and value."),
      algo("avl-tree", "AVL Tree Rotations", "Hard", "Keep a BST balanced with rotations."),
    ],
  },
  {
    id: "graphs", difficulty: "Hard", name: "Graphs", category: "Advanced",
    description: "Represent connections, traversals, and shortest-path problems.",
    algorithms: [
      algo("bfs", "Breadth-First Search", "Medium", "Explore a graph level by level with a queue."),
      algo("dfs", "Depth-First Search", "Medium", "Explore as deep as possible before backtracking."),
      algo("topological-sort", "Topological Sort", "Medium", "Order the nodes of a DAG so every edge points forward."),
      algo("strongly-connected-components", "Strongly Connected Components (Kosaraju)", "Hard", "Find SCCs with two DFS passes and a reversed graph."),
      algo("union-find", "Union-Find (Disjoint Set)", "Medium", "Create sets and track connected components with path compression, union by rank, or union by size."),
      algo("dijkstra", "Dijkstra's Algorithm", "Hard", "Find shortest paths from a source with a min-priority queue and non-negative weighted edges."),
      algo("kruskal-mst", "Kruskal's MST", "Hard", "Build a minimum spanning tree by adding the cheapest safe edges."),
      algo("floyd-warshall", "Floyd-Warshall", "Hard", "All-pairs shortest paths with dynamic programming."),
    ],
  },
  {
    id: "pathfinding", difficulty: "Hard", name: "Pathfinding", category: "Advanced",
    description: "Traverse graphs efficiently with BFS, DFS, and shortest-path logic.",
    algorithms: [
      algo("grid-bfs", "Grid Shortest Path (BFS)", "Medium", "Find the shortest path through a maze on an unweighted grid."),
      algo("bellman-ford", "Bellman-Ford", "Hard", "Shortest paths that allow negative edge weights."),
    ],
  },
  {
    id: "greedy", difficulty: "Medium", name: "Greedy", category: "Techniques",
    description: "Choose locally optimal moves to solve global optimization problems.",
    algorithms: [
      algo("activity-selection", "Activity Selection", "Easy", "Pick the most non-overlapping intervals by earliest finish time."),
      algo("fractional-knapsack", "Fractional Knapsack", "Medium", "Take items by best value-to-weight ratio."),
      algo("job-sequencing", "Job Sequencing", "Medium", "Schedule jobs with deadlines to maximise profit."),
      algo("huffman-coding", "Huffman Coding", "Hard", "Build an optimal prefix code by merging the two rarest symbols."),
    ],
  },
  {
    id: "backtracking", difficulty: "Hard", name: "Backtracking", category: "Techniques",
    description: "Explore possibilities recursively and prune invalid branches.",
    algorithms: [
      algo("permutations", "Permutations", "Medium", "Build every ordering by choosing, exploring and un-choosing."),
      algo("combination-sum", "Combination Sum", "Medium", "Find combinations that add up to a target."),
      algo("rat-in-a-maze", "Rat in a Maze", "Medium", "Find paths through a grid, undoing dead ends."),
      algo("n-queens", "N-Queens", "Hard", "Place n queens so that none attack each other."),
      algo("sudoku-solver", "Sudoku Solver", "Hard", "Fill the grid cell by cell, backtracking on conflicts."),
    ],
  },
  {
    id: "dynamic-programming", difficulty: "Hard", name: "Dynamic Programming", category: "Advanced",
    description: "Break down complex problems into overlapping subproblems and optimal states.",
    algorithms: [
      algo("fibonacci-dp", "Fibonacci with Tabulation", "Easy", "Build the answer bottom-up, reusing values already stored in a table."),
      algo("coin-change", "Coin Change", "Medium", "Find the minimum number of coins needed to make an amount."),
      algo("knapsack-01", "0/1 Knapsack", "Medium", "Choose items to maximise value within a weight limit."),
      algo("longest-common-subsequence", "Longest Common Subsequence", "Medium", "Fill a 2D table comparing two strings."),
      algo("longest-increasing-subsequence", "Longest Increasing Subsequence", "Medium", "Track the best subsequence ending at each index."),
      algo("edit-distance", "Edit Distance", "Hard", "Minimum inserts, deletes and replaces to turn one string into another."),
    ],
  },
  {
    id: "design", difficulty: "Hard", name: "Data Structure Design", category: "Advanced",
    description: "Build and reason about custom structures like LRU caches, heaps, and maps.",
    algorithms: [
      algo("min-stack", "Min Stack", "Easy", "Support getMin in O(1) alongside push and pop."),
      algo("trie", "Trie (Prefix Tree)", "Medium", "Insert, search, prefix-match, and delete words while preserving shared prefixes."),
      algo("lru-cache", "LRU Cache", "Medium", "Combine a hash map and a doubly linked list for O(1) operations."),
      algo("lfu-cache", "LFU Cache", "Hard", "Track access frequency and recency within frequency buckets; evict the least-frequent, least-recent key."),
    ],
  },
  {
    id: "math", difficulty: "Medium", name: "Mathematical & Miscellaneous", category: "Fundamentals",
    description: "Master the numerical foundations and essential utilities for efficient problem-solving.",
    algorithms: [
      algo("gcd-euclid", "GCD (Euclidean Algorithm)", "Easy", "Find the greatest common divisor by repeated remainders."),
      algo("sieve-of-eratosthenes", "Sieve of Eratosthenes", "Easy", "Find all primes up to n by crossing out multiples."),
      algo("fast-exponentiation", "Fast Exponentiation", "Medium", "Compute powers in O(log n) by squaring."),
      algo("modular-arithmetic", "Modular Arithmetic", "Medium", "Add, subtract, multiply, and exponentiate numbers under a positive modulus."),
    ],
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
