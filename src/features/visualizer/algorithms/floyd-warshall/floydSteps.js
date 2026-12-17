// Step generator for the Floyd-Warshall visualizer (GraphView + GridTable distance matrix).
// Pure: no React.
// Round k allows vertex k as a stop on the way: dist[i][j] becomes dist[i][k] + dist[k][j]
// whenever that is shorter. After all V rounds every pair has its shortest distance.
// One step per useful comparison; a row whose vertex cannot reach k yet is skipped in one step.

export const CODE = {
  1: "dist[i][j] = (i == j) ? 0 : (edge i→j ? w : INF);",
  2: "for (k = 0; k < V; k++)        // allow k as a stop",
  3: "  for (i = 0; i < V; i++)",
  4: "    for (j = 0; j < V; j++)",
  5: "      if (dist[i][k] + dist[k][j] < dist[i][j])",
  6: "        dist[i][j] = dist[i][k] + dist[k][j];",
  7: "for (v) if (dist[v][v] < 0) → negative cycle;",
};

/** Directed weighted example graphs. Coordinates use GraphView's 0–100 grid. */
export const GRAPHS = {
  classic: {
    label: "4 cities, one-way roads",
    nodes: [
      { id: "A", x: 12, y: 20 },
      { id: "B", x: 88, y: 20 },
      { id: "C", x: 88, y: 85 },
      { id: "D", x: 12, y: 85 },
    ],
    // No two-way pairs: GraphView would draw A→B and B→A on top of each other.
    edges: [
      { from: "A", to: "B", weight: 3 },
      { from: "A", to: "C", weight: 9 },
      { from: "B", to: "C", weight: 2 },
      { from: "B", to: "D", weight: 7 },
      { from: "C", to: "D", weight: 1 },
      { from: "D", to: "A", weight: 2 },
    ],
  },
  negative: {
    label: "A negative edge (no negative cycle)",
    nodes: [
      { id: "A", x: 8, y: 50 },
      { id: "B", x: 40, y: 12 },
      { id: "C", x: 40, y: 88 },
      { id: "D", x: 72, y: 50 },
      { id: "E", x: 95, y: 12 },
    ],
    edges: [
      { from: "A", to: "B", weight: 4 },
      { from: "A", to: "C", weight: 2 },
      { from: "B", to: "D", weight: 3 },
      { from: "C", to: "B", weight: -1 },
      { from: "C", to: "D", weight: 6 },
      { from: "D", to: "E", weight: 2 },
      { from: "B", to: "E", weight: 7 },
    ],
  },
  cycle: {
    label: "A negative cycle",
    nodes: [
      { id: "A", x: 15, y: 20 },
      { id: "B", x: 85, y: 20 },
      { id: "C", x: 50, y: 85 },
      { id: "D", x: 92, y: 85 },
    ],
    edges: [
      { from: "A", to: "B", weight: 1 },
      { from: "B", to: "C", weight: -2 },
      { from: "C", to: "A", weight: -1 },
      { from: "C", to: "D", weight: 3 },
    ],
  },
};

export const fmt = (v) => (v === Infinity ? "∞" : String(v));
const fmtA = (v) => (v === Infinity ? "INF" : String(v));

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });

const SAY = {
  start: ({ v, e }) =>
    t(
      `A directed weighted graph with ${v} vertices and ${e} edges. Floyd-Warshall finds the shortest distance between every pair of vertices at once.`,
      `${v} vertices aur ${e} edges wala directed weighted graph. Floyd-Warshall har pair of vertices ke beech ki shortest distance ek saath nikalta hai.`,
      `${v} वर्टिसेज़ और ${e} एजेज़ वाला डायरेक्टेड वेटेड ग्राफ़। फ़्लॉयड-वॉर्शल हर पेयर ऑफ़ वर्टिसेज़ के बीच की शॉर्टेस्ट डिस्टेंस एक साथ निकालता है।`
    ),
  init: () =>
    t(
      "Fill the distance table: 0 from a vertex to itself, the edge weight where there is a direct edge, and infinity everywhere else. These are the shortest paths that use no stops.",
      "Distance table bharo: vertex se khud tak 0, jahan seedha edge hai wahan uska weight, aur baaki sab jagah infinity. Yeh bina kisi stop wale shortest paths hain.",
      "डिस्टेंस टेबल भरो: वर्टेक्स से खुद तक 0, जहाँ सीधा एज है वहाँ उसका वेट, और बाक़ी सब जगह इन्फ़िनिटी। ये बिना किसी स्टॉप वाले शॉर्टेस्ट पाथ्स हैं।"
    ),
  round: ({ k, allowed }) =>
    t(
      `Round ${k}: now paths may also stop at ${k}${allowed ? `, as well as ${allowed}` : ""}. For each pair i, j, check whether going i to ${k} to j is shorter. Row ${k} and column ${k} are the two halves of that route.`,
      `Round ${k}: ab paths ${k} par bhi ruk sakte hain${allowed ? `, ${allowed} ke saath` : ""}. Har pair i, j ke liye check karo ki i se ${k} se j jaana chhota hai kya. Row ${k} aur column ${k} us raste ke do hisse hain.`,
      `राउंड ${k}: अब पाथ्स ${k} पर भी रुक सकते हैं${allowed ? `, ${allowed} के साथ` : ""}। हर पेयर i, j के लिए चेक करो कि i से ${k} से j जाना छोटा है क्या। रो ${k} और कॉलम ${k} उस रास्ते के दो हिस्से हैं।`
    ),
  noReach: ({ i, k }) =>
    t(
      `${i} cannot reach ${k} yet (dist[${i}][${k}] is infinity), so no path from ${i} can improve through ${k}. Skip row ${i}.`,
      `${i} abhi ${k} tak nahi pahunch sakta (dist[${i}][${k}] INF hai), isliye ${i} se koi path ${k} ke through chhota nahi ho sakta. Row ${i} chhod do.`,
      `${i} अभी ${k} तक नहीं पहुँच सकता (dist[${i}][${k}] इन्फ़िनिटी है), इसलिए ${i} से कोई पाथ ${k} के थ्रू छोटा नहीं हो सकता। रो ${i} छोड़ दो।`
    ),
  keep: ({ i, j, k, ik, kj, old }) =>
    t(
      `${i} to ${j} through ${k}: ${ik} + ${kj} = ${ik + kj}, not shorter than the current ${fmt(old)}. Keep it.`,
      `${i} se ${j}, ${k} ke through: ${ik} + ${kj} = ${ik + kj}, abhi wale ${fmtA(old)} se chhota nahi. Wahi rakho.`,
      `${i} से ${j}, ${k} के थ्रू: ${ik} + ${kj} = ${ik + kj}, अभी वाले ${fmtA(old)} से छोटा नहीं। वही रखो।`
    ),
  update: ({ i, j, k, ik, kj, old }) =>
    t(
      `${i} to ${j} through ${k}: ${ik} + ${kj} = ${ik + kj}, shorter than ${fmt(old)}. Update dist[${i}][${j}] to ${ik + kj}.`,
      `${i} se ${j}, ${k} ke through: ${ik} + ${kj} = ${ik + kj}, jo ${fmtA(old)} se chhota hai. dist[${i}][${j}] ko ${ik + kj} karo.`,
      `${i} से ${j}, ${k} के थ्रू: ${ik} + ${kj} = ${ik + kj}, जो ${fmtA(old)} से छोटा है। dist[${i}][${j}] को ${ik + kj} करो।`
    ),
  selfNeg: ({ i, k, value }) =>
    t(
      `Going from ${i} to ${k} and back costs ${value}, less than 0. ${i} lies on a negative cycle, so dist[${i}][${i}] becomes ${value}.`,
      `${i} se ${k} jaakar wapas aane ka cost ${value} hai, jo 0 se kam hai. ${i} ek negative cycle par hai, isliye dist[${i}][${i}] ${value} ho jaata hai.`,
      `${i} से ${k} जाकर वापस आने का कॉस्ट ${value} है, जो 0 से कम है। ${i} एक नेगेटिव साइकिल पर है, इसलिए dist[${i}][${i}] ${value} हो जाता है।`
    ),
  done: ({ v }) =>
    t(
      `All ${v} rounds are done and every diagonal entry is still 0, so there is no negative cycle. dist[i][j] is now the shortest distance from i to j for every pair. Time O(V³), space O(V²).`,
      `Saare ${v} rounds ho gaye aur diagonal par sab 0 hai, isliye koi negative cycle nahi. Ab dist[i][j] har pair ke liye i se j ki shortest distance hai. Time O(V^3), space O(V^2).`,
      `सारे ${v} राउंड्स हो गए और डायगोनल पर सब 0 है, इसलिए कोई नेगेटिव साइकिल नहीं। अब dist[i][j] हर पेयर के लिए i से j की शॉर्टेस्ट डिस्टेंस है। टाइम O(V क्यूब), स्पेस O(V स्क्वेयर)।`
    ),
  negCycle: ({ list }) =>
    t(
      `Done, but the diagonal has negative entries at ${list}. These vertices are on a negative cycle: going round it again and again keeps lowering the cost, so their shortest paths are not defined.`,
      `Ho gaya, par diagonal par ${list} par negative values hain. Yeh vertices negative cycle par hain: baar baar ghoomne se cost kam hoti rehti hai, isliye inke shortest paths defined nahi hain.`,
      `हो गया, पर डायगोनल पर ${list} पर नेगेटिव वैल्यूज़ हैं। ये वर्टिसेज़ नेगेटिव साइकिल पर हैं: बार बार घूमने से कॉस्ट कम होती रहती है, इसलिए इनके शॉर्टेस्ट पाथ्स डिफ़ाइंड नहीं हैं।`
    ),
};

