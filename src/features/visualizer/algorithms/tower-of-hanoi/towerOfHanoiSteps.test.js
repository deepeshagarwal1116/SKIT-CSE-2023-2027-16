import test from "node:test";
import assert from "node:assert/strict";

import { CODE, towerOfHanoiSteps } from "./towerOfHanoiSteps.js";
import { checkNarration } from "../stepChecks.js";

test("Tower of Hanoi reaches the target peg in the minimum number of moves", () => {
  for (let n = 1; n <= 5; n++) {
    const result = towerOfHanoiSteps(n);
    assert.equal(result.moves.length, (2 ** n) - 1);
    assert.deepEqual(result.pegs, { A: [], B: [], C: Array.from({ length: n }, (_, i) => n - i) });
  }
});

test("every Hanoi move preserves the disk ordering rule", () => {
  const { steps } = towerOfHanoiSteps(4);
  for (const step of steps) {
    for (const disks of Object.values(step.pegs)) {
      for (let i = 1; i < disks.length; i++) assert.ok(disks[i - 1] > disks[i]);
    }
  }
});

test("every Hanoi step has matching code and English and Hinglish narration", () => {
  checkNarration(towerOfHanoiSteps(3).steps, CODE);
});

test("Tower of Hanoi rejects disk counts outside its supported range", () => {
  assert.throws(() => towerOfHanoiSteps(0), RangeError);
  assert.throws(() => towerOfHanoiSteps(6), RangeError);
});
