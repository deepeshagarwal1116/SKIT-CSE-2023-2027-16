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

test("the call stack grows one frame per call and is empty at the end", () => {
  for (const mode of ["inorder", "preorder", "postorder"]) {
    const { nodes, root, steps } = traversalSteps(values, mode);
    assert.equal(steps[0].stack.length, 0, "nothing is on the stack before the first call");
    assert.equal(steps.at(-1).stack.length, 0, "the stack is empty when the traversal ends");
    assert.equal(Math.max(...steps.map((s) => s.stack.length)), 3, "a 3-level tree needs at most 3 frames");
    for (const s of steps) {
      assert.deepEqual(s.path, s.stack.map((f) => f.id));
      if (s.stack.length) assert.equal(s.stack[0].id, root);
    }
    const second = steps.find((s) => s.stack.length === 2);
    assert.ok([nodes[root].left, nodes[root].right].includes(second.stack[1].id));
  }
});

test("each frame records which of its three steps are finished and which is running", () => {
  const { steps } = traversalSteps(values, "inorder");
  const visit = steps.find((s) => s.message === "visit(20)");
  const frame = visit.stack.at(-1);
  assert.equal(frame.at, "visit");
  assert.deepEqual(frame.done, ["left"]);
  const back = steps.find((s) => s.message === "return to 30");
  assert.deepEqual(back.stack.at(-1).done, ["left"]);
  assert.equal(back.stack.at(-1).at, null);
});

test("the sentences explain the plan and mention the call stack", () => {
  const { steps } = traversalSteps(values, "preorder");
  assert.match(steps[0].narration, /node, left, right/);
  assert.match(steps[1].narration, /call stack/);
  assert.match(steps.at(-1).narration, /root always comes first/);
  assert.match(steps[1].authored.hinglish.text, /call stack/);
});
