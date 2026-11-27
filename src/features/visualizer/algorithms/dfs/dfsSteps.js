// Step generator for the Depth-First Search visualizer (GraphView + CallStack). Pure: no React.
// Recursive DFS on the same graph as the BFS visualizer, so the two orders can be compared.
// Every step carries the call stack (bottom first), discovery/finish times and the DFS tree.

import { GRAPH, adjacency } from "../bfs/bfsSteps.js";

export { GRAPH };

export const CODE = {
  1: "void dfs(int node) {",
  2: "  visited[node] = true;  order.push_back(node);  // discover",
  3: "  for (int next : adj[node]) {",
  4: "    if (visited[next]) continue;  // already seen",
  5: "    dfs(next);  // go deeper first",
  6: "  }",
  7: "}  // finished: backtrack to the caller",
  8: "dfs(start);",
};

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const list = (items) => items.join(", ");

const SAY = {
  start: ({ start }) =>
    t(
      `Start depth-first search at node ${start}. DFS follows one path as deep as it can, and only when it gets stuck does it backtrack to the last node that still has an unvisited neighbour. The recursion's call stack remembers the way back.`,
      `Node ${start} se depth-first search shuru karo. DFS ek raaste par jitna ho sake utna gehra jaata hai, aur atakne par hi us aakhri node par wapas aata hai jiska koi neighbour abhi unvisited hai. Recursion ka call stack wapas ka raasta yaad rakhta hai.`,
      `नोड ${start} से डेप्थ-फर्स्ट सर्च शुरू करो। DFS एक रास्ते पर जितना हो सके उतना गहरा जाता है, और अटकने पर ही उस आखरी नोड पर वापस आता है जिसका कोई नेबर अभी अनविज़िटेड है। रिकर्शन का कॉल स्टैक वापस का रास्ता याद रखता है।`
    ),
  discover: ({ node, order, depth }) =>
    t(
      `Call dfs(${node}). Mark ${node} visited and add it to the order: ${list(order)}. The call stack is ${depth} deep.`,
      `dfs(${node}) call karo. ${node} ko visited mark karo aur order mein jodo: ${list(order)}. Call stack ${depth} gehra hai.`,
      `dfs(${node}) कॉल करो। ${node} को विज़िटेड मार्क करो और ऑर्डर में जोड़ो: ${list(order)}। कॉल स्टैक ${depth} गहरा है।`
    ),
  look: ({ node, next }) =>
    t(
      `Neighbours of ${node}, in order: ${list(next)}. Try them one at a time.`,
      `${node} ke neighbours, order mein: ${list(next)}. Inhe ek-ek karke try karo.`,
      `${node} के नेबर्स, ऑर्डर में: ${list(next)}। इन्हें एक-एक करके ट्राई करो।`
    ),
  skip: ({ node, next, onStack }) =>
    onStack
      ? t(
          `${next} is already visited: it is still on the call stack, an ancestor of ${node}. Skip it.`,
          `${next} pehle se visited hai: woh abhi call stack par hai, ${node} ka ancestor. Use chhod do.`,
          `${next} पहले से विज़िटेड है: वो अभी कॉल स्टैक पर है, ${node} का एंसेस्टर। उसे छोड़ दो।`
        )
      : t(
          `${next} is already visited and finished. Skip it.`,
          `${next} pehle se visited aur finished hai. Use chhod do.`,
          `${next} पहले से विज़िटेड और फ़िनिश्ड है। उसे छोड़ दो।`
        ),
  deeper: ({ node, next }) =>
    t(
      `${next} is not visited yet. Go deeper right away: call dfs(${next}) before looking at the rest of ${node}'s neighbours.`,
      `${next} abhi visited nahi hai. Turant gehre jao: ${node} ke baaki neighbours dekhne se pehle dfs(${next}) call karo.`,
      `${next} अभी विज़िटेड नहीं है। तुरंत गहरे जाओ: ${node} के बाकी नेबर्स देखने से पहले dfs(${next}) कॉल करो।`
    ),
  finish: ({ node, parent }) =>
    parent === null
      ? t(
          `Every neighbour of ${node} is visited, so dfs(${node}) finishes. It was the first call, so the stack is now empty.`,
          `${node} ke saare neighbours visited hain, isliye dfs(${node}) khatam. Yeh pehli call thi, isliye stack ab khaali hai.`,
          `${node} के सारे नेबर्स विज़िटेड हैं, इसलिए dfs(${node}) खत्म। ये पहली कॉल थी, इसलिए स्टैक अब खाली है।`
        )
      : t(
          `Every neighbour of ${node} is visited, so dfs(${node}) finishes and returns. Backtrack to ${parent} and carry on with its next neighbour.`,
          `${node} ke saare neighbours visited hain, isliye dfs(${node}) khatam hokar return karta hai. ${parent} par wapas jao aur uske agle neighbour se aage badho.`,
          `${node} के सारे नेबर्स विज़िटेड हैं, इसलिए dfs(${node}) खत्म होकर रिटर्न करता है। ${parent} पर वापस जाओ और उसके अगले नेबर से आगे बढ़ो।`
        ),
  done: ({ order, maxDepth }) =>
    t(
      `Done. Depth-first order: ${list(order)}. The call stack went ${maxDepth} deep. Each node is visited once and each edge checked twice, so DFS takes O(V + E) time.`,
      `Ho gaya. Depth-first order: ${list(order)}. Call stack ${maxDepth} tak gehra gaya. Har node ek baar visit hota hai aur har edge do baar check hoti hai, isliye DFS O(V + E) time leta hai.`,
      `हो गया। डेप्थ-फर्स्ट ऑर्डर: ${list(order)}। कॉल स्टैक ${maxDepth} तक गहरा गया। हर नोड एक बार विज़िट होता है और हर एज दो बार चेक होती है, इसलिए DFS O(V + E) टाइम लेता है।`
    ),
};

