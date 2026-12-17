// Pure step generator for the A* Search visualizer.

export const A_STAR_GRID = {
  grid: [
    [0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 1, 0],
    [0, 0, 0, 0, 1, 0],
    [1, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 1, 0],
  ],
  start: { row: 0, col: 0 },
  goal: { row: 4, col: 5 },
};

export const CODE = {
  1: "open = {start}; g[start] = 0;",
  2: "while (open is not empty) {",
  3: "  n = node in open with minimum f(n) = g(n) + h(n);",
  4: "  if (n == goal) reconstruct_path(n);",
  5: "  open.remove(n); closed.add(n);",
  6: "  for (neighbor m of n) {",
  7: "    tentative_g = g[n] + cost(n, m);",
  8: "    if (tentative_g < g[m]) update g[m], f[m], parent[m];",
  9: "  }",
  10: "}",
};

export const INITIAL_STATE = {
  open: [],
  closed: [],
  current: null,
  neighbor: null,
  gScores: {},
  hScores: {},
  fScores: {},
  path: [],
  pathCost: null,
  finished: false,
  line: 1,
  message: "Press Run to search the grid with A*.",
};

const SAY = {
  initialize: ({ start, goal }) => ({
    en: `Start A* at ${start}. The goal is ${goal}. Manhattan distance is used as the admissible heuristic h(n).`,
    hinglish: {
      text: `A* ko ${start} se shuru karo. Goal ${goal} hai. Manhattan distance ko admissible heuristic h(n) ke liye use karenge.`,
      speech: `A स्टार को ${start} से शुरू करो। गोल ${goal} है। मैनहट्टन डिस्टेंस को एडमिसिबल ह्यूरिस्टिक h(n) के लिए इस्तेमाल करेंगे।`,
    },
  }),
  select: ({ row, col, g, h, f }) => ({
    en: `Select cell (${row}, ${col}) with g=${g}, h=${h}, and f=${f}. It has the smallest f score in the open set.`,
    hinglish: {
      text: `Cell (${row}, ${col}) select karo, jahan g=${g}, h=${h}, aur f=${f} hai. Open set mein iska f score sabse chhota hai.`,
      speech: `सेल (${row}, ${col}) सेलेक्ट करो, जहाँ g=${g}, h=${h}, और f=${f} है। ओपन सेट में इसका f स्कोर सबसे छोटा है।`,
    },
  }),
  neighbor: ({ row, col, tentative, f }) => ({
    en: `Check neighbor (${row}, ${col}). Its tentative path cost is ${tentative}, giving f=${f}.`,
    hinglish: {
      text: `Neighbor (${row}, ${col}) check karo. Uska tentative path cost ${tentative} hai, isliye f=${f} hai.`,
      speech: `नेबर (${row}, ${col}) चेक करो। उसका टेंटेटिव पाथ कॉस्ट ${tentative} है, इसलिए f=${f} है।`,
    },
  }),
  update: ({ row, col, cost }) => ({
    en: `A shorter route reaches (${row}, ${col}), so update its known cost to ${cost} and record this predecessor.`,
    hinglish: {
      text: `(${row}, ${col}) tak chhota route mila, isliye known cost ${cost} update karo aur is predecessor ko record karo.`,
      speech: `(${row}, ${col}) तक छोटा रूट मिला, इसलिए नोन कॉस्ट ${cost} अपडेट करो और इस प्रीसेडेसर को रिकॉर्ड करो।`,
    },
  }),
  goal: ({ cost }) => ({
    en: `The goal is reached. Reconstruct the predecessor chain; the path cost is ${cost}.`,
    hinglish: {
      text: `Goal mil gaya. Predecessor chain reconstruct karo; path cost ${cost} hai.`,
      speech: `गोल मिल गया। प्रीसेडेसर चेन रिकन्स्ट्रक्ट करो; पाथ कॉस्ट ${cost} है।`,
    },
  }),
  exhausted: () => ({
    en: "The open set is empty, so no path reaches the goal.",
    hinglish: {
      text: "Open set khaali hai, isliye goal tak koi path nahi milta.",
      speech: "ओपन सेट खाली है, इसलिए गोल तक कोई पाथ नहीं मिलता।",
    },
  }),
};

const positionKey = ({ row, col }) => `${row},${col}`;

