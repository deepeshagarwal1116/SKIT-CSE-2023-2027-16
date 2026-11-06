import test from "node:test";
import assert from "node:assert/strict";

import { CODE, verticalOrderSteps } from "./verticalOrderSteps.js";
import { checkNarration } from "../stepChecks.js";
import { hasVisualizer } from "../../registry.js";
import { CURRICULUM } from "../../../topics/curriculum.js";
import { QUIZ_BANKS } from "../../../../../server/src/content/quizzes/index.js";

const coordsByValue = (result) => Object.fromEntries(
  Object.entries(result.nodes).map(([id, node]) => [id, { value: node.value, ...result.steps.at(-1).coordinates[id] }]),
);

test("assigns root, left-child and right-child coordinates", () => {
  const result = verticalOrderSteps("1, 2, 3");
  const coords = coordsByValue(result);
  assert.deepEqual(coords["0"], { value: 1, row: 0, col: 0 });
  assert.deepEqual(coords["1"], { value: 2, row: 1, col: -1 });
  assert.deepEqual(coords["2"], { value: 3, row: 1, col: 1 });
});

test("returns the standard LeetCode 987 example", () => {
  assert.deepEqual(verticalOrderSteps("3, 9, 20, null, null, 15, 7").result, [[9], [3, 15], [20], [7]]);
});

test("orders columns left-to-right and nodes within columns top-to-bottom", () => {
  const result = verticalOrderSteps("1, 2, 3, 4, 5, 6, 7");
  assert.deepEqual(result.result, [[4], [2], [1, 5, 6], [3], [7]]);
  const middle = result.steps.at(-2).columns.find((column) => column.col === 0);
  assert.deepEqual(middle.entries.map((entry) => [entry.row, entry.value]), [[0, 1], [2, 5], [2, 6]]);
});

test("sorts coordinate collisions by value ascending, independent of BFS order", () => {
  const result = verticalOrderSteps("1, 3, 2, null, 6, 5, null");
  assert.deepEqual(result.result, [[3], [1, 5, 6], [2]]);
  const collision = result.steps.find((step) => step.phase === "collision-sort");
  assert.deepEqual(collision.collisionGroups.find((group) => group.row === 2 && group.col === 0).values, [5, 6]);
});

test("handles empty, single-node, left-skewed and right-skewed trees", () => {
  assert.deepEqual(verticalOrderSteps("").result, []);
  assert.deepEqual(verticalOrderSteps("null").result, []);
  assert.deepEqual(verticalOrderSteps("8").result, [[8]]);
  assert.deepEqual(verticalOrderSteps("1, 2, null, 3, null, 4").result, [[4], [3], [2], [1]]);
  assert.deepEqual(verticalOrderSteps("1, null, 2, null, 3, null, 4").result, [[1], [2], [3], [4]]);
});

test("accepts negative and duplicate values as distinct nodes", () => {
  const result = verticalOrderSteps("0, -2, 2, -3, 1, -1, 3");
  assert.deepEqual(result.result, [[-3], [-2], [0, -1, 1], [2], [3]]);
  const duplicate = verticalOrderSteps("1, 1, 1");
  assert.deepEqual(duplicate.result, [[1], [1], [1]]);
});

test("rejects malformed custom tree input with the shared parser validation", () => {
  assert.throws(() => verticalOrderSteps("1, nope"), /whole numbers or null/);
  assert.throws(() => verticalOrderSteps("1, null, null, 3"), /after all level-order parents/);
});

test("BFS trace exposes queue progression, coordinate grouping, sorting, and complete schemas", () => {
  const { steps, result } = verticalOrderSteps("1, 2, 3, 4, 5, 6, 7");
  assert.equal(steps[0].phase, "start");
  assert.ok(steps.some((step) => step.phase === "root-coordinate"));
  assert.ok(steps.some((step) => step.phase === "queue-init"));
  assert.ok(steps.some((step) => step.phase === "dequeue"));
  assert.ok(steps.some((step) => step.phase === "enqueue-left"));
  assert.ok(steps.some((step) => step.phase === "enqueue-right"));
  assert.ok(steps.some((step) => step.phase === "column-group"));
  assert.ok(steps.some((step) => step.phase === "row-sort"));
  assert.ok(steps.some((step) => step.phase === "collision-sort"));
  for (const step of steps) {
    assert.ok(CODE[step.line]);
    assert.ok(Array.isArray(step.queue));
    assert.ok(Array.isArray(step.processed));
    assert.ok(step.coordinates && typeof step.coordinates === "object");
    assert.ok(Array.isArray(step.columns));
    assert.ok(Array.isArray(step.finalResult));
    assert.ok(step.coordinateGroups && typeof step.coordinateGroups === "object");
  }
  assert.equal(steps.at(-1).phase, "done");
  assert.deepEqual(steps.at(-1).result, result);
  assert.deepEqual(steps.at(-1).finalResult, result);
});

test("empty tree returns a valid final state and all steps have narration", () => {
  const empty = verticalOrderSteps("");
  assert.equal(empty.steps.at(-1).phase, "done");
  checkNarration(empty.steps, CODE);
  checkNarration(verticalOrderSteps("1, 2, 3, 4, 5").steps, CODE);
});

test("visualizer, curriculum and exactly twenty classified quiz questions are registered", () => {
  const id = "vertical-order-traversal";
  assert.equal(hasVisualizer(id), true);
  assert.equal(CURRICULUM.flatMap((topic) => topic.algorithms).filter((algorithm) => algorithm.id === id).length, 1);
  const banks = QUIZ_BANKS.filter((bank) => bank.quizId === id);
  assert.equal(banks.length, 1);
  const { questions } = banks[0];
  assert.equal(questions.length, 20);
  assert.equal(new Set(questions.map((question) => question.id)).size, 20);
  assert.deepEqual(questions.reduce((counts, question) => {
    counts[question.difficulty] = (counts[question.difficulty] ?? 0) + 1;
    return counts;
  }, {}), { Easy: 7, Medium: 7, Hard: 6 });
  for (const question of questions) {
    assert.ok(question.prompt && question.explanation);
    assert.ok(question.options.length >= 2);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length);
  }
});
