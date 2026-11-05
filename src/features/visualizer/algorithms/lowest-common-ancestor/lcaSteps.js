export const CODE = {
  1: "Node* lca(Node* root, Node* p, Node* q) {",
  2: "  if (root == nullptr) return nullptr;",
  3: "  if (root == p || root == q) return root;",
  4: "  Node* left = lca(root->left, p, q);",
  5: "  Node* right = lca(root->right, p, q);",
  6: "  if (left != nullptr && right != nullptr) return root;",
  7: "  return left != nullptr ? left : right;",
  8: "}",
};

const SAY = {
  start: ({ p, q, root }) => ({
    en: `Find the lowest common ancestor of ${p} and ${q} in a general binary tree rooted at ${root}. This solution assumes both target nodes exist.`,
    hinglish: {
      text: `${p} aur ${q} ka lowest common ancestor general binary tree mein dhoondho, jiska root ${root} hai. Yeh solution maanta hai ki dono target nodes tree mein hain.`,
      speech: `${p} और ${q} का लोएस्ट कॉमन एन्सेस्टर जनरल बाइनरी ट्री में ढूँढो, जिसका रूट ${root} है। यह सॉल्यूशन मानता है कि दोनों टार्गेट नोड्स ट्री में हैं।`,
    },
  }),
  enter: ({ value, side, depth }) => ({
    en: side
      ? `Recurse into the ${side} subtree at depth ${depth}${value === null ? ", which is empty." : `, reaching node ${value}.`}`
      : `Start the recursive search at root node ${value}.`,
    hinglish: {
      text: side
        ? `${side} subtree mein depth ${depth} par recurse karo${value === null ? ", jo khaali hai." : `, jahan node ${value} hai.`}`
        : `Root node ${value} par recursive search shuru karo.`,
      speech: side
        ? `${side === "left" ? "लेफ्ट" : "राइट"} सबट्री में डेप्थ ${depth} पर रिकर्स करो${value === null ? ", जो खाली है।" : `, जहाँ नोड ${value} है।`}`
        : `रूट नोड ${value} पर रिकर्सिव सर्च शुरू करो।`,
    },
  }),
  empty: ({ side }) => ({
    en: `This ${side || "subtree"} is empty. The base case returns null.`,
    hinglish: {
      text: `Yeh ${side || "subtree"} khaali hai. Base case null return karta hai.`,
      speech: `यह ${side === "left" ? "लेफ्ट सबट्री" : side === "right" ? "राइट सबट्री" : "सबट्री"} खाली है। बेस केस नल रिटर्न करता है।`,
    },
  }),
  target: ({ value, p, q }) => ({
    en: `Node ${value} is target ${value === p && value === q ? "p and q" : value === p ? "p" : "q"}. Return this node immediately; a node is its own ancestor.`,
    hinglish: {
      text: `Node ${value}, target ${value === p && value === q ? "p aur q" : value === p ? "p" : "q"} hai. Is node ko turant return karo; node apna khud ka ancestor hota hai.`,
      speech: `नोड ${value}, टार्गेट ${value === p && value === q ? "पी और क्यू" : value === p ? "पी" : "क्यू"} है। इस नोड को तुरंत रिटर्न करो; नोड अपना खुद का एन्सेस्टर होता है।`,
    },
  }),
  callLeft: ({ value }) => ({
    en: `At node ${value}, search the left subtree first.`,
    hinglish: {
      text: `Node ${value} par pehle left subtree search karo.`,
      speech: `नोड ${value} पर पहले लेफ्ट सबट्री सर्च करो।`,
    },
  }),
  gotLeft: ({ value, result }) => ({
    en: `The left subtree of ${value} returned ${result}. Keep this as the left result, then search the right subtree.`,
    hinglish: {
      text: `Node ${value} ki left subtree ne ${result} return kiya. Isse left result rakho, phir right subtree search karo.`,
      speech: `नोड ${value} की लेफ्ट सबट्री ने ${result} रिटर्न किया। इसे लेफ्ट रिज़ल्ट रखो, फिर राइट सबट्री सर्च करो।`,
    },
  }),
  gotRight: ({ value, result, left }) => ({
    en: `The right subtree of ${value} returned ${result}; the left result is ${left}. Now combine these results.`,
    hinglish: {
      text: `Node ${value} ki right subtree ne ${result} return kiya. Ab ise pehle se recorded left result ke saath combine karo.`,
      speech: `नोड ${value} की राइट सबट्री ने ${result} रिटर्न किया। अब इसे पहले से रिकॉर्डेड लेफ्ट रिज़ल्ट के साथ कंबाइन करो।`,
    },
  }),
  split: ({ value, left, right }) => ({
    en: `Node ${value} received ${left} from the left and ${right} from the right. Both are non-null, so this node is the LCA.`,
    hinglish: {
      text: `Node ${value} ko left se ${left} aur right se ${right} mila. Dono non-null hain, isliye yahi node LCA hai.`,
      speech: `नोड ${value} को लेफ्ट से ${left} और राइट से ${right} मिला। दोनों नॉन नल हैं, इसलिए यही नोड एल सी ए है।`,
    },
  }),
  propagate: ({ value, left, right, result }) => ({
    en: `At node ${value}, left returned ${left} and right returned ${right}. Only one result is non-null, so propagate ${result} upward.`,
    hinglish: {
      text: `Node ${value} par left ne ${left} aur right ne ${right} return kiya. Sirf ek result non-null hai, isliye ${result} ko upar bhejo.`,
      speech: `नोड ${value} पर लेफ्ट ने ${left} और राइट ने ${right} रिटर्न किया। सिर्फ एक रिज़ल्ट नॉन नल है, इसलिए ${result} को ऊपर भेजो।`,
    },
  }),
  done: ({ p, q, result }) => ({
    en: `The recursive search returned node ${result} as the lowest common ancestor of ${p} and ${q}.`,
    hinglish: {
      text: `Recursive search ne node ${result} ko ${p} aur ${q} ka lowest common ancestor return kiya.`,
      speech: `रिकर्सिव सर्च ने नोड ${result} को ${p} और ${q} का लोएस्ट कॉमन एन्सेस्टर रिटर्न किया।`,
    },
  }),
};