export function aStarSteps(gridConfig = A_STAR_GRID) {
  const { grid, start, goal } = gridConfig;
  if (!grid?.length || !grid[0]?.length) throw new Error("The A* grid cannot be empty.");

  const rows = grid.length;
  const cols = grid[0].length;
  const open = [{ ...start, g: 0, h: manhattan(start, goal), f: manhattan(start, goal) }];
  const closedSet = new Set();
  const gScores = { [positionKey(start)]: 0 };
  const hScores = {};
  const fScores = {};
  const parents = {};
  const steps = [];

  const push = (line, message, spoken, extra = {}) => {
    const { en, ...authored } = spoken;
    steps.push({
      open: open.map(({ row, col, g, h, f }) => ({ row, col, g, h, f })),
      closed: [...closedSet],
      gScores: { ...gScores },
      hScores: { ...hScores },
      fScores: { ...fScores },
      current: null,
      neighbor: null,
      path: [],
      pathCost: null,
      finished: false,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (grid[row][col] === 1) continue;
      const key = `${row},${col}`;
      hScores[key] = manhattan({ row, col }, goal);
      fScores[key] = key === positionKey(start) ? hScores[key] : undefined;
    }
  }

  push(1, "open = {start}; g[start] = 0", SAY.initialize({ start: `(${start.row}, ${start.col})`, goal: `(${goal.row}, ${goal.col})` }));

  while (open.length) {
    open.sort((a, b) => a.f - b.f || a.h - b.h || a.row - b.row || a.col - b.col);
    const current = open.shift();
    const currentKey = positionKey(current);
    closedSet.add(currentKey);
    const g = gScores[currentKey];
    const h = manhattan(current, goal);
    const f = g + h;

    push(3, `select (${current.row}, ${current.col}); f = ${f}`, SAY.select({ row: current.row, col: current.col, g, h, f }), { current: currentKey, closed: [...closedSet] });

    if (currentKey === positionKey(goal)) {
      const path = reconstructPath(parents, start, goal);
      push(4, `goal reached; cost = ${g}`, SAY.goal({ cost: g }), { current: currentKey, closed: [...closedSet], path, pathCost: g, finished: true });
      return steps;
    }

    push(5, `open.remove(${currentKey}); closed.add(${currentKey})`, SAY.select({ row: current.row, col: current.col, g, h, f }), { current: currentKey, closed: [...closedSet] });

    for (const neighbor of neighbors(grid, current)) {
      const neighborKey = positionKey(neighbor);
      if (closedSet.has(neighborKey)) continue;

      const tentative = gScores[currentKey] + 1;
      const neighborH = manhattan(neighbor, goal);
      const neighborF = tentative + neighborH;
      push(7, `tentative g(${neighborKey}) = ${tentative}`, SAY.neighbor({ row: neighbor.row, col: neighbor.col, tentative, f: neighborF }), { current: currentKey, neighbor: neighborKey });

      if (tentative < (gScores[neighborKey] ?? Infinity)) {
        gScores[neighborKey] = tentative;
        hScores[neighborKey] = neighborH;
        fScores[neighborKey] = neighborF;
        parents[neighborKey] = currentKey;
        const existing = open.find((item) => positionKey(item) === neighborKey);
        if (existing) {
          existing.g = tentative;
          existing.h = neighborH;
          existing.f = neighborF;
        } else {
          open.push({ ...neighbor, g: tentative, h: neighborH, f: neighborF });
        }
        push(8, `update g[${neighborKey}] = ${tentative}; f = ${neighborF}`, SAY.update({ row: neighbor.row, col: neighbor.col, cost: tentative }), { current: currentKey, neighbor: neighborKey });
      }
    }
  }

  push(10, "open is empty", SAY.exhausted(), { finished: true, path: [], pathCost: null });
  return steps;
}

export function manhattan(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function neighbors(grid, position) {
  const candidates = [
    { row: position.row - 1, col: position.col },
    { row: position.row, col: position.col + 1 },
    { row: position.row + 1, col: position.col },
    { row: position.row, col: position.col - 1 },
  ];
  return candidates.filter(({ row, col }) => (
    row >= 0 &&
    col >= 0 &&
    row < grid.length &&
    col < grid[0].length &&
    grid[row][col] === 0
  ));
}

export function reconstructPath(parents, start, goal) {
  const path = [positionKey(goal)];
  let key = positionKey(goal);
  while (key !== positionKey(start) && parents[key]) {
    key = parents[key];
    path.push(key);
  }
  return path.reverse();
}
