// Step generator for the Topological Sort visualizer (GraphView, directed). Pure: no React.
// Kahn's algorithm: repeatedly take a node with no remaining incoming edges (in-degree 0),
// output it, and remove its outgoing edges. If nodes are left over, the graph has a cycle.

/** Example graphs. x and y are on GraphView's 0–100 grid. */
export const GRAPHS = {
  courses: {
    label: "Course prerequisites (a DAG)",
    nodes: [
      { id: "A", x: 6, y: 20 },
      { id: "B", x: 6, y: 80 },
      { id: "C", x: 36, y: 20 },
      { id: "D", x: 36, y: 80 },
      { id: "E", x: 66, y: 50 },
      { id: "F", x: 94, y: 20 },
      { id: "G", x: 94, y: 80 },
    ],
    edges: [["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"], ["D", "G"], ["E", "F"], ["E", "G"]].map(([from, to]) => ({ from, to })),
  },
  chain: {
    label: "Build steps with a shortcut",
    nodes: [
      { id: "A", x: 6, y: 50 },
      { id: "B", x: 30, y: 15 },
      { id: "C", x: 30, y: 85 },
      { id: "D", x: 60, y: 50 },
      { id: "E", x: 92, y: 50 },
    ],
    edges: [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"], ["A", "E"], ["D", "E"]].map(([from, to]) => ({ from, to })),
  },
  cycle: {
    label: "Has a cycle (B → C → D → B)",
    nodes: [
      { id: "A", x: 6, y: 50 },
      { id: "B", x: 36, y: 20 },
      { id: "C", x: 70, y: 20 },
      { id: "D", x: 53, y: 82 },
      { id: "E", x: 94, y: 70 },
    ],
    edges: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "B"], ["A", "E"]].map(([from, to]) => ({ from, to })),
  },
  disconnected: {
    label: "Disconnected DAG",
    nodes: [
      { id: "A", x: 6, y: 22 },
      { id: "B", x: 34, y: 22 },
      { id: "C", x: 62, y: 22 },
      { id: "D", x: 90, y: 22 },
      { id: "E", x: 20, y: 78 },
      { id: "F", x: 48, y: 78 },
      { id: "G", x: 76, y: 78 },
    ],
    edges: [["A", "C"], ["B", "C"], ["C", "D"], ["E", "F"], ["F", "G"]].map(([from, to]) => ({ from, to })),
  },
};

export const CODE = {
  1: "vector<int> topoSort(int n, vector<vector<int>>& adj) {",
  2: "  vector<int> indeg(n);  for (each edge u → v) indeg[v]++;",
  3: "  queue<int> q;  for (int v = 0; v < n; v++) if (indeg[v] == 0) q.push(v);",
  4: "  while (!q.empty()) {",
  5: "    int u = q.front();  q.pop();  order.push_back(u);",
  6: "    for (int v : adj[u])",
  7: "      if (--indeg[v] == 0) q.push(v);  // all its prerequisites are done",
  8: "  }",
  9: "  if (order.size() < n) return {};  // a cycle: no valid order",
  10: "  return order;",
  11: "}",
};

export const DFS_CODE = {
  1: "function dfs(node) {",
  2: "  state[node] = visiting;",
  3: "  stack.push(node);",
  4: "  for (neighbor : adj[node]) {",
  5: "    if (state[neighbor] == unvisited) dfs(neighbor);",
  6: "    else if (state[neighbor] == visiting) cycle = true;",
  7: "  }",
  8: "  state[node] = visited;",
  9: "  finish.push(node);",
  10: "  stack.pop();",
  11: "}",
  12: "for (node : nodes) if (unvisited) dfs(node);",
  13: "if (cycle) no topological order;",
  14: "else reverse(finish);",
};

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const list = (items) => (items.length ? items.join(", ") : "empty");
const listHi = (items) => (items.length ? items.join(", ") : "khaali");
const listDev = (items) => (items.length ? items.join(", ") : "खाली");

