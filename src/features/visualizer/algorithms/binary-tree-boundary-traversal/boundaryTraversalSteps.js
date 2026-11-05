import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

export const CODE = {
  1: "if (root == nullptr) return;",
  2: "add root;",
  3: "add left boundary, excluding leaves;",
  4: "add all leaves from left to right;",
  5: "collect right boundary, excluding leaves;",
  6: "reverse and append the right boundary;",
  7: "return boundary;",
};

const SAY = {
  start: () => ({
    en: "Traverse the binary tree boundary anti-clockwise: root, left boundary, leaves from left to right, then the reversed right boundary.",
    hinglish: {
      text: "Binary tree boundary ko anti-clockwise traverse karo: root, left boundary, left se right leaves, phir reversed right boundary.",
      speech: "बाइनरी ट्री बाउंड्री को एंटी-क्लॉकवाइज़ ट्रैवर्स करो: रूट, लेफ्ट बाउंड्री, लेफ्ट से राइट लीव्ज़, फिर रिवर्स्ड राइट बाउंड्री।",
    },
  }),
  empty: () => ({
    en: "The tree is empty, so its boundary traversal is empty.",
    hinglish: {
      text: "Tree empty hai, isliye uski boundary traversal bhi empty hai.",
      speech: "ट्री एम्प्टी है, इसलिए उसकी बाउंड्री ट्रैवर्सल भी एम्प्टी है।",
    },
  }),
  root: ({ value }) => ({
    en: `Add root node ${value} first. The root is listed only once, even when it is also a leaf.`,
    hinglish: {
      text: `Sabse pehle root node ${value} jodo. Root leaf bhi ho tab bhi use sirf ek baar jodte hain.`,
      speech: `सबसे पहले रूट नोड ${value} जोड़ो। रूट लीफ भी हो तब भी उसे सिर्फ एक बार जोड़ते हैं।`,
    },
  }),
  left: ({ value, child, side }) => ({
    en: `Add non-leaf node ${value} to the left boundary. Continue through its ${side} child ${child}.`,
    hinglish: {
      text: `Non-leaf node ${value} ko left boundary mein jodo. Uske ${side} child ${child} se aage badho.`,
      speech: `नॉन लीफ नोड ${value} को लेफ्ट बाउंड्री में जोड़ो। उसके ${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड ${child} से आगे बढ़ो।`,
    },
  }),
  leaf: ({ value, side }) => ({
    en: `Visit leaf ${value} during the left-to-right leaf sweep${side ? ` in the ${side} subtree` : ""}.`,
    hinglish: {
      text: `Left-to-right leaf sweep mein leaf ${value} visit karo${side ? `, ${side} subtree mein` : ""}.`,
      speech: `लेफ्ट टू राइट लीफ स्वीप में लीफ ${value} विज़िट करो${side ? `, ${side === "left" ? "लेफ्ट" : "राइट"} सबट्री में` : ""}।`,
    },
  }),
  right: ({ value, child, side }) => ({
    en: `Collect non-leaf node ${value} for the right boundary. Continue through its ${side} child ${child}; append this boundary in reverse later.`,
    hinglish: {
      text: `Non-leaf node ${value} ko right boundary ke liye collect karo. Uske ${side} child ${child} par jao; is boundary ko baad mein reverse karke jodenge.`,
      speech: `नॉन लीफ नोड ${value} को राइट बाउंड्री के लिए कलेक्ट करो। उसके ${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड ${child} पर जाओ; इस बाउंड्री को बाद में रिवर्स करके जोड़ेंगे।`,
    },
  }),
  appendRight: ({ values }) => ({
    en: values.length
      ? `Reverse the collected right boundary and append ${values.join(", ")}.`
      : "There are no non-leaf nodes on the right boundary to append.",
    hinglish: {
      text: values.length
        ? `Collected right boundary ko reverse karke ${values.join(", ")} jodo.`
        : "Right boundary par append karne ke liye koi non-leaf node nahi hai.",
      speech: values.length
        ? `कलेक्टेड राइट बाउंड्री को रिवर्स करके ${values.join(", ")} जोड़ो।`
        : "राइट बाउंड्री पर जोड़ने के लिए कोई नॉन लीफ नोड नहीं है।",
    },
  }),
  done: ({ values }) => ({
    en: `Boundary traversal is complete. Anti-clockwise order: ${values.length ? values.join(", ") : "empty"}.`,
    hinglish: {
      text: `Boundary traversal complete hai. Anti-clockwise order: ${values.length ? values.join(", ") : "empty"}.`,
      speech: `बाउंड्री ट्रैवर्सल कम्प्लीट है। एंटी-क्लॉकवाइज़ ऑर्डर: ${values.length ? values.join(", ") : "एम्प्टी"}।`,
    },
  }),
};