const nodeLabel = (nodes, id) => id === null ? "null" : String(nodes[id].value);
const cloneStack = (stack) => stack.map((frame) => ({ ...frame }));

/**
 * Parse comma-separated level-order values (`null` marks a missing child).
 * Node values must be unique so p and q identify one node each.
 */
export function parseBinaryTree(input, { allowDuplicates = false, allowEmpty = false } = {}) {
  if (typeof input !== "string") throw new Error("Enter a level-order binary tree.");
  if (!input.trim()) {
    if (allowEmpty) return { nodes: {}, root: null };
    throw new Error("Enter a level-order binary tree.");
  }
  const tokens = input.split(",").map((token) => token.trim());
  if (tokens.length > 31) throw new Error("Use at most 31 level-order positions (15 nodes).");
  if (tokens.some((token) => token === "")) throw new Error("Separate every value or null marker with a comma.");

  const values = tokens.map((token) => {
    if (token.toLowerCase() === "null") return null;
    if (!/^-?\d+$/.test(token)) throw new Error("Use whole numbers or null, separated by commas.");
    const value = Number(token);
    if (!Number.isSafeInteger(value) || value < -999 || value > 999) {
      throw new Error("Use node values from -999 to 999.");
    }
    return value;
  });
  const present = values.filter((value) => value !== null);
  if (present.length > 15) throw new Error("Use 15 nodes or fewer so the tree fits in the visualizer.");
  if (present.length === 0) {
    if (allowEmpty) return { nodes: {}, root: null };
    throw new Error("The binary tree must contain at least one node.");
  }
  if (!allowDuplicates && new Set(present).size !== present.length) {
    throw new Error("Use unique node values so p and q identify distinct nodes.");
  }

  if (values[0] === null) {
    if (values.slice(1).some((value) => value !== null)) {
      throw new Error("A non-empty node cannot follow an empty root.");
    }
    throw new Error("The binary tree must contain at least one node.");
  }

  const nodes = { 0: { value: values[0], left: null, right: null } };
  const parents = ["0"];
  let nextToken = 1;
  while (nextToken < values.length && parents.length) {
    const parentId = parents.shift();
    for (const side of ["left", "right"]) {
      if (nextToken >= values.length) break;
      const value = values[nextToken];
      if (value !== null) {
        const childId = String(nextToken);
        nodes[childId] = { value, left: null, right: null };
        nodes[parentId][side] = childId;
        parents.push(childId);
      }
      nextToken++;
    }
  }
  if (values.slice(nextToken).some((value) => value !== null)) {
    throw new Error("A node cannot appear after all level-order parents have been used.");
  }
  return { nodes, root: "0" };
}

