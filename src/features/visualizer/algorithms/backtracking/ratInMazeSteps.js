export const CODE = {
  1: "function findPaths(row, col) {",
  2: "  if (outside grid || maze[row][col] === 0) return;",
  3: "  path.push([row, col]);",
  4: "  if (row === lastRow && col === lastCol) output.push(path);",
  5: "  findPaths(row, col + 1); // move right",
  6: "  findPaths(row + 1, col); // move down",
  7: "  path.pop();",
  8: "}",
};

const authored = (message) => ({
  en: message,
  hinglish: {
    text: message,
    speech: "रास्ते को खोजें और बंद रास्ते से लौटकर दूसरा रास्ता आज़माएँ।",
  },
});

export function parseMazeInput(text) {
  const rows = String(text).trim().split(";").map((row) =>
    row.trim().split(/[,\s]+/).filter(Boolean).map(Number)
  );
  if (rows.length < 2 || rows.length > 5 || rows.some((row) => row.length !== rows.length)) {
    throw new RangeError("Enter a square maze from 2x2 to 5x5, using semicolons between rows.");
  }
  if (rows.some((row) => row.some((cell) => cell !== 0 && cell !== 1))) {
    throw new TypeError("Maze cells must be 0 (blocked) or 1 (open).");
  }
  return rows;
}

export function ratInMazeSteps(maze) {
  if (!Array.isArray(maze) || maze.length < 2 || maze.length > 5
    || maze.some((row) => !Array.isArray(row) || row.length !== maze.length
      || row.some((cell) => cell !== 0 && cell !== 1))) {
    throw new RangeError("Enter a square maze from 2x2 to 5x5 with only 0 and 1 cells.");
  }

  const size = maze.length;
  const grid = maze.map((row) => row.slice());
  const path = [];
  const stack = [];
  const outputs = [];
  const nodes = {};
  const steps = [];
  let nextId = 0;

  const push = (line, message, current, event) => {
    steps.push({
      grid: grid.map((row) => row.slice()),
      path: path.map(([row, col]) => [row, col]),
      stack: stack.map((frame) => ({ ...frame })),
      outputs: outputs.map((solution) => solution.map(([row, col]) => [row, col])),
      nodes: Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, { ...node }])),
      current,
      line,
      message,
      narration: message,
      authored: authored(message),
      event,
    });
  };

  const search = (row, col, parent, side) => {
    const id = nextId++;
    nodes[id] = { value: `${row},${col}`, left: null, right: null };
    if (parent !== null) nodes[parent][side] = id;
    stack.push({ row, col });
    push(1, `Try cell (${row + 1}, ${col + 1}).`, id, "enter");

    if (row >= size || col >= size || grid[row][col] === 0) {
      push(2, `Cell (${row + 1}, ${col + 1}) is blocked or outside the maze. Return.`, id, "blocked");
    } else {
      path.push([row, col]);
      push(3, `Add (${row + 1}, ${col + 1}) to the current path.`, id, "visit");
      if (row === size - 1 && col === size - 1) {
        outputs.push(path.map(([r, c]) => [r, c]));
        push(4, "The destination is reached; save this path.", id, "found");
      } else {
        search(row, col + 1, id, "left");
        search(row + 1, col, id, "right");
      }
      path.pop();
      push(7, `Remove (${row + 1}, ${col + 1}) while backtracking.`, id, "backtrack");
    }

    stack.pop();
    return id;
  };

  const root = search(0, 0, null, null);
  push(8, outputs.length
    ? `Found ${outputs.length} path${outputs.length === 1 ? "" : "s"} from start to destination.`
    : "No path connects the start and destination.", null, "done");
  return { grid, root, nodes, outputs, steps, code: CODE };
}
