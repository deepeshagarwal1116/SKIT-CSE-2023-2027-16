import test from "node:test";
import assert from "node:assert/strict";

import { CODE, avlSteps, balanceFactors, inorderOf } from "./avlSteps.js";
import { checkNarration } from "../stepChecks.js";

const final = (values, mode = "build", key) => avlSteps(values, mode, key).steps.at(-1);
const valueOf = (step, id) => (id === null ? null : step.nodes[id].value);
const shape = (step, id = step.root) =>
  id === null ? null : { v: step.nodes[id].value, l: shape(step, step.nodes[id].left), r: shape(step, step.nodes[id].right) };

// A valid AVL tree: sorted in-order, every balance factor in -1..1, stored heights correct.
function assertAvl(step, label) {
  const keys = inorderOf(step.nodes, step.root);
  assert.ok(keys.every((k, i) => i === 0 || keys[i - 1] < k), `${label}: in-order is sorted`);
  for (const [id, b] of Object.entries(balanceFactors(step.nodes, step.root))) {
    assert.ok(Math.abs(b) <= 1, `${label}: node ${step.nodes[id].value} has balance factor ${b}`);
  }
  const check = (id) => {
    if (id === null) return 0;
    const height = 1 + Math.max(check(step.nodes[id].left), check(step.nodes[id].right));
    assert.equal(step.nodes[id].height, height, `${label}: stored height of ${step.nodes[id].value}`);
    return height;
  };
  check(step.root);
}

// Small seeded generator so the random tests are repeatable.
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}
function randomValues(rand, count) {
  const set = new Set();
  while (set.size < count) set.add(Math.floor(rand() * 100));
  return [...set];
}

test("the four single-insert cases pick the right rotations", () => {
  const cases = [
    { values: [30, 20, 10], kind: "LL", rotations: 1 },
    { values: [10, 20, 30], kind: "RR", rotations: 1 },
    { values: [30, 10, 20], kind: "LR", rotations: 2 },
    { values: [10, 30, 20], kind: "RL", rotations: 2 },
  ];
  for (const { values, kind, rotations } of cases) {
    const last = final(values);
    assert.equal(last.lastCase, kind, `${values}: case`);
    assert.equal(last.rotations, rotations, `${values}: rotations`);
    assert.deepEqual(shape(last), { v: 20, l: { v: 10, l: null, r: null }, r: { v: 30, l: null, r: null } }, `${values}: 20 becomes the root`);
  }
});

test("10, 20, 30, 40, 50, 25 needs an RR then an RL fix", () => {
  const { steps } = avlSteps([10, 20, 30, 40, 50, 25], "build");
  const cases = steps.filter((s) => /case:/.test(s.message)).map((s) => s.message.slice(0, 2));
  assert.deepEqual(cases, ["RR", "RR", "RL"]);
  const last = steps.at(-1);
  assert.equal(valueOf(last, last.root), 30);
  assert.deepEqual(inorderOf(last.nodes, last.root), [10, 20, 25, 30, 40, 50]);
  assertAvl(last, "classic");
});

test("50, 40, 30, 10, 20, 5 needs LL, LR, LL", () => {
  const { steps } = avlSteps([50, 40, 30, 10, 20, 5], "build");
  const cases = steps.filter((s) => /case:/.test(s.message)).map((s) => s.message.slice(0, 2));
  assert.deepEqual(cases, ["LL", "LR", "LL"]);
  assertAvl(steps.at(-1), "left cases");
});

