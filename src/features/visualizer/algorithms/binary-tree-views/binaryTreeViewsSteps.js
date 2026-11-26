import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

export const CODE = {
  1: "if (root == nullptr) return [];",
  2: "initialize queue (BFS) or recursion stack (DFS);",
  3: "visit each node with its level and horizontal distance;",
  4: "if this is the first/last node at its level, select it;",
  5: "for top/bottom view, keep the first/deepest node per column;",
  6: "enqueue left child at (level + 1, hd - 1);",
  7: "enqueue right child at (level + 1, hd + 1);",
  8: "DFS: recurse in the view's preferred child order;",
  9: "order selected nodes by level or horizontal distance;",
  10: "return selected node values;",
};

const viewLabels = { left: "left", right: "right", top: "top", bottom: "bottom" };
const viewDefinitions = {
  left: "the first node at each level",
  right: "the last node at each level",
  top: "the first node at each horizontal distance",
  bottom: "the deepest node at each horizontal distance",
};

const narration = (en, text, speech) => ({ en, hinglish: { text, speech } });
const nodeValue = (nodes, id) => id === null ? "null" : String(nodes[id].value);

const cloneColumns = (coordinates, nodes, selected) => {
  const grouped = new Map();
  for (const [id, point] of Object.entries(coordinates)) {
    if (!grouped.has(point.col)) grouped.set(point.col, []);
    grouped.get(point.col).push({
      id,
      row: point.row,
      col: point.col,
      value: nodes[id].value,
      selected: selected[id] === true,
    });
  }
  return [...grouped.entries()]
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([col, entries]) => ({
      col: Number(col),
      entries: entries.sort((a, b) => a.row - b.row || Number(a.id) - Number(b.id)),
    }));
};

/**
 * Create an animated trace for a tree view. Level-order input is comma-separated;
 * `null` represents a missing child. Bottom-view ties use the last left-to-right
 * node at the same depth and horizontal distance.
 */
