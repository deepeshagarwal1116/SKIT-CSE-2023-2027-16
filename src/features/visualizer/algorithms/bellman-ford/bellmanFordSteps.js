// Step generator for the Bellman-Ford visualizer (GraphView + GridTable of rounds). Pure: no React.
// Relax every edge, V - 1 times. After round k every shortest path of at most k edges is known,
// so V - 1 rounds are enough. If an edge can still be relaxed after that, there is a negative cycle.
// Two shortcuts: stop after a round without updates, and skip edges whose start is unreached.

import { fmt } from "../floyd-warshall/floydSteps.js";

export const CODE = {
  1: "dist[source] = 0;  all other dist = INF;",
  2: "for (round = 1; round <= V - 1; round++) {",
  3: "  for (edge u→v with weight w) {",
  4: "    if (dist[u] != INF && dist[u] + w < dist[v])",
  5: "      { dist[v] = dist[u] + w;  parent[v] = u; }",
  6: "  }  if (no update in this round) break;",
  7: "}",
  8: "for (edge u→v)  if (dist[u] + w < dist[v]) → negative cycle;",
};

// Placed so that no edge runs through the distance written under a vertex.
const NODES = [
  { id: "A", x: 0, y: 60 },
  { id: "B", x: 66, y: 10 },
  { id: "C", x: 30, y: 10 },
  { id: "D", x: 97, y: 60 },
  { id: "E", x: 50, y: 92 },
];

/** Directed example graphs. The order of `edges` is the order in which they are relaxed. */
export const GRAPHS = {
  slow: {
    label: "Bad edge order (needs every round)",
    nodes: NODES,
    edges: [
      { from: "D", to: "E", weight: 2 },
      { from: "B", to: "D", weight: 4 },
      { from: "C", to: "B", weight: -2 },
      { from: "C", to: "D", weight: 6 },
      { from: "A", to: "B", weight: 5 },
      { from: "A", to: "C", weight: 3 },
    ],
  },
  fast: {
    label: "Same graph, good edge order (stops early)",
    nodes: NODES,
    edges: [
      { from: "A", to: "C", weight: 3 },
      { from: "A", to: "B", weight: 5 },
      { from: "C", to: "B", weight: -2 },
      { from: "C", to: "D", weight: 6 },
      { from: "B", to: "D", weight: 4 },
      { from: "D", to: "E", weight: 2 },
    ],
  },
  cycle: {
    label: "A negative cycle",
    nodes: NODES,
    edges: [
      { from: "A", to: "B", weight: 2 },
      { from: "B", to: "C", weight: 3 },
      { from: "C", to: "D", weight: -4 },
      { from: "D", to: "B", weight: -1 },
      { from: "D", to: "E", weight: 5 },
    ],
  },
};

const fmtA = (v) => (v === Infinity ? "INF" : String(v));
const signed = (w) => (w < 0 ? `(${w})` : String(w));
const t = (en, text, speech) => ({ en, hinglish: { text, speech } });

