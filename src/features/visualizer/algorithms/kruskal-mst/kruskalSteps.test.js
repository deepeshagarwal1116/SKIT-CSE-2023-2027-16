import test from "node:test";
import assert from "node:assert/strict";

import { CODE, GRAPHS, edgeKey, kruskalSteps, parseEdges, sortEdges } from "./kruskalSteps.js";
import { checkNarration } from "../stepChecks.js";

const mstOf = (step) => Object.keys(step.status).filter((k) => step.status[k] === "mst").sort();

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

// Brute force: the lightest set of V - 1 edges that connects every vertex.
function bruteForceMst(graph) {
  const ids = graph.nodes.map((n) => n.id);
  const { edges } = graph;
  let best = Infinity;
  const pick = (start, chosen) => {
    if (chosen.length === ids.length - 1) {
      const parent = Object.fromEntries(ids.map((id) => [id, id]));
      const find = (x) => (parent[x] === x ? x : find(parent[x]));
      for (const e of chosen) parent[find(e.from)] = find(e.to);
      if (new Set(ids.map(find)).size === 1) best = Math.min(best, chosen.reduce((s, e) => s + e.weight, 0));
      return;
    }
    for (let i = start; i < edges.length; i += 1) pick(i + 1, [...chosen, edges[i]]);
  };
  pick(0, []);
  return best;
}

test("classic graph: MST weight 39 with the six expected edges", () => {
  const end = kruskalSteps(GRAPHS.classic).at(-1);
  assert.equal(end.total, 39);
  assert.deepEqual(mstOf(end), ["A-B", "A-D", "B-E", "C-E", "D-F", "E-G"]);
  assert.equal(end.count, 6);
});

test("edges are sorted by weight, ties by name", () => {
  const keys = sortEdges(GRAPHS.classic.edges).map((e) => `${edgeKey(e)}:${e.weight}`);
  assert.deepEqual(keys.slice(0, 5), ["A-D:5", "C-E:5", "D-F:6", "A-B:7", "B-E:7"]);
  assert.deepEqual(sortEdges([{ from: "C", to: "A", weight: 1 }])[0], { from: "A", to: "C", weight: 1 });
});

test("an edge whose ends are already connected is skipped as a cycle", () => {
  const steps = kruskalSteps(GRAPHS.early);
  const end = steps.at(-1);
  assert.equal(end.status["A-C"], "rejected"); // B-C and A-B already join A and C
  assert.equal(end.status["C-D"], "rejected");
  assert.ok(steps.some((s) => s.line === 5 && s.current === "A-C"));
});

test("stops as soon as the tree has V - 1 edges", () => {
  const steps = kruskalSteps(GRAPHS.early);
  const end = steps.at(-1);
  assert.equal(end.total, 13);
  assert.equal(end.status["D-E"], undefined, "D-E is never checked");
  assert.ok(steps.some((s) => s.line === 8));
  assert.ok(!steps.some((s) => s.current === "D-E"));
});

test("a disconnected graph gives a minimum spanning forest", () => {
  const end = kruskalSteps(GRAPHS.forest).at(-1);
  assert.equal(end.total, 9);
  assert.equal(end.count, 4);
  assert.deepEqual(mstOf(end), ["A-C", "B-C", "D-E", "E-F"]);
  assert.equal(new Set(Object.values(end.roots)).size, 2);
  assert.match(end.narration, /forest of 2 trees/);
});

test("at the end every tree vertex shares one root", () => {
  const end = kruskalSteps(GRAPHS.classic).at(-1);
  assert.equal(new Set(Object.values(end.roots)).size, 1);
});

test("the first step shows the edges as given; later steps show them sorted", () => {
  const steps = kruskalSteps(GRAPHS.classic);
  assert.equal(steps[0].sorted, GRAPHS.classic.edges);
  assert.equal(steps[1].sorted[0].weight, 5);
});

test("matches a brute-force minimum on random connected graphs", () => {
  const random = rng(7);
  for (let round = 0; round < 40; round += 1) {
    const ids = "ABCDEF".slice(0, 4 + Math.floor(random() * 3)).split("");
    const edges = [];
    for (let i = 1; i < ids.length; i += 1) edges.push({ from: ids[Math.floor(random() * i)], to: ids[i], weight: 1 + Math.floor(random() * 9) });
    for (let k = 0; k < 4; k += 1) {
      const [a, b] = [ids[Math.floor(random() * ids.length)], ids[Math.floor(random() * ids.length)]];
      if (a !== b && !edges.some((e) => edgeKey(e) === edgeKey({ from: a, to: b }))) edges.push({ from: a, to: b, weight: 1 + Math.floor(random() * 9) });
    }
    const graph = { nodes: ids.map((id) => ({ id })), edges };
    const end = kruskalSteps(graph).at(-1);
    assert.equal(end.count, ids.length - 1);
    assert.equal(end.total, bruteForceMst(graph), `round ${round}`);
  }
});

test("parseEdges reads edges, places nodes and rejects bad input", () => {
  const g = parseEdges("a-b 4, B–C 2; c-a 9");
  assert.deepEqual(g.edges, [
    { from: "A", to: "B", weight: 4 },
    { from: "B", to: "C", weight: 2 },
    { from: "C", to: "A", weight: 9 },
  ]);
  assert.deepEqual(g.nodes.map((n) => n.id), ["A", "B", "C"]);
  for (const n of g.nodes) assert.ok(n.x >= 0 && n.x <= 100 && n.y >= 0 && n.y <= 100);
  assert.throws(() => parseEdges("A-B 4"), /at least two/);
  assert.throws(() => parseEdges("A-B 4, A-A 2"), /different/);
  assert.throws(() => parseEdges("A-B 4, B-A 2"), /twice/);
  assert.throws(() => parseEdges("A-Z 4, A-B 1"), /not an edge/);
  assert.throws(() => parseEdges(Array.from({ length: 13 }, (_, i) => `A-B ${i}`).join(",")), /at most 12/);
});

test("every step has valid narration", () => {
  for (const graph of Object.values(GRAPHS)) checkNarration(kruskalSteps(graph), CODE);
  checkNarration(kruskalSteps(parseEdges("A-B 4, B-C 2, C-D 3, A-D 1, A-C 5, B-D 6, D-E 7, E-F 1, F-G 2, G-H 3, H-A 9, E-G 8")), CODE);
});
