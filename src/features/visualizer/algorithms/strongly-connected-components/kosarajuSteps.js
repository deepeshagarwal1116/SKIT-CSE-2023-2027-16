// Pure step generator for Kosaraju's strongly connected components algorithm.
export const GRAPH = {
  nodes: [
    { id: "A", x: 8, y: 20 }, { id: "B", x: 8, y: 78 },
    { id: "C", x: 38, y: 20 }, { id: "D", x: 38, y: 78 },
    { id: "E", x: 68, y: 20 }, { id: "F", x: 68, y: 78 },
    { id: "G", x: 94, y: 50 },
  ],
  edges: [
    { from: "A", to: "B" }, { from: "B", to: "A" },
    { from: "B", to: "C" }, { from: "C", to: "D" }, { from: "D", to: "C" },
    { from: "F", to: "F" },
  ],
};

export const CODE = {
  1: "function kosaraju(graph) {",
  2: "  visited = [];  finishStack = [];",
  3: "  for (v : vertices)",
  4: "    if (!visited[v]) dfs1(v);",
  5: "  dfs1(v):",
  6: "    visited[v] = true;",
  7: "    for (u : adj[v]) if (!visited[u]) dfs1(u);",
  8: "    finishStack.push(v);",
  9: "  transpose = reverseAllEdges(graph);",
  10: "  visited = [];  components = [];",
  11: "  while (!finishStack.empty()) {",
  12: "    v = finishStack.pop();",
  13: "    if (!visited[v]) components.push(dfs2(v, transpose));",
  14: "  }",
  15: "}",
};

const adjOf = (nodes, edges) => {
  const adj = Object.fromEntries(nodes.map((n) => [n.id, []]));
  for (const { from, to } of edges) adj[from].push(to);
  for (const id of Object.keys(adj)) adj[id].sort();
  return adj;
};

export function kosarajuSteps(graph = GRAPH) {
  const ids = graph.nodes.map((n) => n.id);
  const adj = adjOf(graph.nodes, graph.edges);
  const transposeEdges = graph.edges.map((e) => ({ from: e.to, to: e.from }));
  const transposeAdj = adjOf(graph.nodes, transposeEdges);
  const steps = [];
  const finishStack = [];
  const visited = new Set();
  const callStack = [];

  const push = (fields) => steps.push({
    phase: "first",
    callStack: callStack.slice(),
    finishStack: finishStack.slice(),
    visited: [...visited],
    active: null,
    currentEdge: null,
    traversalEdges: [],
    reversingEdges: [],
    transpose: false,
    components: [],
    sccMap: {},
    finishingOrder: [],
    line: 1,
    message: "",
    narration: "",
    finished: false,
    ...fields,
  });

  push({ line: 1, message: "Kosaraju starts on the original directed graph.", narration: "Kosaraju begins on the original directed graph. The first DFS pass records each node's finishing time by push-to-stack order." });

  const dfs1 = (v) => {
    visited.add(v);
    callStack.push(v);
    push({ active: v, callStack: callStack.slice(), line: 6, message: `DFS1 visits ${v}; push ${v} onto the call stack.`, narration: `In the first pass, visit ${v} and mark it visited.` });
    for (const u of adj[v]) {
      push({ active: v, currentEdge: [v, u], traversalEdges: [[v, u]], line: 7, message: `Explore edge ${v} → ${u}.`, narration: `Explore directed edge ${v} to ${u}.` });
      if (!visited.has(u)) dfs1(u);
    }
    callStack.pop();
    finishStack.push(v);
    push({ active: v, callStack: callStack.slice(), finishStack: finishStack.slice(), line: 8, message: `DFS1 finishes ${v}; push ${v} onto the finishing stack.`, narration: `Finish DFS from ${v}. All descendants are done, so push ${v} onto the finishing stack.` });
  };

  for (const id of ids) {
    if (!visited.has(id)) dfs1(id);
  }
  const finishingOrder = finishStack.slice();
  push({ phase: "transpose", active: null, finishStack: finishStack.slice(), finishingOrder, reversingEdges: graph.edges.map((e) => [e.from, e.to]), line: 9, message: "Reverse every directed edge to construct the transpose graph.", narration: "Every original edge is reversed. Highlighted edges show the transposition, including self-loops." });

  const secondVisited = new Set();
  const components = [];
  const sccMap = {};
  let componentIndex = 0;
  push({ phase: "transpose", transpose: true, finishStack: finishStack.slice(), finishingOrder, reversingEdges: [], line: 10, message: "Reset visited nodes; the transpose graph is ready.", narration: "Reset the visited set for the second pass. The finishing stack is processed from top to bottom." });

  const dfs2 = (v) => {
    secondVisited.add(v);
    callStack.push(v);
    components[componentIndex].push(v);
    sccMap[v] = componentIndex;
    push({ phase: "second", transpose: true, active: v, callStack: callStack.slice(), finishStack: finishStack.slice(), visited: [...secondVisited], components: components.map((c) => c.slice()), sccMap: { ...sccMap }, line: 13, message: `DFS2 visits ${v} and assigns it to component ${componentIndex + 1}.`, narration: `On the transpose graph, visit ${v} and add it to strongly connected component ${componentIndex + 1}.` });
    for (const u of transposeAdj[v]) {
      push({ phase: "second", transpose: true, active: v, currentEdge: [v, u], traversalEdges: [[v, u]], callStack: callStack.slice(), finishStack: finishStack.slice(), visited: [...secondVisited], components: components.map((c) => c.slice()), sccMap: { ...sccMap }, line: 13, message: `Explore transpose edge ${v} → ${u}.`, narration: `Explore reversed edge ${v} to ${u} in the transpose graph.` });
      if (!secondVisited.has(u)) dfs2(u);
    }
    callStack.pop();
  };

  while (finishStack.length) {
    const v = finishStack.pop();
    if (!secondVisited.has(v)) {
      components.push([]);
      dfs2(v);
      componentIndex += 1;
    }
  }
  push({ phase: "second", transpose: true, finishStack: [], finishingOrder, visited: [...secondVisited], components: components.map((c) => c.slice()), sccMap: { ...sccMap }, line: 15, message: `Final SCCs: ${components.map((c) => `{${c.join(", ")}}`).join(", ")}`, narration: `The second pass is complete. The strongly connected components are ${components.map((c) => c.join(", ")).join("; ")}.`, finished: true });
  return steps;
}
