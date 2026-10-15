// Step generator for the Level Order Traversal visualizer (TreeView kit + a queue).
// The input values are inserted into a binary search tree (same builder as the depth-first
// traversal example), then visited level by level with a queue. Pure: no React.
import { buildBST } from "../tree-traversals/traversalSteps.js";

export const CODE = {
  1: "queue<Node*> q; q.push(root);",
  2: "while (!q.empty()) {",
  3: "  Node* node = q.front(); q.pop();",
  4: "  visit(node);  // add to the output",
  5: "  if (node->left)  q.push(node->left);",
  6: "  if (node->right) q.push(node->right);",
  7: "}",
};

const list = (items) => items.join(", ");

const SAY = {
  start: ({ root }) => ({
    en: `Start by putting the root, node ${root}, into the queue.`,
    hinglish: {
      text: `Shuru mein root, yaani node ${root}, ko queue mein daalo.`,
      speech: `शुरू में रूट, यानी नोड ${root}, को क्यू में डालो।`,
    },
  }),
  dequeue: ({ value, level, queue }) => ({
    en: `Take node ${value} from the front of the queue. It is on level ${level}. ${queue.length ? `Waiting in the queue: ${list(queue)}.` : "The queue is now empty."}`,
    hinglish: {
      text: `Queue ke front se node ${value} nikalo. Yeh level ${level} par hai. ${queue.length ? `Queue mein intezaar kar rahe hain: ${list(queue)}.` : "Ab queue khaali hai."}`,
      speech: `क्यू के फ्रंट से नोड ${value} निकालो। ये लेवल ${level} पर है। ${queue.length ? `क्यू में इंतज़ार कर रहे हैं: ${list(queue)}।` : "अब क्यू खाली है।"}`,
    },
  }),
  visit: ({ value, output }) => ({
    en: `Visit node ${value} and add it to the output. The output is now ${list(output)}.`,
    hinglish: {
      text: `Node ${value} ko visit karo aur output mein jodo. Ab output hai ${list(output)}.`,
      speech: `नोड ${value} को विज़िट करो और आउटपुट में जोड़ो। अब आउटपुट है ${list(output)}।`,
    },
  }),
  pushChild: ({ value, child, side, queue }) => ({
    en: `Node ${value} has a ${side} child, node ${child}. Put it at the back of the queue, which is now ${list(queue)}.`,
    hinglish: {
      text: `Node ${value} ka ${side} child hai, node ${child}. Use queue ke peeche daalo. Ab queue hai ${list(queue)}.`,
      speech: `नोड ${value} का ${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड है, नोड ${child}। उसे क्यू के पीछे डालो। अब क्यू है ${list(queue)}।`,
    },
  }),
  noChild: ({ value, side }) => ({
    en: `Node ${value} has no ${side} child, so nothing is added to the queue.`,
    hinglish: {
      text: `Node ${value} ka koi ${side} child nahi hai, isliye queue mein kuch nahi jodte.`,
      speech: `नोड ${value} का कोई ${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड नहीं है, इसलिए क्यू में कुछ नहीं जोड़ते।`,
    },
  }),
  done: ({ output }) => ({
    en: `The queue is empty, so the traversal is complete. The level order is ${list(output)}.`,
    hinglish: {
      text: `Queue khaali ho gayi, isliye traversal poora ho gaya. Level order hai ${list(output)}.`,
      speech: `क्यू खाली हो गई, इसलिए ट्रैवर्सल पूरा हो गया। लेवल ऑर्डर है ${list(output)}।`,
    },
  }),
};

/**
 * @returns { nodes, root, steps } where each step is
 *   { current, queue, output, order, level, line, message, narration, authored }
 *   queue   node ids waiting, front first
 *   order   { [id]: position in the output, starting at 1 }
 *   level   { [id]: level (root = 1) for every node that has entered the queue
 */
export function levelOrderSteps(values) {
  const { nodes, root } = buildBST(values);
  const steps = [];
  const queue = [];
  const output = [];
  const order = {};
  const level = {};
  const v = (id) => nodes[id].value;
  const values_ = (ids) => ids.map(v);

  const push = (line, message, { en, ...authored }, current) =>
    steps.push({ current, queue: queue.slice(), output: output.slice(), order: { ...order }, level: { ...level }, line, message, narration: en, authored });

  queue.push(root);
  level[root] = 1;
  push(1, `q.push(${v(root)})`, SAY.start({ root: v(root) }), null);

  while (queue.length) {
    const id = queue.shift();
    push(3, `node = ${v(id)}, queue = [${values_(queue).join(", ")}]`, SAY.dequeue({ value: v(id), level: level[id], queue: values_(queue) }), id);

    output.push(v(id));
    order[id] = output.length;
    push(4, `visit(${v(id)})`, SAY.visit({ value: v(id), output }), id);

    for (const [side, line] of [["left", 5], ["right", 6]]) {
      const child = nodes[id][side];
      if (child === null) {
        push(line, `${v(id)}.${side} == null`, SAY.noChild({ value: v(id), side }), id);
      } else {
        queue.push(child);
        level[child] = level[id] + 1;
        push(line, `q.push(${v(child)}), queue = [${values_(queue).join(", ")}]`, SAY.pushChild({ value: v(id), child: v(child), side, queue: values_(queue) }), id);
      }
    }
  }

  push(7, `output: ${output.join(" ")}`, SAY.done({ output }), null);
  return { nodes, root, steps };
}
