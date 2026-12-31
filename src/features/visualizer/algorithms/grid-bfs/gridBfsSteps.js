// Step generator for the Grid Shortest Path (BFS) visualizer (GridTable maze).
// Pure: no React.
// BFS from the start cell reaches cells in order of distance, so the first time it takes the
// goal out of the queue, the path it followed is a shortest one. One step per cell taken from
// the queue: it says which neighbours were added.

export const CODE = {
  1: "queue = [start]; dist[start] = 0;",
  2: "while (!queue.empty()) {",
  3: "  cell = queue.pop_front();",
  4: "  if (cell == goal) return path(goal);  // follow parent[] back",
  5: "  for (next : up, right, down, left of cell)",
  6: "    if (inside && !wall[next] && dist[next] == unset) {",
  7: "      dist[next] = dist[cell] + 1; parent[next] = cell;",
  8: "      queue.push_back(next);",
  9: "    }",
  10: "}",
  11: "return \"no path\";",
};

/** Example mazes: S start, G goal, # wall, . open. */
export const MAZES = {
  detour: { label: "Maze with a detour", rows: ["S..#...", ".#.#.#.", ".#...#.", ".###.#.", "...#..G"] },
  open: { label: "Open grid (watch the wave spread)", rows: ["S.....", "......", "......", ".....G"] },
  blocked: { label: "Goal walled off (no path)", rows: ["S.#..", "..#.G", "..#.."] },
};

const DIRS = [
  [-1, 0, "up"],
  [0, 1, "right"],
  [1, 0, "down"],
  [0, -1, "left"],
];

export const cellName = ([r, c]) => `(${r}, ${c})`;
const names = (cells) => cells.map(cellName).join(", ");

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });

const SAY = {
  start: ({ start, goal, rows, cols }) =>
    t(
      `A ${rows} by ${cols} grid. Start at ${cellName(start)}, goal at ${cellName(goal)}. Every move up, down, left or right costs 1, so BFS finds the shortest path. Put the start in the queue with distance 0.`,
      `${rows} by ${cols} grid. Start ${cellName(start)} par, goal ${cellName(goal)} par. Har move upar, neeche, left ya right ka cost 1 hai, isliye BFS shortest path dhoondhta hai. Start ko distance 0 ke saath queue mein daalo.`,
      `${rows} बाय ${cols} ग्रिड। स्टार्ट ${cellName(start)} पर, गोल ${cellName(goal)} पर। हर मूव ऊपर, नीचे, लेफ़्ट या राइट का कॉस्ट 1 है, इसलिए BFS शॉर्टेस्ट पाथ ढूंढता है। स्टार्ट को डिस्टेंस 0 के साथ क्यू में डालो।`
    ),
  expand: ({ cell, d, added }) =>
    t(
      `Take ${cellName(cell)} from the front of the queue (distance ${d}). Add its new neighbours ${names(added)} at distance ${d + 1}, and remember ${cellName(cell)} as their parent.`,
      `Queue ke aage se ${cellName(cell)} nikalo (distance ${d}). Uske naye neighbours ${names(added)} ko distance ${d + 1} par jodo, aur ${cellName(cell)} ko unka parent yaad rakho.`,
      `क्यू के आगे से ${cellName(cell)} निकालो (डिस्टेंस ${d})। उसके नए नेबर्स ${names(added)} को डिस्टेंस ${d + 1} पर जोड़ो, और ${cellName(cell)} को उनका पैरेंट याद रखो।`
    ),
  deadEnd: ({ cell, d }) =>
    t(
      `Take ${cellName(cell)} from the queue (distance ${d}). Every neighbour is a wall, outside the grid, or already seen, so nothing new is added.`,
      `Queue se ${cellName(cell)} nikalo (distance ${d}). Har neighbour ya to wall hai, grid ke bahar hai, ya pehle dekha ja chuka hai, isliye kuch naya nahi judta.`,
      `क्यू से ${cellName(cell)} निकालो (डिस्टेंस ${d})। हर नेबर या तो वॉल है, ग्रिड के बाहर है, या पहले देखा जा चुका है, इसलिए कुछ नया नहीं जुड़ता।`
    ),
  found: ({ goal, d }) =>
    t(
      `The goal ${cellName(goal)} comes out of the queue at distance ${d}. BFS takes cells in order of distance, so no shorter path exists. Stop searching.`,
      `Goal ${cellName(goal)} distance ${d} par queue se nikla. BFS cells ko distance ke order mein nikalta hai, isliye isse chhota path nahi ho sakta. Search band karo.`,
      `गोल ${cellName(goal)} डिस्टेंस ${d} पर क्यू से निकला। BFS सेल्स को डिस्टेंस के ऑर्डर में निकालता है, इसलिए इससे छोटा पाथ नहीं हो सकता। सर्च बंद करो।`
    ),
  path: ({ d, seen, total }) =>
    t(
      `Follow the parents back from the goal to the start: the shortest path has ${d} moves. BFS looked at ${seen} of the ${total} open cells. Time and space are O(rows × columns).`,
      `Goal se parents follow karte hue start tak wapas jao: shortest path mein ${d} moves hain. BFS ne ${total} open cells mein se ${seen} dekhe. Time aur space O(rows x columns) hai.`,
      `गोल से पैरेंट्स फ़ॉलो करते हुए स्टार्ट तक वापस जाओ: शॉर्टेस्ट पाथ में ${d} मूव्स हैं। BFS ने ${total} ओपन सेल्स में से ${seen} देखे। टाइम और स्पेस O(रोज़ गुणा कॉलम्स) है।`
    ),
  noPath: ({ seen }) =>
    t(
      `The queue is empty and the goal was never reached. All ${seen} cells reachable from the start were explored, so there is no path.`,
      `Queue khaali ho gayi aur goal tak nahi pahunche. Start se pahunchne layak saare ${seen} cells dekh liye, isliye koi path nahi hai.`,
      `क्यू ख़ाली हो गई और गोल तक नहीं पहुँचे। स्टार्ट से पहुँचने लायक़ सारे ${seen} सेल्स देख लिए, इसलिए कोई पाथ नहीं है।`
    ),
};

