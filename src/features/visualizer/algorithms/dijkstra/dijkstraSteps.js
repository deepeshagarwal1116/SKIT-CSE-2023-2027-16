/** Weighted directed graph shown in the visualizer. Coordinates use GraphView's 0–100 grid. */
export const GRAPH = {
  directed: true,
  nodes: [
    { id: "A", x: 7, y: 48 },
    { id: "B", x: 31, y: 12 },
    { id: "C", x: 31, y: 82 },
    { id: "D", x: 58, y: 8 },
    { id: "E", x: 58, y: 52 },
    { id: "F", x: 58, y: 92 },
    { id: "G", x: 91, y: 28 },
    { id: "H", x: 91, y: 76 },
  ],
  edges: [
    { from: "A", to: "B", weight: 4 },
    { from: "A", to: "C", weight: 2 },
    { from: "B", to: "C", weight: 1 },
    { from: "B", to: "D", weight: 5 },
    { from: "B", to: "E", weight: 10 },
    { from: "C", to: "B", weight: 1 },
    { from: "C", to: "E", weight: 3 },
    { from: "C", to: "F", weight: 8 },
    { from: "D", to: "G", weight: 3 },
    { from: "E", to: "D", weight: 2 },
    { from: "E", to: "G", weight: 6 },
    { from: "E", to: "H", weight: 5 },
    { from: "F", to: "H", weight: 1 },
    { from: "G", to: "H", weight: 2 },
  ],
};

export const CODE = {
  1: "dist[source] = 0; push(source, 0);",
  2: "while (!priorityQueue.empty()) {",
  3: "  (node, distance) = priorityQueue.popMin();",
  4: "  if (distance != dist[node] || settled[node]) continue;",
  5: "  settled[node] = true;",
  6: "  for (edge (node, next, weight) : adj[node]) {",
  7: "    candidate = dist[node] + weight;",
  8: "    if (candidate < dist[next]) {",
  9: "      dist[next] = candidate; previous[next] = node;",
  10: "      priorityQueue.push(next, candidate);",
  11: "    }",
  12: "  }",
  13: "}",
  14: "path = reconstruct(previous, destination);",
};

const compareQueueEntries = (a, b) =>
  a.distance - b.distance || a.node.localeCompare(b.node) || a.sequence - b.sequence;

class MinPriorityQueue {
  #items = [];

  get size() {
    return this.#items.length;
  }

  push(item) {
    this.#items.push(item);
    let index = this.#items.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (compareQueueEntries(this.#items[parent], this.#items[index]) <= 0) break;
      [this.#items[parent], this.#items[index]] = [this.#items[index], this.#items[parent]];
      index = parent;
    }
  }

