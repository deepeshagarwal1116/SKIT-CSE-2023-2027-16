import test from "node:test";
import assert from "node:assert/strict";
import { hashTableSteps } from "./hashTableSteps.js";

test("hash table insert uses linear probing after a collision", () => {
  const table = Array(7).fill(null);
  table[5] = 12;
  const steps = hashTableSteps("insert", 19, table);
  assert.equal(steps.at(-1).event, "insert");
  assert.equal(steps.at(-1).activeIndex, 6);
  assert.equal(steps.at(-1).table[6], 19);
});

test("hash table search reports a key at its probed bucket", () => {
  const table = Array(7).fill(null);
  table[5] = 12;
  table[6] = 19;
  const steps = hashTableSteps("search", 19, table);
  assert.equal(steps.at(-1).event, "found");
  assert.equal(steps.at(-1).activeIndex, 6);
});

test("hash table delete leaves a tombstone", () => {
  const table = Array(7).fill(null);
  table[5] = 12;
  const steps = hashTableSteps("delete", 12, table);
  assert.equal(steps.at(-1).event, "delete");
  assert.equal(steps.at(-1).table[5], "DEL");
});
