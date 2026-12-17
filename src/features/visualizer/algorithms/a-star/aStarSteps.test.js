import test from "node:test";
import assert from "node:assert/strict";

import { A_STAR_GRID, aStarSteps, manhattan, neighbors, reconstructPath } from "./aStarSteps.js";

test("A* finds a path in the visualized grid", () => {
  const steps = aStarSteps(A_STAR_GRID);
  const last = steps.at(-1);
  assert.equal(last.finished, true);
  assert.ok(last.path.length > 1);
  assert.equal(last.path[0], "0,0");
  assert.equal(last.path.at(-1), "4,5");
});

test("A* returns no path when the goal is unreachable", () => {
  const grid = {
    grid: [[0, 1], [1, 0]],
    start: { row: 0, col: 0 },
    goal: { row: 1, col: 1 },
  };
  const last = aStarSteps(grid).at(-1);
  assert.equal(last.finished, true);
  assert.deepEqual(last.path, []);
});

test("Manhattan distance is admissible and neighbors exclude walls", () => {
  assert.equal(manhattan({ row: 1, col: 2 }, { row: 4, col: 5 }), 6);
  assert.equal(neighbors(A_STAR_GRID.grid, { row: 0, col: 0 }).length, 2);
});

test("reconstructPath follows the predecessor chain", () => {
  const start = { row: 0, col: 0 };
  const goal = { row: 0, col: 2 };
  const path = reconstructPath({ "0,1": "0,0", "0,2": "0,1" }, start, goal);
  assert.deepEqual(path, ["0,0", "0,1", "0,2"]);
});

test("every A* step has narration and Hinglish variants", () => {
  for (const step of aStarSteps(A_STAR_GRID)) {
    assert.ok(step.narration && step.narration.length < 500, step.message);
    assert.match(step.authored.hinglish.text, /^[ -~]+$/);
    assert.match(step.authored.hinglish.speech, /[ऀ-ॿ]/);
  }
});
