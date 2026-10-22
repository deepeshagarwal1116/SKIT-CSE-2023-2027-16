import { lazy } from "react";

// Algorithm id -> visualizer component. Each one is loaded only when its algorithm is opened.
//
// To add one: create algorithms/<algorithm-id>/ by copying the example that uses the same
// drawing kit (see kits/index.js), then add a line here. Always use lazy(): it keeps each
// visualizer out of the main bundle until its page is opened.
const VISUALIZERS = {
  // Examples, one per kit
  "classic-binary-search": lazy(() => import("./algorithms/classic-binary-search/BinarySearchVisualizer")), // ArrayBoxes
   "min-stack": lazy(() => import("./algorithms/min-stack/MinStackVisualizer")), // ArrayBoxes B
   "lru-cache": lazy(() => import("./algorithms/lru-cache/LruCacheVisualizer")), // GridTable + LinkedListView
   "trie": lazy(() => import("./algorithms/trie/TrieVisualizer")), // GraphView
  "sieve-of-eratosthenes": lazy(() => import("./algorithms/sieve-of-eratosthenes/SieveVisualizer")), // ArrayBoxes
 "fast-exponentiation": lazy(() => import("./algorithms/fast-exponentiation/FastExponentiationVisualizer")), // GridTable
  "modular-arithmetic": lazy(() => import("./algorithms/modular-arithmetic/ModularArithmeticVisualizer")), // GridTable
  "bubble-sort": lazy(() => import("./algorithms/bubble-sort/BubbleSortVisualizer")), // Bars
  "selection-sort": lazy(() => import("./algorithms/selection-sort/SelectionSortVisualizer")), // Bars
  "insertion-sort": lazy(() => import("./algorithms/insertion-sort/InsertionSortVisualizer")), // Bars
  "merge-sort": lazy(() => import("./algorithms/merge-sort/MergeSortVisualizer")), // Bars
  "quick-sort": lazy(() => import("./algorithms/quick-sort/QuickSortVisualizer")), // Bars
  "reverse-linked-list": lazy(() => import("./algorithms/reverse-linked-list/ReverseListVisualizer")), // LinkedListView
  "singly-linked-list": lazy(() => import("./algorithms/linked-list-demo/SinglyListVisualizer")), // LinkedListView
  "merge-two-sorted-lists": lazy(() => import("./algorithms/linked-list-demo/MergeListsVisualizer")), // LinkedListView
  "floyd-cycle-detection": lazy(() => import("./algorithms/linked-list-demo/FloydCycleVisualizer")), // LinkedListView
  "doubly-linked-list": lazy(() => import("./algorithms/linked-list-demo/DoublyListVisualizer")), // LinkedListView
  "tree-traversals": lazy(() => import("./algorithms/tree-traversals/TraversalVisualizer")), // TreeView
  "factorial-fibonacci": lazy(() => import("./algorithms/factorial-fibonacci/RecursionVisualizer")), // TreeView
  "tower-of-hanoi": lazy(() => import("./algorithms/tower-of-hanoi/TowerOfHanoiVisualizer")), // CallStack + pegs
  "generate-subsets": lazy(() => import("./algorithms/generate-subsets/GenerateSubsetsVisualizer")), // TreeView + CallStack
  "level-order-traversal": lazy(() => import("./algorithms/level-order-traversal/LevelOrderVisualizer")), // TreeView + queue
  bfs: lazy(() => import("./algorithms/bfs/BfsVisualizer")), // GraphView
  "fibonacci-dp": lazy(() => import("./algorithms/fibonacci-dp/FibonacciVisualizer")), // GridTable
  "gcd-euclid": lazy(() => import("./algorithms/gcd-euclid/GcdVisualizer")), // GridTable B
};

export const getVisualizer = (algorithmId) => VISUALIZERS[algorithmId] ?? null;
export const hasVisualizer = (algorithmId) => algorithmId in VISUALIZERS;
