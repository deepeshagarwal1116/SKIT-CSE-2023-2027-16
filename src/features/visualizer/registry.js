import { lazy } from "react";

// Topic id -> visualizer component. Each visualizer is loaded only when its topic is opened.
//
// To add one: create algorithms/<topic-id>/ (copy binary-search/) and add a line here.
// A topic may later have several visualizers; keep this map pointing at the main one.
const VISUALIZERS = {
  "binary-search": lazy(() => import("./algorithms/binary-search/BinarySearchVisualizer")),
};

export const getVisualizer = (topicId) => VISUALIZERS[topicId] ?? null;
export const hasVisualizer = (topicId) => topicId in VISUALIZERS;
