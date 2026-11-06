import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

export const CODE = {
  1: "queue.push({ root, row: 0, col: 0 });",
  2: "while (!queue.empty()) {",
  3: "  node = queue.front(); queue.pop();",
  4: "  coordinates[node] = (row, col);",
  5: "  queue.push(left, row + 1, col - 1);",
  6: "  queue.push(right, row + 1, col + 1);",
  7: "group nodes by column;",
  8: "sort each column by row;",
  9: "sort equal-coordinate nodes by value;",
  10: "return columns from left to right;",
};

const SAY = {
  start: () => ({
    en: "Assign each node a row and column with breadth-first search. Columns go left to right; ties at the same coordinate are sorted by value.",
    hinglish: {
      text: "BFS se har node ko row aur column assign karo. Columns left-to-right honge; same coordinate par values sort hongi.",
      speech: "बीएफएस से हर नोड को रो और कॉलम असाइन करो। कॉलम लेफ्ट टू राइट होंगे; एक ही कोऑर्डिनेट पर वैल्यू सॉर्ट होंगी।",
    },
  }),
  empty: () => ({
    en: "The tree is empty, so there are no vertical columns.",
    hinglish: {
      text: "Tree empty hai, isliye koi vertical column nahi hai.",
      speech: "ट्री एम्प्टी है, इसलिए कोई वर्टिकल कॉलम नहीं है।",
    },
  }),
  root: ({ value }) => ({
    en: `Place root ${value} at row 0, column 0.`,
    hinglish: {
      text: `Root ${value} ko row 0, column 0 par rakho.`,
      speech: `रूट ${value} को रो ज़ीरो, कॉलम ज़ीरो पर रखो।`,
    },
  }),
  queue: ({ value }) => ({
    en: `Initialize the BFS queue with root ${value} at (row 0, column 0).`,
    hinglish: {
      text: `BFS queue ko root ${value} se initialize karo, coordinate (0, 0) hai.`,
      speech: `बीएफएस क्यू को रूट ${value} से इनिशियलाइज़ करो, कोऑर्डिनेट ज़ीरो ज़ीरो है।`,
    },
  }),
  process: ({ value, row, col }) => ({
    en: `Dequeue node ${value} at row ${row}, column ${col}; record it at this coordinate.`,
    hinglish: {
      text: `Node ${value} ko dequeue karo. Iski row ${row}, column ${col} hai; isi coordinate par record karo.`,
      speech: `नोड ${value} को डी-क्यू करो। इसकी रो ${row}, कॉलम ${col} है; इसी कोऑर्डिनेट पर रिकॉर्ड करो।`,
    },
  }),
  child: ({ side, value, parent, row, col }) => ({
    en: `The ${side} child ${value} of ${parent} is at row ${row}, column ${col}; add it to the BFS queue.`,
    hinglish: {
      text: `${parent} ka ${side} child ${value}, row ${row}, column ${col} par hai; ise BFS queue mein daalo.`,
      speech: `${parent} का ${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड ${value}, रो ${row}, कॉलम ${col} पर है; इसे बीएफएस क्यू में डालो।`,
    },
  }),
  group: ({ columns }) => ({
    en: `Group the recorded nodes into columns ${columns.length ? columns.join(", ") : "(none)"}, ordered from left to right.`,
    hinglish: {
      text: `Recorded nodes ko left-to-right columns ${columns.length ? columns.join(", ") : "(none)"} mein group karo.`,
      speech: `रिकॉर्डेड नोड्स को लेफ्ट टू राइट कॉलम ${columns.length ? columns.join(", ") : "कोई नहीं"} में ग्रुप करो।`,
    },
  }),
  rowSort: () => ({
    en: "Within every column, order nodes from the smallest row (top) to the largest row (bottom).",
    hinglish: {
      text: "Har column mein nodes ko chhoti row se badi row, yaani top se bottom, order karo.",
      speech: "हर कॉलम में नोड्स को छोटी रो से बड़ी रो, यानी टॉप से बॉटम, ऑर्डर करो।",
    },
  }),
  collision: ({ groups }) => ({
    en: groups.length
      ? `Some nodes share coordinates. Sort each collision group by value ascending: ${groups.map((group) => `(${group.row}, ${group.col}) → ${group.values.join(", ")}`).join("; ")}.`
      : "No two nodes share the same row and column, so no collision value sort is needed.",
    hinglish: {
      text: groups.length
        ? `Kuch nodes ke coordinates same hain. Har collision group ko ascending value se sort karo: ${groups.map((group) => `(${group.row}, ${group.col}) → ${group.values.join(", ")}`).join("; ")}.`
        : "Kisi do nodes ka row-column same nahi hai, isliye collision sort ki zaroorat nahi.",
      speech: groups.length
        ? `कुछ नोड्स के कोऑर्डिनेट्स एक जैसे हैं। हर कोलिज़न ग्रुप को वैल्यू के बढ़ते क्रम में सॉर्ट करो।`
        : "किसी दो नोड्स का रो कॉलम एक जैसा नहीं है, इसलिए कोलिज़न सॉर्ट की ज़रूरत नहीं।",
    },
  }),
  done: ({ columns }) => ({
    en: `Vertical traversal is complete across ${columns.length} columns.`,
    hinglish: {
      text: `${columns.length} columns ke saath vertical traversal complete hai.`,
      speech: `${columns.length} कॉलम के साथ वर्टिकल ट्रैवर्सल कम्प्लीट है।`,
    },
  }),
};

const copyQueue = (queue) => queue.map((item) => ({ ...item }));
const copyColumns = (columns) => columns.map((column) => ({
  col: column.col,
  entries: column.entries.map((entry) => ({ ...entry })),
}));
const coordinateKey = ({ row, col }) => `${row},${col}`;

