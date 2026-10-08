import test from "node:test";
import assert from "node:assert/strict";

import {
  minStackSteps,
  parseOperationsInput,
} from "./minStackSteps.js";

test("push and getMin maintain the correct minimum", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(7), getMin()",
  );

  const steps = minStackSteps(operations);
  const last = steps.at(-1);

  assert.equal(last.operation, "get-min");
  assert.equal(last.minimum, 3);
  assert.equal(last.operationValue, 3);
});

test("getMin changes correctly after popping the minimum", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(7), pop(), getMin(), pop(), getMin()",
  );

  const steps = minStackSteps(operations);

  const getMinSteps = steps.filter(
    (step) => step.operation === "get-min",
  );

  assert.equal(getMinSteps.length, 2);
  assert.equal(getMinSteps[0].minimum, 3);
  assert.equal(getMinSteps[1].minimum, 5);
});

test("duplicate minimum values are handled correctly", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(3), pop(), getMin(), pop(), getMin()",
  );

  const steps = minStackSteps(operations);

  const getMinSteps = steps.filter(
    (step) => step.operation === "get-min",
  );

  assert.equal(getMinSteps.length, 2);
  assert.equal(getMinSteps[0].minimum, 3);
  assert.equal(getMinSteps[1].minimum, 5);
});

test("top returns the current top element", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(8), top()",
  );

  const steps = minStackSteps(operations);
  const last = steps.at(-1);

  assert.equal(last.operation, "top");
  assert.equal(last.top, 8);
  assert.equal(last.operationValue, 8);
});

test("pop removes the current top element", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(8), pop()",
  );

  const steps = minStackSteps(operations);
  const last = steps.at(-1);

  assert.equal(last.operation, "pop-no-min");
  assert.deepEqual(last.stack, [5, 3]);
  assert.equal(last.top, 3);
  assert.equal(last.minimum, 3);
});

test("popping the minimum updates minStack", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(7), pop(), pop(), getMin()",
  );

  const steps = minStackSteps(operations);

  const popMinimumStep = steps.find(
    (step) => step.operation === "pop-min",
  );

  assert.ok(popMinimumStep);
  assert.deepEqual(popMinimumStep.minStack, [5]);

  const final = steps.at(-1);

  assert.equal(final.operation, "get-min");
  assert.equal(final.minimum, 5);
});

test("empty stack operations are handled safely", () => {
  const operations = parseOperationsInput(
    "pop(), top(), getMin()",
  );

  const steps = minStackSteps(operations);

  assert.ok(
    steps.some((step) => step.operation === "pop-empty"),
  );

  assert.ok(
    steps.some((step) => step.operation === "top-empty"),
  );

  assert.ok(
    steps.some((step) => step.operation === "get-min-empty"),
  );
});

test("negative values work correctly", () => {
  const operations = parseOperationsInput(
    "push(-2), push(-5), push(3), getMin(), pop(), pop(), getMin()",
  );

  const steps = minStackSteps(operations);

  const getMinSteps = steps.filter(
    (step) => step.operation === "get-min",
  );

  assert.equal(getMinSteps.length, 2);
  assert.equal(getMinSteps[0].minimum, -5);
  assert.equal(getMinSteps[1].minimum, -2);
});

test("parseOperationsInput parses valid operations", () => {
  assert.deepEqual(
    parseOperationsInput(
      "push(5), push(-2), pop(), top(), getMin()",
    ),
    [
      { type: "push", value: 5 },
      { type: "push", value: -2 },
      { type: "pop" },
      { type: "top" },
      { type: "getMin" },
    ],
  );
});

test("parseOperationsInput rejects invalid operations", () => {
  assert.throws(
    () => parseOperationsInput(""),
    /at least one operation/,
  );

  assert.throws(
    () => parseOperationsInput("delete(5)"),
    /Invalid operation/,
  );

  assert.throws(
    () => parseOperationsInput("push(x)"),
    /Invalid operation/,
  );
});

test("every step contains narration", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(7), getMin(), pop(), top()",
  );

  for (const step of minStackSteps(operations)) {
    assert.ok(
      step.narration && step.narration.length < 500,
      step.message,
    );
  }
});

test("every step contains Roman Hinglish and Devanagari speech", () => {
  const operations = parseOperationsInput(
    "push(5), push(3), push(7), getMin(), pop(), top()",
  );

  for (const step of minStackSteps(operations)) {
    const { text, speech } = step.authored.hinglish;

    assert.match(
      text,
      /^[ -~]+$/,
      `Roman only: ${text}`,
    );

    assert.match(
      speech,
      /[\u0900-\u097F]/,
      `Devanagari speech: ${speech}`,
    );
  }
});