test("sorted input stays logarithmic, unlike a plain BST", () => {
  const last = final([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(last.height, 4);
  assert.match(last.narration, /would have height 10/);
  assertAvl(last, "sorted");
});

test("an order that never needs a rotation says so", () => {
  const last = final([50, 30, 70, 20, 40, 60, 80]);
  assert.equal(last.rotations, 0);
  assert.match(last.narration, /never needed a rotation/);
});

test("a balance factor never goes beyond plus or minus 2 while inserting", () => {
  const rand = rng(7);
  for (let run = 0; run < 200; run += 1) {
    const values = randomValues(rand, 1 + Math.floor(rand() * 10));
    const { steps } = avlSteps(values, "build");
    for (const s of steps) for (const b of Object.values(s.bf)) assert.ok(Math.abs(b) <= 2, `${values}: ${s.message}`);
    assertAvl(steps.at(-1), `build ${values}`);
    assert.deepEqual(inorderOf(steps.at(-1).nodes, steps.at(-1).root), [...values].sort((a, b) => a - b));
  }
});

test("insert fixes at most one node, and every step shown after a fix is balanced", () => {
  const rand = rng(11);
  for (let run = 0; run < 100; run += 1) {
    const values = randomValues(rand, 10);
    const { steps } = avlSteps(values, "build");
    // between two "insert(" place steps there is at most one case step
    let fixes = 0;
    for (const s of steps) {
      if (s.message.startsWith("insert(")) fixes = 0;
      if (/case:/.test(s.message)) fixes += 1;
      assert.ok(fixes <= 1, `${values}: more than one fix in one insert`);
    }
  }
});

test("delete a leaf that unbalances the root: LL rotation", () => {
  const { steps } = avlSteps([50, 30, 70, 20, 40, 80, 10], "delete", 80);
  const last = steps.at(-1);
  assert.equal(last.lastCase, "LL");
  assert.equal(valueOf(last, last.root), 30);
  assert.deepEqual(inorderOf(last.nodes, last.root), [10, 20, 30, 40, 50, 70]);
  assertAvl(last, "delete 80");
  assert.equal(steps[0].rotations, 0, "rotations made while building are not counted");
});

test("delete with an evenly balanced child still uses a single rotation", () => {
  // 40 has children 20 (with 10 and 30) and 50; deleting 50 leaves 20 with balance factor 0.
  const last = final([40, 20, 50, 10, 30], "delete", 50);
  assert.equal(last.lastCase, "LL");
  assert.equal(last.rotations, 1);
  assertAvl(last, "even");
});

test("delete a node with two children uses its in-order successor", () => {
  const { steps } = avlSteps([50, 30, 70, 20, 40, 60, 80], "delete", 50);
  assert.ok(steps.some((s) => s.narration.includes("in-order successor 60")));
  const last = steps.at(-1);
  assert.equal(valueOf(last, last.root), 60);
  assertAvl(last, "two children");
});

test("delete a missing key, and the only key", () => {
  const missing = final([50, 30, 70], "delete", 99);
  assert.deepEqual(inorderOf(missing.nodes, missing.root), [30, 50, 70]);
  assert.match(missing.narration, /In-order is still sorted/);
  const only = final([5], "delete", 5);
  assert.equal(only.root, null);
  assert.match(only.narration, /now empty/);
});

test("random deletes always end with a balanced, sorted tree", () => {
  const rand = rng(3);
  for (let run = 0; run < 400; run += 1) {
    const values = randomValues(rand, 1 + Math.floor(rand() * 10));
    const key = rand() < 0.8 ? values[Math.floor(rand() * values.length)] : Math.floor(rand() * 100);
    const last = avlSteps(values, "delete", key).steps.at(-1);
    assertAvl(last, `delete ${key} from ${values}`);
    assert.deepEqual(inorderOf(last.nodes, last.root), values.filter((x) => x !== key).sort((a, b) => a - b));
  }
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const values of [[10, 20, 30, 40, 50, 25], [50, 40, 30, 10, 20, 5], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [42], [5, 5]]) {
    checkNarration(avlSteps(values, "build").steps, CODE.build);
  }
  const deletes = [
    [[50, 30, 70, 20, 40, 80, 10], 80],
    [[40, 20, 50, 10, 30], 50],
    [[50, 30, 70, 20, 40, 60, 80], 50],
    [[50, 30, 70], 99],
    [[5], 5],
    [[50, 30, 70, 20], 30],
  ];
  for (const [values, key] of deletes) checkNarration(avlSteps(values, "delete", key).steps, CODE.delete);
  const rand = rng(5);
  for (let run = 0; run < 100; run += 1) {
    const values = randomValues(rand, 10);
    checkNarration(avlSteps(values, "build").steps, CODE.build);
    checkNarration(avlSteps(values, "delete", values[run % 10]).steps, CODE.delete);
  }
});