const SAY = {
  start: ({ s, v, e }) =>
    t(
      `Find the shortest distance from ${s} to every vertex. Set dist[${s}] to 0 and all others to infinity. With ${v} vertices, a shortest path has at most ${v - 1} edges, so at most ${v - 1} rounds over the ${e} edges are needed.`,
      `${s} se har vertex tak ki shortest distance nikalni hai. dist[${s}] ko 0 aur baaki sab ko infinity rakho. ${v} vertices hain, to shortest path mein zyada se zyada ${v - 1} edges honge, isliye ${e} edges par zyada se zyada ${v - 1} rounds chahiye.`,
      `${s} से हर वर्टेक्स तक की शॉर्टेस्ट डिस्टेंस निकालनी है। dist[${s}] को 0 और बाक़ी सब को इन्फ़िनिटी रखो। ${v} वर्टिसेज़ हैं, तो शॉर्टेस्ट पाथ में ज़्यादा से ज़्यादा ${v - 1} एजेज़ होंगे, इसलिए ${e} एजेज़ पर ज़्यादा से ज़्यादा ${v - 1} राउंड्स चाहिए।`
    ),
  round: ({ round, last }) =>
    t(
      `Round ${round} of ${last}: go through every edge once. When this round ends, every shortest path that uses at most ${round} edge${round === 1 ? "" : "s"} is correct.`,
      `Round ${round} of ${last}: har edge ko ek baar dekho. Is round ke baad, zyada se zyada ${round} edge wale saare shortest paths sahi honge.`,
      `राउंड ${round} ऑफ़ ${last}: हर एज को एक बार देखो। इस राउंड के बाद, ज़्यादा से ज़्यादा ${round} एज वाले सारे शॉर्टेस्ट पाथ्स सही होंगे।`
    ),
  skip: ({ u, v }) =>
    t(
      `Edge ${u} to ${v}: ${u} has not been reached yet, its distance is infinity. This edge cannot help now, so skip it.`,
      `Edge ${u} se ${v}: ${u} tak abhi pahunche hi nahi, uski distance infinity hai. Yeh edge abhi kaam ka nahi, chhod do.`,
      `एज ${u} से ${v}: ${u} तक अभी पहुँचे ही नहीं, उसकी डिस्टेंस इन्फ़िनिटी है। ये एज अभी काम का नहीं, छोड़ दो।`
    ),
  keep: ({ u, v, du, w, old }) =>
    t(
      `Edge ${u} to ${v}: ${du} + ${signed(w)} = ${du + w}, not less than the current ${old}. Keep dist[${v}].`,
      `Edge ${u} se ${v}: ${du} + ${signed(w)} = ${du + w}, jo abhi wale ${old} se kam nahi. dist[${v}] wahi rakho.`,
      `एज ${u} से ${v}: ${du} + ${signed(w)} = ${du + w}, जो अभी वाले ${old} से कम नहीं। dist[${v}] वही रखो।`
    ),
  update: ({ u, v, du, w, old }) =>
    t(
      `Edge ${u} to ${v}: ${du} + ${signed(w)} = ${du + w}, less than ${old === Infinity ? "infinity" : old}. Set dist[${v}] to ${du + w} and remember that we came from ${u}.`,
      `Edge ${u} se ${v}: ${du} + ${signed(w)} = ${du + w}, jo ${old === Infinity ? "infinity" : old} se kam hai. dist[${v}] ko ${du + w} karo aur yaad rakho ki ${u} se aaye the.`,
      `एज ${u} से ${v}: ${du} + ${signed(w)} = ${du + w}, जो ${old === Infinity ? "इन्फ़िनिटी" : old} से कम है। dist[${v}] को ${du + w} करो और याद रखो कि ${u} से आए थे।`
    ),
  early: ({ round }) =>
    t(
      `Round ${round} changed nothing, so more rounds would change nothing either. Stop early.`,
      `Round ${round} mein kuch nahi badla, to aage ke rounds mein bhi kuch nahi badlega. Yahin ruk jao.`,
      `राउंड ${round} में कुछ नहीं बदला, तो आगे के राउंड्स में भी कुछ नहीं बदलेगा। यहीं रुक जाओ।`
    ),
  check: () =>
    t(
      "All rounds are done. Now go over the edges one more time. If any distance can still go down, a negative cycle must be the reason.",
      "Saare rounds ho gaye. Ab edges ko ek baar aur dekho. Agar koi distance ab bhi kam ho sakti hai, to wajah negative cycle hi hai.",
      "सारे राउंड्स हो गए। अब एजेज़ को एक बार और देखो। अगर कोई डिस्टेंस अब भी कम हो सकती है, तो वजह नेगेटिव साइकिल ही है।"
    ),
  negative: ({ u, v, du, w, old, cycle, total }) =>
    t(
      `Edge ${u} to ${v} still improves: ${du} + ${signed(w)} = ${du + w} is less than ${old}. Following the parents back gives the cycle ${cycle}, with total weight ${total}. Each trip round it lowers the cost, so shortest paths through it are not defined.`,
      `Edge ${u} se ${v} ab bhi kam kar raha hai: ${du} + ${signed(w)} = ${du + w}, jo ${old} se kam hai. Parents ke peeche jaane par cycle ${cycle} milti hai, jiska total weight ${total} hai. Har chakkar mein cost kam hoti hai, isliye iske through shortest path defined nahi hai.`,
      `एज ${u} से ${v} अब भी कम कर रहा है: ${du} + ${signed(w)} = ${du + w}, जो ${old} से कम है। पेरेंट्स के पीछे जाने पर साइकिल ${cycle} मिलती है, जिसका टोटल वेट ${total} है। हर चक्कर में कॉस्ट कम होती है, इसलिए इसके थ्रू शॉर्टेस्ट पाथ डिफ़ाइंड नहीं है।`
    ),
  done: ({ s, unreached }) =>
    t(
      `No edge can be relaxed any more, so no negative cycle is reachable from ${s} and every distance is final.${unreached ? ` ${unreached} cannot be reached from ${s}.` : ""} The green edges are the shortest paths. Time O(V × E), space O(V).`,
      `Ab koi edge relax nahi ho sakta, isliye ${s} se koi negative cycle nahi milti aur saari distances final hain.${unreached ? ` ${unreached} tak ${s} se nahi pahunch sakte.` : ""} Green edges shortest paths hain. Time O(V x E), space O(V).`,
      `अब कोई एज रिलैक्स नहीं हो सकता, इसलिए ${s} से कोई नेगेटिव साइकिल नहीं मिलती और सारी डिस्टेंसेज़ फ़ाइनल हैं।${unreached ? ` ${unreached} तक ${s} से नहीं पहुँच सकते।` : ""} ग्रीन एजेज़ शॉर्टेस्ट पाथ्स हैं। टाइम O(V इंटू E), स्पेस O(V)।`
    ),
};

