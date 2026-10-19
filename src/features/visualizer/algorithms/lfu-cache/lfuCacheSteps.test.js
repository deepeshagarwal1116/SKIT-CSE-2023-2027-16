import test from "node:test";
import assert from "node:assert/strict";
import { CODE, lfuCacheSteps } from "./lfuCacheSteps.js";
import { checkNarration } from "../stepChecks.js";

const run = (capacity, entries, operation, key, value) =>
  lfuCacheSteps(capacity, entries, operation, key, value);
const final = (...args) => run(...args).at(-1);
const bucketKeys = (step, frequency) =>
  step.frequencyBuckets.find((bucket) => bucket.frequency === frequency)?.keys ?? [];

test("get returns the value and promotes a hit to the next frequency", () => {
  const steps = run(3, [{ key: 1, value: 10 }, { key: 2, value: 20 }], "get", 2);
  const last = steps.at(-1);
  assert.equal(last.returnValue, 20);
  assert.equal(last.result, "Hit; return 20");
  assert.equal(last.cache.find((entry) => entry.key === 2).frequency, 2);
  assert.deepEqual(bucketKeys(last, 2), [2]);
  assert.ok(steps.some((step) => step.line === 4));
  assert.ok(steps.some((step) => step.line === 5));
});

test("a miss returns -1 without changing entries or frequencies", () => {
  const initial = [{ key: 1, value: 10, frequency: 2 }, { key: 2, value: 20, frequency: 1 }];
  const last = final(3, initial, "get", 9);
  assert.equal(last.hit, false);
  assert.equal(last.returnValue, -1);
  assert.deepEqual(last.cache, [initial[1], initial[0]]);
  assert.equal(last.minFrequency, 1);
});

test("put inserts new keys with frequency one and appends them as most recent", () => {
  const last = final(3, [{ key: 1, value: 10 }], "put", 2, 20);
  assert.deepEqual(bucketKeys(last, 1), [1, 2]);
  assert.deepEqual(last.mapEntries.map(({ key, frequency }) => [key, frequency]), [[1, 1], [2, 1]]);
  assert.equal(last.minFrequency, 1);
});

test("an existing-key update replaces its value and increments frequency", () => {
  const last = final(3, [
    { key: 1, value: 10, frequency: 1 },
    { key: 2, value: 20, frequency: 1 },
  ], "put", 1, 99);
  assert.equal(last.cache.find((entry) => entry.key === 1).value, 99);
  assert.equal(last.cache.find((entry) => entry.key === 1).frequency, 2);
  assert.deepEqual(bucketKeys(last, 1), [2]);
  assert.deepEqual(bucketKeys(last, 2), [1]);
  assert.equal(last.mapEntries.filter((entry) => entry.key === 1).length, 1);
});

test("eviction chooses the least frequently used key", () => {
  const last = final(2, [
    { key: 1, value: 10, frequency: 3 },
    { key: 2, value: 20, frequency: 1 },
  ], "put", 3, 30);
  assert.equal(last.evictedKey, 2);
  assert.deepEqual(last.cache.map((entry) => entry.key), [3, 1]);
  assert.equal(last.minFrequency, 1);
});

test("ties evict the least recently used entry within the minimum-frequency bucket", () => {
  const last = final(3, [
    { key: 1, value: 10, frequency: 2 },
    { key: 2, value: 20, frequency: 1 },
    { key: 3, value: 30, frequency: 1 },
  ], "put", 4, 40);
  assert.equal(last.evictedKey, 2);
  assert.deepEqual(bucketKeys(last, 1), [3, 4]);
});

test("capacity one supports updates, promotions, and repeated eviction", () => {
  const inserted = final(1, [], "put", 4, 40);
  assert.deepEqual(inserted.cache, [{ key: 4, value: 40, frequency: 1 }]);
  const updated = final(1, inserted.cache, "put", 4, 41);
  assert.deepEqual(updated.cache, [{ key: 4, value: 41, frequency: 2 }]);
  const replaced = final(1, updated.cache, "put", 5, 50);
  assert.equal(replaced.evictedKey, 4);
  assert.deepEqual(replaced.cache, [{ key: 5, value: 50, frequency: 1 }]);
});

test("promotions maintain deterministic bucket recency and minimum frequency", () => {
  const entries = [
    { key: 1, value: 10, frequency: 1 },
    { key: 2, value: 20, frequency: 1 },
    { key: 3, value: 30, frequency: 2 },
  ];
  const first = run(3, entries, "get", 1);
  assert.deepEqual(first, run(3, entries, "get", 1));
  assert.deepEqual(bucketKeys(first.at(-1), 1), [2]);
  assert.deepEqual(bucketKeys(first.at(-1), 2), [3, 1]);
  assert.equal(first.at(-1).minFrequency, 1);
  const second = final(3, first.at(-1).cache, "get", 2);
  assert.equal(second.minFrequency, 2);
});

test("validates capacity, initial entries, operation, key, value, and frequency", () => {
  for (const capacity of [0, -1, 1.5, 6, Number.NaN]) {
    assert.throws(() => run(capacity, [], "get", 1), /Capacity must be a whole number/);
  }
  assert.throws(() => run(1, [{ key: 1, value: 1 }, { key: 2, value: 2 }], "get", 1), /fit within the capacity/);
  assert.throws(() => run(2, [{ key: 1, value: 1 }, { key: 1, value: 2 }], "get", 1), /unique/);
  assert.throws(() => run(2, [{ key: 1, value: 1, frequency: 0 }], "get", 1), /frequencies must be positive/);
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
