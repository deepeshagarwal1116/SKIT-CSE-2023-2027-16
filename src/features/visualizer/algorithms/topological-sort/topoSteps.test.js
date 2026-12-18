import test from "node:test";
import assert from "node:assert/strict";

import { CODE, DFS_CODE, GRAPHS, dfsTopoSteps, outEdges, topoSteps } from "./topoSteps.js";
import { checkNarration } from "../stepChecks.js";

const isTopological = (graph, order) => {
  const at = Object.fromEntries(order.map((id, i) => [id, i]));
  return graph.edges.every(({ from, to }) => at[from] < at[to]);
};

test("the course graph gets the order A, B, C, D, E, F, G", () => {
  const last = topoSteps(GRAPHS.courses).at(-1);
  assert.deepEqual(last.order, ["A", "B", "C", "D", "E", "F", "G"]);
  assert.ok(isTopological(GRAPHS.courses, last.order));
  assert.deepEqual(last.cycle, []);
});

test("every DAG example gives a valid topological order using every node", () => {
  for (const key of ["courses", "chain"]) {
    const g = GRAPHS[key];
    const last = topoSteps(g).at(-1);
    assert.equal(last.order.length, g.nodes.length, key);
    assert.ok(isTopological(g, last.order), key);
    assert.equal(last.line, 10);
  }
});

test("a cycle is detected and its nodes are reported", () => {
  const last = topoSteps(GRAPHS.cycle).at(-1);
  assert.deepEqual(last.order, ["A", "E"]);
  assert.deepEqual(last.cycle, ["B", "C", "D"]);
  assert.equal(last.line, 9);
});

test("in-degrees only go down, and every removed edge is a real edge", () => {
  const g = GRAPHS.courses;
  const real = new Set(g.edges.map((e) => `${e.from}>${e.to}`));
  let prev = null;
  for (const s of topoSteps(g)) {
    if (!s.indeg) continue;
    if (prev) for (const id in s.indeg) assert.ok(s.indeg[id] <= prev[id]);
    prev = s.indeg;
    for (const r of s.removed) assert.ok(real.has(r));
  }
  assert.equal(topoSteps(g).at(-1).removed.length, g.edges.length);
});

test("the example graphs are consistent", () => {
  for (const g of Object.values(GRAPHS)) {
    const ids = new Set(g.nodes.map((n) => n.id));
    for (const e of g.edges) assert.ok(ids.has(e.from) && ids.has(e.to));
  }
  assert.deepEqual(outEdges(GRAPHS.courses).D, ["E", "G"]);
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const g of Object.values(GRAPHS)) checkNarration(topoSteps(g), CODE);
});

test("DFS produces a valid topological order for DAGs and handles disconnected components", () => {
  for (const key of ["courses", "chain", "disconnected"]) {
    const g = GRAPHS[key];
    const last = dfsTopoSteps(g).at(-1);
    assert.equal(last.possible, true, key);
    assert.equal(last.order.length, g.nodes.length, key);
    assert.ok(isTopological(g, last.order), key);
  }
});

test("DFS detects cycles and every DFS step has valid narration", () => {
  const steps = dfsTopoSteps(GRAPHS.cycle);
  assert.equal(steps.at(-1).possible, false);
  assert.ok(steps.at(-1).cycle.length > 0);
  checkNarration(steps, DFS_CODE);
});
