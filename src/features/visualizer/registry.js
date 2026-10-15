import { lazy } from "react";

// Algorithm id -> visualizer component. Each one is loaded only when its algorithm is opened.
//
// To add one: create algorithms/<algorithm-id>/ by copying the example that uses the same
// drawing kit (see kits/index.js), then add a line here. Always use lazy(): it keeps each
// visualizer out of the main bundle until its page is opened.
const VISUALIZERS = {
  // Examples, one per kit
  "classic-binary-search": lazy(() => import("./algorithms/classic-binary-search/BinarySearchVisualizer")), // ArrayBoxes
  "bubble-sort": lazy(() => import("./algorithms/bubble-sort/BubbleSortVisualizer")), // Bars
  "reverse-linked-list": lazy(() => import("./algorithms/reverse-linked-list/ReverseListVisualizer")), // LinkedListView
  "singly-linked-list": lazy(() => import("./algorithms/linked-list-demo/SinglyListVisualizer")), // LinkedListView
  "merge-two-sorted-lists": lazy(() => import("./algorithms/linked-list-demo/MergeListsVisualizer")), // LinkedListView
  "floyd-cycle-detection": lazy(() => import("./algorithms/linked-list-demo/FloydCycleVisualizer")), // LinkedListView
  "doubly-linked-list": lazy(() => import("./algorithms/linked-list-demo/DoublyListVisualizer")), // LinkedListView
  "tree-traversals": lazy(() => import("./algorithms/tree-traversals/TraversalVisualizer")), // TreeView
  "factorial-fibonacci": lazy(() => import("./algorithms/factorial-fibonacci/RecursionVisualizer")), // TreeView
  bfs: lazy(() => import("./algorithms/bfs/BfsVisualizer")), // GraphView
  "fibonacci-dp": lazy(() => import("./algorithms/fibonacci-dp/FibonacciVisualizer")), // GridTable
};

export const getVisualizer = (algorithmId) => VISUALIZERS[algorithmId] ?? null;
export const hasVisualizer = (algorithmId) => algorithmId in VISUALIZERS;