/** The negative cycle behind `v`, in edge order and closed (first vertex repeated at the end). */
function traceCycle(parent, v, count) {
  // Walking back V times is sure to end on the cycle itself, not on a path that leads to it.
  let x = v;
  for (let i = 0; i < count; i += 1) x = parent[x];
  const cycle = [x];
  for (let y = parent[x]; y !== x; y = parent[y]) cycle.push(y);
  cycle.push(x);
  return cycle.reverse();
}

/**
 * @param {{nodes:{id:string}[], edges:{from:string,to:string,weight:number}[]}} graph
 * @param {string} source
 * @returns steps: { ids, source, dist, parent, round, edge, changed, table, cycle, finished, line, message, narration, authored }
 *   dist, parent  objects keyed by vertex id (Infinity / null = not reached)
 *   table         distances after each round so far; table[0] is the start, the last row is live
 *   edge          the edge being relaxed, or null ; changed  true when it lowered a distance
 *   cycle         vertex ids of a negative cycle (closed), or null
 */
export function bellmanFordSteps(graph, source) {
  const ids = graph.nodes.map((n) => n.id);
  if (!ids.includes(source)) throw new Error(`Vertex ${source} is not in this graph.`);
  const last = ids.length - 1;
  const dist = Object.fromEntries(ids.map((id) => [id, id === source ? 0 : Infinity]));
  const parent = Object.fromEntries(ids.map((id) => [id, null]));
  const table = [];
  const steps = [];
  let round = 0;
  const row = () => ids.map((id) => dist[id]);
  const push = (line, message, { en, ...authored }, extra = {}) => {
    table[round] = row();
    steps.push({ ids, source, dist: { ...dist }, parent: { ...parent }, round, edge: null, changed: false, table: table.slice(), cycle: null, finished: false, ...extra, line, message, narration: en, authored });
  };

  push(1, `dist[${source}] = 0`, SAY.start({ s: source, v: ids.length, e: graph.edges.length }));

  for (let r = 1; r <= last; r += 1) {
    round = r;
    let updates = 0;
    push(2, `round ${r} of ${last}`, SAY.round({ round: r, last }));
    for (const edge of graph.edges) {
      const { from: u, to: v, weight: w } = edge;
      const du = dist[u];
      const old = dist[v];
      if (du === Infinity) {
        push(4, `dist[${u}] = INF: skip ${u}→${v}`, SAY.skip({ u, v }), { edge });
      } else if (du + w < old) {
        dist[v] = du + w;
        parent[v] = u;
        updates += 1;
        push(5, `dist[${v}]: ${fmt(old)} → ${du + w}, parent ${u}`, SAY.update({ u, v, du, w, old }), { edge, changed: true });
      } else {
        push(4, `${du} + ${signed(w)} = ${du + w} >= ${fmtA(old)}`, SAY.keep({ u, v, du, w, old }), { edge });
      }
    }
    if (!updates) {
      push(6, `round ${r}: no update, stop`, SAY.early({ round: r }));
      break;
    }
  }

  push(8, "one more pass over the edges", SAY.check());
  const bad = graph.edges.find((e) => dist[e.from] !== Infinity && dist[e.from] + e.weight < dist[e.to]);
  if (bad) {
    const { from: u, to: v, weight: w } = bad;
    const cycle = traceCycle({ ...parent, [v]: u }, v, ids.length);
    const weightOf = (a, b) => graph.edges.find((e) => e.from === a && e.to === b).weight;
    const total = cycle.slice(1).reduce((sum, id, i) => sum + weightOf(cycle[i], id), 0);
    push(8, `negative cycle ${cycle.join(" → ")} (${total})`, SAY.negative({ u, v, du: dist[u], w, old: dist[v], cycle: cycle.join(", "), total }), { edge: bad, cycle, finished: true });
  } else {
    const unreached = ids.filter((id) => dist[id] === Infinity).join(", ");
    push(8, `shortest distances from ${source}`, SAY.done({ s: source, unreached }), { finished: true });
  }
  return steps;
}
