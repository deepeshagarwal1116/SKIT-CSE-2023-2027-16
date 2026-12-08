// Step generator for the Union-Find (Disjoint Set) visualizer (GraphView forest + ArrayBoxes).
// Pure: no React.
// Union by rank keeps the trees short; path compression points every node on a find path
// straight at the root. Together each operation is almost O(1) (inverse Ackermann).

export const CODE = {
  1: "int find(int x) {",
  2: "  if (parent[x] != x) parent[x] = find(parent[x]);  // path compression",
  3: "  return parent[x];",
  4: "}",
  5: "void unite(int a, int b) {",
  6: "  int ra = find(a), rb = find(b);",
  7: "  if (ra == rb) return;  // already in the same set",
  8: "  if (rank[ra] < rank[rb]) swap(ra, rb);",
  9: "  parent[rb] = ra;  // shorter tree goes under the taller one",
  10: "  if (rank[ra] == rank[rb]) rank[ra]++;",
  11: "}",
};

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const list = (items) => items.join(", ");
const path = (ids) => ids.join(" to ");
const pathDev = (ids) => ids.join(" से ");

const SAY = {
  start: ({ n }) =>
    t(
      `Start with ${n} elements, 0 to ${n - 1}, each in its own set: every element is its own parent, a root. Arrows point from a child to its parent.`,
      `${n} elements se shuru karo, 0 se ${n - 1} tak, har ek apne alag set mein: har element khud ka parent hai, yaani root. Arrows child se uske parent ki taraf hain.`,
      `${n} एलिमेंट्स से शुरू करो, 0 से ${n - 1} तक, हर एक अपने अलग सेट में: हर एलिमेंट खुद का पैरेंट है, यानी रूट। एरोज़ चाइल्ड से उसके पैरेंट की तरफ़ हैं।`
    ),
  unionStart: ({ a, b }) =>
    t(
      `union(${a}, ${b}): first find the root of each element's set.`,
      `union(${a}, ${b}): pehle dono elements ke set ka root dhoondho.`,
      `union(${a}, ${b}): पहले दोनों एलिमेंट्स के सेट का रूट ढूंढो।`
    ),
  findStart: ({ x }) =>
    t(
      `find(${x}): follow parent arrows from ${x} up to the root of its set.`,
      `find(${x}): ${x} se parent arrows follow karte hue uske set ke root tak jao.`,
      `find(${x}): ${x} से पैरेंट एरोज़ फ़ॉलो करते हुए उसके सेट के रूट तक जाओ।`
    ),
  rootSelf: ({ x }) =>
    t(
      `${x} is its own parent, so ${x} is the root.`,
      `${x} khud ka parent hai, isliye ${x} hi root hai.`,
      `${x} खुद का पैरेंट है, इसलिए ${x} ही रूट है।`
    ),
  walked: ({ ids, root }) =>
    t(
      `Follow the parents: ${path(ids)}. The root is ${root}.`,
      `Parents follow karo: ${path(ids)}. Root ${root} hai.`,
      `पैरेंट्स फ़ॉलो करो: ${pathDev(ids)}। रूट ${root} है।`
    ),
  compress: ({ moved, root }) =>
    t(
      `Path compression: point ${list(moved)} straight at the root ${root}. The next find on any of them takes one step.`,
      `Path compression: ${list(moved)} ko seedha root ${root} ki taraf point karo. Inmein se kisi par agla find ek hi step lega.`,
      `पाथ कम्प्रेशन: ${list(moved)} को सीधा रूट ${root} की तरफ़ पॉइंट करो। इनमें से किसी पर अगला फ़ाइंड एक ही स्टेप लेगा।`
    ),
  same: ({ a, b, root }) =>
    t(
      `Both roots are ${root}: ${a} and ${b} are already in the same set, so nothing changes.`,
      `Dono ka root ${root} hai: ${a} aur ${b} pehle se ek hi set mein hain, isliye kuch nahi badalta.`,
      `दोनों का रूट ${root} है: ${a} और ${b} पहले से एक ही सेट में हैं, इसलिए कुछ नहीं बदलता।`
    ),
  attach: ({ child, root, rc, rr }) =>
    t(
      `Roots ${root} (rank ${rr}) and ${child} (rank ${rc}) differ. Attach the root with the smaller rank, ${child}, under ${root}. The tree's height does not grow.`,
      `Roots ${root} (rank ${rr}) aur ${child} (rank ${rc}) alag hain. Chhote rank wale root ${child} ko ${root} ke neeche jodo. Tree ki height nahi badhti.`,
      `रूट्स ${root} (रैंक ${rr}) और ${child} (रैंक ${rc}) अलग हैं। छोटे रैंक वाले रूट ${child} को ${root} के नीचे जोड़ो। ट्री की हाइट नहीं बढ़ती।`
    ),
  attachEqual: ({ child, root, r }) =>
    t(
      `Roots ${root} and ${child} both have rank ${r}. Attach ${child} under ${root} and raise ${root}'s rank to ${r + 1}, because its tree just got one level taller.`,
      `Roots ${root} aur ${child} dono ka rank ${r} hai. ${child} ko ${root} ke neeche jodo aur ${root} ka rank ${r + 1} karo, kyunki uska tree ek level ooncha ho gaya.`,
      `रूट्स ${root} और ${child} दोनों का रैंक ${r} है। ${child} को ${root} के नीचे जोड़ो और ${root} का रैंक ${r + 1} करो, क्योंकि उसका ट्री एक लेवल ऊँचा हो गया।`
    ),
  findDone: ({ x, root }) =>
    t(
      `find(${x}) returns ${root}. Two elements are in the same set exactly when their finds return the same root.`,
      `find(${x}) ${root} return karta hai. Do elements tabhi ek set mein hote hain jab unke find same root return karein.`,
      `find(${x}) ${root} रिटर्न करता है। दो एलिमेंट्स तभी एक सेट में होते हैं जब उनके फ़ाइंड सेम रूट रिटर्न करें।`
    ),
  done: ({ sets }) =>
    t(
      `Done. The sets are: ${sets}. With union by rank and path compression, each operation takes almost constant time.`,
      `Ho gaya. Sets yeh hain: ${sets}. Union by rank aur path compression ke saath har operation lagbhag constant time leta hai.`,
      `हो गया। सेट्स ये हैं: ${sets}। यूनियन बाय रैंक और पाथ कम्प्रेशन के साथ हर ऑपरेशन लगभग कॉन्स्टेंट टाइम लेता है।`
    ),
};

