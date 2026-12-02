import test from "node:test";
import assert from "node:assert/strict";

import { CODE, GRAPH, dfsSteps } from "./dfsSteps.js";
import { adjacency, bfsSteps } from "../bfs/bfsSteps.js";
import { checkNarration } from "../stepChecks.js";

test("visits every node in depth-first order from A", () => {
  const last = dfsSteps(GRAPH, "A").at(-1);
  // A → B → D → G → E → C → F → H: always the alphabetically first unvisited neighbour.
  assert.deepEqual(last.order, ["A", "B", "D", "G", "E", "C", "F", "H"]);
  assert.equal(last.stack.length, 0);
});

test("DFS and BFS visit the same nodes in a different order", () => {
  const dfs = dfsSteps(GRAPH, "A").at(-1).order;
  const bfs = bfsSteps(GRAPH, "A").at(-1).order;
  assert.deepEqual([...dfs].sort(), [...bfs].sort());
  assert.notDeepEqual(dfs, bfs);
});

test("discovery and finish times nest like parentheses", () => {
  const { discovery, finish, treeEdges } = dfsSteps(GRAPH, "A").at(-1);
  const times = Object.values(discovery).concat(Object.values(finish)).sort((a, b) => a - b);
  assert.deepEqual(times, Array.from({ length: 16 }, (_, i) => i + 1));
  for (const [parent, child] of treeEdges) {
    assert.ok(discovery[parent] < discovery[child] && finish[child] < finish[parent], `${parent} → ${child}`);
  }
});

test("the call stack is always a path of tree edges from the start", () => {
  for (const s of dfsSteps(GRAPH, "E")) {
    for (let i = 1; i < s.stack.length; i += 1) {
      assert.ok(s.treeEdges.some(([a, b]) => a === s.stack[i - 1] && b === s.stack[i]), s.message);
    }
  }
});

test("the DFS tree has one edge per node except the start, and every edge is a real edge", () => {
  const adj = adjacency(GRAPH);
  for (const start of GRAPH.nodes.map((n) => n.id)) {
    const last = dfsSteps(GRAPH, start).at(-1);
    assert.equal(last.treeEdges.length, GRAPH.nodes.length - 1);
    for (const [a, b] of last.treeEdges) assert.ok(adj[a].includes(b));
    assert.equal(last.order[0], start);
  }
});

test("from A the whole visit order is one path, so the call stack reaches all 8 nodes", () => {
  // A-B-D-G-E-C-F-H are each joined by an edge, so DFS never backtracks until H.
  assert.equal(dfsSteps(GRAPH, "A").at(-1).maxDepth, 8);
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const start of ["A", "E", "H"]) checkNarration(dfsSteps(GRAPH, start), CODE);
});
