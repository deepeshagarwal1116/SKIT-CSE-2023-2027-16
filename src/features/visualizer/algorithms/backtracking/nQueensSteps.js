export const CODE = {
  1: "function placeQueen(row) {",
  2: "  if (row === n) return true;",
  3: "  for (let col = 0; col < n; col++) {",
  4: "    if (isSafe(row, col)) {",
  5: "      board[row] = col;",
  6: "      if (placeQueen(row + 1)) return true;",
  7: "      board[row] = -1; // backtrack",
  8: "  return false;",
  9: "}",
};

const authored = (message) => ({
  en: message,
  hinglish: {
    text: message,
    speech: "क्वीन की जगह जाँचें और टकराव होने पर पीछे लौटें।",
  },
});

export function nQueensSteps(n) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 8) {
    throw new RangeError("Enter a board size from 1 to 8.");
  }

  const queens = Array(n).fill(-1);
  const stack = [];
  const steps = [];
  let calls = 0;
  let current = null;
  let solved = false;

  const push = (line, message, event) => {
    steps.push({
      n,
      queens: queens.slice(),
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

  const isSafe = (row, col) => {
    for (let previous = 0; previous < row; previous += 1) {
      if (queens[previous] === col || Math.abs(queens[previous] - col) === row - previous) return false;
    }
    return true;
  };

  const placeQueen = (row) => {
    calls += 1;
    stack.push({ row });
    push(1, `Call placeQueen(${row + 1}) to fill row ${row + 1}.`, "enter");
    if (row === n) {
      solved = true;
      push(2, "Every row has a queen with no attacks. A solution is found.", "solution");
      stack.pop();
      return true;
    }

    for (let col = 0; col < n; col += 1) {
      current = { row, col };
      push(3, `Try column ${col + 1} in row ${row + 1}.`, "try");
      if (!isSafe(row, col)) {
        push(4, `Column ${col + 1} conflicts with an earlier queen.`, "conflict");
        continue;
      }

      queens[row] = col;
      push(5, `Place a queen at row ${row + 1}, column ${col + 1}.`, "place");
      if (placeQueen(row + 1)) {
        stack.pop();
        return true;
      }
      queens[row] = -1;
      push(7, `Remove the queen from row ${row + 1}, column ${col + 1} and try the next column.`, "backtrack");
    }

    push(8, `No safe column remains in row ${row + 1}; return to the previous row.`, "dead-end");
    stack.pop();
    return false;
  };

  solved = placeQueen(0);
  current = null;
  push(solved ? 2 : 8, solved
    ? `A valid ${n}-Queens arrangement was found.`
    : `No solution exists for a ${n} × ${n} board.`, "done");
  return { n, queens: queens.slice(), solved, calls, steps, code: CODE };
}
