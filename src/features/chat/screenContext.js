import { useSyncExternalStore } from "react";

// What the student is looking at, shared with the AI tutor. The visualizer layout publishes
// the current step; the chat widget reads it when a question is sent. A tiny store is enough:
// no provider is needed and the two features stay independent.

let current = null;
const listeners = new Set();

/** Replace the published context (null clears it). Returns a function that clears it again. */
export function publishScreenContext(value) {
  current = value;
  listeners.forEach((l) => l());
  return () => {
    if (current === value) {
      current = null;
      listeners.forEach((l) => l());
    }
  };
}

export const getScreenContext = () => current;

export function useScreenContext() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, getScreenContext);
}
