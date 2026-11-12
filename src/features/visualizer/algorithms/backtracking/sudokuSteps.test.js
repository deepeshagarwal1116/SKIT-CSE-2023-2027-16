import test from "node:test";
import assert from "node:assert/strict";

import { CODE, parseSudokuInput, sudokuSteps } from "./sudokuSteps.js";
import { checkNarration } from "../stepChecks.js";

const PUZZLE = "530070000;600195000;098000060;800060003;400803001;700020006;060000280;000419005;000080079";

test("Sudoku backtracking solves the entered puzzle and preserves its clues", () => {
  const startingGrid = parseSudokuInput(PUZZLE);
  const result = sudokuSteps(startingGrid);
  assert.equal(result.solved, true);
  assert.ok(result.grid.every((row) => row.every((value) => value >= 1 && value <= 9)));
  startingGrid.forEach((row, r) => row.forEach((value, c) => {
    if (value) assert.equal(result.grid[r][c], value);
  }));
  for (let i = 0; i < 9; i += 1) {
    assert.equal(new Set(result.grid[i]).size, 9);
    assert.equal(new Set(result.grid.map((row) => row[i])).size, 9);
  }
});

test("Sudoku input rejects malformed and conflicting givens", () => {
  assert.throws(() => parseSudokuInput("123"), /9 rows of 9 digits/);
  assert.throws(() => parseSudokuInput("110000000;000000000;000000000;000000000;000000000;000000000;000000000;000000000;000000000"), /duplicate/);
});

test("Sudoku step generator reports unsolvable but non-conflicting clues", () => {
  const grid = parseSudokuInput("123456780;000000009;000000000;000000000;000000000;000000000;000000000;000000000;000000000");
  assert.equal(sudokuSteps(grid).solved, false);
});

test("every Sudoku step has valid code and narration", () => {
  checkNarration(sudokuSteps(parseSudokuInput(PUZZLE)).steps, CODE);
});