const nodeValue = (nodes, id) => id === null ? null : nodes[id].value;
const isLeaf = (nodes, id) => nodes[id].left === null && nodes[id].right === null;

/**
 * Generate steps for anti-clockwise binary tree boundary traversal.
 * Level-order input is comma-separated; use `null` for missing child positions.
 */
export function boundaryTraversalSteps(input) {
  const { nodes, root } = parseBinaryTree(input, { allowDuplicates: true, allowEmpty: true });
  const steps = [];
  const boundary = [];
  const boundarySet = new Set();
  const roles = {};
  const push = (phase, message, narration, current = null, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      phase,
      current,
      line: extra.line ?? 1,
      message,
      narration: en,
      authored,
      ...extra,
      boundary: boundary.slice(),
      roles: { ...roles },
    });
  };
  const valueLabel = (id) => nodeValue(nodes, id) ?? "null";
  push("start", `boundary(root=${valueLabel(root)})`, SAY.start(), root);

  if (root === null) {
    push("done", "Boundary = []", SAY.empty(), null, { line: 7, result: [] });
    return { nodes, root, result: [], steps };
  }

  boundary.push(root);
  boundarySet.add(root);
  roles[root] = "root";
  push("root", `Add root ${valueLabel(root)}`, SAY.root({ value: valueLabel(root) }), root, { line: 2 });

  if (isLeaf(nodes, root)) {
    push("done", `Boundary = ${valueLabel(root)}`, SAY.done({ values: boundary.map((id) => valueLabel(id)) }), root, {
      line: 7,
      result: boundary.slice(),
    });
    return { nodes, root, result: boundary, steps };
  }

  let current = nodes[root].left;
  while (current !== null && !isLeaf(nodes, current)) {
    boundary.push(current);
    boundarySet.add(current);
    roles[current] = "left-boundary";
    const child = nodes[current].left ?? nodes[current].right;
    const side = nodes[current].left !== null ? "left" : "right";
    push("left-boundary", `Add ${valueLabel(current)} to the left boundary`, SAY.left({
      value: valueLabel(current), child: valueLabel(child), side,
    }), current, { line: 3 });
    current = child;
  }

  function collectLeaves(id, side = null) {
    if (id === null) return;
    if (isLeaf(nodes, id)) {
      if (!boundarySet.has(id)) {
        boundary.push(id);
        boundarySet.add(id);
        roles[id] = "leaf";
        push("leaf", `Add leaf ${valueLabel(id)}`, SAY.leaf({ value: valueLabel(id), side }), id, { line: 4 });
      }
      return;
    }
    collectLeaves(nodes[id].left, side ?? "left");
    collectLeaves(nodes[id].right, side ?? "right");
  }

  collectLeaves(root);

  const rightBoundary = [];
  current = nodes[root].right;
  while (current !== null && !isLeaf(nodes, current)) {
    if (!boundarySet.has(current)) {
      rightBoundary.push(current);
      roles[current] = "right-boundary";
      const child = nodes[current].right ?? nodes[current].left;
      const side = nodes[current].right !== null ? "right" : "left";
      push("right-boundary", `Collect ${valueLabel(current)} for the right boundary`, SAY.right({
        value: valueLabel(current), child: valueLabel(child), side,
      }), current, { line: 5, rightBoundary: rightBoundary.slice() });
    }
    current = nodes[current].right ?? nodes[current].left;
  }

  const reversedRightBoundary = rightBoundary.slice().reverse();
  for (const id of reversedRightBoundary) {
    if (!boundarySet.has(id)) {
      boundary.push(id);
      boundarySet.add(id);
    }
  }
  push("append-right", "Append the right boundary in reverse", SAY.appendRight({
    values: reversedRightBoundary.map((id) => valueLabel(id)),
  }), reversedRightBoundary.at(-1) ?? null, {
    line: 6,
    rightBoundary: rightBoundary.slice(),
    appendedRightBoundary: reversedRightBoundary,
  });

  const result = boundary.slice();
  push("done", `Boundary = ${result.map((id) => valueLabel(id)).join(", ")}`, SAY.done({
    values: result.map((id) => valueLabel(id)),
  }), null, { line: 7, result });

  return { nodes, root, result, steps };
}
