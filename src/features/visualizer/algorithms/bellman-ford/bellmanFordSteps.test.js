import test from "node:test";
import assert from "node:assert/strict";

import { CODE, GRAPHS, bellmanFordSteps } from "./bellmanFordSteps.js";
import { floydSteps, parseEdges } from "../floyd-warshall/floydSteps.js";
import { checkNarration } from "../stepChecks.js";

const I = Infinity;
const roundsUsed = (steps) => Math.max(...steps.map((s) => s.round));

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function randomGraph(random) {
  const ids = "ABCDE".slice(0, 3 + Math.floor(random() * 3)).split("");
  const edges = [];
  for (const a of ids) for (const b of ids) if (a !== b && random() < 0.45) edges.push({ from: a, to: b, weight: Math.floor(random() * 12) - 3 });
  return { nodes: ids.map((id) => ({ id })), edges };
}

test("bad edge order: every round is needed and the distances are right", () => {
  const steps = bellmanFordSteps(GRAPHS.slow, "A");
  const end = steps.at(-1);
  assert.deepEqual(end.dist, { A: 0, B: 1, C: 3, D: 5, E: 7 });
  assert.deepEqual(end.parent, { A: null, B: "C", C: "A", D: "B", E: "D" });
  assert.equal(roundsUsed(steps), 4);
  assert.ok(steps.filter((s) => s.round === 4).some((s) => s.changed));
});

test("good edge order: same answer, stops after the first round without updates", () => {
  const steps = bellmanFordSteps(GRAPHS.fast, "A");
  assert.deepEqual(steps.at(-1).dist, bellmanFordSteps(GRAPHS.slow, "A").at(-1).dist);
  assert.equal(roundsUsed(steps), 2);
  assert.ok(steps.some((s) => s.line === 6));
});

test("the table keeps one row per round and earlier rows never change", () => {
  const steps = bellmanFordSteps(GRAPHS.slow, "A");
  const end = steps.at(-1);
  assert.deepEqual(end.table[0], [0, I, I, I, I]);
  assert.equal(end.table.length, 5);
  for (const s of steps) {
    assert.equal(s.table.length, s.round + 1);
    assert.deepEqual(s.table.at(-1), s.ids.map((id) => s.dist[id]));
    assert.deepEqual(s.table.slice(0, -1), end.table.slice(0, s.round));
  }
});

test("a negative cycle is found and named", () => {
  const end = bellmanFordSteps(GRAPHS.cycle, "A").at(-1);
  assert.equal(end.cycle[0], end.cycle.at(-1));
  assert.deepEqual([...new Set(end.cycle)].sort(), ["B", "C", "D"]);
  assert.match(end.narration, /total weight -2/);
});

test("a negative cycle that the source cannot reach is not reported", () => {
  const end = bellmanFordSteps(GRAPHS.cycle, "E").at(-1);
  assert.equal(end.cycle, null);
  assert.deepEqual(end.dist, { A: I, B: I, C: I, D: I, E: 0 });
  assert.match(end.narration, /A, B, C, D cannot be reached from E/);
});

test("random graphs: distances match Floyd-Warshall, and cycles are real and negative", () => {
  const random = rng(7);
  let plain = 0;
  let cyclic = 0;
  for (let n = 0; n < 300; n += 1) {
    const graph = randomGraph(random);
    const ids = graph.nodes.map((v) => v.id);
    const all = floydSteps(graph).at(-1).dist;
    const end = bellmanFordSteps(graph, "A").at(-1);
    const reachesCycle = ids.some((_, v) => all[v][v] < 0 && all[0][v] !== I);
    assert.equal(end.cycle !== null, reachesCycle, `graph ${n}`);
    if (end.cycle) {
      const total = end.cycle.slice(1).reduce((sum, id, i) => sum + graph.edges.find((e) => e.from === end.cycle[i] && e.to === id).weight, 0);
      assert.ok(total < 0, `graph ${n}`);
      cyclic += 1;
    } else {
      assert.deepEqual(ids.map((id) => end.dist[id]), all[0], `graph ${n}`);
      plain += 1;
    }
  }
  assert.ok(plain > 50 && cyclic > 50, `${plain} plain, ${cyclic} cyclic`);
});

test("rejects a source that is not in the graph", () => {
  assert.throws(() => bellmanFordSteps(parseEdges("A>B 1"), "D"), /not in this graph/);
});

test("example graphs have no two-way pairs (GraphView would draw them on top of each other)", () => {
  for (const g of Object.values(GRAPHS))
    for (const e of g.edges) assert.ok(!g.edges.some((o) => o.from === e.to && o.to === e.from), `${e.from}>${e.to}`);
});

test("every step has valid narration", () => {
  for (const graph of Object.values(GRAPHS)) for (const { id } of graph.nodes) checkNarration(bellmanFordSteps(graph, id), CODE);
  checkNarration(bellmanFordSteps(parseEdges("A>B 99, B>C -99, C>D -99, D>E -99, E>A -99, A>C 1, B>D -1"), "A"), CODE);
});
