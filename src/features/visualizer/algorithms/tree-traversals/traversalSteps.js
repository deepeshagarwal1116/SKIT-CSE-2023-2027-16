// Step generator for the tree traversal visualizer (example of the TreeView kit).
// The input values are inserted into a binary search tree, which is then traversed
// in-order, pre-order or post-order.

export const MODES = {
  inorder: { label: "In-order (left, node, right)", order: ["left", "visit", "right"] },
  preorder: { label: "Pre-order (node, left, right)", order: ["visit", "left", "right"] },
  postorder: { label: "Post-order (left, right, node)", order: ["left", "right", "visit"] },
};

/** The code panel for a mode; lines 3–5 follow the mode's order. */
export function codeFor(mode) {
  const text = { left: "  traverse(node->left);", visit: "  visit(node);  // add to the output", right: "  traverse(node->right);" };
  const [a, b, c] = MODES[mode].order;
  return { 1: "void traverse(Node* node) {", 2: "  if (node == nullptr) return;", 3: text[a], 4: text[b], 5: text[c], 6: "}" };
}

const SAY = {
  start: ({ mode, root }) => ({
    en: `${mode === "inorder" ? "In-order" : mode === "preorder" ? "Pre-order" : "Post-order"} traversal starts at the root, node ${root}.`,
    hinglish: {
      text: `${mode === "inorder" ? "In-order" : mode === "preorder" ? "Pre-order" : "Post-order"} traversal root node ${root} se shuru hota hai.`,
      speech: `${mode === "inorder" ? "इन-ऑर्डर" : mode === "preorder" ? "प्री-ऑर्डर" : "पोस्ट-ऑर्डर"} ट्रैवर्सल रूट नोड ${root} से शुरू होता है।`,
    },
  }),
  enter: ({ value }) => ({
    en: `We are now at node ${value}.`,
    hinglish: { text: `Ab hum node ${value} par hain.`, speech: `अब हम नोड ${value} पर हैं।` },
  }),
  goLeft: ({ value, child }) => ({
    en: `Go to the left child of ${value}, which is ${child}.`,
    hinglish: {
      text: `${value} ke left child par jao, jo ${child} hai.`,
      speech: `${value} के लेफ्ट चाइल्ड पर जाओ, जो ${child} है।`,
    },
  }),
  goRight: ({ value, child }) => ({
    en: `Go to the right child of ${value}, which is ${child}.`,
    hinglish: {
      text: `${value} ke right child par jao, jo ${child} hai.`,
      speech: `${value} के राइट चाइल्ड पर जाओ, जो ${child} है।`,
    },
  }),
  noChild: ({ value, side }) => ({
    en: `Node ${value} has no ${side} child, so that call returns straight away.`,
    hinglish: {
      text: `Node ${value} ka koi ${side} child nahi hai, isliye woh call turant return ho jaati hai.`,
      speech: `नोड ${value} का कोई ${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड नहीं है, इसलिए वो कॉल तुरंत रिटर्न हो जाती है।`,
    },
  }),
  visit: ({ value, output }) => ({
    en: `Visit node ${value} and add it to the output. The output is now ${output.join(", ")}.`,
    hinglish: {
      text: `Node ${value} ko visit karo aur output mein jodo. Ab output hai ${output.join(", ")}.`,
      speech: `नोड ${value} को विज़िट करो और आउटपुट में जोड़ो। अब आउटपुट है ${output.join(", ")}।`,
    },
  }),
  back: ({ value, parent }) => ({
    en: `Node ${value} is finished. Go back up to its parent, node ${parent}.`,
    hinglish: {
      text: `Node ${value} ka kaam khatam. Wapas uske parent node ${parent} par jao.`,
      speech: `नोड ${value} का काम खत्म। वापस उसके पैरेंट नोड ${parent} पर जाओ।`,
    },
  }),
  done: ({ output }) => ({
    en: `The traversal is complete. The order is ${output.join(", ")}.`,
    hinglish: {
      text: `Traversal poora ho gaya. Order hai ${output.join(", ")}.`,
      speech: `ट्रैवर्सल पूरा हो गया। ऑर्डर है ${output.join(", ")}।`,
    },
  }),
};

/** Insert values into a binary search tree. Node ids are the insertion positions. */
export function buildBST(values) {
  const nodes = {};
  values.forEach((value, id) => {
    nodes[id] = { value, left: null, right: null };
    if (id === 0) return;
    let at = 0;
    for (;;) {
      const side = value < nodes[at].value ? "left" : "right";
      if (nodes[at][side] === null) {
        nodes[at][side] = id;
        return;
      }
      at = nodes[at][side];
    }
  });
  return { nodes, root: values.length ? 0 : null };
}

/**
 * @returns steps: { current, path, output, order, line, message, narration, authored }
 *   path   ids of the calls on the stack (root first)
 *   order  { [id]: position in the output, starting at 1 }
 */
export function traversalSteps(values, mode) {
  const { nodes, root } = buildBST(values);
  const lines = { left: 0, visit: 0, right: 0 };
  MODES[mode].order.forEach((part, i) => (lines[part] = i + 3));
  const steps = [];
  const output = [];
  const order = {};
  const path = [];
  const v = (id) => nodes[id].value;

  const push = (line, message, { en, ...authored }, current) =>
    steps.push({ current, path: path.slice(), output: output.slice(), order: { ...order }, line, message, narration: en, authored });

  const walk = (id) => {
    path.push(id);
    push(1, `traverse(${v(id)})`, SAY.enter({ value: v(id) }), id);
    for (const part of MODES[mode].order) {
      if (part === "visit") {
        output.push(v(id));
        order[id] = output.length;
        push(lines.visit, `visit(${v(id)})`, SAY.visit({ value: v(id), output }), id);
        continue;
      }
      const child = nodes[id][part];
      if (child === null) {
        push(lines[part], `${v(id)}.${part} == null`, SAY.noChild({ value: v(id), side: part }), id);
      } else {
        push(lines[part], `traverse(${v(id)}.${part})`, (part === "left" ? SAY.goLeft : SAY.goRight)({ value: v(id), child: v(child) }), id);
        walk(child);
      }
    }
    path.pop();
    if (path.length) push(6, `return to ${v(path.at(-1))}`, SAY.back({ value: v(id), parent: v(path.at(-1)) }), path.at(-1));
  };

  push(1, `${mode}(root = ${v(root)})`, SAY.start({ mode, root: v(root) }), root);
  walk(root);
  push(6, `output: ${output.join(" ")}`, SAY.done({ output }), null);
  return { nodes, root, steps };
}