const SAY = {
  start: ({ n, e }) =>
    t(
      `Find an order of the ${n} nodes in which every arrow points forward: a node may only come after everything that points into it. This graph has ${e} directed edges.`,
      `${n} nodes ka aisa order dhoondho jismein har arrow aage ki taraf ho: koi node tabhi aa sakta hai jab uski taraf aane wale saare nodes pehle aa chuke hon. Is graph mein ${e} directed edges hain.`,
      `${n} नोड्स का ऐसा ऑर्डर ढूंढो जिसमें हर एरो आगे की तरफ़ हो: कोई नोड तभी आ सकता है जब उसकी तरफ़ आने वाले सारे नोड्स पहले आ चुके हों। इस ग्राफ़ में ${e} डायरेक्टेड एजेस हैं।`
    ),
  indegree: ({ pairs }) =>
    t(
      `Count each node's in-degree, the number of arrows coming into it: ${pairs}. The number under each node shows it.`,
      `Har node ki in-degree gino, yaani uski taraf aane wale arrows: ${pairs}. Har node ke neeche wala number yahi dikhata hai.`,
      `हर नोड की इन-डिग्री गिनो, यानी उसकी तरफ़ आने वाले एरोज़: ${pairs}। हर नोड के नीचे वाला नंबर यही दिखाता है।`
    ),
  seed: ({ zero }) =>
    t(
      `Nodes with in-degree 0 have no prerequisites, so they can go first. Queue: ${list(zero)}.`,
      `Jin nodes ki in-degree 0 hai unka koi prerequisite nahi, isliye woh pehle aa sakte hain. Queue: ${listHi(zero)}.`,
      `जिन नोड्स की इन-डिग्री 0 है उनका कोई प्रीरिक्विज़िट नहीं, इसलिए वो पहले आ सकते हैं। क्यू: ${listDev(zero)}।`
    ),
  take: ({ u, order }) =>
    t(
      `Take ${u} from the front of the queue and add it to the order: ${list(order)}.`,
      `Queue ke front se ${u} nikalo aur order mein jodo: ${listHi(order)}.`,
      `क्यू के फ्रंट से ${u} निकालो और ऑर्डर में जोड़ो: ${listDev(order)}।`
    ),
  noOut: ({ u }) =>
    t(
      `${u} has no outgoing edges, so nothing else changes.`,
      `${u} se koi edge bahar nahi jaati, isliye aur kuch nahi badalta.`,
      `${u} से कोई एज बाहर नहीं जाती, इसलिए और कुछ नहीं बदलता।`
    ),
  lower: ({ u, v, d }) =>
    t(
      `Remove the edge ${u} to ${v}. ${v}'s in-degree drops to ${d}: it still waits for ${d} more node${d === 1 ? "" : "s"}.`,
      `${u} se ${v} wali edge hatao. ${v} ki in-degree ${d} ho gayi: use abhi ${d} aur node ka intezaar hai.`,
      `${u} से ${v} वाली एज हटाओ। ${v} की इन-डिग्री ${d} हो गई: उसे अभी ${d} और नोड का इंतज़ार है।`
    ),
  ready: ({ u, v, queue }) =>
    t(
      `Remove the edge ${u} to ${v}. ${v}'s in-degree drops to 0: all its prerequisites are done, so it joins the queue: ${list(queue)}.`,
      `${u} se ${v} wali edge hatao. ${v} ki in-degree 0 ho gayi: uske saare prerequisites ho gaye, isliye woh queue mein aata hai: ${listHi(queue)}.`,
      `${u} से ${v} वाली एज हटाओ। ${v} की इन-डिग्री 0 हो गई: उसके सारे प्रीरिक्विज़िट्स हो गए, इसलिए वो क्यू में आता है: ${listDev(queue)}।`
    ),
  done: ({ order, n }) =>
    t(
      `The queue is empty and all ${n} nodes are in the order: ${list(order)}. Every arrow points from an earlier node to a later one. Each node and edge was handled once, so this is O(V + E).`,
      `Queue khaali hai aur saare ${n} nodes order mein hain: ${listHi(order)}. Har arrow pehle wale node se baad wale node ki taraf hai. Har node aur edge ek baar handle hui, isliye yeh O(V + E) hai.`,
      `क्यू खाली है और सारे ${n} नोड्स ऑर्डर में हैं: ${listDev(order)}। हर एरो पहले वाले नोड से बाद वाले नोड की तरफ़ है। हर नोड और एज एक बार हैंडल हुई, इसलिए ये O(V + E) है।`
    ),
  cycle: ({ order, left }) =>
    t(
      `The queue is empty, but only ${order.length} node${order.length === 1 ? "" : "s"} made it into the order (${list(order)}). ${list(left)} still have incoming edges from each other: they form a cycle, so no topological order exists.`,
      `Queue khaali hai, lekin order mein sirf ${order.length} node aaye (${listHi(order)}). ${listHi(left)} ki ek doosre se aane wali edges abhi bhi hain: yeh ek cycle banate hain, isliye koi topological order nahi hai.`,
      `क्यू खाली है, लेकिन ऑर्डर में सिर्फ ${order.length} नोड आए (${listDev(order)})। ${listDev(left)} की एक दूसरे से आने वाली एजेस अभी भी हैं: ये एक साइकिल बनाते हैं, इसलिए कोई टोपोलॉजिकल ऑर्डर नहीं है।`
    ),
};

