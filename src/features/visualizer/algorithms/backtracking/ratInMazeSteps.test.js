import test from "node:test";
import assert from "node:assert/strict";

import { CODE, parseMazeInput, ratInMazeSteps } from "./ratInMazeSteps.js";
import { checkNarration } from "../stepChecks.js";

test("rat in a maze enumerates right-and-down paths", () => {
  const result = ratInMazeSteps(parseMazeInput("1,1,1;1,0,1;1,1,1"));
  assert.equal(result.outputs.length, 2);
  assert.deepEqual(result.outputs[0], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]]);
});

test("rat in a maze handles a blocked destination", () => {
  assert.deepEqual(ratInMazeSteps([[1, 1], [1, 0]]).outputs, []);
});

test("maze input validates dimensions and cell values", () => {
  assert.throws(() => parseMazeInput("1,0;1"), /square maze/);
  assert.throws(() => parseMazeInput("1,2;0,1"), /0 \(blocked\) or 1/);
});

test("every rat-in-a-maze step has valid code and narration", () => {
  checkNarration(ratInMazeSteps([[1, 1], [1, 1]]).steps, CODE);
});
