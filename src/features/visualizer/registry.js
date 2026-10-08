import { lazy } from "react";

// Algorithm id -> visualizer component. Each one is loaded only when its algorithm is opened.
//
// To add one: create algorithms/<algorithm-id>/ by copying the example that uses the same
// drawing kit (see kits/index.js), then add a line here. Always use lazy(): it keeps each
// visualizer out of the main bundle until its page is opened.
const VISUALIZERS = {
  // Examples, one per kit
  "classic-binary-search": lazy(() => import("./algorithms/classic-binary-search/BinarySearchVisualizer")), // ArrayBoxes
  "singly-linked-list": lazy(() => import("./algorithms/linked-list-demo/SinglyListVisualizer")), // LinkedListView
  "reverse-linked-list": lazy(() => import("./algorithms/linked-list-demo/ReverseListVisualizer")), // LinkedListView
  "merge-two-sorted-lists": lazy(() => import("./algorithms/linked-list-demo/MergeListsVisualizer")), // LinkedListView
  "floyd-cycle-detection": lazy(() => import("./algorithms/linked-list-demo/FloydCycleVisualizer")), // LinkedListView
  "doubly-linked-list": lazy(() => import("./algorithms/linked-list-demo/DoublyListVisualizer")), // LinkedListView
};

export const getVisualizer = (algorithmId) => VISUALIZERS[algorithmId] ?? null;
export const hasVisualizer = (algorithmId) => algorithmId in VISUALIZERS;
