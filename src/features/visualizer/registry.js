import { lazy } from "react";

// Algorithm id -> visualizer component. Each one is loaded only when its algorithm is opened.
//
// To add one: create algorithms/<algorithm-id>/ (copy classic-binary-search/) and add a line here.
const VISUALIZERS = {
  "classic-binary-search": lazy(() => import("./algorithms/classic-binary-search/BinarySearchVisualizer")),
};

export const getVisualizer = (algorithmId) => VISUALIZERS[algorithmId] ?? null;
export const hasVisualizer = (algorithmId) => algorithmId in VISUALIZERS;
