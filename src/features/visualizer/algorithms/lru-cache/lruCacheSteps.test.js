import test from "node:test";
import assert from "node:assert/strict";
import { CODE, lruCacheSteps } from "./lruCacheSteps.js";
import { checkNarration } from "../stepChecks.js";

const run = (capacity, entries, operation, key, value) =>
  lruCacheSteps(capacity, entries, operation, key, value);
const final = (...args) => run(...args).at(-1);

test("get returns the value and promotes a hit to most recently used", () => {
  const steps = run(3, [{ key: 1, value: 10 }, { key: 2, value: 20 }, { key: 3, value: 30 }], "get", 2);
  assert.equal(steps.at(-1).result, "Hit; return 20");
  assert.equal(steps.at(-1).returnValue, 20);
  assert.deepEqual(steps.at(-1).listKeys, [2, 1, 3]);
  assert.ok(steps.some((step) => step.line === 3));
  assert.ok(steps.some((step) => step.line === 4));
});

test("get reports a miss and leaves cache order unchanged", () => {
  const steps = run(2, [{ key: 1, value: 10 }, { key: 2, value: 20 }], "get", 9);
  assert.equal(steps.at(-1).hit, false);
  assert.equal(steps.at(-1).returnValue, -1);
  assert.equal(steps.at(-1).result, "Miss; return -1 for key 9");
  assert.deepEqual(steps.at(-1).listKeys, [1, 2]);
});

test("put inserts a new key at the head and retains existing entries", () => {
  const result = final(3, [{ key: 1, value: 10 }], "put", 2, 20);
  assert.deepEqual(result.listKeys, [2, 1]);
  assert.equal(result.mapEntries.length, 2);
  assert.equal(result.headKey, 2);
  assert.equal(result.tailKey, 1);
});

test("put updates an existing key without creating a duplicate and promotes it", () => {
  const steps = run(3, [{ key: 1, value: 10 }, { key: 2, value: 20 }], "put", 2, 99);
  assert.deepEqual(steps.at(-1).cache, [{ key: 2, value: 99 }, { key: 1, value: 10 }]);
  assert.equal(steps.at(-1).mapEntries.filter((entry) => entry.key === 2).length, 1);
  assert.ok(steps.some((step) => step.line === 7 && step.cache.find((entry) => entry.key === 2)?.value === 99));
});

test("put evicts the least recently used entry from both structures", () => {
  const steps = run(2, [{ key: 1, value: 10 }, { key: 2, value: 20 }], "put", 3, 30);
  const eviction = steps.find((step) => step.evictedKey === 2);
  assert.deepEqual(steps.at(-1).listKeys, [3, 1]);
  assert.deepEqual(steps.at(-1).mapEntries.map((entry) => entry.key).sort(), [1, 3]);
  assert.equal(eviction.tailKey, 1);
});

test("capacity one supports promotion, update, and repeated eviction", () => {
  const afterPut = final(1, [], "put", 4, 40);
  assert.deepEqual(afterPut.listKeys, [4]);
  assert.deepEqual(final(1, afterPut.cache, "put", 4, 41).cache, [{ key: 4, value: 41 }]);
  const replaced = final(1, afterPut.cache, "put", 5, 50);
  assert.deepEqual(replaced.listKeys, [5]);
  assert.equal(replaced.evictedKey, 4);
});

test("repeated gets and puts deterministically update recency", () => {
  const hit = final(3, [{ key: 1, value: 10 }, { key: 2, value: 20 }, { key: 3, value: 30 }], "get", 3);
  assert.deepEqual(hit.listKeys, [3, 1, 2]);
  const update = final(3, hit.cache, "put", 1, 11);
  assert.deepEqual(update.listKeys, [1, 3, 2]);
  assert.deepEqual(update.cache.map((entry) => entry.value), [11, 30, 20]);
});

test("records deterministic map/list snapshots and head/tail pointers", () => {
  const first = run(1, [{ key: 1, value: 2 }], "put", 3, 4);
  assert.deepEqual(first, run(1, [{ key: 1, value: 2 }], "put", 3, 4));
  assert.deepEqual(first.at(-1).previous, [-1]);
  assert.deepEqual(first.at(-1).next, [1]);
  assert.equal(first.at(-1).headKey, 3);
  assert.equal(first.at(-1).tailKey, 3);
  assert.ok(first.some((step) => step.detachedKey === 3));
  assert.ok(first.some((step) => step.evictedKey === 1));
});

test("validates capacity, initial cache, operation, key, and value", () => {
  for (const capacity of [0, -1, 1.5, 6, Number.NaN]) {
    assert.throws(() => run(capacity, [], "get", 1), /Capacity must be a whole number/);
  }
  assert.throws(() => run(1, [{ key: 1, value: 1 }, { key: 2, value: 2 }], "get", 1), /fit within the capacity/);
  assert.throws(() => run(2, [{ key: 1, value: 1 }, { key: 1, value: 2 }], "get", 1), /unique/);
  assert.throws(() => run(2, [{ key: 1.5, value: 1 }], "get", 1), /keys and values/);
  assert.throws(() => run(2, [], "remove", 1), /Choose get or put/);
  assert.throws(() => run(2, [], "get", -1), /Key must be/);
  assert.throws(() => run(2, [], "put", 1, 100), /Value must be/);
});

test("every operation step references valid code and authored narration", () => {
  for (const steps of [
    run(2, [{ key: 1, value: 10 }], "get", 1),
    run(2, [], "get", 1),
    run(2, [{ key: 1, value: 10 }], "put", 1, 20),
    run(1, [{ key: 1, value: 10 }], "put", 2, 20),
  ]) {
    checkNarration(steps, CODE);
  }
});