  popMin() {
    const minimum = this.#items[0];
    const last = this.#items.pop();
    if (this.#items.length && last) {
      this.#items[0] = last;
      let index = 0;
      while (true) {
        const left = index * 2 + 1;
        const right = left + 1;
        let smallest = index;
        if (left < this.#items.length && compareQueueEntries(this.#items[left], this.#items[smallest]) < 0) {
          smallest = left;
        }
        if (right < this.#items.length && compareQueueEntries(this.#items[right], this.#items[smallest]) < 0) {
          smallest = right;
        }
        if (smallest === index) break;
        [this.#items[index], this.#items[smallest]] = [this.#items[smallest], this.#items[index]];
        index = smallest;
      }
    }
    return minimum;
  }

  snapshot() {
    return this.#items.slice().sort(compareQueueEntries).map(({ node, distance }) => ({ node, distance }));
  }
}

function validateGraph(graph, source, destination) {
  if (!graph || !Array.isArray(graph.nodes) || graph.nodes.length === 0 || !Array.isArray(graph.edges)) {
    throw new TypeError("Graph must contain at least one node and an edge list.");
  }
  const ids = new Set();
  for (const node of graph.nodes) {
    if (!node || typeof node.id !== "string" || !node.id.trim()) {
      throw new TypeError("Graph nodes must have non-empty string ids.");
    }
    if (ids.has(node.id)) throw new RangeError(`Graph node ids must be unique: ${node.id}.`);
    ids.add(node.id);
  }
  if (!ids.has(source)) throw new RangeError(`Source node ${source} is not in the graph.`);
  if (!ids.has(destination)) throw new RangeError(`Destination node ${destination} is not in the graph.`);
  for (const edge of graph.edges) {
    if (!edge || !ids.has(edge.from) || !ids.has(edge.to)) {
      throw new RangeError("Every edge endpoint must refer to a graph node.");
    }
    if (typeof edge.weight !== "number" || !Number.isFinite(edge.weight) || edge.weight < 0) {
      throw new RangeError("Dijkstra requires finite, non-negative edge weights.");
    }
  }
}

function adjacency(graph) {
  const neighbours = new Map(graph.nodes.map(({ id }) => [id, []]));
  for (const edge of graph.edges) {
    neighbours.get(edge.from).push({ node: edge.to, weight: edge.weight });
    if (!graph.directed) neighbours.get(edge.to).push({ node: edge.from, weight: edge.weight });
  }
  for (const edges of neighbours.values()) {
    edges.sort((a, b) => a.node.localeCompare(b.node) || a.weight - b.weight);
  }
  return neighbours;
}

function reconstructPath(previous, source, destination) {
  if (!Number.isFinite(previous.distances[destination])) return null;
  const reversed = [];
  let node = destination;
  while (node !== null) {
    reversed.push(node);
    if (node === source) break;
    node = previous.predecessors[node];
    if (reversed.length > Object.keys(previous.distances).length) {
      throw new Error("Predecessor chain contains a cycle.");
    }
  }
  return reversed.at(-1) === source ? reversed.reverse() : null;
}

function runDijkstra(graph, source, destination, onStep) {
  validateGraph(graph, source, destination);
  const neighbours = adjacency(graph);
  const distances = Object.fromEntries(graph.nodes.map(({ id }) => [id, Infinity]));
  const predecessors = Object.fromEntries(graph.nodes.map(({ id }) => [id, null]));
  const settled = new Set();
  const settledOrder = [];
  const relaxedEdges = [];
  const queue = new MinPriorityQueue();
  let sequence = 0;
  let current = null;
  let checking = null;
  let candidateDistance = null;
  let lastAttempt = null;
  let lastUpdated = null;

  const push = (line, message, narration, extra = {}) => onStep?.({
    distances: { ...distances },
    predecessors: { ...predecessors },
    settled: [...settled],
    settledOrder: [...settledOrder],
    queue: queue.snapshot(),
    relaxedEdges: relaxedEdges.map((edge) => ({ ...edge })),
    current,
    checking,
    candidateDistance,
    lastAttempt: lastAttempt ? { ...lastAttempt } : null,
    lastUpdated,
    line,
    message,
    narration: narration.en,
    authored: { hinglish: narration.hinglish },
    ...extra,
  });

  distances[source] = 0;
  queue.push({ node: source, distance: 0, sequence: sequence++ });
  push(1, `Set distance(${source}) = 0 and enqueue it`, {
    en: `Set the source ${source} distance to zero and add it to the min-priority queue.`,
    hinglish: {
      text: `Source ${source} ki distance zero karo aur min-priority queue mein daalo.`,
      speech: `सोर्स ${source} की दूरी शून्य करो और मिन-प्रायोरिटी क्यू में डालो।`,
    },
  });

  while (queue.size) {
    const item = queue.popMin();
    current = item.node;
    checking = null;
    candidateDistance = null;
    push(3, `Extract ${item.node} at distance ${item.distance}`, {
      en: `Extract node ${item.node} with tentative distance ${item.distance} from the min-priority queue.`,
      hinglish: {
        text: `Min-priority queue se node ${item.node} ko distance ${item.distance} ke saath nikalo.`,
        speech: `मिन-प्रायोरिटी क्यू से नोड ${item.node} को दूरी ${item.distance} के साथ निकालो।`,
      },
    }, { popped: item });

    if (item.distance !== distances[item.node] || settled.has(item.node)) {
      push(4, `Skip stale queue entry for ${item.node}`, {
        en: `Skip this stale queue entry; a shorter distance was already found or the node is settled.`,
        hinglish: {
          text: `Is stale queue entry ko chhodo; pehle hi chhoti distance mil chuki hai ya node settled hai.`,
          speech: `इस स्टेल क्यू एंट्री को छोड़ो; पहले ही छोटी दूरी मिल चुकी है या नोड सेटल्ड है।`,
        },
      });
      continue;
    }

    settled.add(item.node);
    settledOrder.push(item.node);
    push(5, `Settle ${item.node} at distance ${distances[item.node]}`, {
      en: `Settle node ${item.node}; its shortest distance is now final at ${distances[item.node]}.`,
      hinglish: {
        text: `Node ${item.node} ko settle karo; uski shortest distance ${distances[item.node]} final hai.`,
        speech: `नोड ${item.node} को सेटल करो; उसकी शॉर्टेस्ट दूरी ${distances[item.node]} फाइनल है।`,
      },
    });

    for (const edge of neighbours.get(item.node)) {
      checking = edge.node;
      candidateDistance = distances[item.node] + edge.weight;
      if (!Number.isFinite(candidateDistance)) {
        throw new RangeError("A path distance exceeded the finite numeric range.");
      }
      lastAttempt = {
        from: item.node,
        to: edge.node,
        weight: edge.weight,
        distance: candidateDistance,
        previousDistance: distances[edge.node],
        updated: candidateDistance < distances[edge.node],
      };
      push(6, `Inspect edge ${item.node} → ${edge.node} (weight ${edge.weight})`, {
        en: `Try edge ${item.node} to ${edge.node} with weight ${edge.weight}; candidate distance is ${candidateDistance}.`,
        hinglish: {
          text: `${item.node} se ${edge.node} edge weight ${edge.weight} dekho; candidate distance ${candidateDistance} hai.`,
          speech: `${item.node} से ${edge.node} एज वेट ${edge.weight} देखो; कैंडिडेट दूरी ${candidateDistance} है।`,
        },
      });

      if (candidateDistance < distances[edge.node]) {
        distances[edge.node] = candidateDistance;
        predecessors[edge.node] = item.node;
        lastUpdated = edge.node;
        relaxedEdges.push({ from: item.node, to: edge.node });
        push(9, `Update distance(${edge.node}) = ${candidateDistance}`, {
          en: `A shorter route was found: set distance(${edge.node}) to ${candidateDistance} and predecessor to ${item.node}.`,
          hinglish: {
            text: `Chhota route mila: distance(${edge.node}) ${candidateDistance} aur predecessor ${item.node} set karo.`,
            speech: `छोटा रूट मिला: distance(${edge.node}) ${candidateDistance} और प्रेडेसेसर ${item.node} सेट करो।`,
          },
        });
        queue.push({ node: edge.node, distance: candidateDistance, sequence: sequence++ });
        push(10, `Add ${edge.node} at distance ${candidateDistance} to the queue`, {
          en: `Add node ${edge.node} at distance ${candidateDistance} to the min-priority queue.`,
          hinglish: {
            text: `Node ${edge.node} ko distance ${candidateDistance} ke saath min-priority queue mein daalo.`,
            speech: `नोड ${edge.node} को दूरी ${candidateDistance} के साथ मिन-प्रायोरिटी क्यू में डालो।`,
          },
        });
      } else {
        lastUpdated = null;
        push(8, `Keep distance(${edge.node}) = ${distances[edge.node]}`, {
          en: `Candidate distance ${candidateDistance} is not smaller than ${distances[edge.node]}, so keep the current route.`,
          hinglish: {
            text: `Candidate distance ${candidateDistance}, ${distances[edge.node]} se chhoti nahi; current route rakho.`,
            speech: `कैंडिडेट दूरी ${candidateDistance}, ${distances[edge.node]} से छोटी नहीं; मौजूदा रूट रखो।`,
          },
        });
      }
    }
  }

  const path = reconstructPath({ distances, predecessors }, source, destination);
  const distance = distances[destination];
  push(14, path
    ? `Shortest path ${path.join(" → ")}; total distance ${distance}`
    : `Destination ${destination} is unreachable from ${source}`, path
    ? {
      en: `The shortest path from ${source} to ${destination} is ${path.join(" to ")} with total distance ${distance}.`,
      hinglish: {
        text: `${source} se ${destination} ka shortest path ${path.join(" se ")} hai; total distance ${distance}.`,
        speech: `${source} से ${destination} का शॉर्टेस्ट पाथ ${path.join(" से ")} है; कुल दूरी ${distance}।`,
      },
    }
    : {
      en: `No route reaches destination ${destination} from ${source}; it is unreachable.`,
      hinglish: {
        text: `Source ${source} se destination ${destination} tak koi route nahi; yeh unreachable hai.`,
        speech: `सोर्स ${source} से डेस्टिनेशन ${destination} तक कोई रूट नहीं; यह अनरीचेबल है।`,
      },
    }, {
      finalPath: path,
      totalDistance: Number.isFinite(distance) ? distance : null,
      unreachable: path === null,
      finished: true,
    });

  return {
    distances,
    predecessors,
    path,
    distance: Number.isFinite(distance) ? distance : Infinity,
    settledOrder,
  };
}

/**
 * Shortest paths for all nodes; the destination path is reconstructed at completion.
 * Lazy duplicate heap entries make this O((V + E) log(V + E)) time and O(V + E) space.
 */
export function dijkstraShortestPath(graph, source, destination) {
  return runDijkstra(graph, source, destination);
}

/** Generate deterministic, narrated snapshots for every queue and edge-relaxation action. */
export function dijkstraSteps(graph, source, destination) {
  const steps = [];
  runDijkstra(graph, source, destination, (step) => steps.push(step));
  return steps.map((step) => ({
    ...step,
    source,
    destination,
    graph,
    result: step.finished
      ? step.unreachable
        ? `Unreachable from ${source} to ${destination}`
        : `${step.finalPath.join(" → ")} (${step.totalDistance})`
      : "in progress",
  }));
}
