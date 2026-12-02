import test from "node:test";
import assert from "node:assert/strict";
import { coinChangeSteps } from "./coinChangeSteps.js";

test("coin change reuses denominations to find the minimum number of coins", () => {
  const steps = coinChangeSteps([1, 3, 4], 6);
  const last = steps[steps.length - 1];
  assert.equal(last.result, 2);
  assert.deepEqual(last.dp.map((row) => row[6]), [Infinity, 6, 2, 2]);
});

test("coin change reports unreachable amounts and handles zero", () => {
  const impossible = coinChangeSteps([2], 3);
  const zero = coinChangeSteps([2], 0);
  assert.equal(impossible[impossible.length - 1].result, -1);
  assert.equal(zero[zero.length - 1].result, 0);
});

test("coin change normalizes repeated denominations", () => {
  const steps = coinChangeSteps([2, 2, 3], 6);
  assert.deepEqual(steps[steps.length - 1].coins, [2, 3]);
  assert.equal(steps[steps.length - 1].result, 2);
});

test("coin change rejects invalid denominations and amounts", () => {
  assert.throws(() => coinChangeSteps([], 4), /at least one/);
  assert.throws(() => coinChangeSteps([0, 1], 4), /positive whole numbers/);
  assert.throws(() => coinChangeSteps([1, 2], -1), /non-negative whole number/);
});
