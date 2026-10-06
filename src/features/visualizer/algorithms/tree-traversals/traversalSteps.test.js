import test from "node:test";
import assert from "node:assert/strict";

import { buildBST, codeFor, traversalSteps } from "./traversalSteps.js";
import { checkNarration } from "../stepChecks.js";

const values = [50, 30, 70, 20, 40, 60, 80];

test("buildBST places smaller values on the left", () => {
  const { nodes, root } = buildBST(values);
  assert.equal(nodes[root].value, 50);
  assert.equal(nodes[nodes[root].left].value, 30);
  assert.equal(nodes[nodes[root].right].value, 70);
});

test("the three orders produce the standard sequences", () => {
  const out = (mode) => traversalSteps(values, mode).steps.at(-1).output;
  assert.deepEqual(out("inorder"), [20, 30, 40, 50, 60, 70, 80]);
  assert.deepEqual(out("preorder"), [50, 30, 20, 40, 70, 60, 80]);
  assert.deepEqual(out("postorder"), [20, 40, 30, 60, 80, 70, 50]);
});

test("visit happens on the line that matches the mode", () => {
  for (const [mode, line] of [["inorder", 4], ["preorder", 3], ["postorder", 5]]) {
    const visits = traversalSteps(values, mode).steps.filter((s) => s.message.startsWith("visit("));
    assert.ok(visits.every((s) => s.line === line), mode);
    assert.match(codeFor(mode)[line], /visit/);
  }
});

test("every step has a code line and narration in English and Hinglish", () => {
  for (const mode of ["inorder", "preorder", "postorder"]) {
    checkNarration(traversalSteps([5, 3, 8], mode).steps, codeFor(mode));
  }
});
