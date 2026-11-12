export const CODE = {
  1: "function solveSudoku() {",
  2: "  cell = emptyCellWithFewestCandidates();",
  3: "  if (cell === null) return true;",
  4: "  for (const value of candidates(cell)) {",
  5: "    if (isValid(cell, value)) {",
  6: "      grid[cell.row][cell.col] = value;",
  7: "      if (solveSudoku()) return true;",
  8: "      grid[cell.row][cell.col] = 0; // backtrack",
  9: "  return false;",
  10: "}",
};

const authored = (message) => ({
  en: message,
  hinglish: {
    text: message,
    speech: "खाली खाने में सही अंक रखें और समाधान न मिलने पर पीछे लौटें।",
  },
});

export function parseSudokuInput(text) {
  const rows = String(text).trim().split(";").map((row) =>
    row.replace(/\s/g, "").split("").map((cell) => (cell === "." ? 0 : Number(cell)))
  );
  if (rows.length !== 9 || rows.some((row) => row.length !== 9
    || row.some((value) => !Number.isInteger(value) || value < 0 || value > 9))) {
    throw new TypeError("Enter 9 rows of 9 digits separated by semicolons; use 0 or . for an empty cell.");
  }
  validateClues(rows);
  return rows;
}

function validateClues(grid) {
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const value = grid[row][col];
      if (!value) continue;
      grid[row][col] = 0;
      const conflict = !isValid(grid, row, col, value);
      grid[row][col] = value;
      if (conflict) throw new TypeError(`The starting puzzle has a duplicate ${value} at row ${row + 1}, column ${col + 1}.`);
    }
  }
}

function isValid(grid, row, col, value) {
  for (let i = 0; i < 9; i += 1) {
    if (grid[row][i] === value || grid[i][col] === value) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r += 1) {
    for (let c = boxCol; c < boxCol + 3; c += 1) {
      if (grid[r][c] === value) return false;
    }
  }
  return true;
}

export function sudokuSteps(inputGrid) {
  if (!Array.isArray(inputGrid) || inputGrid.length !== 9
    || inputGrid.some((row) => !Array.isArray(row) || row.length !== 9
      || row.some((value) => !Number.isInteger(value) || value < 0 || value > 9))) {
    throw new TypeError("Sudoku must be a 9x9 grid containing digits from 0 to 9.");
  }
  const grid = inputGrid.map((row) => row.slice());
  validateClues(grid);
  const original = grid.map((row) => row.slice());
  const steps = [];
  const stack = [];
  let calls = 0;
  let current = null;
  let solved = false;
  const maxCalls = 10000;

  const push = (line, message, event) => {
    steps.push({
      grid: grid.map((row) => row.slice()),
      stack: stack.map((frame) => ({ ...frame })),
      calls,
      current: current ? { ...current } : null,
      solved,
      line,
      message,
      narration: message,
      authored: authored(message),
      event,
    });
  };

  const candidatesFor = (row, col) =>
    Array.from({ length: 9 }, (_, i) => i + 1).filter((value) => isValid(grid, row, col, value));

  const solve = () => {
    calls += 1;
    if (calls > maxCalls) {
      throw new RangeError(`Puzzle search exceeded ${maxCalls} recursive calls. Enter a more constrained puzzle.`);
    }
    let best = null;
    for (let row = 0; row < 9; row += 1) {
      for (let col = 0; col < 9; col += 1) {
        if (grid[row][col] !== 0) continue;
        const candidates = candidatesFor(row, col);
        if (!best || candidates.length < best.candidates.length) best = { row, col, candidates };
        if (candidates.length === 0) break;
      }
      if (best?.candidates.length === 0) break;
    }

    if (!best) {
      solved = true;
      push(3, "There are no empty cells. The Sudoku is solved.", "solved");
      return true;
    }

    current = { row: best.row, col: best.col, value: null };
    stack.push({ row: best.row, col: best.col });
    push(1, `Search for a value at row ${best.row + 1}, column ${best.col + 1}.`, "enter");
    push(2, `Choose the empty cell with the fewest candidates: ${best.candidates.join(", ") || "none"}.`, "select");
    if (best.candidates.length === 0) {
      push(9, "This cell has no valid values. Backtrack to the previous cell.", "dead-end");
      stack.pop();
      return false;
    }

    for (const value of best.candidates) {
      current = { row: best.row, col: best.col, value };
      push(4, `Try ${value} at row ${best.row + 1}, column ${best.col + 1}.`, "try");
      grid[best.row][best.col] = value;
      push(6, `Place ${value} in the selected cell.`, "place");
      if (solve()) {
        stack.pop();
        return true;
      }
      grid[best.row][best.col] = 0;
      push(8, `Remove ${value}; it led to a contradiction. Try the next candidate.`, "backtrack");
    }

    push(9, `No candidate works at row ${best.row + 1}, column ${best.col + 1}.`, "dead-end");
    stack.pop();
    return false;
  };

  solved = solve();
  current = null;
  push(10, solved ? "The Sudoku has a complete solution." : "This puzzle has no solution.", "done");
  return { grid, original, solved, calls, steps, code: CODE };
}
