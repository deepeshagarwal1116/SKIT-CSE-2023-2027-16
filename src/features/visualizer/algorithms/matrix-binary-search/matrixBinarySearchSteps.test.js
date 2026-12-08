import test from "node:test";
import assert from "node:assert/strict";

import { matrixBinarySearchSteps, parseMatrixInput } from "./matrixBinarySearchSteps.js";

test("finds a target and reports its matrix position", () => {
  const steps = matrixBinarySearchSteps([[1, 3, 5], [7, 9, 11]], 9);
  const last = steps.at(-1);
  assert.deepEqual(last.found, { row: 1, col: 1 });
  assert.equal(last.line, 5);
});

test("ends without a result for a missing target", () => {
  const steps = matrixBinarySearchSteps([[1, 3, 5], [7, 9, 11]], 8);
  assert.equal(steps.at(-1).found, null);
  assert.equal(steps.at(-1).line, 9);
});

test("maps every flat middle index to a valid row and column", () => {
  const matrix = [[1, 3, 5], [7, 9, 11], [13, 15, 17]];
  for (const step of matrixBinarySearchSteps(matrix, 12)) {
    if (step.mid !== null) {
      assert.equal(step.row, Math.floor(step.mid / 3));
      assert.equal(step.col, step.mid % 3);
    }
  }
});

test("parseMatrixInput validates rectangular sorted input", () => {
  assert.deepEqual(parseMatrixInput("1, 3 | 5, 7"), [[1, 3], [5, 7]]);
  assert.throws(() => parseMatrixInput(""), /at least one matrix row/);
  assert.throws(() => parseMatrixInput("1, 2 | 3"), /same number/);
  assert.throws(() => parseMatrixInput("5, 1"), /row-major sorted/);
});

test("every step has Hinglish text and spoken narration", () => {
  for (const step of matrixBinarySearchSteps([[1, 3], [5, 7]], 5)) {
    assert.ok(step.narration);
    assert.match(step.authored.hinglish.text, /^[ -~]+$/);
    assert.match(step.authored.hinglish.speech, /[ऀ-ॿ]/);
  }
});
