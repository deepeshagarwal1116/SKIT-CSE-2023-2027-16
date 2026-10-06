// Step generator for the Breadth-First Search visualizer (example of the GraphView kit).

/** The graph shown on screen. x and y are on GraphView's 0–100 grid. */
export const GRAPH = {
  nodes: [
    { id: "A", x: 6, y: 50 },
    { id: "B", x: 32, y: 12 },
    { id: "C", x: 32, y: 88 },
    { id: "D", x: 60, y: 6 },
    { id: "E", x: 60, y: 50 },
    { id: "F", x: 60, y: 94 },
    { id: "G", x: 92, y: 26 },
    { id: "H", x: 92, y: 76 },
  ],
  edges: [
    ["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "E"],
    ["C", "F"], ["D", "G"], ["E", "G"], ["E", "H"], ["F", "H"],
  ].map(([from, to]) => ({ from, to })),
};

export const CODE = {
  1: "queue.push(start); visited[start] = true;",
  2: "while (!queue.empty()) {",
  3: "  int node = queue.front(); queue.pop();",
  4: "  order.push_back(node);",
  5: "  for (int next : adj[node]) {",
  6: "    if (visited[next]) continue;",
  7: "    visited[next] = true; queue.push(next);",
  8: "  }",
  9: "}",
};

const list = (items) => (items.length ? items.join(", ") : "empty");
const listHi = (items) => (items.length ? items.join(", ") : "khaali");

const SAY = {
  start: ({ start }) => ({
    en: `Start at node ${start}: mark it visited and put it in the queue.`,
    hinglish: {
      text: `Node ${start} se shuru karo: use visited mark karo aur queue mein daalo.`,
      speech: `नोड ${start} से शुरू करो: उसे विज़िटेड मार्क करो और क्यू में डालो।`,
    },
  }),
  dequeue: ({ node, level }) => ({
    en: `Take node ${node} from the front of the queue. It is at level ${level}.`,
    hinglish: {
      text: `Queue ke front se node ${node} nikalo. Yeh level ${level} par hai.`,
      speech: `क्यू के फ्रंट से नोड ${node} निकालो। ये लेवल ${level} पर है।`,
    },
  }),
  visit: ({ node, order }) => ({
    en: `Add ${node} to the visit order. The order so far is ${list(order)}.`,
    hinglish: {
      text: `${node} ko visit order mein jodo. Ab tak ka order hai ${list(order)}.`,
      speech: `${node} को विज़िट ऑर्डर में जोड़ो। अब तक का ऑर्डर है ${list(order)}।`,
    },
  }),
  neighbours: ({ node, next }) => ({
    en: `Look at the neighbours of ${node}: ${list(next)}.`,
    hinglish: {
      text: `${node} ke neighbours dekho: ${list(next)}.`,
      speech: `${node} के नेबर्स देखो: ${list(next)}।`,
    },
  }),
  skip: ({ next }) => ({
    en: `${next} is already visited, so skip it.`,
    hinglish: {
      text: `${next} pehle se visited hai, isliye use chhod do.`,
      speech: `${next} पहले से विज़िटेड है, इसलिए उसे छोड़ दो।`,
    },
  }),
  enqueue: ({ next, queue }) => ({
    en: `${next} is new: mark it visited and add it to the back of the queue. The queue is now ${list(queue)}.`,
    hinglish: {
      text: `${next} naya hai: use visited mark karo aur queue ke peeche daalo. Ab queue hai ${listHi(queue)}.`,
      speech: `${next} नया है: उसे विज़िटेड मार्क करो और क्यू के पीछे डालो। अब क्यू है ${queue.length ? queue.join(", ") : "खाली"}।`,
    },
  }),
  done: ({ order }) => ({
    en: `The queue is empty, so the search is complete. Breadth-first order: ${list(order)}.`,
    hinglish: {
      text: `Queue khaali ho gayi, search poori. Breadth-first order: ${list(order)}.`,
      speech: `क्यू खाली हो गई, सर्च पूरी। ब्रेड्थ-फर्स्ट ऑर्डर: ${list(order)}।`,
    },
  }),
};

/** Neighbours of every node, in alphabetical order so the run is predictable. */
export function adjacency(graph) {
  const adj = Object.fromEntries(graph.nodes.map((n) => [n.id, []]));
  for (const { from, to } of graph.edges) {
    adj[from].push(to);
    adj[to].push(from);
  }
  for (const id in adj) adj[id].sort();
  return adj;
}

/**
 * @returns steps: { queue, visited, current, checking, order, level, treeEdges, line, message, narration, authored }
 */
export function bfsSteps(graph, start) {
  const adj = adjacency(graph);
  const steps = [];
  const queue = [start];
  const visited = new Set([start]);
  const level = { [start]: 0 };
  const order = [];
  const treeEdges = [];
  let current = null;
  let checking = null;

  const push = (line, message, { en, ...authored }) =>
    steps.push({
      queue: queue.slice(),
      visited: [...visited],
      current,
      checking,
      order: order.slice(),
      level: { ...level },
      treeEdges: treeEdges.slice(),
      line,
      message,
      narration: en,
      authored,
    });

  push(1, `queue = [${start}]`, SAY.start({ start }));

  while (queue.length) {
    current = queue.shift();
    checking = null;
    push(3, `node = ${current}`, SAY.dequeue({ node: current, level: level[current] }));
    order.push(current);
    push(4, `order = ${order.join(" ")}`, SAY.visit({ node: current, order }));
    push(5, `adj[${current}] = ${adj[current].join(" ")}`, SAY.neighbours({ node: current, next: adj[current] }));

    for (const next of adj[current]) {
      checking = next;
      if (visited.has(next)) {
        push(6, `${next} already visited`, SAY.skip({ next }));
        continue;
      }
      visited.add(next);
      level[next] = level[current] + 1;
      queue.push(next);
      treeEdges.push([current, next]);
      push(7, `visit ${next}, queue = [${queue.join(" ")}]`, SAY.enqueue({ next, queue }));
    }
  }

  current = null;
  checking = null;
  push(9, `order: ${order.join(" ")}`, SAY.done({ order }));
  return steps;
}