/** Parse "union 0 1, union 2 3, find 3" into operations; throws a readable error. */
export function parseOps(text, n) {
  // Split on commas, semicolons and new lines, but not on the comma inside "union(2,3)".
  const parts = String(text).split(/[;\n]+|,(?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one operation, like: union 0 1, find 1.");
  if (parts.length > 10) throw new Error("Use at most 10 operations.");
  return parts.map((part) => {
    const m = part.match(/^(union|find)\s*\(?\s*(\d+)\s*(?:[\s,]\s*(\d+))?\s*\)?$/i);
    if (!m) throw new Error(`"${part}" is not an operation. Use "union a b" or "find x".`);
    const op = m[1].toLowerCase();
    const a = Number(m[2]);
    const b = m[3] === undefined ? null : Number(m[3]);
    if (op === "union" && b === null) throw new Error(`"${part}": union needs two elements.`);
    if (op === "find" && b !== null) throw new Error(`"${part}": find takes one element.`);
    for (const x of [a, b]) if (x !== null && x >= n) throw new Error(`"${part}": elements go from 0 to ${n - 1}.`);
    return op === "union" ? { op, a, b } : { op, x: a };
  });
}

/**
 * @param {number} n  number of elements (0..n-1)
 * @param {{op:"union",a:number,b:number}|{op:"find",x:number}} ops
 * @returns steps: { parent, rank, marks, walk, line, message, narration, authored }
 *   marks  { [element]: state name } ; walk  elements on the current find path (for edges)
 */
export function unionFindSteps(n, ops) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = Array(n).fill(0);
  const steps = [];

  const push = (line, message, { en, ...authored }, marks = {}, walk = []) =>
    steps.push({ parent: parent.slice(), rank: rank.slice(), marks, walk, line, message, narration: en, authored });
  const visited = (ids) => Object.fromEntries(ids.map((id) => [id, "visited"]));

  // Find with steps: walk up, then compress.
  const find = (x) => {
    const route = [x];
    while (parent[route.at(-1)] !== route.at(-1)) route.push(parent[route.at(-1)]);
    const root = route.at(-1);
    if (route.length === 1) {
      push(3, `find(${x}) = ${x}`, SAY.rootSelf({ x }), { [x]: "done" });
      return root;
    }
    push(2, `find(${x}): ${route.join(" → ")}`, SAY.walked({ ids: route, root }), { ...visited(route.slice(0, -1)), [root]: "done" }, route);
    const moved = route.slice(0, -2).filter((id) => parent[id] !== root);
    if (moved.length) {
      for (const id of moved) parent[id] = root;
      push(2, `compress: ${moved.join(", ")} → ${root}`, SAY.compress({ moved, root }), { ...visited(moved), [root]: "done" });
    }
    return root;
  };

  push(5, `${n} singleton sets`, SAY.start({ n }));

  for (const o of ops) {
    if (o.op === "find") {
      push(1, `find(${o.x})`, SAY.findStart({ x: o.x }), { [o.x]: "active" });
      const root = find(o.x);
      push(3, `find(${o.x}) = ${root}`, SAY.findDone({ x: o.x, root }), { [o.x]: "active", [root]: "done" });
      continue;
    }
    const { a, b } = o;
    push(6, `union(${a}, ${b})`, SAY.unionStart({ a, b }), { [a]: "active", [b]: "active" });
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) {
      push(7, `same root ${ra}`, SAY.same({ a, b, root: ra }), { [a]: "compare", [b]: "compare", [ra]: "done" });
      continue;
    }
    if (rank[ra] < rank[rb]) [ra, rb] = [rb, ra];
    const equal = rank[ra] === rank[rb];
    const before = { rr: rank[ra], rc: rank[rb] };
    parent[rb] = ra;
    if (equal) {
      rank[ra] += 1;
      push(10, `parent[${rb}] = ${ra}, rank[${ra}] = ${rank[ra]}`, SAY.attachEqual({ child: rb, root: ra, r: before.rr }), { [rb]: "swap", [ra]: "done" }, [rb, ra]);
    } else {
      push(9, `parent[${rb}] = ${ra}`, SAY.attach({ child: rb, root: ra, rc: before.rc, rr: before.rr }), { [rb]: "swap", [ra]: "done" }, [rb, ra]);
    }
  }

  const groups = {};
  for (let i = 0; i < n; i += 1) {
    let r = i;
    while (parent[r] !== r) r = parent[r];
    (groups[r] ??= []).push(i);
  }
  const sets = Object.values(groups).map((g) => `{${g.join(", ")}}`).join(", ");
  push(11, `sets: ${sets}`, SAY.done({ sets }));
  return steps;
}

/** Layout of the parent forest on GraphView's 0–100 grid: roots on top, children below. */
export function forestLayout(parent) {
  const n = parent.length;
  const children = Array.from({ length: n }, () => []);
  const roots = [];
  for (let i = 0; i < n; i += 1) (parent[i] === i ? roots : children[parent[i]]).push(i);
  const leaves = (v) => (children[v].length ? children[v].reduce((s, c) => s + leaves(c), 0) : 1);
  const total = roots.reduce((s, r) => s + leaves(r), 0);
  const depthOf = (v) => (children[v].length ? 1 + Math.max(...children[v].map(depthOf)) : 0);
  const maxDepth = Math.max(0, ...roots.map(depthOf));
  const dy = maxDepth ? Math.min(40, 90 / maxDepth) : 0;
  const pos = {};
  let slot = 0;
  const place = (v, depth) => {
    const start = slot;
    for (const c of children[v]) place(c, depth + 1);
    if (!children[v].length) slot += 1;
    const mid = (start + slot - 1) / 2;
    pos[v] = { x: total === 1 ? 50 : 4 + (mid / (total - 1)) * 92, y: 5 + depth * dy };
  };
  for (const r of roots) place(r, 0);
  return pos;
}