/** Parse rows like "S..#/..#G" (rows split by / or new lines); throws a readable error. */
export function parseMaze(text) {
  const rows = String(text).split(/[/\n]+/).map((s) => s.replace(/\s+/g, "").toUpperCase()).filter(Boolean);
  if (rows.length < 2 || rows.length > 8) throw new Error("Use 2 to 8 rows, separated by / (like S..#/..#G).");
  const cols = rows[0].length;
  if (cols < 2 || cols > 10) throw new Error("Use 2 to 10 cells per row.");
  if (rows.some((r) => r.length !== cols)) throw new Error("Every row must have the same number of cells.");
  const bad = rows.join("").match(/[^SG.#]/);
  if (bad) throw new Error(`"${bad[0]}" is not allowed. Use S (start), G (goal), # (wall) and . (open).`);
  const count = (ch) => rows.join("").split(ch).length - 1;
  if (count("S") !== 1 || count("G") !== 1) throw new Error("Put exactly one S (start) and one G (goal).");
  return rows;
}

/**
 * @param {string[]} rows  maze rows of S, G, # and .
 * @returns steps: { rows, dist, queue, current, added, path, line, message, narration, authored }
 *   dist  grid of numbers or null ; queue, added, path  lists of [row, col] ; current [row, col] or null
 */
export function gridBfsSteps(rows) {
  const R = rows.length;
  const C = rows[0].length;
  const find = (ch) => {
    const r = rows.findIndex((row) => row.includes(ch));
    return [r, rows[r].indexOf(ch)];
  };
  const start = find("S");
  const goal = find("G");
  const dist = rows.map((row) => [...row].map(() => null));
  const parent = rows.map((row) => [...row].map(() => null));
  const steps = [];
  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ rows, dist: dist.map((r) => r.slice()), queue: queue.map((c) => c.slice()), current: null, added: [], path: [], ...extra, line, message, narration: en, authored });

  const queue = [start];
  dist[start[0]][start[1]] = 0;
  const open = rows.join("").split("").filter((ch) => ch !== "#").length;
  push(1, `start ${cellName(start)}, goal ${cellName(goal)}`, SAY.start({ start, goal, rows: R, cols: C }));

  let seen = 0;
  while (queue.length) {
    const cell = queue.shift();
    const [r, c] = cell;
    const d = dist[r][c];
    seen += 1;
    if (r === goal[0] && c === goal[1]) {
      push(4, `goal reached at distance ${d}`, SAY.found({ goal, d }), { current: cell });
      const path = [cell];
      while (parent[path[0][0]][path[0][1]]) path.unshift(parent[path[0][0]][path[0][1]]);
      push(4, `shortest path: ${d} moves`, SAY.path({ d, seen, total: open }), { path });
      return steps;
    }
    const added = [];
    for (const [dr, dc] of DIRS) {
      const [nr, nc] = [r + dr, c + dc];
      if (nr < 0 || nr >= R || nc < 0 || nc >= C || rows[nr][nc] === "#" || dist[nr][nc] !== null) continue;
      dist[nr][nc] = d + 1;
      parent[nr][nc] = cell;
      queue.push([nr, nc]);
      added.push([nr, nc]);
    }
    if (added.length) push(8, `${cellName(cell)} → add ${names(added)}`, SAY.expand({ cell, d, added }), { current: cell, added });
    else push(6, `${cellName(cell)}: nothing new`, SAY.deadEnd({ cell, d }), { current: cell });
  }
  push(11, "no path", SAY.noPath({ seen }));
  return steps;
}
