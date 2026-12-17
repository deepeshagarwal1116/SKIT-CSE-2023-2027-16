import test from "node:test";
import assert from "node:assert/strict";
import { lisSteps, CODE } from "./lisSteps.js";

test("LIS tabulation returns the canonical example length and subsequence", () => {
  const steps = lisSteps([10, 9, 2, 5, 3, 7, 101, 18]);
  const final = steps.at(-1);
  assert.equal(final.result, 4);
  assert.deepEqual(final.subsequence, [2, 5, 7, 18]);
  assert.equal(steps.at(-1).phase, "done");
});

test("LIS handles strictly decreasing and empty-edge values", () => {
  assert.equal(lisSteps([5, 4, 3, 2]).at(-1).result, 1);
  assert.equal(lisSteps([1, 2, 3]).at(-1).result, 3);
  assert.throws(() => lisSteps([]), /at least one/);
});

test("every LIS step has a code line and narration", () => {
  for (const step of lisSteps([3, 1, 4, 2])) {
    assert.ok(CODE[step.line]);
    assert.ok(step.message);
    assert.ok(step.narration);
  }
});
