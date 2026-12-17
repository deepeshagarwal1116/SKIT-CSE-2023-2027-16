import test from "node:test";
import assert from "node:assert/strict";

import { CODE, GRAPHS, floydSteps, parseEdges } from "./floydSteps.js";
import { checkNarration } from "../stepChecks.js";

const I = Infinity;

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

// Bellman-Ford from every source: the reference answer for graphs without a negative cycle.
function allPairs(graph) {
  const ids = graph.nodes.map((n) => n.id);
  return ids.map((s) => {
    const d = Object.fromEntries(ids.map((id) => [id, id === s ? 0 : I]));
    for (let round = 0; round < ids.length - 1; round += 1)
      for (const e of graph.edges) if (d[e.from] + e.weight < d[e.to]) d[e.to] = d[e.from] + e.weight;
    return ids.map((id) => d[id]);
  });
}

test("classic graph: the known all-pairs distance table", () => {
  const end = floydSteps(GRAPHS.classic).at(-1);
  assert.deepEqual(end.dist, [
    [0, 3, 5, 6],
    [5, 0, 2, 3],
    [3, 6, 0, 1],
    [2, 5, 7, 0],
  ]);
  assert.match(end.narration, /no negative cycle/);
});

test("the first table holds direct edges only, with infinity where there is no edge", () => {
  const steps = floydSteps(GRAPHS.classic);
  assert.equal(steps[0].dist, null);
  assert.deepEqual(steps[1].dist, [
    [0, 3, 9, I],
    [I, 0, 2, 7],
    [I, I, 0, 1],
    [2, I, I, 0],
  ]);
});

test("a negative edge is used when it gives a shorter path", () => {
  const end = floydSteps(GRAPHS.negative).at(-1);
  assert.deepEqual(end.dist[0], [0, 1, 2, 4, 6]); // A → C → B is 2 - 1 = 1
});

test("a negative cycle shows up as a negative entry on the diagonal", () => {
  const steps = floydSteps(GRAPHS.cycle);
  const end = steps.at(-1);
  assert.ok(end.dist[0][0] < 0 && end.dist[1][1] < 0 && end.dist[2][2] < 0);
  assert.equal(end.dist[3][3], 0);
  assert.match(end.narration, /negative cycle/);
  assert.ok(steps.some((s) => s.line === 6 && s.i === s.j));
});

test("a row that cannot reach k is skipped in one step", () => {
  const steps = floydSteps(GRAPHS.negative);
  // Nothing has an edge into A, so in round A every other row is skipped.
  const skips = steps.filter((s) => s.line === 3 && s.k === "A").map((s) => s.i);
  assert.deepEqual(skips, ["B", "C", "D", "E"]);
});

test("every update really lowers the distance and matches the step's numbers", () => {
  const steps = floydSteps(GRAPHS.classic);
  for (const [n, s] of steps.entries()) {
    if (!s.changed) continue;
    const [r, c] = [s.ids.indexOf(s.i), s.ids.indexOf(s.j)];
    assert.ok(s.dist[r][c] < steps[n - 1].dist[r][c]);
  }
});

test("matches Bellman-Ford on random graphs (with some negative edges, no negative cycle)", () => {
  const random = rng(11);
  let checked = 0;
  for (let round = 0; round < 60; round += 1) {
    const ids = "ABCDE".slice(0, 3 + Math.floor(random() * 3)).split("");
    const edges = [];
    for (const a of ids) for (const b of ids) if (a !== b && random() < 0.45) edges.push({ from: a, to: b, weight: Math.floor(random() * 12) - 2 });
    const graph = { nodes: ids.map((id) => ({ id })), edges };
    const end = floydSteps(graph).at(-1);
    if (end.dist.some((row, v) => row[v] < 0)) continue; // has a negative cycle
    assert.deepEqual(end.dist, allPairs(graph), `round ${round}`);
    checked += 1;
  }
  assert.ok(checked > 20, `only ${checked} graphs checked`);
});

test("parseEdges reads directed edges and rejects bad input", () => {
  const g = parseEdges("a>b 3, B->C -2; c→a 4");
  assert.deepEqual(g.edges, [
    { from: "A", to: "B", weight: 3 },
    { from: "B", to: "C", weight: -2 },
    { from: "C", to: "A", weight: 4 },
  ]);
  assert.deepEqual(g.nodes.map((n) => n.id), ["A", "B", "C"]);
  assert.throws(() => parseEdges(""), /at least one/);
  assert.throws(() => parseEdges("A>A 1"), /different/);
  assert.throws(() => parseEdges("A>B 1, A>B 2"), /twice/);
  assert.throws(() => parseEdges("A>F 1"), /not an edge/);
  assert.throws(() => parseEdges("A-B 1"), /not an edge/);
});

test("example graphs have no two-way pairs (GraphView would draw them on top of each other)", () => {
  for (const g of Object.values(GRAPHS))
    for (const e of g.edges) assert.ok(!g.edges.some((o) => o.from === e.to && o.to === e.from), `${e.from}>${e.to}`);
});

test("every step has valid narration", () => {
  for (const graph of Object.values(GRAPHS)) checkNarration(floydSteps(graph), CODE);
  checkNarration(floydSteps(parseEdges("A>B 9, B>C 9, C>D 9, D>E 9, E>A 9, A>C 1, B>D -1, C>E 2, D>A 3, E>B 4, A>E 5, C>B 6")), CODE);
});
