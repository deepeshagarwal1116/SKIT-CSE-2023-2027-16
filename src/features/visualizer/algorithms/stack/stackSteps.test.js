import test from "node:test";
import assert from "node:assert/strict";

import {
  STACK_CODE,
  balancedParenthesesSteps,
  infixToPostfixSteps,
  monotonicStackSteps,
  stackOperationsSteps,
  stackUsingQueuesSteps,
} from "./stackSteps.js";
import { checkNarration } from "../stepChecks.js";

test("stack operations follow LIFO order and finish empty", () => {
  const result = stackOperationsSteps();
  assert.deepEqual(result.result, [7, 2, 7, 4]);
  assert.deepEqual(result.steps.at(-1).stack, []);
});

test("stack operations use the provided values", () => {
  const result = stackOperationsSteps([1, 6, 9]);
  assert.deepEqual(result.result, [6, 9, 6, 1]);
  assert.deepEqual(result.steps.at(-1).stack, []);
});

test("balanced-parentheses handles matching, mismatching, and incomplete brackets", () => {
  assert.equal(balancedParenthesesSteps("{[()]}").result, true);
  assert.equal(balancedParenthesesSteps("([)]").result, false);
  assert.equal(balancedParenthesesSteps("(()").result, false);
  assert.throws(() => balancedParenthesesSteps("(a)"), /only parentheses/);
});

test("two queues implement stack pop order", () => {
  assert.deepEqual(stackUsingQueuesSteps().result, [5, 8, 3]);
});

test("two queues use the provided values in LIFO order", () => {
  assert.deepEqual(stackUsingQueuesSteps([1, 6, 9]).result, [9, 6, 1]);
});

test("monotonic stack finds the next greater value for each input", () => {
  assert.deepEqual(monotonicStackSteps([2, 1, 2, 4, 3]).result, [4, 2, 4, "none", "none"]);
  assert.deepEqual(monotonicStackSteps([2, 2, 3]).result, [3, 3, "none"]);
});

test("infix conversion respects precedence, parentheses, and right-associative exponentiation", () => {
  assert.equal(infixToPostfixSteps("A + B * (C - D)").result, "A B C D - * +");
  assert.equal(infixToPostfixSteps("A ^ B ^ C").result, "A B C ^ ^");
  assert.throws(() => infixToPostfixSteps("A + * B"), /operator must come after/);
});

test("every stack-family step has valid code and English and Hinglish narration", () => {
  const stepsByAlgorithm = [
    stackOperationsSteps(),
    balancedParenthesesSteps("{[()]}"),
    stackUsingQueuesSteps(),
    monotonicStackSteps([3, 1, 4]),
    infixToPostfixSteps("A + B * C"),
  ];
  stepsByAlgorithm.forEach((result, index) => {
    const code = Object.values(STACK_CODE)[index];
    checkNarration(result.steps, code);
  });
});
