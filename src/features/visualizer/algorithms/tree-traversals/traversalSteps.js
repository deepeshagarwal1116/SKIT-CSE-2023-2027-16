// Step generator for the tree traversal visualizer (example of the TreeView + CallStack kits).
// The input values are inserted into a binary search tree, which is then traversed
// in-order, pre-order or post-order. Every step also records the call stack.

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

// Words used in the sentences. `hi` is Roman Hinglish (shown), `dev` the Devanagari version (spoken).
const MODE_WORDS = {
  inorder: { en: "In-order", hi: "In-order", dev: "इन-ऑर्डर", rule: "left, node, right", ruleDev: "लेफ्ट, नोड, राइट" },
  preorder: { en: "Pre-order", hi: "Pre-order", dev: "प्री-ऑर्डर", rule: "node, left, right", ruleDev: "नोड, लेफ्ट, राइट" },
  postorder: { en: "Post-order", hi: "Post-order", dev: "पोस्ट-ऑर्डर", rule: "left, right, node", ruleDev: "लेफ्ट, राइट, नोड" },
};
const PART = {
  left: { en: "the left subtree", hi: "left subtree", dev: "लेफ्ट सबट्री" },
  right: { en: "the right subtree", hi: "right subtree", dev: "राइट सबट्री" },
  visit: { en: "the node itself", hi: "node ko visit karna", dev: "नोड को विज़िट करना" },
};
const TAKEAWAY = {
  inorder: {
    en: "On a binary search tree, in-order always gives the values in sorted order.",
    hi: "Binary search tree par in-order hamesha values ko sorted order mein deta hai.",
    dev: "बाइनरी सर्च ट्री पर इन-ऑर्डर हमेशा वैल्यूज़ को सॉर्टेड ऑर्डर में देता है।",
  },
  preorder: {
    en: "Pre-order visits a node before its children, so the root always comes first. This is how you copy a tree.",
    hi: "Pre-order node ko uske children se pehle visit karta hai, isliye root hamesha pehle aata hai. Tree ki copy aise hi banti hai.",
    dev: "प्री-ऑर्डर नोड को उसके चिल्ड्रन से पहले विज़िट करता है, इसलिए रूट हमेशा पहले आता है। ट्री की कॉपी ऐसे ही बनती है।",
  },
  postorder: {
    en: "Post-order visits a node after both its children, so the root always comes last. This is how you safely delete a tree.",
    hi: "Post-order node ko dono children ke baad visit karta hai, isliye root hamesha aakhir mein aata hai. Tree aise hi safely delete hota hai.",
    dev: "पोस्ट-ऑर्डर नोड को दोनों चिल्ड्रन के बाद विज़िट करता है, इसलिए रूट हमेशा आखिर में आता है। ट्री ऐसे ही सेफ्ली डिलीट होता है।",
  },
};

const stackText = (stack, empty) => (stack.length ? stack.join(", ") : empty);
const sideDev = (side) => (side === "left" ? "लेफ्ट" : "राइट");

