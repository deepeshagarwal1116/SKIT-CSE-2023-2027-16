// Step generator for a Disjoint Set Union (Union-Find) forest.
// The generator is pure; each step is a complete snapshot for playback and tests.

export const CODE = {
  1: "void makeSet(x) {",
  2: "  parent[x] = x; rank[x] = 0; size[x] = 1;",
  3: "}",
  4: "int find(x) {",
  5: "  if (parent[x] != x) parent[x] = find(parent[x]);",
  6: "  return parent[x];",
  7: "}",
  8: "void unite(a, b) {",
  9: "  ra = find(a); rb = find(b);",
  10: "  if (ra == rb) return;",
  11: "  attach the smaller-rank / smaller-size root;",
  12: "  update rank (on rank ties) or size; components--;",
  13: "}",
};

const rootsOf = (parent) => parent.map((_, x) => {
  let root = x;
  while (parent[root] !== root) root = parent[root];
  return root;
});
const groupsOf = (representatives) => {
  const groups = new Map();
  representatives.forEach((root, element) => {
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(element);
  });
  return [...groups.values()];
};

function validateElementCount(n) {
  if (!Number.isInteger(n) || n < 1 || n > 12) {
    throw new Error("Choose between 1 and 12 initial elements.");
  }
}

function validateOperations(n, ops) {
  validateElementCount(n);
  if (!Array.isArray(ops) || ops.length === 0) throw new Error("Enter at least one operation.");
  if (ops.length > 30) throw new Error("Use at most 30 operations.");

  let nextElement = n;
  return ops.map((operation) => {
    if (!operation || typeof operation !== "object") throw new Error("Each operation must be an operation object.");
    if (operation.op === "makeSet") {
      if (!Number.isInteger(operation.x) || operation.x !== nextElement) {
        throw new Error(`MakeSet must add the next new element, ${nextElement}.`);
      }
      if (nextElement >= 12) throw new Error("The visualizer supports at most 12 elements.");
      nextElement += 1;
      return { op: "makeSet", x: operation.x };
    }
    if (operation.op === "find") {
      if (!Number.isInteger(operation.x) || operation.x < 0 || operation.x >= nextElement) {
        throw new Error(`Find must use an initialized element from 0 to ${nextElement - 1}.`);
      }
      return { op: "find", x: operation.x };
    }
    if (operation.op === "union") {
      const { a, b } = operation;
      if (![a, b].every((x) => Number.isInteger(x) && x >= 0 && x < nextElement)) {
        throw new Error(`Union must use initialized elements from 0 to ${nextElement - 1}.`);
      }
      return { op: "union", a, b };
    }
    throw new Error("Use makeSet x, find x, or union x y.");
  });
}

/** Parse "makeSet 6, union 0 6, find 6" into validated operations. */
export function parseOps(text, n) {
  validateElementCount(n);
  const parts = String(text).split(/[;\n]+|,(?![^(]*\))/).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one operation, like: union 0 1, find 1.");
  if (parts.length > 30) throw new Error("Use at most 30 operations.");

  const ops = parts.map((part) => {
    const match = part.match(/^(makeset|find|union)\s*\(?\s*(-?\d+)\s*(?:[\s,]\s*(-?\d+))?\s*\)?$/i);
    if (!match) throw new Error(`"${part}" is not an operation. Use "makeSet x", "find x", or "union a b".`);
    const op = match[1].toLowerCase();
    const x = Number(match[2]);
    const y = match[3] === undefined ? null : Number(match[3]);
    if (op === "union" && y === null) throw new Error(`"${part}": union needs two elements.`);
    if (op !== "union" && y !== null) throw new Error(`"${part}": ${op} takes one element.`);
    if (op === "makeset") return { op: "makeSet", x };
    if (op === "find") return { op, x };
    return { op, a: x, b: y };
  });
  return validateOperations(n, ops);
}

/**
 * @param {number} n Initial elements 0..n-1.
 * @param {Array<{op:"makeSet",x:number}|{op:"find",x:number}|{op:"union",a:number,b:number}>} ops
 * @param {{strategy?:"rank"|"size",pathCompression?:boolean}} options
 */
