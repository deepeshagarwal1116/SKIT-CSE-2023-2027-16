// Step generator for the Kruskal's MST visualizer (GraphView + sorted edge list).
// Pure: no React.
// Sort the edges by weight, then take each one unless its two ends are already connected
// (Union-Find tells us in almost O(1)). Stops as soon as the tree has V - 1 edges.

export const CODE = {
  1: "sort(edges by weight);",
  2: "for (v : vertices) parent[v] = v;  // every vertex its own set",
  3: "mst = []; total = 0;",
  4: "for ((u, v, w) : edges) {",
  5: "  if (find(u) == find(v)) continue;  // would close a cycle",
  6: "  union(u, v);",
  7: "  mst.push((u, v, w)); total += w;",
  8: "  if (mst.size() == V - 1) break;  // tree is complete",
  9: "}",
  10: "return (mst, total);",
};

/** Undirected weighted example graphs. Coordinates use GraphView's 0–100 grid. */
export const GRAPHS = {
  classic: {
    label: "7 cities (one MST)",
    nodes: [
      { id: "A", x: 8, y: 15 },
      { id: "B", x: 50, y: 8 },
      { id: "C", x: 92, y: 15 },
      { id: "D", x: 22, y: 55 },
      { id: "E", x: 64, y: 50 },
      { id: "F", x: 34, y: 92 },
      { id: "G", x: 86, y: 88 },
    ],
    edges: [
      { from: "A", to: "B", weight: 7 },
      { from: "A", to: "D", weight: 5 },
      { from: "B", to: "C", weight: 8 },
      { from: "B", to: "D", weight: 9 },
      { from: "B", to: "E", weight: 7 },
      { from: "C", to: "E", weight: 5 },
      { from: "D", to: "E", weight: 15 },
      { from: "D", to: "F", weight: 6 },
      { from: "E", to: "F", weight: 8 },
      { from: "E", to: "G", weight: 9 },
      { from: "F", to: "G", weight: 11 },
    ],
  },
  early: {
    label: "Stops early once V - 1 edges are in",
    nodes: [
      { id: "A", x: 10, y: 50 },
      { id: "B", x: 40, y: 12 },
      { id: "C", x: 40, y: 88 },
      { id: "D", x: 72, y: 20 },
      { id: "E", x: 90, y: 80 },
    ],
    edges: [
      { from: "A", to: "B", weight: 2 },
      { from: "A", to: "C", weight: 3 },
      { from: "B", to: "C", weight: 1 },
      { from: "B", to: "D", weight: 4 },
      { from: "C", to: "D", weight: 5 },
      { from: "C", to: "E", weight: 6 },
      { from: "D", to: "E", weight: 7 },
    ],
  },
  forest: {
    label: "Disconnected graph (spanning forest)",
    nodes: [
      { id: "A", x: 10, y: 20 },
      { id: "B", x: 36, y: 80 },
      { id: "C", x: 10, y: 80 },
      { id: "D", x: 64, y: 20 },
      { id: "E", x: 90, y: 20 },
      { id: "F", x: 77, y: 80 },
    ],
    edges: [
      { from: "A", to: "B", weight: 3 },
      { from: "A", to: "C", weight: 2 },
      { from: "B", to: "C", weight: 1 },
      { from: "D", to: "E", weight: 4 },
      { from: "D", to: "F", weight: 5 },
      { from: "E", to: "F", weight: 2 },
    ],
  },
};

export const edgeKey = (e) => (e.from < e.to ? `${e.from}-${e.to}` : `${e.to}-${e.from}`);
const name = (e) => `${e.from}–${e.to}`;
const nameDev = (e) => `${e.from} से ${e.to}`;

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });

