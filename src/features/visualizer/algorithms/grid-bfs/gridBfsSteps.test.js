import test from "node:test";
import assert from "node:assert/strict";

import { CODE, MAZES, gridBfsSteps, parseMaze } from "./gridBfsSteps.js";
import { checkNarration } from "../stepChecks.js";

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

// Reference: plain BFS distance from S to G, or null when there is no path.
function shortest(rows) {
  const at = (ch) => {
    const r = rows.findIndex((row) => row.includes(ch));
    return [r, rows[r].indexOf(ch)];
  };
  const [s, g] = [at("S"), at("G")];
  const dist = new Map([[s.join(), 0]]);
  const queue = [s];
  while (queue.length) {
    const [r, c] = queue.shift();
    for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (rows[nr]?.[nc] === undefined || rows[nr][nc] === "#" || dist.has(`${nr},${nc}`)) continue;
      dist.set(`${nr},${nc}`, dist.get(`${r},${c}`) + 1);
      queue.push([nr, nc]);
    }
  }
  return dist.get(g.join()) ?? null;
}

function checkPath(rows, path) {
  assert.equal(rows[path[0][0]][path[0][1]], "S");
  assert.equal(rows[path.at(-1)[0]][path.at(-1)[1]], "G");
  for (let i = 1; i < path.length; i += 1) {
    const [[a, b], [c, d]] = [path[i - 1], path[i]];
    assert.equal(Math.abs(a - c) + Math.abs(b - d), 1, "each move goes to a side neighbour");
    assert.notEqual(rows[c][d], "#", "the path never enters a wall");
  }
}

test("detour maze: shortest path of 10 moves, found by going down then right", () => {
  const rows = MAZES.detour.rows;
  const end = gridBfsSteps(rows).at(-1);
  assert.equal(end.path.length - 1, 10);
  checkPath(rows, end.path);
  assert.deepEqual(end.path.slice(-4), [[3, 4], [4, 4], [4, 5], [4, 6]]);
});

test("open grid: distance is the Manhattan distance and every cell's label is correct", () => {
  const steps = gridBfsSteps(MAZES.open.rows);
  const end = steps.at(-1);
  assert.equal(end.path.length - 1, 3 + 5);
  const found = steps.at(-2);
  for (const [r, row] of found.dist.entries())
    for (const [c, d] of row.entries()) if (d !== null) assert.equal(d, r + c);
});

test("the goal is checked when it leaves the queue, then the path is shown", () => {
  const steps = gridBfsSteps(MAZES.detour.rows);
  assert.equal(steps.at(-2).line, 4);
  assert.deepEqual(steps.at(-2).current, [4, 6]);
  assert.equal(steps.at(-1).line, 4);
});

test("a walled-off goal gives no path after exploring everything reachable", () => {
  const end = gridBfsSteps(MAZES.blocked.rows).at(-1);
  assert.equal(end.line, 11);
  assert.deepEqual(end.path, []);
  assert.match(end.narration, /All 6 cells/);
});

test("a dead end adds nothing and points at line 6", () => {
  const steps = gridBfsSteps(["S#G", ".#."]);
  assert.ok(steps.some((s) => s.line === 6 && s.added.length === 0));
});

test("cells leave the queue in order of distance", () => {
  const steps = gridBfsSteps(MAZES.detour.rows);
  const order = steps.filter((s) => s.current).map((s) => s.dist[s.current[0]][s.current[1]]);
  for (let i = 1; i < order.length; i += 1) assert.ok(order[i] >= order[i - 1]);
});

test("matches a plain BFS on random mazes", () => {
  const random = rng(5);
  for (let round = 0; round < 80; round += 1) {
    const R = 2 + Math.floor(random() * 5);
    const C = 2 + Math.floor(random() * 6);
    const cells = Array.from({ length: R }, () => Array.from({ length: C }, () => (random() < 0.3 ? "#" : ".")));
    cells[0][0] = "S";
    cells[R - 1][C - 1] = "G";
    const rows = cells.map((r) => r.join(""));
    const end = gridBfsSteps(rows).at(-1);
    const want = shortest(rows);
    if (want === null) assert.deepEqual(end.path, [], `round ${round}`);
    else {
      assert.equal(end.path.length - 1, want, `round ${round}`);
      checkPath(rows, end.path);
    }
  }
});

test("parseMaze accepts / or new lines and rejects bad mazes", () => {
  assert.deepEqual(parseMaze("s..#/ ..#g "), ["S..#", "..#G"]);
  assert.deepEqual(parseMaze("S.\n.G"), ["S.", ".G"]);
  assert.throws(() => parseMaze("S..G"), /2 to 8 rows/);
  assert.throws(() => parseMaze("S../.G"), /same number/);
  assert.throws(() => parseMaze("S.x/..G"), /not allowed/);
  assert.throws(() => parseMaze("S../..."), /exactly one S/);
  assert.throws(() => parseMaze("S.G/..G"), /exactly one S/);
  assert.throws(() => parseMaze("S........../..........G"), /2 to 10 cells/);
});

test("every step has valid narration", () => {
  for (const maze of Object.values(MAZES)) checkNarration(gridBfsSteps(maze.rows), CODE);
  checkNarration(gridBfsSteps(parseMaze("S.........//..........//#########./G.........".replace(/\/\//g, "/"))), CODE);
});
