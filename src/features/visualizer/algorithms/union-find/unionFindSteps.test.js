import test from "node:test";
import assert from "node:assert/strict";

import { CODE, forestLayout, parseOps, unionFindSteps } from "./unionFindSteps.js";
import { checkNarration } from "../stepChecks.js";

const stepsFor = (n, text, options) => unionFindSteps(n, parseOps(text, n), options);
const endOf = (n, text, options) => stepsFor(n, text, options).at(-1);
const rootOf = (parent, x) => (parent[x] === x ? x : rootOf(parent, parent[x]));

function rng(seed) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

test("initial state is a collection of singleton sets with consistent metadata", () => {
  const first = unionFindSteps(4, [{ op: "find", x: 0 }])[0];
  assert.deepEqual(first.parent, [0, 1, 2, 3]);
  assert.deepEqual(first.rank, [0, 0, 0, 0]);
  assert.deepEqual(first.size, [1, 1, 1, 1]);
  assert.equal(first.componentCount, 4);
});

test("Find returns a root directly and follows a non-root parent path", () => {
  const rootFind = stepsFor(3, "find 0");
  assert.ok(rootFind.some((step) => /its own parent/.test(step.message)));
  const find = stepsFor(4, "union 0 1, union 2 3, union 0 2, find 3");
  const traversed = find.find((step) => step.walk.join(",") === "3,2,0");
  assert.ok(traversed, "shows each parent pointer traversed to the representative");
  assert.match(traversed.message, /representative is 0/);
});

test("path compression shows before and after parent pointers", () => {
  const steps = stepsFor(4, "union 0 1, union 2 3, union 0 2, find 3");
  const traversalIndex = steps.findIndex((step) => step.walk.join(",") === "3,2,0");
  assert.ok(traversalIndex >= 0);
  assert.equal(steps[traversalIndex].parent[3], 2);
  const compressed = steps[traversalIndex + 1];
  assert.deepEqual(compressed.changed, [3]);
  assert.equal(compressed.parent[3], 0);
  assert.equal(compressed.componentCount, 1);
});

test("MakeSet adds only the next element as a new singleton", () => {
  const steps = stepsFor(2, "union 0 1, makeSet 2, union 0 2");
  const created = steps.find((step) => step.operation?.op === "makeSet");
  assert.deepEqual(created.parent, [0, 0, 2]);
  assert.deepEqual(created.rank, [1, 0, 0]);
  assert.deepEqual(created.size, [2, 1, 1]);
  assert.equal(created.componentCount, 2);
  assert.equal(steps.at(-1).componentCount, 1);
});

test("union by rank attaches smaller rank under larger and increments only on ties", () => {
  const tied = endOf(4, "union 0 1");
  assert.equal(tied.parent[1], 0);
  assert.deepEqual(tied.rank, [1, 0, 0, 0]);
  const unequal = endOf(4, "union 0 1, union 2 0");
  assert.equal(unequal.parent[2], 0);
  assert.equal(unequal.rank[0], 1);
});

test("union by size attaches smaller component below larger and updates root size", () => {
  const steps = stepsFor(5, "union 0 1, union 0 2, union 3 4, union 3 0", { strategy: "size" });
  const result = steps.at(-1);
  assert.equal(result.parent[3], 0);
  assert.equal(result.size[0], 5);
  assert.equal(result.componentCount, 1);
});

test("size is accurate at every root under both strategies; redundant unions do nothing", () => {
  for (const strategy of ["rank", "size"]) {
    const steps = stepsFor(5, "union 0 1, union 1 2, union 0 2, union 3 4", { strategy });
    const redundant = steps.find((step) => step.line === 10);
    assert.equal(redundant.componentCount, 3);
    for (const step of steps) {
      const actualRoots = step.parent.filter((parent, element) => parent === element);
      assert.equal(actualRoots.length, step.componentCount);
      actualRoots.forEach((root) => {
        assert.equal(step.size[root], step.parent.filter((_, element) => rootOf(step.parent, element) === root).length);
      });
    }
  }
});