/**
 * @returns steps: { stack, visited, finished, current, checking, order, discovery, finish,
 *   treeEdges, maxDepth, line, message, narration, authored }
 *   stack      ids of the nodes whose dfs() call is running, bottom (first call) first
 *   discovery  { [id]: time } when each node was first visited; finish { [id]: time } when its call returned
 */
export function dfsSteps(graph, start) {
  const adj = adjacency(graph);
  const steps = [];
  const stack = [];
  const visited = new Set();
  const finished = new Set();
  const order = [];
  const discovery = {};
  const finish = {};
  const treeEdges = [];
  let clock = 0;
  let maxDepth = 0;
  let current = null;
  let checking = null;

  const push = (line, message, { en, ...authored }) =>
    steps.push({
      stack: stack.slice(),
      visited: [...visited],
      finished: [...finished],
      current,
      checking,
      order: order.slice(),
      discovery: { ...discovery },
      finish: { ...finish },
      treeEdges: treeEdges.slice(),
      maxDepth,
      line,
      message,
      narration: en,
      authored,
    });

  const dfs = (node) => {
    stack.push(node);
    maxDepth = Math.max(maxDepth, stack.length);
    visited.add(node);
    order.push(node);
    discovery[node] = ++clock;
    current = node;
    checking = null;
    push(2, `dfs(${node}): discover at time ${discovery[node]}`, SAY.discover({ node, order, depth: stack.length }));
    push(3, `adj[${node}] = ${adj[node].join(" ")}`, SAY.look({ node, next: adj[node] }));

    for (const next of adj[node]) {
      current = node;
      checking = next;
      if (visited.has(next)) {
        push(4, `${next} already visited`, SAY.skip({ node, next, onStack: stack.includes(next) }));
        continue;
      }
      push(5, `dfs(${next})`, SAY.deeper({ node, next }));
      treeEdges.push([node, next]);
      dfs(next);
    }

    stack.pop();
    finished.add(node);
    finish[node] = ++clock;
    current = node;
    checking = null;
    push(7, `dfs(${node}) returns at time ${finish[node]}`, SAY.finish({ node, parent: stack.length ? stack.at(-1) : null }));
    current = stack.length ? stack.at(-1) : null;
  };

  push(8, `dfs(${start})`, SAY.start({ start }));
  dfs(start);
  current = null;
  checking = null;
  push(8, `order: ${order.join(" ")}`, SAY.done({ order, maxDepth }));
  return steps;
}
