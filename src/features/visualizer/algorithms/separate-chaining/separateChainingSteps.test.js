import test from "node:test";
import assert from "node:assert/strict";

import { QUIZ_ITEMS } from "../../../topics/curriculum.js";
import { hasVisualizer } from "../../registry.js";
import { checkNarration } from "../stepChecks.js";
import { CODE, separateChainingSteps } from "./separateChainingSteps.js";

const emptyTable = () => Array.from({ length: 7 }, () => []);

test("inserts colliding keys into the same bucket linked chain", () => {
  const table = emptyTable();
  table[5] = [12];
  const steps = separateChainingSteps("insert", 19, table);
  const result = steps.at(-1);
  assert.equal(result.base, 5);
  assert.equal(result.event, "insert");
  assert.deepEqual(result.table[5], [19, 12]);
  assert.deepEqual(table[5], [12], "the previous table is not mutated");
});

test("search finds a key and reports a missing key", () => {
  const table = emptyTable();
  table[5] = [12, 19];
  const found = separateChainingSteps("search", 19, table).at(-1);
  assert.equal(found.event, "found");
  assert.equal(found.nodeIndex, 1);
  const missing = separateChainingSteps("search", 26, table).at(-1);
  assert.equal(missing.event, "not-found");
  assert.equal(missing.base, 5);
});

test("deletion removes only the matching node", () => {
  const table = emptyTable();
  table[5] = [12, 19, 26];
  const result = separateChainingSteps("delete", 19, table).at(-1);
  assert.equal(result.event, "delete");
  assert.deepEqual(result.table[5], [12, 26]);
  assert.deepEqual(table[5], [12, 19, 26]);
});

test("duplicate insertion leaves the chain unchanged", () => {
  const table = emptyTable();
  table[5] = [12, 19];
  const result = separateChainingSteps("insert", 12, table).at(-1);
  assert.equal(result.event, "duplicate");
  assert.deepEqual(result.table[5], [12, 19]);
});

test("validates operation, key, table shape, and bucket contents", () => {
  assert.throws(() => separateChainingSteps("update", 12, emptyTable()), /Choose insert/);
  assert.throws(() => separateChainingSteps("search", -1, emptyTable()), /0 to 99/);
  assert.throws(() => separateChainingSteps("search", 12, []), /7 buckets/);
  assert.throws(() => {
    const table = emptyTable();
    table[0] = [1.5];
    separateChainingSteps("search", 12, table);
  }, /whole-number keys/);
});

test("all steps have valid English and Hinglish narration", () => {
  const table = emptyTable();
  table[5] = [12, 19];
  for (const operation of ["insert", "search", "delete"]) {
    checkNarration(separateChainingSteps(operation, 19, table), CODE);
  }
});

test("Separate Chaining has one curriculum entry and a lazy visualizer", () => {
  assert.equal(QUIZ_ITEMS.filter((item) => item.id === "separate-chaining").length, 1);
  assert.equal(hasVisualizer("separate-chaining"), true);
});