const SAY = {
  start: ({ mode, root }) => ({
    en: `${MODE_WORDS[mode].en} traversal. At every node the plan is the same: ${MODE_WORDS[mode].rule}. We start at the root, node ${root}. Each time we go deeper, the computer remembers where it came from on the call stack.`,
    hinglish: {
      text: `${MODE_WORDS[mode].hi} traversal. Har node par plan same rehta hai: ${MODE_WORDS[mode].rule}. Hum root, yaani node ${root}, se shuru karte hain. Jab bhi hum aur neeche jaate hain, computer call stack par yaad rakhta hai ki hum kahan se aaye the.`,
      speech: `${MODE_WORDS[mode].dev} ट्रैवर्सल। हर नोड पर प्लान एक ही रहता है: ${MODE_WORDS[mode].ruleDev}। हम रूट, यानी नोड ${root}, से शुरू करते हैं। जब भी हम और नीचे जाते हैं, कंप्यूटर कॉल स्टैक पर याद रखता है कि हम कहाँ से आए थे।`,
    },
  }),
  enter: ({ value, mode, stack }) => ({
    en: `traverse on node ${value} starts, so a new frame is pushed on top of the call stack. Stack, bottom to top: ${stackText(stack)}. The plan at node ${value} is: ${MODE_WORDS[mode].rule}.`,
    hinglish: {
      text: `Node ${value} par traverse shuru hota hai, isliye call stack ke upar ek naya frame push hota hai. Stack, neeche se upar: ${stackText(stack)}. Node ${value} par plan hai: ${MODE_WORDS[mode].rule}.`,
      speech: `नोड ${value} पर ट्रैवर्स शुरू होता है, इसलिए कॉल स्टैक के ऊपर एक नया फ्रेम पुश होता है। स्टैक, नीचे से ऊपर: ${stackText(stack)}। नोड ${value} पर प्लान है: ${MODE_WORDS[mode].ruleDev}।`,
    },
  }),
  goChild: ({ value, child, side, n }) => ({
    en: `Step ${n} of 3 at node ${value} is ${PART[side].en}. Node ${value} has a ${side} child, node ${child}, so we go down into it. The stack grows by one frame.`,
    hinglish: {
      text: `Node ${value} par step ${n} of 3 hai: ${PART[side].hi}. Node ${value} ka ${side} child hai, node ${child}, isliye hum uske andar jaate hain. Stack mein ek frame badh jaata hai.`,
      speech: `नोड ${value} पर स्टेप ${n} ऑफ 3 है: ${PART[side].dev}। नोड ${value} का ${sideDev(side)} चाइल्ड है, नोड ${child}, इसलिए हम उसके अंदर जाते हैं। स्टैक में एक फ्रेम बढ़ जाता है।`,
    },
  }),
  noChild: ({ value, side, n }) => ({
    en: `Step ${n} of 3 at node ${value} is ${PART[side].en}, but there is no ${side} child. A call on an empty spot returns at once, so the stack does not grow.`,
    hinglish: {
      text: `Node ${value} par step ${n} of 3 hai: ${PART[side].hi}, lekin koi ${side} child nahi hai. Khaali jagah par call turant return ho jaati hai, isliye stack nahi badhta.`,
      speech: `नोड ${value} पर स्टेप ${n} ऑफ 3 है: ${PART[side].dev}, लेकिन कोई ${sideDev(side)} चाइल्ड नहीं है। खाली जगह पर कॉल तुरंत रिटर्न हो जाती है, इसलिए स्टैक नहीं बढ़ता।`,
    },
  }),
  visit: ({ value, output, n }) => ({
    en: `Step ${n} of 3 at node ${value} is the node itself. We visit ${value} and add it to the output. Output so far: ${output.join(", ")}.`,
    hinglish: {
      text: `Node ${value} par step ${n} of 3 hai: node khud. Hum ${value} ko visit karte hain aur output mein jodte hain. Ab tak ka output: ${output.join(", ")}.`,
      speech: `नोड ${value} पर स्टेप ${n} ऑफ 3 है: नोड खुद। हम ${value} को विज़िट करते हैं और आउटपुट में जोड़ते हैं। अब तक का आउटपुट: ${output.join(", ")}।`,
    },
  }),
  back: ({ value, parent, stack }) => ({
    en: `Node ${value} has finished all three steps, so its frame is popped off the call stack. We return to node ${parent} and carry on with the rest of its plan. Stack, bottom to top: ${stackText(stack)}.`,
    hinglish: {
      text: `Node ${value} ke teeno steps poore ho gaye, isliye uska frame call stack se pop ho jaata hai. Hum wapas node ${parent} par aate hain aur uska baaki plan aage badhate hain. Stack, neeche se upar: ${stackText(stack)}.`,
      speech: `नोड ${value} के तीनों स्टेप्स पूरे हो गए, इसलिए उसका फ्रेम कॉल स्टैक से पॉप हो जाता है। हम वापस नोड ${parent} पर आते हैं और उसका बाकी प्लान आगे बढ़ाते हैं। स्टैक, नीचे से ऊपर: ${stackText(stack)}।`,
    },
  }),
  done: ({ mode, output }) => ({
    en: `The root's frame is gone and the call stack is empty, so the traversal is finished. The order is ${output.join(", ")}. ${TAKEAWAY[mode].en}`,
    hinglish: {
      text: `Root ka frame bhi hat gaya aur call stack khaali hai, isliye traversal poora ho gaya. Order hai ${output.join(", ")}. ${TAKEAWAY[mode].hi}`,
      speech: `रूट का फ्रेम भी हट गया और कॉल स्टैक खाली है, इसलिए ट्रैवर्सल पूरा हो गया। ऑर्डर है ${output.join(", ")}। ${TAKEAWAY[mode].dev}`,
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
 * @returns steps: { current, path, stack, output, order, line, message, narration, authored }
 *   path   ids of the calls on the stack (root first)
 *   stack  the same calls as frames: { id, done: parts finished, at: part running now }
 *   order  { [id]: position in the output, starting at 1 }
 */
export function traversalSteps(values, mode) {
  const { nodes, root } = buildBST(values);
  const lines = { left: 0, visit: 0, right: 0 };
  MODES[mode].order.forEach((part, i) => (lines[part] = i + 3));
  const steps = [];
  const output = [];
  const order = {};
  const frames = [];
  const v = (id) => nodes[id].value;
  const stackValues = () => frames.map((f) => v(f.id));

  const push = (line, message, { en, ...authored }, current) =>
    steps.push({
      current,
      path: frames.map((f) => f.id),
      stack: frames.map((f) => ({ id: f.id, done: f.done.slice(), at: f.at })),
      output: output.slice(),
      order: { ...order },
      line,
      message,
      narration: en,
      authored,
    });

  const walk = (id) => {
    const frame = { id, done: [], at: null };
    frames.push(frame);
    push(1, `traverse(${v(id)})`, SAY.enter({ value: v(id), mode, stack: stackValues() }), id);
    MODES[mode].order.forEach((part, i) => {
      const n = i + 1;
      frame.at = part;
      if (part === "visit") {
        output.push(v(id));
        order[id] = output.length;
        push(lines.visit, `visit(${v(id)})`, SAY.visit({ value: v(id), output, n }), id);
      } else if (nodes[id][part] === null) {
        push(lines[part], `${v(id)}.${part} == null`, SAY.noChild({ value: v(id), side: part, n }), id);
      } else {
        const child = nodes[id][part];
        push(lines[part], `traverse(${v(id)}.${part})`, SAY.goChild({ value: v(id), child: v(child), side: part, n }), id);
        walk(child);
        frame.done.push(part);
        frame.at = null;
        push(6, `return to ${v(id)}`, SAY.back({ value: v(child), parent: v(id), stack: stackValues() }), id);
        return;
      }
      frame.done.push(part);
      frame.at = null;
    });
    frames.pop();
  };

  push(1, `${mode}(root = ${v(root)})`, SAY.start({ mode, root: v(root) }), root);
  walk(root);
  push(6, `output: ${output.join(" ")}`, SAY.done({ mode, output }), null);
  return { nodes, root, steps };
}