/** Parse "A>B 3, B>C -2" into a directed graph laid out on a circle; throws a readable error. */
export function parseEdges(text) {
  const parts = String(text).split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one edge, like: A>B 3.");
  if (parts.length > 12) throw new Error("Use at most 12 edges.");
  const seen = new Set();
  const edges = parts.map((part) => {
    const m = part.match(/^([A-Ea-e])\s*(?:->|>|→)\s*([A-Ea-e])\s+(-?\d{1,2})$/);
    if (!m) throw new Error(`"${part}" is not an edge. Write it like A>B 3 (vertices A to E, weight -99 to 99).`);
    const [from, to] = [m[1].toUpperCase(), m[2].toUpperCase()];
    if (from === to) throw new Error(`"${part}": an edge must join two different vertices.`);
    if (seen.has(`${from}>${to}`)) throw new Error(`"${part}": the edge ${from}>${to} is listed twice.`);
    seen.add(`${from}>${to}`);
    return { from, to, weight: Number(m[3]) };
  });
  const ids = [...new Set(edges.flatMap((e) => [e.from, e.to]))].sort();
  if (ids.length < 2) throw new Error("Use at least two vertices.");
  const nodes = ids.map((id, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / ids.length;
    return { id, x: Math.round(50 + 42 * Math.cos(angle)), y: Math.round(50 + 42 * Math.sin(angle)) };
  });
  return { label: "My own edges", nodes, edges };
}

/**
 * @param {{nodes:{id:string}[], edges:{from:string,to:string,weight:number}[]}} graph
 * @returns steps: { ids, dist, k, i, j, changed, line, message, narration, authored }
 *   dist  V×V matrix (Infinity = no path yet) ; k, i, j  vertex ids or null
 *   changed  true when this step lowered dist[i][j]
 */
export function floydSteps(graph) {
  const ids = graph.nodes.map((n) => n.id);
  const n = ids.length;
  const at = Object.fromEntries(ids.map((id, idx) => [id, idx]));
  const dist = ids.map((_, r) => ids.map((_, c) => (r === c ? 0 : Infinity)));
  const steps = [];
  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ ids, dist: dist.map((row) => row.slice()), k: null, i: null, j: null, changed: false, ...extra, line, message, narration: en, authored });

  push(1, `${n} vertices, ${graph.edges.length} edges`, SAY.start({ v: n, e: graph.edges.length }), { dist: null });
  for (const e of graph.edges) dist[at[e.from]][at[e.to]] = Math.min(dist[at[e.from]][at[e.to]], e.weight);
  push(1, "direct edges only", SAY.init());

  for (let k = 0; k < n; k += 1) {
    const K = ids[k];
    push(2, `round ${K}`, SAY.round({ k: K, allowed: ids.slice(0, k).join(", ") }), { k: K });
    for (let i = 0; i < n; i += 1) {
      if (i === k) continue;
      const I = ids[i];
      const ik = dist[i][k];
      if (ik === Infinity) {
        push(3, `${I} cannot reach ${K}: skip row`, SAY.noReach({ i: I, k: K }), { k: K, i: I });
        continue;
      }
      for (let j = 0; j < n; j += 1) {
        if (j === k) continue;
        const kj = dist[k][j];
        if (kj === Infinity) continue;
        const J = ids[j];
        const old = dist[i][j];
        const better = ik + kj < old;
        if (i === j) {
          // Only a negative cycle can make a vertex's distance to itself drop below 0.
          if (better) {
            dist[i][j] = ik + kj;
            push(6, `dist[${I}][${I}] = ${ik + kj} < 0`, SAY.selfNeg({ i: I, k: K, value: ik + kj }), { k: K, i: I, j: J, changed: true });
          }
          continue;
        }
        if (better) {
          dist[i][j] = ik + kj;
          push(6, `dist[${I}][${J}]: ${fmt(old)} → ${ik + kj} via ${K}`, SAY.update({ i: I, j: J, k: K, ik, kj, old }), { k: K, i: I, j: J, changed: true });
        } else {
          push(5, `dist[${I}][${J}] = ${fmt(old)} ≤ ${ik} + ${kj}`, SAY.keep({ i: I, j: J, k: K, ik, kj, old }), { k: K, i: I, j: J });
        }
      }
    }
  }

  const negative = ids.filter((_, v) => dist[v][v] < 0);
  if (negative.length) push(7, `negative cycle through ${negative.join(", ")}`, SAY.negCycle({ list: negative.join(", ") }));
  else push(7, "all pairs shortest distances", SAY.done({ v: n }));
  return steps;
}
