import { lazy } from "react";

// Algorithm id -> visualizer component. Each one is loaded only when its algorithm is opened.
//
// To add one: create algorithms/<algorithm-id>/ by copying the example that uses the same
// drawing kit (see kits/index.js), then add a line here. Always use lazy(): it keeps each
// visualizer out of the main bundle until its page is opened.
const VISUALIZERS = {
  // Examples, one per kit
  "linear-search": lazy(() => import("./algorithms/linear-search/LinearSearchVisualizer")), // ArrayBoxes
  "jump-search": lazy(() => import("./algorithms/jump-search/JumpSearchVisualizer")), // ArrayBoxes
  "exponential-search": lazy(() => import("./algorithms/exponential-search/ExponentialSearchVisualizer")), // ArrayBoxes
  "a-star": lazy(() => import("./algorithms/a-star/AStarVisualizer")), // GridTable
  "interpolation-search": lazy(() => import("./algorithms/interpolation-search/InterpolationSearchVisualizer")), // ArrayBoxes
  "classic-binary-search": lazy(() => import("./algorithms/classic-binary-search/BinarySearchVisualizer")), // ArrayBoxes
  "lower-upper-bound": lazy(() => import("./algorithms/lower-upper-bound/LowerUpperBoundVisualizer")), // ArrayBoxes
  "rotated-array-search": lazy(() => import("./algorithms/rotated-array-search/RotatedArraySearchVisualizer")), // ArrayBoxes
  "binary-search-on-answer": lazy(() => import("./algorithms/binary-search-on-answer/BinarySearchOnAnswerVisualizer")), // ArrayBoxes
  "matrix-binary-search": lazy(() => import("./algorithms/matrix-binary-search/MatrixBinarySearchVisualizer")), // GridTable
  "anagram-check": lazy(() => import("./algorithms/anagram-check/AnagramCheckVisualizer")), // GridTable
  "two-pointers": lazy(() => import("./algorithms/two-pointers/TwoPointersVisualizer")), // ArrayBoxes
  "prefix-sum": lazy(() => import("./algorithms/prefix-sum/PrefixSumVisualizer")), // ArrayBoxes
  "array-rotation": lazy(() => import("./algorithms/array-rotation/ArrayRotationVisualizer")), // ArrayBoxes
  "kadanes-algorithm": lazy(() => import("./algorithms/kadanes-algorithm/KadaneVisualizer")), // ArrayBoxes
  "dutch-national-flag": lazy(() => import("./algorithms/dutch-national-flag/DutchNationalFlagVisualizer")), // ArrayBoxes
  "boyer-moore-majority-vote": lazy(() => import("./algorithms/boyer-moore-majority-vote/BoyerMooreMajorityVoteVisualizer")), // ArrayBoxes
  "palindrome-check": lazy(() => import("./algorithms/palindrome-check/PalindromeCheckVisualizer")), // ArrayBoxes
  "combination-sum": lazy(() => import("./algorithms/backtracking/CombinationSumVisualizer")), // CallStack
  "rat-in-a-maze": lazy(() => import("./algorithms/backtracking/RatInMazeVisualizer")), // Grid + CallStack
  "n-queens": lazy(() => import("./algorithms/backtracking/NQueensVisualizer")), // Chessboard + CallStack
  "sudoku-solver": lazy(() => import("./algorithms/backtracking/SudokuVisualizer")), // Sudoku grid + CallStack
  "stack-operations": lazy(() => import("./algorithms/stack/StackOperationsVisualizer")), // Stack
  "balanced-parentheses": lazy(() => import("./algorithms/stack/BalancedParenthesesVisualizer")), // Stack
  "stack-using-queues": lazy(() => import("./algorithms/stack/StackUsingQueuesVisualizer")), // Two queues
  "monotonic-stack": lazy(() => import("./algorithms/stack/MonotonicStackVisualizer")), // Monotonic stack
  "infix-to-postfix": lazy(() => import("./algorithms/stack/InfixToPostfixVisualizer")), // Operator stack
   "min-stack": lazy(() => import("./algorithms/min-stack/MinStackVisualizer")), // ArrayBoxes B
   "lru-cache": lazy(() => import("./algorithms/lru-cache/LruCacheVisualizer")), // GridTable + LinkedListView
   "lfu-cache": lazy(() => import("./algorithms/lfu-cache/LfuCacheVisualizer")), // GridTable + frequency buckets
   "trie": lazy(() => import("./algorithms/trie/TrieVisualizer")), // GraphView
  "sieve-of-eratosthenes": lazy(() => import("./algorithms/sieve-of-eratosthenes/SieveVisualizer")), // ArrayBoxes
 "fast-exponentiation": lazy(() => import("./algorithms/fast-exponentiation/FastExponentiationVisualizer")), // GridTable
  "modular-arithmetic": lazy(() => import("./algorithms/modular-arithmetic/ModularArithmeticVisualizer")), // GridTable
  "bubble-sort": lazy(() => import("./algorithms/bubble-sort/BubbleSortVisualizer")), // Bars
  "selection-sort": lazy(() => import("./algorithms/selection-sort/SelectionSortVisualizer")), // Bars
  "insertion-sort": lazy(() => import("./algorithms/insertion-sort/InsertionSortVisualizer")), // Bars
  "merge-sort": lazy(() => import("./algorithms/merge-sort/MergeSortVisualizer")), // Bars
  "quick-sort": lazy(() => import("./algorithms/quick-sort/QuickSortVisualizer")), // Bars
  "heap-sort": lazy(() => import("./algorithms/heap-sort/HeapSortVisualizer")), // Bars
  "counting-sort": lazy(() => import("./algorithms/counting-sort/CountingSortVisualizer")), // Bars + GridTable
  "radix-sort": lazy(() => import("./algorithms/radix-sort/RadixSortVisualizer")), // Bars + GridTable
  "rabin-karp": lazy(() => import("./algorithms/rabin-karp/RabinKarpVisualizer")), // ArrayBoxes
  "kmp-pattern-matching": lazy(() => import("./algorithms/kmp-pattern-matching/KmpVisualizer")), // ArrayBoxes
  "z-algorithm": lazy(() => import("./algorithms/z-algorithm/ZAlgorithmVisualizer")), // ArrayBoxes
  "manacher": lazy(() => import("./algorithms/manacher/ManacherVisualizer")), // ArrayBoxes
  "reverse-linked-list": lazy(() => import("./algorithms/reverse-linked-list/ReverseListVisualizer")), // LinkedListView
  "singly-linked-list": lazy(() => import("./algorithms/linked-list-demo/SinglyListVisualizer")), // LinkedListView
  "merge-two-sorted-lists": lazy(() => import("./algorithms/linked-list-demo/MergeListsVisualizer")), // LinkedListView
  "floyd-cycle-detection": lazy(() => import("./algorithms/linked-list-demo/FloydCycleVisualizer")), // LinkedListView
  "doubly-linked-list": lazy(() => import("./algorithms/linked-list-demo/DoublyListVisualizer")), // LinkedListView
  "tree-traversals": lazy(() => import("./algorithms/tree-traversals/TraversalVisualizer")), // TreeView
  "factorial-fibonacci": lazy(() => import("./algorithms/factorial-fibonacci/RecursionVisualizer")), // TreeView
  "tower-of-hanoi": lazy(() => import("./algorithms/tower-of-hanoi/TowerOfHanoiVisualizer")), // CallStack + pegs
  "generate-subsets": lazy(() => import("./algorithms/generate-subsets/GenerateSubsetsVisualizer")), // TreeView + CallStack
  permutations: lazy(() => import("./algorithms/backtracking/PermutationsVisualizer")), // ArrayBoxes + CallStack
  "level-order-traversal": lazy(() => import("./algorithms/level-order-traversal/LevelOrderVisualizer")), // TreeView + queue
  "bst-operations": lazy(() => import("./algorithms/bst-operations/BstVisualizer")), // TreeView, tree changes per step
  "lowest-common-ancestor": lazy(() => import("./algorithms/lowest-common-ancestor/LcaVisualizer")), // TreeView
  "binary-tree-maximum-path-sum": lazy(() => import("./algorithms/binary-tree-maximum-path-sum/MaximumPathSumVisualizer")), // TreeView + CallStack
  "binary-tree-boundary-traversal": lazy(() => import("./algorithms/binary-tree-boundary-traversal/BoundaryTraversalVisualizer")), // TreeView
  "binary-tree-views": lazy(() => import("./algorithms/binary-tree-views/BinaryTreeViewsVisualizer")), // TreeView + BFS / DFS
  "binary-tree-serialization": lazy(() => import("./algorithms/binary-tree-serialization/BinaryTreeSerializationVisualizer")), // TreeView + DFS / BFS serialization
  "binary-tree-to-dll": lazy(() => import("./algorithms/binary-tree-to-dll/BinaryTreeToDllVisualizer")), // TreeView + LinkedListView + recursion stack
  "morris-traversal": lazy(() => import("./algorithms/morris-traversal/MorrisTraversalVisualizer")), // TreeView + temporary threaded links
  "threaded-binary-tree": lazy(() => import("./algorithms/threaded-binary-tree/ThreadedBinaryTreeVisualizer")), // TreeView + permanent predecessor/successor threads
  "vertical-order-traversal": lazy(() => import("./algorithms/vertical-order-traversal/VerticalOrderVisualizer")), // TreeView + BFS queue
  "avl-tree": lazy(() => import("./algorithms/avl-tree/AvlVisualizer")), // TreeView, rotations move nodes per step
  "binary-heap": lazy(() => import("./algorithms/binary-heap/BinaryHeapVisualizer")), // TreeView + ArrayBoxes, one marks map for both
  "build-heap": lazy(() => import("./algorithms/build-heap/BuildHeapVisualizer")), // TreeView + ArrayBoxes, bottom-up sift-down
  "top-k-elements": lazy(() => import("./algorithms/top-k-elements/TopKVisualizer")), // ArrayBoxes input + size-k heap (TreeView + ArrayBoxes)
  "merge-k-sorted-lists": lazy(() => import("./algorithms/merge-k-sorted-lists/MergeKListsVisualizer")), // LinkedListView rows + TreeView min-heap
  bfs: lazy(() => import("./algorithms/bfs/BfsVisualizer")), // GraphView
  dfs: lazy(() => import("./algorithms/dfs/DfsVisualizer")), // GraphView + CallStack, same graph as BFS
  "topological-sort": lazy(() => import("./algorithms/topological-sort/TopoSortVisualizer")), // GraphView (directed), Kahn with in-degrees
  "strongly-connected-components": lazy(() => import("./algorithms/strongly-connected-components/KosarajuVisualizer")), // GraphView (directed), Kosaraju two-pass DFS
  "union-find": lazy(() => import("./algorithms/union-find/UnionFindVisualizer")), // GraphView forest + ArrayBoxes parent[]
  dijkstra: lazy(() => import("./algorithms/dijkstra/DijkstraVisualizer")), // GraphView + min-priority queue
  "kruskal-mst": lazy(() => import("./algorithms/kruskal-mst/KruskalVisualizer")), // GraphView (weighted) + sorted edge list, Union-Find roots as captions
  "floyd-warshall": lazy(() => import("./algorithms/floyd-warshall/FloydWarshallVisualizer")), // GraphView (directed) + GridTable distance matrix
  "grid-bfs": lazy(() => import("./algorithms/grid-bfs/GridBfsVisualizer")), // GridTable maze, BFS distance wave + shortest path
  "bellman-ford": lazy(() => import("./algorithms/bellman-ford/BellmanFordVisualizer")), // GraphView (directed) + GridTable, one row per round
  "fibonacci-dp": lazy(() => import("./algorithms/fibonacci-dp/FibonacciVisualizer")), // GridTable
  "coin-change": lazy(() => import("./algorithms/coin-change/CoinChangeVisualizer")), // GridTable
  "knapsack-01": lazy(() => import("./algorithms/knapsack-01/KnapsackVisualizer")), // GridTable
  "longest-common-subsequence": lazy(() => import("./algorithms/longest-common-subsequence/LCSVisualizer")), // GridTable
  "longest-increasing-subsequence": lazy(() => import("./algorithms/longest-increasing-subsequence/LisVisualizer")), // ArrayBoxes + dp
  "edit-distance": lazy(() => import("./algorithms/edit-distance/EditDistanceVisualizer")), // GridTable
  "gcd-euclid": lazy(() => import("./algorithms/gcd-euclid/GcdVisualizer")), // GridTable B
  "hash-table": lazy(() => import("./algorithms/hash-table/HashTableVisualizer")), // GridTable
  "frequency-counting": lazy(() => import("./algorithms/frequency-counting/FrequencyCountingVisualizer")), // GridTable
  "separate-chaining": lazy(() => import("./algorithms/separate-chaining/SeparateChainingVisualizer")), // GridTable + LinkedListView
};

export const getVisualizer = (algorithmId) => VISUALIZERS[algorithmId] ?? null;
export const hasVisualizer = (algorithmId) => algorithmId in VISUALIZERS;
