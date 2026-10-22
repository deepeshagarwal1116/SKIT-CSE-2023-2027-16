import test from "node:test";
import assert from "node:assert/strict";
import { CODE, GRAPH, dijkstraShortestPath, dijkstraSteps } from "./dijkstraSteps.js";
import { checkNarration } from "../stepChecks.js";

const graph = (nodes, edges, directed = true) => ({
  directed,
  nodes: nodes.map((id, index) => ({ id, x: 10 + index * 20, y: 50 })),
  edges: edges.map(([from, to, weight]) => ({ from, to, weight })),
});

test("finds the lowest-cost route among multiple candidate paths", () => {
  const input = graph(["A", "B", "C", "D"], [
    ["A", "B", 8], ["A", "C", 2], ["C", "B", 1], ["B", "D", 2], ["C", "D", 9],
  ]);
  const result = dijkstraShortestPath(input, "A", "D");
  assert.equal(result.distance, 5);
  assert.deepEqual(result.path, ["A", "C", "B", "D"]);
  assert.deepEqual(result.distances, { A: 0, B: 3, C: 2, D: 5 });
  assert.deepEqual(result.predecessors, { A: null, B: "C", C: "A", D: "B" });
});

test("computes distances to every reachable node and marks disconnected nodes infinite", () => {
  const input = graph(["A", "B", "C", "Z"], [["A", "B", 4], ["B", "C", 3]]);
  const result = dijkstraShortestPath(input, "A", "Z");
  assert.equal(result.distance, Infinity);
  assert.equal(result.path, null);
  assert.equal(result.distances.C, 7);
  assert.equal(result.distances.Z, Infinity);
  assert.deepEqual(result.settledOrder, ["A", "B", "C"]);
});

test("handles source equal to destination", () => {
  const result = dijkstraShortestPath(graph(["A", "B"], [["A", "B", 3]]), "A", "A");
  assert.equal(result.distance, 0);
  assert.deepEqual(result.path, ["A"]);
  assert.deepEqual(result.settledOrder, ["A", "B"]);
});

test("supports zero-weight edges and undirected graphs", () => {
  const result = dijkstraShortestPath(
    graph(["A", "B", "C"], [["A", "B", 0], ["B", "C", 2]], false),
    "C",
    "A"
  );
  assert.equal(result.distance, 2);
  assert.deepEqual(result.path, ["C", "B", "A"]);
});

test("equal-distance alternatives keep a deterministic predecessor", () => {
  const input = graph(["A", "B", "C", "D"], [
    ["A", "C", 1], ["A", "B", 1], ["B", "D", 2], ["C", "D", 2],
  ]);
  const result = dijkstraShortestPath(input, "A", "D");
  assert.equal(result.distance, 3);
  assert.deepEqual(result.path, ["A", "B", "D"]);
});

test("step history includes relax attempts, successful updates, stale entries, and final path", () => {
  const input = graph(["A", "B", "C"], [["A", "B", 10], ["A", "C", 1], ["C", "B", 1]]);
  const steps = dijkstraSteps(input, "A", "B");
  assert.ok(steps.some((step) => step.lastAttempt?.from === "A" && step.lastAttempt?.to === "B"));
  assert.ok(steps.some((step) => step.lastUpdated === "B" && step.distances.B === 2));
  assert.ok(steps.some((step) => step.line === 4));
  assert.deepEqual(steps.at(-1).finalPath, ["A", "C", "B"]);
  assert.equal(steps.at(-1).totalDistance, 2);
  assert.deepEqual(steps.at(-1).predecessors, { A: null, B: "C", C: "A" });
  assert.deepEqual(steps, dijkstraSteps(input, "A", "B"));
});

test("unreachable destination is explicit in the final visualization step", () => {
  const steps = dijkstraSteps(graph(["A", "B"], []), "A", "B");
  assert.equal(steps.at(-1).unreachable, true);
  assert.equal(steps.at(-1).finalPath, null);
  assert.equal(steps.at(-1).totalDistance, null);
  assert.match(steps.at(-1).message, /unreachable/);
});

test("default visualizer graph has a known shortest path", () => {
  const result = dijkstraShortestPath(GRAPH, "A", "H");
  assert.equal(result.distance, 10);
  assert.deepEqual(result.path, ["A", "C", "E", "H"]);
});

test("rejects invalid graph shapes, node ids, endpoints, and negative or non-finite weights", () => {
  assert.throws(() => dijkstraShortestPath({}, "A", "A"), /Graph must contain/);
  assert.throws(() => dijkstraShortestPath(graph(["A", "A"], []), "A", "A"), /unique/);
  assert.throws(() => dijkstraShortestPath(graph(["A"], [["A", "B", 1]]), "A", "A"), /endpoint/);
  assert.throws(() => dijkstraShortestPath(graph(["A"], []), "X", "A"), /Source node X/);
  assert.throws(() => dijkstraShortestPath(graph(["A"], []), "A", "X"), /Destination node X/);
  assert.throws(() => dijkstraShortestPath(graph(["A", "B"], [["A", "B", -1]]), "A", "B"), /non-negative/);
  assert.throws(() => dijkstraShortestPath(graph(["A", "B"], [["A", "B", Infinity]]), "A", "B"), /finite/);
});

test("every generated step points to valid code and has English and Hinglish narration", () => {
  checkNarration(dijkstraSteps(GRAPH, "A", "H"), CODE);
});
