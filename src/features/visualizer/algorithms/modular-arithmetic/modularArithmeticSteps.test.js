import test from "node:test";
import assert from "node:assert/strict";
import { CODE, modularArithmeticSteps } from "./modularArithmeticSteps.js";
import { checkNarration } from "../stepChecks.js";

function resultOf(operation, a, b, modulus) {
  return modularArithmeticSteps(operation, a, b, modulus).at(-1).result;
}

test("computes modular addition, subtraction, and multiplication", () => {
  assert.equal(resultOf("add", 17, 9, 7), 5);
  assert.equal(resultOf("subtract", 3, 8, 5), 0);
  assert.equal(resultOf("multiply", 12, 13, 10), 6);
});

test("normalizes negative operands into canonical residues", () => {
  assert.equal(resultOf("add", -3, -4, 5), 3);
  assert.equal(resultOf("subtract", -2, 1, 5), 2);
  assert.equal(resultOf("multiply", -3, 4, 7), 2);
});

test("computes modular powers and handles zero exponents", () => {
  assert.equal(resultOf("power", 2, 10, 97), 54);
  assert.equal(resultOf("power", 3, 0, 7), 1);
  assert.equal(resultOf("power", 8, 0, 1), 0);
  assert.equal(resultOf("power", -2, 5, 5), 3);
});

test("reduces the accumulator and base after each exponentiation step", () => {
  const steps = modularArithmeticSteps("power", 2, 10, 97);
  const multiplySteps = steps.filter((step) => step.line === 8 && step.message.startsWith("Odd"));
  const squareSteps = steps.filter((step) => step.line === 9);
  assert.deepEqual(multiplySteps.map((step) => step.result), [4, 54]);
  assert.deepEqual(squareSteps.map((step) => step.base), [4, 16, 62, 61]);
});

test("handles modulus one and reduces negative intermediate subtraction", () => {
  assert.equal(resultOf("add", 100, -90, 1), 0);
  assert.equal(resultOf("subtract", 2, 9, 7), 0);
  assert.equal(resultOf("power", 5, 8, 1), 0);
});

test("rejects an unsupported operation and invalid operands", () => {
  assert.throws(() => modularArithmeticSteps("divide", 1, 2, 5), /Choose add, subtract, multiply, or power/);
  for (const [a, b] of [[1.5, 2], [101, 2], [1, Number.NaN]]) {
    assert.throws(() => modularArithmeticSteps("add", a, b, 5), RangeError);
  }
  assert.throws(() => modularArithmeticSteps("power", 2, -1, 5), /exponent must be from 0 to 100/);
  assert.throws(() => modularArithmeticSteps("power", 2, 101, 5), RangeError);
});

test("rejects zero, negative, fractional, and oversized moduli", () => {
  for (const modulus of [0, -5, 1.5, 101]) {
    assert.throws(
      () => modularArithmeticSteps("add", 1, 2, modulus),
      /modulus must be a positive integer from 1 to 100/,
    );
  }
});

test("records operation-specific state transitions and final results", () => {
  const addition = modularArithmeticSteps("add", 8, 9, 7);
  assert.deepEqual(addition.filter((step) => [3, 6].includes(step.line)).map((step) => step.result), [null, 3]);
  assert.equal(addition.find((step) => step.line === 3).raw, 3);
  assert.equal(addition.at(-1).finished, true);

  const power = modularArithmeticSteps("power", 3, 5, 7);
  assert.deepEqual(power.filter((step) => step.line === 10).map((step) => step.exponent), [2, 1, 0]);
  assert.equal(power.at(-1).result, 5);
  assert.equal(power.at(-1).history.at(-1).result, 5);
});

test("every generated step has valid code highlighting and narration", () => {
  for (const operation of ["add", "subtract", "multiply", "power"]) {
    checkNarration(modularArithmeticSteps(operation, -3, operation === "power" ? 5 : 4, 7), CODE);
  }
});