/** Outgoing neighbours of every node, sorted so the run is predictable. */
export function outEdges(graph) {
  const adj = Object.fromEntries(graph.nodes.map((n) => [n.id, []]));
  for (const { from, to } of graph.edges) adj[from].push(to);
  for (const id in adj) adj[id].sort();
  return adj;
}

/**
 * @returns steps: { indeg, queue, order, current, checking, removed, cycle, line, message, narration, authored }
 *   removed  "u>v" keys of edges already taken out of the graph
 *   cycle    ids left over at the end when there is a cycle (else [])
 */
export function topoSteps(graph) {
  const adj = outEdges(graph);
  const ids = graph.nodes.map((n) => n.id);
  const indeg = Object.fromEntries(ids.map((id) => [id, 0]));
  for (const { to } of graph.edges) indeg[to] += 1;
  const steps = [];
  const queue = [];
  const order = [];
  const removed = [];
  let current = null;
  let checking = null;
  let cycle = [];
  let shown = false;

  const push = (line, message, { en, ...authored }) =>
    steps.push({
      indeg: shown ? { ...indeg } : null,
      queue: queue.slice(),
      order: order.slice(),
      current,
      checking,
      removed: removed.slice(),
      cycle,
      line,
      message,
      narration: en,
      authored,
    });

  push(1, `${ids.length} nodes, ${graph.edges.length} edges`, SAY.start({ n: ids.length, e: graph.edges.length }));
  shown = true;
  push(2, ids.map((id) => `${id}:${indeg[id]}`).join(" "), SAY.indegree({ pairs: ids.map((id) => `${id} ${indeg[id]}`).join(", ") }));
  for (const id of ids) if (indeg[id] === 0) queue.push(id);
  push(3, `queue = [${queue.join(" ")}]`, SAY.seed({ zero: queue }));

  while (queue.length) {
    current = queue.shift();
    checking = null;
    order.push(current);
    push(5, `take ${current}, order = ${order.join(" ")}`, SAY.take({ u: current, order }));
    if (!adj[current].length) push(6, `adj[${current}] is empty`, SAY.noOut({ u: current }));
    for (const v of adj[current]) {
      checking = v;
      indeg[v] -= 1;
      removed.push(`${current}>${v}`);
      if (indeg[v] === 0) {
        queue.push(v);
        push(7, `indeg[${v}] = 0, queue = [${queue.join(" ")}]`, SAY.ready({ u: current, v, queue }));
      } else {
        push(7, `indeg[${v}] = ${indeg[v]}`, SAY.lower({ u: current, v, d: indeg[v] }));
      }
    }
  }

  current = null;
  checking = null;
  if (order.length < ids.length) {
    cycle = ids.filter((id) => !order.includes(id));
    push(9, `cycle among ${cycle.join(" ")}`, SAY.cycle({ order, left: cycle }));
  } else {
    push(10, `order: ${order.join(" ")}`, SAY.done({ order, n: ids.length }));
  }
  return steps;
}

/**
 * DFS-based topological sort steps. The recursive call stack is represented explicitly
 * as stack frames, and finish order is reversed for the topological result.
 */
