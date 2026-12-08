import test from "node:test";
import assert from "node:assert/strict";

import { CODE, forestLayout, parseOps, unionFindSteps } from "./unionFindSteps.js";
import { checkNarration } from "../stepChecks.js";

const last = (n, text) => unionFindSteps(n, parseOps(text, n)).at(-1);
const rootOf = (parent, x) => (parent[x] === x ? x : rootOf(parent, parent[x]));

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test("equal ranks: the second root goes under the first and the rank grows", () => {
  const end = last(4, "union 0 1");
  assert.equal(end.parent[1], 0);
  assert.deepEqual(end.rank, [1, 0, 0, 0]);
});

test("unequal ranks: the shorter tree goes under the taller one", () => {
  // {0,1} has rank 1; 2 has rank 0, so 2 goes under 0 even though it is union(2, 0).
  const end = last(4, "union 0 1, union 2 0");
  assert.equal(end.parent[2], 0);
  assert.equal(end.rank[0], 1);
});

test("path compression points the whole find path at the root", () => {
  // union(0,1), union(2,3), union(0,2) builds 3 → 2 → 0; find(3) compresses 3 → 0.
  const steps = unionFindSteps(4, parseOps("union 0 1, union 2 3, union 0 2", 4));
  assert.equal(rootOf(steps.at(-1).parent, 3), 0);
  assert.equal(steps.at(-1).parent[3], 2, "not compressed yet");
  const after = last(4, "union 0 1, union 2 3, union 0 2, find 3");
  assert.equal(after.parent[3], 0);
});

test("a union of two elements already together changes nothing", () => {
  const steps = unionFindSteps(3, parseOps("union 0 1, union 1 0", 3));
  assert.ok(steps.some((s) => s.line === 7));
  assert.deepEqual(steps.at(-1).parent, [0, 0, 2]);
});

test("random operations always match a simple connectivity check", () => {
  const rand = rng(8);
  for (let run = 0; run < 200; run += 1) {
    const n = 2 + Math.floor(rand() * 7);
    const ops = Array.from({ length: 1 + Math.floor(rand() * 9) }, () =>
      rand() < 0.75 ? { op: "union", a: Math.floor(rand() * n), b: Math.floor(rand() * n) } : { op: "find", x: Math.floor(rand() * n) }
    );
    const group = Array.from({ length: n }, (_, i) => i);
    for (const o of ops) if (o.op === "union") {
      const from = group[o.b];
      const to = group[o.a];
      for (let i = 0; i < n; i += 1) if (group[i] === from) group[i] = to;
    }
    const end = unionFindSteps(n, ops).at(-1);
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
      assert.equal(rootOf(end.parent, i) === rootOf(end.parent, j), group[i] === group[j], JSON.stringify(ops));
    }
    // Union by rank keeps every tree's height at most log2(n).
    for (let i = 0; i < n; i += 1) {
      let h = 0;
      for (let x = i; end.parent[x] !== x; x = end.parent[x]) h += 1;
      assert.ok(h <= Math.floor(Math.log2(n)), `height ${h} with n=${n}`);
    }
  }
});

test("parseOps reads several spellings and rejects bad input", () => {
  assert.deepEqual(parseOps("union 0 1, find(1); union(2,3)", 4), [
    { op: "union", a: 0, b: 1 },
    { op: "find", x: 1 },
    { op: "union", a: 2, b: 3 },
  ]);
  assert.throws(() => parseOps("union 0", 4), /two elements/);
  assert.throws(() => parseOps("find 9", 4), /0 to 3/);
  assert.throws(() => parseOps("merge 0 1", 4), /not an operation/);
  assert.throws(() => parseOps("", 4), /at least one/);
});

test("forestLayout puts roots on top and children lower", () => {
  const pos = forestLayout([0, 0, 2, 2, 3]);
  assert.equal(pos[0].y, pos[2].y);
  assert.ok(pos[1].y > pos[0].y && pos[4].y > pos[3].y && pos[3].y > pos[2].y);
  for (const p of Object.values(pos)) assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const text of ["union 0 1, union 2 3, union 0 2, find 3", "find 0", "union 1 1", "union 0 1, union 1 0, union 4 5, union 5 0"]) {
    checkNarration(unionFindSteps(6, parseOps(text, 6)), CODE);
  }
});