const SAY = {
  start: ({ v, e }) =>
    t(
      `A connected, weighted, undirected graph with ${v} vertices and ${e} edges. A minimum spanning tree joins all the vertices with ${v - 1} edges of the smallest possible total weight.`,
      `${v} vertices aur ${e} edges wala weighted undirected graph. Minimum spanning tree saare vertices ko ${v - 1} edges se jodta hai, sabse kam total weight ke saath.`,
      `${v} वर्टिसेज़ और ${e} एजेज़ वाला वेटेड अनडायरेक्टेड ग्राफ़। मिनिमम स्पैनिंग ट्री सारे वर्टिसेज़ को ${v - 1} एजेज़ से जोड़ता है, सबसे कम टोटल वेट के साथ।`
    ),
  sorted: ({ list }) =>
    t(
      `Sort the edges from lightest to heaviest: ${list}. Kruskal's algorithm is greedy: it always tries the cheapest edge left.`,
      `Edges ko halke se bhaari tak sort karo: ${list}. Kruskal greedy hai: hamesha sabse sasta bacha hua edge try karta hai.`,
      `एजेज़ को हल्के से भारी तक सॉर्ट करो: ${list}। क्रुस्कल ग्रीडी है: हमेशा सबसे सस्ता बचा हुआ एज ट्राई करता है।`
    ),
  init: () =>
    t(
      "Put every vertex in its own set, using Union-Find. The tree starts empty with total weight 0.",
      "Union-Find se har vertex ko uske apne set mein rakho. Tree khaali hai aur total weight 0 hai.",
      "यूनियन-फ़ाइंड से हर वर्टेक्स को उसके अपने सेट में रखो। ट्री ख़ाली है और टोटल वेट 0 है।"
    ),
  consider: ({ e, ru, rv }) =>
    t(
      `Next cheapest edge: ${name(e)}, weight ${e.weight}. find(${e.from}) is ${ru} and find(${e.to}) is ${rv}.`,
      `Agla sabse sasta edge: ${e.from}-${e.to}, weight ${e.weight}. find(${e.from}) ${ru} hai aur find(${e.to}) ${rv} hai.`,
      `अगला सबसे सस्ता एज: ${nameDev(e)}, वेट ${e.weight}। find(${e.from}) ${ru} है और find(${e.to}) ${rv} है।`
    ),
  reject: ({ e, root }) =>
    t(
      `Both ends already have root ${root}: ${e.from} and ${e.to} are connected, so ${name(e)} would close a cycle. Skip it.`,
      `Dono siron ka root ${root} hai: ${e.from} aur ${e.to} pehle se jude hain, isliye ${e.from}-${e.to} cycle bana dega. Ise chhod do.`,
      `दोनों सिरों का रूट ${root} है: ${e.from} और ${e.to} पहले से जुड़े हैं, इसलिए ${nameDev(e)} वाला एज साइकिल बना देगा। इसे छोड़ दो।`
    ),
  accept: ({ e, total, count, need }) =>
    t(
      `Different roots, so no cycle. Take ${name(e)} and union the two sets. Tree: ${count} of ${need} edges, total weight ${total}.`,
      `Roots alag hain, isliye cycle nahi banegi. ${e.from}-${e.to} le lo aur dono sets ko union karo. Tree: ${need} mein se ${count} edges, total weight ${total}.`,
      `रूट्स अलग हैं, इसलिए साइकिल नहीं बनेगी। ${nameDev(e)} वाला एज ले लो और दोनों सेट्स को यूनियन करो। ट्री: ${need} में से ${count} एजेज़, टोटल वेट ${total}।`
    ),
  complete: ({ need, left }) =>
    t(
      `The tree has ${need} edges, one less than the number of vertices, so it is complete. The ${left} remaining edges are never checked.`,
      `Tree mein ${need} edges ho gaye, vertices se ek kam, isliye tree poora hai. Baaki ${left} edges check hi nahi hote.`,
      `ट्री में ${need} एजेज़ हो गए, वर्टिसेज़ से एक कम, इसलिए ट्री पूरा है। बाक़ी ${left} एजेज़ चेक ही नहीं होते।`
    ),
  done: ({ total, list }) =>
    t(
      `Done. The minimum spanning tree uses ${list}, total weight ${total}. Time: O(E log E) for the sort, plus almost O(1) per Union-Find operation.`,
      `Ho gaya. Minimum spanning tree mein ${list} hain, total weight ${total}. Time: sort ke liye O(E log E), aur har Union-Find operation lagbhag O(1).`,
      `हो गया। मिनिमम स्पैनिंग ट्री में ${list} हैं, टोटल वेट ${total}। टाइम: सॉर्ट के लिए O(E log E), और हर यूनियन-फ़ाइंड ऑपरेशन लगभग O(1)।`
    ),
  forest: ({ total, count, need, parts }) =>
    t(
      `All edges are checked, but the tree has only ${count} of ${need} edges: the graph is disconnected. The result is a minimum spanning forest of ${parts} trees, total weight ${total}.`,
      `Saare edges check ho gaye, par tree mein ${need} mein se sirf ${count} edges hain: graph disconnected hai. Result ${parts} trees ka minimum spanning forest hai, total weight ${total}.`,
      `सारे एजेज़ चेक हो गए, पर ट्री में ${need} में से सिर्फ़ ${count} एजेज़ हैं: ग्राफ़ डिसकनेक्टेड है। रिज़ल्ट ${parts} ट्रीज़ का मिनिमम स्पैनिंग फ़ॉरेस्ट है, टोटल वेट ${total}।`
    ),
};

/** Edges in Kruskal's order: by weight, ties by the edge's name (A–B before A–C). */
export function sortEdges(edges) {
  return edges
    .map((e) => (e.from < e.to ? { ...e } : { from: e.to, to: e.from, weight: e.weight }))
    .sort((a, b) => a.weight - b.weight || edgeKey(a).localeCompare(edgeKey(b)));
}