test("path compression can be disabled without changing connectivity", () => {
  const compressed = endOf(4, "union 0 1, union 2 3, union 0 2, find 3", { pathCompression: true });
  const unchanged = endOf(4, "union 0 1, union 2 3, union 0 2, find 3", { pathCompression: false });
  assert.equal(rootOf(compressed.parent, 3), rootOf(unchanged.parent, 3));
  assert.equal(compressed.parent[3], 0);
  assert.equal(unchanged.parent[3], 2);
});

test("repeated unions preserve the component count and forest", () => {
  const result = endOf(3, "union 0 1, union 1 0, union 0 1");
  assert.equal(result.componentCount, 2);
  assert.deepEqual(result.parent, [0, 0, 2]);
});

test("custom operation parsing validates syntax, bounds, and MakeSet ordering", () => {
  assert.deepEqual(parseOps("union 0 1, find(1); union(2,3)", 4), [
    { op: "union", a: 0, b: 1 },
    { op: "find", x: 1 },
    { op: "union", a: 2, b: 3 },
  ]);
  assert.deepEqual(parseOps("makeSet 3, union 1 3", 3), [
    { op: "makeSet", x: 3 },
    { op: "union", a: 1, b: 3 },
  ]);
  assert.throws(() => parseOps("union 0", 4), /two elements/);
  assert.throws(() => parseOps("find 9", 4), /initialized element/);
  assert.throws(() => parseOps("union -1 2", 4), /initialized elements/);
  assert.throws(() => parseOps("makeSet 4, find 5", 4), /initialized element/);
  assert.throws(() => parseOps("makeSet 5", 4), /next new element/);
  assert.throws(() => parseOps("merge 0 1", 4), /not an operation/);
  assert.throws(() => parseOps("", 4), /at least one/);
  assert.throws(() => parseOps("find 0", 0), /1 and 12/);
});

test("randomized operation sequences match a simple connectivity reference", () => {
  const random = rng(8);
  for (const strategy of ["rank", "size"]) {
    for (let run = 0; run < 120; run += 1) {
      const n = 2 + Math.floor(random() * 7);
      const ops = Array.from({ length: 1 + Math.floor(random() * 9) }, () =>
        random() < 0.75
          ? { op: "union", a: Math.floor(random() * n), b: Math.floor(random() * n) }
          : { op: "find", x: Math.floor(random() * n) }
      );
      const group = Array.from({ length: n }, (_, i) => i);
      for (const operation of ops) {
        if (operation.op !== "union") continue;
        const from = group[operation.b];
        const to = group[operation.a];
        for (let i = 0; i < n; i += 1) if (group[i] === from) group[i] = to;
      }

      const result = unionFindSteps(n, ops, { strategy }).at(-1);
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          assert.equal(rootOf(result.parent, i) === rootOf(result.parent, j), group[i] === group[j], JSON.stringify(ops));
        }
      }
      assert.equal(result.componentCount, new Set(group).size);
      for (const step of unionFindSteps(n, ops, { strategy })) {
        step.parent.forEach((parent) => assert.ok(parent >= 0 && parent < step.parent.length));
        assert.equal(step.parent.filter((parent, element) => parent === element).length, step.componentCount);
        step.rank.forEach((rank) => assert.ok(Number.isInteger(rank) && rank >= 0));
        step.parent.forEach((parent, element) => {
          if (parent === element) {
            assert.equal(step.size[element], step.parent.filter((_, node) => rootOf(step.parent, node) === element).length);
          }
        });
      }
    }
  }
});

test("forestLayout puts roots on top and children below", () => {
  const positions = forestLayout([0, 0, 2, 2, 3]);
  assert.equal(positions[0].y, positions[2].y);
  assert.ok(positions[1].y > positions[0].y && positions[4].y > positions[3].y && positions[3].y > positions[2].y);
  for (const position of Object.values(positions)) assert.ok(position.x >= 0 && position.x <= 100 && position.y >= 0 && position.y <= 100);
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const text of ["union 0 1, union 2 3, union 0 2, find 3", "find 0", "union 1 1", "makeSet 6, union 4 5"]) {
    checkNarration(unionFindSteps(6, parseOps(text, 6)), CODE);
  }
});
