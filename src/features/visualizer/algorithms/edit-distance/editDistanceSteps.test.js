import test from "node:test";
import assert from "node:assert/strict";
import { editDistanceSteps, CODE } from "./editDistanceSteps.js";

test("Edit Distance computes horse to ros", () => {
  const final = editDistanceSteps("horse", "ros").at(-1);
  assert.equal(final.result, 3);
  assert.equal(final.phase, "done");
});

test("Edit Distance handles identical and empty prefixes", () => {
  assert.equal(editDistanceSteps("same", "same").at(-1).result, 0);
  assert.equal(editDistanceSteps("", "abc").at(-1).result, 3);
  assert.equal(editDistanceSteps("abc", "").at(-1).result, 3);
});

test("Edit Distance supports Unicode code points and validates inputs", () => {
  assert.equal(editDistanceSteps("a🙂", "a").at(-1).result, 1);
  assert.throws(() => editDistanceSteps("abc", "abcdefghijk"), /10 characters/);
  assert.throws(() => editDistanceSteps(null, "x"), /text/);
});

test("every Edit Distance step has a code line and narration", () => {
  for (const step of editDistanceSteps("kitten", "sitting")) {
    assert.ok(CODE[step.line]);
    assert.ok(step.message);
    assert.ok(step.narration);
  }
});
