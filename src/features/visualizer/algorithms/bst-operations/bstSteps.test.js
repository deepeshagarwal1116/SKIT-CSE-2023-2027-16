import test from "node:test";
import assert from "node:assert/strict";

import { CODE, bstSteps } from "./bstSteps.js";
import { checkNarration } from "../stepChecks.js";

const values = [50, 30, 70, 20, 40, 60, 80];
const last = (op, key, vals = values) => bstSteps(vals, op, key).steps.at(-1);
const isSorted = (a) => a.every((x, i) => i === 0 || a[i - 1] < x);

test("search finds a present key and walks one path", () => {
  const { steps } = bstSteps(values, "search", 60);
  const final = steps.at(-1);
  assert.equal(final.nodes[final.current].value, 60);
  assert.deepEqual(final.path.map((id) => final.nodes[id].value), [50, 70, 60]);
  assert.match(final.narration, /3 comparisons/);
});

test("search reports a missing key at an empty spot", () => {
  const final = last("search", 65);
  assert.match(final.narration, /not in the tree/);
  assert.equal(final.line, 7);
});

test("insert puts the key in the right place and keeps the tree sorted", () => {
  const final = last("insert", 65);
  assert.deepEqual(final.inorder, [20, 30, 40, 50, 60, 65, 70, 80]);
  const parent = Object.values(final.nodes).find((n) => n.value === 60);
  assert.equal(final.nodes[parent.right].value, 65);
  assert.equal(Object.keys(final.nodes).length, 8);
});

test("insert of an existing key changes nothing", () => {
  const final = last("insert", 40);
  assert.deepEqual(final.inorder, [20, 30, 40, 50, 60, 70, 80]);
  assert.match(final.narration, /already in the tree/);
});

test("delete a leaf", () => {
  const final = last("delete", 20);
  assert.deepEqual(final.inorder, [30, 40, 50, 60, 70, 80]);
  assert.equal(Object.keys(final.nodes).length, 6);
});

test("delete a node with one child lifts the child's subtree", () => {
  const final = last("delete", 30, [50, 30, 20, 70]); // 30 has only a left child, 20
  assert.deepEqual(final.inorder, [20, 50, 70]);
  assert.equal(final.nodes[final.nodes[final.root].left].value, 20);
});

test("delete a node with two children uses the in-order successor", () => {
  const { steps } = bstSteps(values, "delete", 50);
  const final = steps.at(-1);
  assert.equal(final.nodes[final.root].value, 60, "the root takes the successor's key");
  assert.deepEqual(final.inorder, [20, 30, 40, 60, 70, 80]);
  assert.ok(steps.some((s) => s.narration.includes("in-order successor")));
  assert.equal(Object.keys(final.nodes).length, 6);
});

test("delete the root of a chain, and the only node", () => {
  assert.deepEqual(last("delete", 1, [1, 2, 3]).inorder, [2, 3]);
  const single = last("delete", 9, [9]);
  assert.equal(single.root, null);
  assert.deepEqual(single.inorder, []);
});

test("delete of a missing key leaves the tree alone", () => {
  const final = last("delete", 99);
  assert.deepEqual(final.inorder, [20, 30, 40, 50, 60, 70, 80]);
  assert.match(final.narration, /nothing to delete/);
});

test("every operation keeps a valid sorted BST", () => {
  for (const [op, key] of [["insert", 10], ["insert", 99], ["delete", 70], ["delete", 40], ["delete", 30], ["delete", 80]]) {
    assert.ok(isSorted(last(op, key).inorder), `${op} ${key}`);
  }
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const [op, key] of [["search", 60], ["search", 65], ["insert", 65], ["insert", 40], ["delete", 20], ["delete", 50], ["delete", 99]]) {
    checkNarration(bstSteps(values, op, key).steps, CODE[op]);
  }
  checkNarration(bstSteps([50, 30, 20, 70], "delete", 30).steps, CODE.delete);
  checkNarration(bstSteps([9], "delete", 9).steps, CODE.delete);
});
