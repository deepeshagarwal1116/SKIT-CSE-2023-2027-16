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
