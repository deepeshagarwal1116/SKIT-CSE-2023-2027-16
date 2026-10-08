import test from "node:test";
import assert from "node:assert/strict";

import { CODE, readList, reverseListSteps } from "./reverseListSteps.js";
import { checkNarration } from "../stepChecks.js";

test("the final links read the list backwards from the new head", () => {
  const values = [1, 2, 3, 4];
  const last = reverseListSteps(values).at(-1);
  assert.equal(last.head, 3);
  assert.deepEqual(readList(values, last.next, last.head), [4, 3, 2, 1]);
  assert.equal(last.next[0], -1); // the old head now points to null
});

test("before the first step the list reads forwards", () => {
  const values = [7, 8, 9];
  const first = reverseListSteps(values)[0];
  assert.deepEqual(readList(values, first.next, 0), [7, 8, 9]);
  assert.equal(first.prev, -1);
  assert.equal(first.curr, 0);
});

test("every step has a code line and narration in English and Hinglish", () => {
  checkNarration(reverseListSteps([1, 2, 3]), CODE);
});