/**
 * Generate a coordinate-based BFS trace for LeetCode 987 vertical traversal.
 * Input is comma-separated level-order data; `null` marks a missing child.
 */
export function verticalOrderSteps(input) {
  const { nodes, root } = parseBinaryTree(input, { allowDuplicates: true, allowEmpty: true });
  const steps = [];
  const queue = [];
  let queueHead = 0;
  const coordinates = {};
  const processed = [];
  const coordinateGroups = {};
  let columns = [];
  let finalResult = [];
  let current = null;
  let childHighlights = {};
  let collisionIds = [];

  const snapshot = (line, phase, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      phase,
      message,
      narration: en,
      authored,
      current,
      queue: copyQueue(queue.slice(queueHead)),
      coordinates: Object.fromEntries(Object.entries(coordinates).map(([id, point]) => [id, { ...point }])),
      processed: processed.slice(),
      coordinateGroups: Object.fromEntries(Object.entries(coordinateGroups).map(([key, ids]) => [key, ids.slice()])),
      columns: copyColumns(columns),
      finalResult: finalResult.map((column) => column.slice()),
      childHighlights: { ...childHighlights },
      collisionIds: collisionIds.slice(),
      ...extra,
    });
  };
  const valueOf = (id) => id === null ? "null" : String(nodes[id].value);
  const entryOf = (id) => ({ id, row: coordinates[id].row, value: nodes[id].value });

  snapshot(1, "start", "Prepare coordinate-based BFS", SAY.start());
  if (root === null) {
    snapshot(10, "done", "Vertical traversal = []", SAY.empty(), { result: [] });
    return { nodes, root, result: [], steps };
  }

  coordinates[root] = { row: 0, col: 0 };
  snapshot(1, "root-coordinate", `Assign root ${valueOf(root)} coordinate (0, 0)`, SAY.root({
    value: valueOf(root),
  }), { current: root });

  queue.push({ id: root, row: 0, col: 0 });
  snapshot(1, "queue-init", `Initialize queue with root ${valueOf(root)}`, SAY.queue({
    value: valueOf(root),
  }), { current: null });

  while (queueHead < queue.length) {
    const item = queue[queueHead];
    queueHead++;
    current = item.id;
    snapshot(3, "dequeue", `Dequeue node ${valueOf(current)}`, SAY.process({
      value: valueOf(current), row: item.row, col: item.col,
    }));

    coordinates[current] = { row: item.row, col: item.col };
    const key = coordinateKey(coordinates[current]);
    (coordinateGroups[key] ??= []).push(current);
    processed.push(current);
    collisionIds = Object.values(coordinateGroups).filter((ids) => ids.length > 1).flat();
    snapshot(4, "record-coordinate", `Record ${valueOf(current)} at (${item.row}, ${item.col})`, SAY.process({
      value: valueOf(current), row: item.row, col: item.col,
    }));

    for (const side of ["left", "right"]) {
      const child = nodes[current][side];
      if (child === null) continue;
      const row = item.row + 1;
      const col = item.col + (side === "left" ? -1 : 1);
      coordinates[child] = { row, col };
      queue.push({ id: child, row, col, side });
      childHighlights = { [child]: side };
      snapshot(side === "left" ? 5 : 6, `enqueue-${side}`, `Enqueue ${side} child ${valueOf(child)} at (${row}, ${col})`, SAY.child({
        side, value: valueOf(child), parent: valueOf(current), row, col,
      }), { child: child, childSide: side });
      childHighlights = {};
    }
  }

  current = null;
  const grouped = new Map();
  for (const id of processed) {
    const col = coordinates[id].col;
    if (!grouped.has(col)) grouped.set(col, []);
    grouped.get(col).push(entryOf(id));
  }
  columns = [...grouped.entries()]
    .sort(([colA], [colB]) => colA - colB)
    .map(([col, entries]) => ({ col, entries }));
  snapshot(7, "column-group", "Group nodes by column, left to right", SAY.group({
    columns: columns.map((column) => column.col),
  }));

  columns = columns.map((column) => ({
    ...column,
    entries: column.entries.slice().sort((a, b) => a.row - b.row),
  }));
  snapshot(8, "row-sort", "Sort each column from top to bottom", SAY.rowSort());

  const collisionGroups = Object.entries(coordinateGroups)
    .filter(([, ids]) => ids.length > 1)
    .map(([key, ids]) => {
      const [row, col] = key.split(",").map(Number);
      return { row, col, ids: ids.slice(), values: ids.map((id) => nodes[id].value).sort((a, b) => a - b) };
    });
  const sortedCollisionIds = [];
  for (const column of columns) {
    const byCoordinate = new Map();
    for (const entry of column.entries) {
      const key = `${entry.row},${column.col}`;
      if (!byCoordinate.has(key)) byCoordinate.set(key, []);
      byCoordinate.get(key).push(entry);
    }
    column.entries = [...byCoordinate.values()]
      .flatMap((entries) => {
        entries.sort((a, b) => a.value - b.value);
        if (entries.length > 1) sortedCollisionIds.push(...entries.map((entry) => entry.id));
        return entries;
      });
  }
  collisionIds = sortedCollisionIds;
  snapshot(9, "collision-sort", "Sort nodes sharing coordinates by value", SAY.collision({
    groups: collisionGroups,
  }), { collisionGroups });

  finalResult = columns.map((column) => column.entries.map((entry) => entry.value));
  const result = finalResult.map((column) => column.slice());
  snapshot(10, "done", `Vertical traversal = ${JSON.stringify(result)}`, SAY.done({
    columns: columns.map((column) => column.col),
  }), { result });
  return { nodes, root, result, steps };
}
