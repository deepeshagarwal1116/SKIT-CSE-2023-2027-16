import test from "node:test";
import assert from "node:assert/strict";
import { CODE, trieOperationSteps } from "./trieSteps.js";
import { checkNarration } from "../stepChecks.js";

const run = (words, operation, input) => trieOperationSteps(words, operation, input);

test("inserts words one character at a time and marks terminal nodes", () => {
  const { steps, words } = run([], "insert", "cat");
  assert.deepEqual(words, ["cat"]);
  assert.deepEqual(steps.filter((step) => step.line === 4).map((step) => step.current), [
    "root/c", "root/c/a", "root/c/a/t",
  ]);
  assert.equal(steps.at(-2).graph.nodes.find((node) => node.id === "root/c/a/t").terminal, true);
});

test("handles duplicate insertions and shared prefixes", () => {
  const first = run([], "insert", "car");
  const { steps, words } = run(first.words, "insert", "cart");
  assert.deepEqual(words, ["car", "cart"]);
  assert.equal(steps.filter((step) => step.line === 4).length, 1);
  const duplicate = run(words, "insert", "car");
  assert.deepEqual(duplicate.words, words);
  assert.equal(duplicate.steps.at(-2).result, "already exists");
});

test("distinguishes complete words from prefixes and missing words", () => {
  const words = ["car", "cart"];
  assert.equal(run(words, "search", "car").steps.at(-2).result, "found");
  assert.equal(run(words, "search", "ca").steps.at(-2).result, "prefix only");
  assert.equal(run(words, "search", "cat").steps.at(-2).result, "not found");
});

test("prefix search returns all matching words in sorted order", () => {
  const words = ["cart", "car", "cat", "dog"];
  const matches = run(words, "prefix", "ca").steps.at(-2).matchedWords;
  assert.deepEqual(matches, ["car", "cart", "cat"]);
  assert.deepEqual(run(words, "prefix", "z").steps.at(-2).matchedWords, []);
  assert.deepEqual(run(words, "prefix", "").steps.at(-2).matchedWords, ["car", "cart", "cat", "dog"]);
});

test("deletes words while preserving shared prefixes and longer words", () => {
  const deleted = run(["car", "cart", "cat"], "delete", "car");
  assert.deepEqual(deleted.words, ["cart", "cat"]);
  assert.equal(deleted.steps.some((step) => step.message.includes('Prune unused node "r"')), false);
  assert.equal(run(deleted.words, "search", "cart").steps.at(-2).result, "found");
});

test("deletes unused nodes bottom-up and leaves no word behind", () => {
  const deleted = run(["cab"], "delete", "cab");
  assert.deepEqual(deleted.words, []);
  assert.deepEqual(deleted.steps.filter((step) => step.line === 11).map((step) => step.message), [
    'Prune unused node "b"',
    'Prune unused node "a"',
    'Prune unused node "c"',
  ]);
});

test("missing and prefix-only deletion do not change the Trie", () => {
  for (const word of ["carpet", "ca"]) {
    const { steps, words } = run(["car", "cart"], "delete", word);
    assert.deepEqual(words, ["car", "cart"]);
    assert.equal(steps.at(-2).result, "not found");
  }
});

test("defines empty strings, character format, length, and dictionary limits", () => {
  assert.throws(() => run([], "insert", ""), /non-empty word/);
  assert.throws(() => run([], "search", ""), /non-empty word/);
  assert.throws(() => run([], "delete", ""), /non-empty word/);
  assert.deepEqual(run([], "prefix", "").steps.at(-2).matchedWords, []);
  for (const word of ["Upper", "two words", "a1", "á", "123456789"]) {
    assert.throws(() => run([], "insert", word), /lowercase letters a-z/);
  }
  assert.throws(() => run(["a", "b", "c", "d", "e", "f", "g", "h", "i"], "insert", "j"), /up to 8 unique words/);
  assert.throws(() => run([""], "search", "a"), /non-empty word/);
  assert.throws(() => run([], "unknown", "a"), /Choose insert, search, prefix, or delete/);
});

test("returns deterministic snapshots with paths, comparisons, results, and narration", () => {
  const first = run(["car", "cat"], "search", "car");
  const second = run(["car", "cat"], "search", "car");
  assert.deepEqual(first, second);
  assert.ok(first.steps.every((step) => step.graph.nodes.length > 0));
  assert.ok(first.steps.some((step) => step.checking === "c"));
  assert.ok(first.steps.some((step) => step.path.length > 1));
  for (const operation of ["insert", "search", "prefix", "delete"]) {
    const { steps } = run(["car", "cat"], operation, operation === "prefix" ? "ca" : "car");
    checkNarration(steps, CODE);
  }
});