/** Parse "A-B 4, B-C 2" into a graph laid out on a circle; throws a readable error. */
export function parseEdges(text) {
  const parts = String(text).split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) throw new Error("Enter at least two edges, like: A-B 4, B-C 2.");
  if (parts.length > 12) throw new Error("Use at most 12 edges.");
  const seen = new Set();
  const edges = parts.map((part) => {
    const m = part.match(/^([A-Ha-h])\s*[-–]\s*([A-Ha-h])\s+(\d{1,2})$/);
    if (!m) throw new Error(`"${part}" is not an edge. Write it like A-B 4 (vertices A to H, weight 0 to 99).`);
    const [from, to] = [m[1].toUpperCase(), m[2].toUpperCase()];
    if (from === to) throw new Error(`"${part}": an edge must join two different vertices.`);
    const e = { from, to, weight: Number(m[3]) };
    if (seen.has(edgeKey(e))) throw new Error(`"${part}": the edge ${edgeKey(e)} is listed twice.`);
    seen.add(edgeKey(e));
    return e;
  });
  const ids = [...new Set(edges.flatMap((e) => [e.from, e.to]))].sort();
  const nodes = ids.map((id, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / ids.length;
    return { id, x: Math.round(50 + 42 * Math.cos(angle)), y: Math.round(50 + 42 * Math.sin(angle)) };
  });
  return { label: "My own edges", nodes, edges };
}

/**
 * @param {{nodes:{id:string}[], edges:{from:string,to:string,weight:number}[]}} graph
 * @returns steps: { sorted, status, current, roots, total, count, line, message, narration, authored }
 *   sorted  edges in Kruskal's order ; status { [edgeKey]: "mst" | "rejected" }
 *   current edgeKey being checked or null ; roots { [vertex]: its set's root }
 */
export function kruskalSteps(graph) {
  const ids = graph.nodes.map((n) => n.id);
  const need = ids.length - 1;
  const parent = Object.fromEntries(ids.map((id) => [id, id]));
  const rank = Object.fromEntries(ids.map((id) => [id, 0]));
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const union = (a, b) => {
    let [ra, rb] = [find(a), find(b)];
    if (rank[ra] < rank[rb] || (rank[ra] === rank[rb] && rb < ra)) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    if (rank[ra] === rank[rb]) rank[ra] += 1;
  };

  const sorted = sortEdges(graph.edges);
  const status = {};
  const mst = [];
  let total = 0;
  let sortedShown = false;
  const steps = [];
  const push = (line, message, { en, ...authored }, current = null) =>
    steps.push({
      sorted: sortedShown ? sorted : graph.edges,
      status: { ...status },
      current,
      roots: Object.fromEntries(ids.map((id) => [id, find(id)])),
      total,
      count: mst.length,
      line,
      message,
      narration: en,
      authored,
    });

  push(1, `${ids.length} vertices, ${sorted.length} edges`, SAY.start({ v: ids.length, e: sorted.length }));
  sortedShown = true;
  const list = sorted.map((e) => `${e.from}-${e.to} (${e.weight})`).join(", ");
  push(1, "edges sorted by weight", SAY.sorted({ list }));
  push(2, "every vertex in its own set", SAY.init());

  let i = 0;
  for (; i < sorted.length && mst.length < need; i += 1) {
    const e = sorted[i];
    const key = edgeKey(e);
    const [ru, rv] = [find(e.from), find(e.to)];
    push(4, `edge ${e.from}-${e.to} (${e.weight}): find = ${ru}, ${rv}`, SAY.consider({ e, ru, rv }), key);
    if (ru === rv) {
      status[key] = "rejected";
      push(5, `skip ${e.from}-${e.to}: cycle`, SAY.reject({ e, root: ru }), key);
      continue;
    }
    union(e.from, e.to);
    status[key] = "mst";
    mst.push(e);
    total += e.weight;
    push(7, `take ${e.from}-${e.to}, total ${total}`, SAY.accept({ e, total, count: mst.length, need }), key);
  }

  const mstList = mst.map((e) => `${e.from}-${e.to}`).join(", ");
  if (mst.length === need) {
    if (i < sorted.length) push(8, `tree complete, ${sorted.length - i} edges unchecked`, SAY.complete({ need, left: sorted.length - i }));
    push(10, `MST weight ${total}`, SAY.done({ total, list: mstList }));
  } else {
    const parts = new Set(ids.map(find)).size;
    push(10, `spanning forest of ${parts} trees, weight ${total}`, SAY.forest({ total, count: mst.length, need, parts }));
  }
  return steps;
}