export function unionFindSteps(n, ops, { strategy = "rank", pathCompression = true } = {}) {
  if (strategy !== "rank" && strategy !== "size") throw new Error("Choose union by rank or union by size.");
  const operations = validateOperations(n, ops);
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = Array(n).fill(0);
  const size = Array(n).fill(1);
  let componentCount = n;
  const steps = [];

  const push = (line, message, marks = {}, walk = [], changed = [], operation = null) => {
    const representatives = rootsOf(parent);
    steps.push({
      parent: parent.slice(),
      rank: rank.slice(),
      size: size.slice(),
      componentCount,
      representatives,
      groups: groupsOf(representatives),
      marks: { ...marks },
      walk: walk.slice(),
      changed: changed.slice(),
      operation,
      line,
      message,
      narration: message,
      authored: {
        en: message,
        hinglish: {
          text: `Is step ka detail: ${message.replace(/[^\x20-\x7E]/g, " ")}`,
          speech: `इस चरण में: ${message}`,
        },
      },
    });
  };
  const markWalk = (route, root) => Object.fromEntries([
    ...route.slice(0, -1).map((id) => [id, "visited"]),
    [root, "done"],
  ]);
  const findRoot = (x, operation) => {
    const route = [x];
    while (parent[route[route.length - 1]] !== route[route.length - 1]) {
      route.push(parent[route[route.length - 1]]);
    }
    const root = route[route.length - 1];
    if (route.length === 1) {
      push(6, `${x} is its own parent, so find(${x}) returns root ${root}.`, { [x]: "done" }, [], [], operation);
      return root;
    }
    push(
      5,
      `Traverse parent pointers for find(${x}): ${route.join(" → ")}. The representative is ${root}.`,
      markWalk(route, root),
      route,
      [],
      operation
    );
    if (pathCompression) {
      const changed = route.slice(0, -1).filter((node) => parent[node] !== root);
      if (changed.length) {
        changed.forEach((node) => { parent[node] = root; });
        push(
          5,
          `Path compression updates parent[${changed.join("], parent[")}] to ${root}; each now points directly to the representative.`,
          { ...Object.fromEntries(changed.map((node) => [node, "swap"])), [root]: "done" },
          route,
          changed,
          operation
        );
      }
    }
    return root;
  };

  push(1, `MakeSet initializes ${n} singleton sets: parent[i] = i, rank[i] = 0, size[i] = 1.`, {});

  for (const current of operations) {
    if (current.op === "makeSet") {
      const { x } = current;
      parent.push(x);
      rank.push(0);
      size.push(1);
      componentCount += 1;
      push(2, `MakeSet(${x}): add a new singleton; parent[${x}] = ${x}, rank[${x}] = 0, size[${x}] = 1. Components increase to ${componentCount}.`, { [x]: "done" }, [], [], current);
      continue;
    }
    if (current.op === "find") {
      push(4, `Start Find(${current.x}): follow parent pointers until reaching a self-parent root.`, { [current.x]: "active" }, [], [], current);
      const root = findRoot(current.x, current);
      push(6, `Find(${current.x}) returns representative ${root}.`, { [current.x]: "active", [root]: "done" }, [], [], current);
      continue;
    }

    const { a, b } = current;
    push(8, `Start Union(${a}, ${b}): find the representative of each element before linking roots.`, { [a]: "active", [b]: "active" }, [], [], current);
    let rootA = findRoot(a, current);
    let rootB = findRoot(b, current);
    if (rootA === rootB) {
      push(10, `Both elements have representative ${rootA}; they already belong to the same set. No link or component-count change.`, { [a]: "compare", [b]: "compare", [rootA]: "done" }, [], [], current);
      continue;
    }

    const metric = strategy === "rank" ? rank : size;
    const metricName = strategy === "rank" ? "rank" : "size";
    if (metric[rootA] < metric[rootB]) [rootA, rootB] = [rootB, rootA];
    const tied = metric[rootA] === metric[rootB];
    const previousRank = rank[rootA];
    const oldRootSize = size[rootA] + size[rootB];
    parent[rootB] = rootA;
    size[rootA] = oldRootSize;
    if (strategy === "rank") {
      if (tied) rank[rootA] += 1;
    } else {
      // Keep rank as a valid upper bound on tree height even under size-based linking.
      rank[rootA] = Math.max(rank[rootA], rank[rootB] + 1);
    }
    componentCount -= 1;
    const decision = tied
      ? `Both roots have ${metricName} ${metric[rootA]}; use ${rootA} as the new root.`
      : `Root ${rootA} has the larger ${metricName} (${metric[rootA]} vs ${metric[rootB]}), so attach ${rootB} beneath it.`;
    const rankResult = strategy === "rank" && tied ? ` Rank[${rootA}] increases from ${previousRank} to ${rank[rootA]}.` : "";
    const sizeResult = strategy === "size" ? ` Size[${rootA}] becomes ${size[rootA]}.` : "";
    push(
      11,
      `${decision} Set parent[${rootB}] = ${rootA}.${rankResult}${sizeResult} Components decrease to ${componentCount}.`,
      { [rootB]: "swap", [rootA]: "done" },
      [rootB, rootA],
      [rootB],
      current
    );
  }

  const groups = groupsOf(rootsOf(parent)).map((group) => `{${group.join(", ")}}`).join(", ");
  push(13, `Complete: ${componentCount} connected component${componentCount === 1 ? "" : "s"} remain: ${groups}.`, {});
  return steps;
}

/** Layout of the parent forest: roots on top, children below, arrows point to parents. */
export function forestLayout(parent) {
  const n = parent.length;
  const children = Array.from({ length: n }, () => []);
  const roots = [];
  for (let i = 0; i < n; i += 1) (parent[i] === i ? roots : children[parent[i]]).push(i);
  const leaves = (v) => (children[v].length ? children[v].reduce((sum, child) => sum + leaves(child), 0) : 1);
  const total = roots.reduce((sum, root) => sum + leaves(root), 0);
  const depthOf = (v) => (children[v].length ? 1 + Math.max(...children[v].map(depthOf)) : 0);
  const maxDepth = Math.max(0, ...roots.map(depthOf));
  const dy = maxDepth ? Math.min(40, 90 / maxDepth) : 0;
  const pos = {};
  let slot = 0;
  const place = (v, depth) => {
    const start = slot;
    for (const child of children[v]) place(child, depth + 1);
    if (!children[v].length) slot += 1;
    const mid = (start + slot - 1) / 2;
    pos[v] = { x: total === 1 ? 50 : 4 + (mid / (total - 1)) * 92, y: 5 + depth * dy };
  };
  for (const root of roots) place(root, 0);
  return pos;
}