export function dfsTopoSteps(graph) {
  const adj = outEdges(graph);
  const ids = graph.nodes.map((n) => n.id);
  const state = Object.fromEntries(ids.map((id) => [id, 0]));
  const stack = [];
  const finishOrder = [];
  const steps = [];
  let cycle = [];
  let checking = null;
  let hasCycle = false;

  const narration = (en, text, speech) => ({
    en,
    hinglish: { text, speech },
  });
  const push = (line, message, say, extra = {}) => {
    steps.push({
      indeg: null,
      queue: [],
      stack: stack.slice(),
      order: extra.order ?? [],
      finishOrder: finishOrder.slice(),
      states: { ...state },
      current: extra.current ?? null,
      checking,
      removed: extra.removed ?? [],
      cycle: cycle.slice(),
      line,
      message,
      narration: say.en,
      authored: { hinglish: say.hinglish },
      finished: extra.finished ?? false,
      possible: extra.possible,
    });
  };

  push(12, "visit unvisited components", narration(
    "Run DFS for every unvisited node so disconnected components are also explored.",
    "Har unvisited node ke liye DFS chalao taaki disconnected components bhi explore hon.",
    "हर अनविज़िटेड नोड के लिए डीएफ़एस चलाओ ताकि डिस्कनेक्टेड कंपोनेंट्स भी एक्सप्लोर हों।"
  ));

  const visit = (node) => {
    state[node] = 1;
    stack.push(node);
    push(2, `mark ${node} visiting`, narration(
      `Mark ${node} visiting and push it onto the recursive call stack.`,
      `${node} ko visiting mark karo aur recursive call stack mein push karo.`,
      `${node} को विज़िटिंग मार्क करो और रिकर्सिव कॉल स्टैक में पुश करो।`
    ), { current: node });

    for (const neighbor of adj[node]) {
      checking = neighbor;
      push(4, `inspect edge ${node} → ${neighbor}`, narration(
        `Inspect directed edge ${node} to ${neighbor}.`,
        `Directed edge ${node} se ${neighbor} dekho.`,
        `डायरेक्टेड एज ${node} से ${neighbor} देखो।`
      ), { current: node });
      if (state[neighbor] === 0) {
        visit(neighbor);
        checking = null;
      } else if (state[neighbor] === 1) {
        hasCycle = true;
        if (!cycle.includes(neighbor)) cycle.push(neighbor);
        push(6, `back edge ${node} → ${neighbor} detected`, narration(
          `A back edge ${node} to visiting node ${neighbor} proves that a cycle exists.`,
          `${node} se visiting node ${neighbor} tak back edge mili; cycle ka proof hai.`,
          `${node} से विज़िटिंग नोड ${neighbor} तक बैक एज मिली; साइकल का प्रमाण है।`
        ), { current: node });
        checking = null;
      }
    }

    state[node] = 2;
    finishOrder.push(node);
    stack.pop();
    push(9, `finish ${node}; add it to finish order`, narration(
      `Finish ${node}, mark it visited, and append it to the DFS finish order.`,
      `${node} finish karo, visited mark karo, aur DFS finish order mein append karo.`,
      `${node} फ़िनिश करो, विज़िटेड मार्क करो, और डीएफ़एस फ़िनिश ऑर्डर में जोड़ो।`
    ), { current: node });
  };

  for (const id of ids) {
    if (state[id] === 0) visit(id);
  }

  checking = null;
  if (hasCycle) {
    push(13, `cycle detected: ${cycle.join(", ")}`, narration(
      `A cycle was detected, so no topological order is possible.`,
      `Cycle detect hui, isliye koi topological order possible nahi hai.`,
      `साइकल डिटेक्ट हुई, इसलिए कोई टोपोलॉजिकल ऑर्डर संभव नहीं है।`
    ), { finished: true, possible: false });
  } else {
    const order = finishOrder.slice().reverse();
    push(14, `reverse finish order: ${order.join(", ")}`, narration(
      `Reverse the DFS finish order to construct the topological order: ${order.join(", ")}.`,
      `DFS finish order ko reverse karo: ${order.join(", ")}.`,
      `डीएफ़एस फ़िनिश ऑर्डर को रिवर्स करो: ${order.join(", ")}।`
    ), { order, finished: true, possible: true });
  }
  return steps;
}
