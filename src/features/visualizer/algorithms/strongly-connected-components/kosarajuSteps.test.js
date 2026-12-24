import test from "node:test";
import assert from "node:assert/strict";
import { GRAPH, kosarajuSteps } from "./kosarajuSteps.js";

test("Kosaraju steps finish and identify all SCCs", () => {
  const steps = kosarajuSteps(GRAPH);
  const final = steps.at(-1);
  assert.equal(final.finished, true);
  assert.deepEqual(
    final.components.map((component) => [...component].sort()).sort((a, b) => a.join("").localeCompare(b.join(""))),
    [["A", "B"], ["C", "D"], ["E"], ["F"], ["G"]],
  );
  assert.equal(final.finishingOrder.length, GRAPH.nodes.length);
});

test("Kosaraju transposes every directed edge", () => {
  const steps = kosarajuSteps(GRAPH);
  const transposeStep = steps.find((step) => step.phase === "transpose" && step.reversingEdges.length);
  const reversed = transposeStep.reversingEdges.map(([from, to]) => `${to}-${from}`).sort();
  const originalReversed = GRAPH.edges.map((edge) => `${edge.to}-${edge.from}`).sort();
  assert.deepEqual(reversed, originalReversed);
});
