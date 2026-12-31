import test from "node:test";
import assert from "node:assert/strict";

import { CODE, serializeSteps, deserializeSteps } from "./binaryTreeSerializationSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

test("serializes complete and missing-child trees with null markers", () => {
  assert.equal(serializeSteps("1,2,3").serialized, "1,2,3");
  assert.equal(serializeSteps("1,2,3,4,5").serialized, "1,2,3,4,5");
  assert.equal(serializeSteps("1,2,null,3").serialized, "1,2,null,3");
});

test("handles empty, single-node, skewed, negative and duplicate values", () => {
  assert.equal(serializeSteps("").serialized, "null");
  assert.equal(serializeSteps("8").serialized, "8");
  assert.equal(serializeSteps("-1,null,2,null,3").serialized, "-1,null,2,null,3");
  assert.equal(serializeSteps("1,1,1").serialized, "1,1,1");
});

test("deserializes BFS input and preserves structure and values", () => {
  const result = deserializeSteps("1,2,3,null,null,4,5");
  assert.equal(result.root, "0");
  assert.equal(result.nodes["0"].left, "1");
  assert.equal(result.nodes["0"].right, "2");
  assert.equal(result.nodes["1"].left, null);
  assert.equal(result.nodes["1"].right, null);
  assert.equal(result.nodes["2"].left, "5");
  assert.equal(result.nodes["2"].right, "6");
  assert.equal(result.nodes["5"].value, 4);
  assert.equal(result.nodes["6"].value, 5);
});

test("deserializes empty and single-node trees", () => {
  assert.equal(deserializeSteps("null").root, null);
  assert.equal(deserializeSteps("null").nodes["0"], undefined);
  assert.equal(deserializeSteps("-7").nodes["0"].value, -7);
});

test("serializes then deserializes a round trip without losing structure", () => {
  const inputs = [
    "1,2,3,null,null,4,5",
    "1,2,null,3,null,4",
    "1,null,2,null,3,null,4",
    "1,2,3,4,5,6,7",
  ];
  for (const input of inputs) {
    const serialized = serializeSteps(input).serialized;
    const reconstructed = deserializeSteps(serialized);
    assert.deepEqual(reconstructed.nodes, serializeSteps(input).nodes);
  }
});

test("serialization trace exposes BFS queue, null markers and progressive output", () => {
  const result = serializeSteps("1,2,3,null,null,4,5");
  assert.ok(result.steps.some((step) => step.phase === "serialize-node"));
  assert.ok(result.steps.some((step) => step.phase === "serialize-null"));
  assert.ok(result.steps.some((step) => step.phase === "serialize-child"));
  assert.ok(result.steps.some((step) => step.phase === "serialize-done"));
  assert.equal(result.steps.at(-1).serialized, result.serialized);
  for (const step of result.steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.queue));
    assert.ok(Array.isArray(step.output));
  }
  checkNarration(result.steps, CODE);
});

test("deserialization trace exposes token highlighting, parent queue and progressive reconstruction", () => {
  const result = deserializeSteps("1,2,3,null,null,4,5");
  assert.ok(result.steps.some((step) => step.phase === "deserialize-root"));
  assert.ok(result.steps.some((step) => step.phase === "deserialize-token"));
  assert.ok(result.steps.some((step) => step.phase === "deserialize-null"));
  assert.ok(result.steps.some((step) => step.phase === "deserialize-child"));
  assert.ok(result.steps.some((step) => step.phase === "deserialize-done"));
  assert.equal(result.steps.at(-1).result, result.result);
  for (const step of result.steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.tokens));
    assert.ok(Array.isArray(step.parentQueue));
  }
  checkNarration(result.steps, CODE);
});

test("rejects malformed serialized input", () => {
  assert.throws(() => deserializeSteps(""), /Enter a serialized binary tree/);
  assert.throws(() => deserializeSteps("1,nope"), /whole numbers or null/);
  assert.throws(() => deserializeSteps("1,null,null,2"), /after all parents/);
});

test("visualizer, curriculum and exactly twenty classified quiz questions are registered", () => {
  const id = "binary-tree-serialization";
  assert.equal(hasVisualizer(id), true);
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms).filter((algorithm) => algorithm.id === id).length, 1);
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === id);
  assert.equal(banks.length, 1);
  assert.equal(banks[0].questions.length, 20);
  assert.equal(new Set(banks[0].questions.map((question) => question.id)).size, 20);
  assert.deepEqual(banks[0].questions.reduce((counts, question) => {
    counts[question.difficulty] = (counts[question.difficulty] ?? 0) + 1;
    return counts;
  }, {}), { Easy: 7, Medium: 7, Hard: 6 });
});