/**
 * Generate a trace of recursive DFS for a general binary tree.
 * The standard algorithm assumes both target values exist; missing targets are rejected
 * before traversal rather than returning an ambiguous partial result.
 */
export function lcaSteps(input, p, q) {
  const { nodes, root } = parseBinaryTree(input);
  if (!Number.isSafeInteger(p) || !Number.isSafeInteger(q)) throw new Error("p and q must be whole-number node values.");
  const idOf = (value) => Object.keys(nodes).find((id) => nodes[id].value === value);
  const pId = idOf(p);
  const qId = idOf(q);
  if (pId === undefined || qId === undefined) throw new Error("Both target values p and q must be in the tree.");

  const steps = [];
  const stack = [];
  const visited = new Set();
  const push = (line, phase, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    const current = extra.current ?? null;
    const marks = Object.fromEntries([...visited].map((id) => [id, "visited"]));
    marks[pId] = marks[pId] ?? "compare";
    marks[qId] = marks[qId] ?? "compare";
    if (current !== null) marks[current] = extra.result === current ? "done" : "active";
    if (extra.phase === "done" && extra.result !== null) marks[extra.result] = "done";
    steps.push({
      line,
      phase,
      message,
      narration: en,
      authored,
      current,
      callSide: extra.callSide ?? null,
      path: stack.flatMap((frame) => frame.nodeId === null ? [] : [frame.nodeId]),
      stack: cloneStack(stack),
      marks,
      leftResult: extra.leftResult ?? null,
      rightResult: extra.rightResult ?? null,
      returned: extra.returned ?? null,
      result: extra.result ?? null,
      ...extra,
    });
  };

  push(1, "start", `lca(root=${nodeLabel(nodes, root)}, p=${p}, q=${q})`, SAY.start({
    p, q, root: nodeLabel(nodes, root),
  }), { current: root });

  function dfs(nodeId, parentSide = null, depth = 0) {
    const node = nodeId === null ? null : nodes[nodeId];
    const frame = {
      nodeId,
      side: parentSide,
      stage: "enter",
      leftResult: null,
      rightResult: null,
    };
    stack.push(frame);
    if (nodeId !== null) visited.add(nodeId);
    push(1, "call", `Call lca(${nodeLabel(nodes, nodeId)})`, SAY.enter({
      value: nodeLabel(nodes, nodeId),
      side: parentSide,
      depth,
    }), { current: nodeId, callSide: parentSide });

    const returnFromCall = (value, line, phase, message, narration) => {
      stack.pop();
      push(line, phase, message, narration, {
        current: nodeId,
        callSide: parentSide,
        returned: value,
        result: value,
        leftResult: frame.leftResult,
        rightResult: frame.rightResult,
      });
      return value;
    };

    if (nodeId === null) {
      push(2, "base-case", "root == nullptr, return nullptr", SAY.empty({ side: parentSide }), {
        current: null,
        callSide: parentSide,
      });
      return returnFromCall(null, 2, "return", "Return null", SAY.empty({ side: parentSide }));
    }

    if (node.value === p || node.value === q) {
      push(3, "target", `Found target ${node.value}; return this node`, SAY.target({
        value: node.value, p, q,
      }), { current: nodeId, callSide: parentSide });
      return returnFromCall(nodeId, 3, "return", `Return node ${node.value}`, SAY.target({
        value: node.value, p, q,
      }));
    }

    frame.stage = "left";
    push(4, "call-left", `Search left subtree of ${node.value}`, SAY.callLeft({ value: node.value }), {
      current: nodeId,
      callSide: "left",
      leftResult: frame.leftResult,
      rightResult: frame.rightResult,
    });
    frame.leftResult = dfs(node.left, "left", depth + 1);
    frame.stage = "right";
    push(4, "left-result", `Left result at ${node.value}: ${nodeLabel(nodes, frame.leftResult)}`, SAY.gotLeft({
      value: node.value, result: nodeLabel(nodes, frame.leftResult),
    }), {
      current: nodeId,
      callSide: "left",
      leftResult: frame.leftResult,
      rightResult: frame.rightResult,
      returned: frame.leftResult,
    });

    push(5, "call-right", `Search right subtree of ${node.value}`, SAY.gotLeft({
      value: node.value, result: nodeLabel(nodes, frame.leftResult),
    }), {
      current: nodeId,
      callSide: "right",
      leftResult: frame.leftResult,
      rightResult: frame.rightResult,
    });
    frame.rightResult = dfs(node.right, "right", depth + 1);
    push(5, "right-result", `Right result at ${node.value}: ${nodeLabel(nodes, frame.rightResult)}`, SAY.gotRight({
      value: node.value,
      result: nodeLabel(nodes, frame.rightResult),
      left: nodeLabel(nodes, frame.leftResult),
    }), {
      current: nodeId,
      callSide: "right",
      leftResult: frame.leftResult,
      rightResult: frame.rightResult,
      returned: frame.rightResult,
    });

    if (frame.leftResult !== null && frame.rightResult !== null) {
      push(6, "combine", `Both sides returned nodes; ${node.value} is the LCA`, SAY.split({
        value: node.value,
        left: nodeLabel(nodes, frame.leftResult),
        right: nodeLabel(nodes, frame.rightResult),
      }), {
        current: nodeId,
        leftResult: frame.leftResult,
        rightResult: frame.rightResult,
      });
      return returnFromCall(nodeId, 6, "return", `Return LCA node ${node.value}`, SAY.split({
        value: node.value,
        left: nodeLabel(nodes, frame.leftResult),
        right: nodeLabel(nodes, frame.rightResult),
      }));
    }

    const result = frame.leftResult ?? frame.rightResult;
    push(7, "propagate", `Propagate ${nodeLabel(nodes, result)} from node ${node.value}`, SAY.propagate({
      value: node.value,
      left: nodeLabel(nodes, frame.leftResult),
      right: nodeLabel(nodes, frame.rightResult),
      result: nodeLabel(nodes, result),
    }), {
      current: nodeId,
      leftResult: frame.leftResult,
      rightResult: frame.rightResult,
      returned: result,
    });
    return returnFromCall(result, 7, "return", `Return ${nodeLabel(nodes, result)}`, SAY.propagate({
      value: node.value,
      left: nodeLabel(nodes, frame.leftResult),
      right: nodeLabel(nodes, frame.rightResult),
      result: nodeLabel(nodes, result),
    }));
  }

  const result = dfs(root);
  const answer = nodeLabel(nodes, result);
  push(8, "done", `LCA(${p}, ${q}) = ${answer}`, SAY.done({ p, q, result: answer }), {
    current: result,
    result,
    returned: result,
    leftResult: null,
    rightResult: null,
  });
  return { nodes, root, pId, qId, result, steps };
}