export function binaryTreeViewsSteps(input, view = "left", approach = "bfs") {
  if (!Object.hasOwn(viewLabels, view)) throw new Error("Choose left, right, top, or bottom view.");
  if (approach !== "bfs" && approach !== "dfs") throw new Error("Choose BFS or DFS.");
  if ((view === "top" || view === "bottom") && approach !== "bfs") {
    throw new Error("Top and bottom views use BFS so equal-depth horizontal-distance ties are deterministic.");
  }

  const { nodes, root } = parseBinaryTree(input, { allowDuplicates: true, allowEmpty: true });
  const steps = [];
  const queue = [];
  const processed = [];
  const stack = [];
  const levels = {};
  const coordinates = {};
  const visibleByLevel = {};
  const visibleByColumn = {};
  const childHighlights = {};
  let current = null;

  const selectedIds = () => (
    view === "top" || view === "bottom"
      ? Object.values(visibleByColumn)
      : Object.values(visibleByLevel)
  );
  const selectedMap = () => Object.fromEntries(selectedIds().map((id) => [id, true]));
  const orderedIds = () => {
    const map = view === "top" || view === "bottom" ? visibleByColumn : visibleByLevel;
    return Object.entries(map)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, id]) => id);
  };
  const resultValues = () => orderedIds().map((id) => nodes[id].value);

  const snapshot = (line, phase, message, words, extra = {}) => {
    const { en, ...authored } = words;
    const selected = selectedMap();
    steps.push({
      line,
      phase,
      view,
      approach,
      current,
      queue: queue.slice(),
      stack: stack.slice(),
      processed: processed.slice(),
      levels: { ...levels },
      coordinates: Object.fromEntries(Object.entries(coordinates).map(([id, point]) => [id, { ...point }])),
      visibleByLevel: { ...visibleByLevel },
      visibleByColumn: { ...visibleByColumn },
      selected: selectedIds(),
      output: orderedIds().map((id) => nodes[id].value),
      finalResult: resultValues(),
      columns: cloneColumns(coordinates, nodes, selected),
      childHighlights: { ...childHighlights },
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  snapshot(1, "start", `Compute ${viewLabels[view]} view with ${approach.toUpperCase()}`, narration(
    `Compute the ${view} view: ${viewDefinitions[view]}.`,
    `${viewLabels[view]} view nikaalne ke liye ${viewDefinitions[view]} select karo.`,
    `${viewLabels[view] === "left" ? "लेफ्ट" : viewLabels[view] === "right" ? "राइट" : viewLabels[view] === "top" ? "टॉप" : "बॉटम"} व्यू के लिए ${viewDefinitions[view]} चुनो।`,
  ));

  if (root === null) {
    snapshot(10, "done", `${viewLabels[view]} view = []`, narration(
      "The tree is empty, so this view has no nodes.",
      "Tree empty hai, isliye view mein koi node nahi hai.",
      "ट्री एम्प्टी है, इसलिए व्यू में कोई नोड नहीं है।",
    ), { result: [] });
    return { nodes, root, result: [], steps };
  }

  levels[root] = 0;
  coordinates[root] = { row: 0, col: 0 };
  if (approach === "bfs") {
    queue.push({ id: root, level: 0, col: 0 });
    snapshot(2, "queue-init", `Add root ${nodeValue(nodes, root)} to the BFS queue`, narration(
      `Add root ${nodeValue(nodes, root)} to the BFS queue at level 0 and horizontal distance 0.`,
      `Root ${nodeValue(nodes, root)} ko level 0 aur horizontal distance 0 ke saath BFS queue mein daalo.`,
      `रूट ${nodeValue(nodes, root)} को लेवल ज़ीरो और हॉरिज़ॉन्टल डिस्टेंस ज़ीरो के साथ बीएफएस क्यू में डालो।`,
    ));

    while (queue.length) {
      const level = queue[0].level;
      const levelCount = queue.filter((item) => item.level === level).length;
      snapshot(3, "level-start", `Process level ${level} from left to right`, narration(
        `Start level ${level}. Its nodes are processed from left to right.`,
        `Level ${level} shuru karo. Iske nodes left se right process honge.`,
        `लेवल ${level} शुरू करो। इसके नोड्स लेफ्ट से राइट प्रोसेस होंगे।`,
      ), { level });

      for (let index = 0; index < levelCount; index += 1) {
        const item = queue.shift();
        current = item.id;
        processed.push(item.id);
        const isLeftEdge = index === 0;
        const isRightEdge = index === levelCount - 1;
        if (view === "left" && isLeftEdge) visibleByLevel[level] = item.id;
        if (view === "right" && isRightEdge) visibleByLevel[level] = item.id;
        if (view === "top" && visibleByColumn[item.col] === undefined) visibleByColumn[item.col] = item.id;
        if (view === "bottom") visibleByColumn[item.col] = item.id;

        const selected = selectedIds().includes(item.id);
        snapshot(view === "top" || view === "bottom" ? 5 : 4, "visit", `Visit ${nodeValue(nodes, item.id)} at level ${level}, horizontal distance ${item.col}${selected ? " and select it" : ""}`, narration(
          `Visit ${nodeValue(nodes, item.id)} at level ${level} and horizontal distance ${item.col}.${selected ? ` It is selected for the ${view} view.` : ""}`,
          `Level ${level}, horizontal distance ${item.col} par ${nodeValue(nodes, item.id)} visit karo.${selected ? ` Yeh ${viewLabels[view]} view ke liye select hua.` : ""}`,
          `लेवल ${level}, हॉरिज़ॉन्टल डिस्टेंस ${item.col} पर ${nodeValue(nodes, item.id)} विज़िट करो।${selected ? ` यह ${viewLabels[view]} व्यू के लिए चुना गया।` : ""}`,
        ), { level, col: item.col, selectedId: selected ? item.id : null });

        for (const [side, line] of [["left", 6], ["right", 7]]) {
          const child = nodes[item.id][side];
          if (child === null) continue;
          const childLevel = level + 1;
          const childCol = item.col + (side === "left" ? -1 : 1);
          levels[child] = childLevel;
          coordinates[child] = { row: childLevel, col: childCol };
          queue.push({ id: child, level: childLevel, col: childCol });
          childHighlights[child] = side;
          snapshot(line, `enqueue-${side}`, `Enqueue ${side} child ${nodeValue(nodes, child)} at level ${childLevel}, horizontal distance ${childCol}`, narration(
            `Enqueue the ${side} child ${nodeValue(nodes, child)} at level ${childLevel} and horizontal distance ${childCol}.`,
            `${side === "left" ? "Left" : "Right"} child ${nodeValue(nodes, child)} ko level ${childLevel}, horizontal distance ${childCol} par queue mein daalo.`,
            `${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड ${nodeValue(nodes, child)} को लेवल ${childLevel}, हॉरिज़ॉन्टल डिस्टेंस ${childCol} पर क्यू में डालो।`,
          ), { child, level: childLevel, col: childCol });
          delete childHighlights[child];
        }
      }
    }
  } else {
    const visit = (id, level, col) => {
      current = id;
      levels[id] = level;
      coordinates[id] = { row: level, col };
      stack.push(id);
      processed.push(id);
      const isHorizontal = view === "top" || view === "bottom";
      if (visibleByLevel[level] === undefined) visibleByLevel[level] = id;
      snapshot(3, "visit", `Visit ${nodeValue(nodes, id)} at level ${level}, horizontal distance ${col}${visibleByLevel[level] === id ? " and select it" : ""}`, narration(
        `Visit ${nodeValue(nodes, id)} at level ${level}.${visibleByLevel[level] === id ? ` It is the first node at this level and is selected for the ${view} view.` : ""}`,
        `Level ${level} par ${nodeValue(nodes, id)} visit karo.${visibleByLevel[level] === id ? ` Yeh is level ka pehla node hai aur ${viewLabels[view]} view mein select hua.` : ""}`,
        `लेवल ${level} पर ${nodeValue(nodes, id)} विज़िट करो।${visibleByLevel[level] === id ? ` यह इस लेवल का पहला नोड है और ${viewLabels[view]} व्यू में चुना गया।` : ""}`,
      ), { level, col, selectedId: visibleByLevel[level] === id ? id : null, recursion: true, horizontal: isHorizontal });

      const sides = view === "left" ? ["left", "right"] : ["right", "left"];
      for (const side of sides) {
        const child = nodes[id][side];
        if (child === null) continue;
        const childCol = col + (side === "left" ? -1 : 1);
        childHighlights[child] = side;
        snapshot(8, `recurse-${side}`, `Recurse to ${side} child ${nodeValue(nodes, child)}`, narration(
          `Recurse into the ${side} child ${nodeValue(nodes, child)} before the other subtree.`,
          `${side === "left" ? "Left" : "Right"} child ${nodeValue(nodes, child)} ki recursion pehle chalao.`,
          `${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड ${nodeValue(nodes, child)} की रिकर्शन पहले चलाओ।`,
        ), { child, level: level + 1, col: childCol });
        delete childHighlights[child];
        visit(child, level + 1, childCol);
      }
      stack.pop();
      current = stack.length ? stack[stack.length - 1] : null;
      snapshot(8, "return", `Return from node ${nodeValue(nodes, id)}`, narration(
        `Return from node ${nodeValue(nodes, id)} to its parent.`,
        `Node ${nodeValue(nodes, id)} se parent par return karo.`,
        `नोड ${nodeValue(nodes, id)} से पैरेंट पर रिटर्न करो।`,
      ), { returned: id });
    };
    snapshot(2, "dfs-init", `Start ${view} view DFS at root ${nodeValue(nodes, root)}`, narration(
      `Start depth-first search at root ${nodeValue(nodes, root)}. The ${view} view selects the first node reached at each level.`,
      `Root ${nodeValue(nodes, root)} se DFS shuru karo. ${viewLabels[view]} view mein har level par pehle pahunchne wala node select hota hai.`,
      `रूट ${nodeValue(nodes, root)} से डीएफएस शुरू करो। ${viewLabels[view]} व्यू में हर लेवल पर पहले पहुँचने वाला नोड चुना जाता है।`,
    ));
    visit(root, 0, 0);
  }

  current = null;
  const result = resultValues();
  snapshot(9, "order", `Order selected nodes by ${view === "left" || view === "right" ? "level" : "horizontal distance"}`, narration(
    `Order the selected ${view} view nodes by ${view === "left" || view === "right" ? "level from top to bottom" : "horizontal distance from left to right"}.`,
    `Selected ${viewLabels[view]} view nodes ko ${view === "left" || view === "right" ? "top se bottom level" : "left se right horizontal distance"} ke order mein rakho.`,
    `चुने हुए ${viewLabels[view]} व्यू नोड्स को ${view === "left" || view === "right" ? "ऊपर से नीचे लेवल" : "बाएँ से दाएँ हॉरिज़ॉन्टल डिस्टेंस"} के क्रम में रखो।`,
  ), { result });
  snapshot(10, "done", `${viewLabels[view]} view = [${result.join(", ")}]`, narration(
    `The ${view} view is complete: ${result.length ? result.join(", ") : "empty"}.`,
    `${viewLabels[view]} view complete hai: ${result.length ? result.join(", ") : "empty"}.`,
    `${viewLabels[view] === "left" ? "लेफ्ट" : viewLabels[view] === "right" ? "राइट" : viewLabels[view] === "top" ? "टॉप" : "बॉटम"} व्यू पूरा है: ${result.length ? result.join(", ") : "एम्प्टी"}।`,
  ), { result });
  return { nodes, root, result, steps };
}
