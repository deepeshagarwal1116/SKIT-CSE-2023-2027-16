import test from "node:test";
import assert from "node:assert/strict";

import { CODE, GRAPH, adjacency, bfsSteps } from "./bfsSteps.js";
import { checkNarration } from "../stepChecks.js";

test("visits every node in breadth-first order from A", () => {
  const last = bfsSteps(GRAPH, "A").at(-1);
  assert.deepEqual(last.order, ["A", "B", "C", "D", "E", "F", "G", "H"]);
  assert.equal(last.queue.length, 0);
});

test("levels are shortest edge counts from the start", () => {
  const { level } = bfsSteps(GRAPH, "A").at(-1);
  assert.deepEqual(level, { A: 0, B: 1, C: 1, D: 2, E: 2, F: 2, G: 3, H: 3 });
});

test("the BFS tree has one edge per node except the start", () => {
  const last = bfsSteps(GRAPH, "E").at(-1);
  assert.equal(last.treeEdges.length, GRAPH.nodes.length - 1);
  assert.equal(last.order[0], "E");
});

test("the graph is consistent and neighbours are sorted", () => {
  const ids = new Set(GRAPH.nodes.map((n) => n.id));
  for (const e of GRAPH.edges) assert.ok(ids.has(e.from) && ids.has(e.to));
  assert.deepEqual(adjacency(GRAPH).E, ["B", "C", "G", "H"]);
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(bfsSteps(GRAPH, "C"), CODE);
});
