import test from "node:test";
import assert from "node:assert/strict";
import { getVisualizer, hasVisualizer } from "./registry.js";

test("LFU Cache visualizer is registered as a lazy component", () => {
  assert.equal(hasVisualizer("lfu-cache"), true);
  assert.ok(getVisualizer("lfu-cache"));
  assert.equal(getVisualizer("lru-cache") !== null, true);
});

test("Dijkstra visualizer is registered as a lazy component", () => {
  assert.equal(hasVisualizer("dijkstra"), true);
  assert.ok(getVisualizer("dijkstra"));
});

test("A* visualizer is registered as a lazy component", () => {
  assert.equal(hasVisualizer("a-star"), true);
  assert.ok(getVisualizer("a-star"));
});

test("every Stack algorithm has a registered visualizer", () => {
  for (const algorithmId of ["stack-operations", "balanced-parentheses", "stack-using-queues", "monotonic-stack", "infix-to-postfix"]) {
    assert.equal(hasVisualizer(algorithmId), true, `${algorithmId} should be registered`);
    assert.ok(getVisualizer(algorithmId), `${algorithmId} should resolve to a component`);
  }
});

test("all Dynamic Programming algorithm cards have registered visualizers", () => {
  for (const algorithmId of [
    "fibonacci-dp",
    "coin-change",
    "knapsack-01",
    "longest-common-subsequence",
    "longest-increasing-subsequence",
    "edit-distance",
  ]) {
    assert.equal(hasVisualizer(algorithmId), true, `${algorithmId} should be registered`);
    assert.ok(getVisualizer(algorithmId), `${algorithmId} should resolve to a component`);
  }
});
