import test from "node:test";
import assert from "node:assert/strict";
import {
  buildThreadedBinaryTree,
  threadedBinaryTreeSteps,
  threadedInorderForward,
  threadedInorderReverse,
} from "./threadedBinaryTreeSteps.js";

const values = (tree, ids) => ids.map((id) => tree.nodes[id].value);

test("empty input constructs and traverses an empty threaded tree", () => {
  const tree = buildThreadedBinaryTree("", "double");
  assert.equal(tree.root, null);
  assert.deepEqual(tree.inorder, []);
  assert.deepEqual(threadedInorderForward(tree), []);
  assert.deepEqual(threadedInorderReverse(tree), []);
  assert.deepEqual(threadedBinaryTreeSteps("", "double", "reverse").result, []);
});

test("single-node tree has explicit null boundary threads in both directions", () => {
  const tree = buildThreadedBinaryTree("42", "double");
  assert.equal(tree.leftThreadFlags[0], true);
  assert.equal(tree.rightThreadFlags[0], true);
  assert.equal(tree.leftLinks[0], null);
  assert.equal(tree.rightLinks[0], null);
  assert.deepEqual(values(tree, threadedInorderForward(tree)), [42]);
  assert.deepEqual(values(tree, threadedInorderReverse(tree)), [42]);
});

test("balanced tree records inorder predecessor and successor threads", () => {
  const tree = buildThreadedBinaryTree("4, 2, 6, 1, 3, 5, 7", "double");
  assert.deepEqual(values(tree, tree.inorder), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(tree.leftLinks[3], null);
  assert.equal(tree.rightLinks[3], "1");
  assert.equal(tree.leftLinks[4], "1");
  assert.equal(tree.rightLinks[4], "0");
  assert.equal(tree.leftLinks[5], "0");
  assert.equal(tree.rightLinks[5], "2");
  assert.equal(tree.leftLinks[6], "2");
  assert.equal(tree.rightLinks[6], null);
  assert.deepEqual(values(tree, threadedInorderForward(tree)), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(values(tree, threadedInorderReverse(tree)), [7, 6, 5, 4, 3, 2, 1]);
});

test("left- and right-skewed trees terminate in both supported directions", () => {
  const left = buildThreadedBinaryTree("4, 3, null, 2, null, 1", "double");
  const right = buildThreadedBinaryTree("1, null, 2, null, 3", "double");
  assert.deepEqual(values(left, threadedInorderForward(left)), [1, 2, 3, 4]);
  assert.deepEqual(values(left, threadedInorderReverse(left)), [4, 3, 2, 1]);
  assert.deepEqual(values(right, threadedInorderForward(right)), [1, 2, 3]);
  assert.deepEqual(values(right, threadedInorderReverse(right)), [3, 2, 1]);
});

test("single threading uses right successor threads and rejects reverse traversal", () => {
  const tree = buildThreadedBinaryTree("2, 1, 3", "single");
  assert.deepEqual(values(tree, threadedInorderForward(tree)), [1, 2, 3]);
  assert.equal(tree.rightThreadFlags[1], true);
  assert.equal(tree.rightLinks[1], "0");
  assert.equal(tree.rightThreadFlags[2], true);
  assert.equal(tree.rightLinks[2], null);
  assert.ok(Object.values(tree.leftThreadFlags).every((flag) => !flag));
  assert.throws(() => threadedInorderReverse(tree), /requires a double-threaded tree/);
});

test("thread flags never replace real child pointers and duplicate values stay distinct", () => {
  const tree = buildThreadedBinaryTree("5, 5, 5", "double");
  assert.equal(tree.nodes[0].left, "1");
  assert.equal(tree.nodes[0].right, "2");
  assert.equal(tree.leftLinks[0], "1");
  assert.equal(tree.rightLinks[0], "2");
  assert.equal(tree.leftThreadFlags[0], false);
  assert.equal(tree.rightThreadFlags[0], false);
  assert.deepEqual(threadedInorderForward(tree), ["1", "0", "2"]);
  assert.deepEqual(threadedInorderReverse(tree), ["2", "0", "1"]);
  assert.deepEqual(values(tree, threadedInorderForward(tree)), [5, 5, 5]);
});

test("step snapshots expose progressive threads and both traversal directions", () => {
  const forward = threadedBinaryTreeSteps("2, 1, 3", "double", "forward");
  const reverse = threadedBinaryTreeSteps("2, 1, 3", "double", "reverse");
  assert.ok(forward.steps.some((step) => step.phase === "predecessor-thread"));
  assert.ok(forward.steps.some((step) => step.phase === "successor-thread"));
  assert.deepEqual(forward.result, [1, 2, 3]);
  assert.deepEqual(reverse.result, [3, 2, 1]);
  assert.throws(() => threadedBinaryTreeSteps("2, 1, 3", "single", "reverse"), /requires a double-threaded tree/);
});
