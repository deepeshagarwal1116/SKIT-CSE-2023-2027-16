import test from "node:test";
import assert from "node:assert/strict";

import { parseInteger, parseNumbers, randomNumbers } from "./parse.js";

test("parseNumbers reads comma or space separated numbers", () => {
  assert.deepEqual(parseNumbers("5, 1 3"), [5, 1, 3]);
});

test("parseNumbers enforces its rules with readable messages", () => {
  assert.throws(() => parseNumbers(""), /at least one/);
  assert.throws(() => parseNumbers("1, x"), /numbers only/);
  assert.throws(() => parseNumbers("1.5"), /whole numbers/);
  assert.throws(() => parseNumbers("1, 2, 3", { maxCount: 2 }), /2 numbers or fewer/);
  assert.throws(() => parseNumbers("0", { min: 1, max: 9 }), /from 1 to 9/);
});

test("parseInteger and randomNumbers", () => {
  assert.equal(parseInteger(" 7 ", { min: 2, max: 20 }), 7);
  assert.throws(() => parseInteger("30", { min: 2, max: 20, name: "n" }), /Enter n from 2 to 20/);
  const values = randomNumbers(5, 1, 9).split(", ").map(Number);
  assert.equal(values.length, 5);
  assert.ok(values.every((v) => v >= 1 && v <= 9));
});
