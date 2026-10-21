// Step generator for the Lowest Common Ancestor visualizer (TreeView kit). Pure: no React.
// The tree is a binary search tree built from the input values; the LCA of two keys is found
// by walking down from the root while both keys are on the same side.
import { buildBST } from "../tree-traversals/traversalSteps.js";

export const CODE = {
  1: "Node* lca(Node* root, int p, int q) {",
  2: "  while (root != nullptr) {",
  3: "    if (p < root->val && q < root->val) root = root->left;",
  4: "    else if (p > root->val && q > root->val) root = root->right;",
  5: "    else return root;  // the paths to p and q split here",
  6: "  }",
  7: "  return nullptr;",
  8: "}",
};

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });

const SAY = {
  start: ({ p, q, root }) =>
    t(
      `Find the lowest common ancestor of ${p} and ${q}: the deepest node that has both of them below it. A node counts as its own descendant. In a BST we can do this by walking down from the root, node ${root}.`,
      `${p} aur ${q} ka lowest common ancestor dhoondho: yaani sabse gehra node jiske neeche dono aate hain. Ek node apna khud ka descendant bhi maana jaata hai. BST mein hum root, yaani node ${root}, se neeche chalte hue yeh kar sakte hain.`,
      `${p} और ${q} का लोएस्ट कॉमन एन्सेस्टर ढूंढो: यानी सबसे गहरा नोड जिसके नीचे दोनों आते हैं। एक नोड अपना खुद का डिसेंडेंट भी माना जाता है। BST में हम रूट, यानी नोड ${root}, से नीचे चलते हुए ये कर सकते हैं।`
    ),
  both: ({ p, q, value, side, child }) =>
    t(
      `At node ${value}: ${p} and ${q} are both ${side === "left" ? "smaller" : "bigger"} than ${value}, so both are in the ${side} subtree. The answer must be down there too. Move to the ${side} child, node ${child}.`,
      `Node ${value} par: ${p} aur ${q} dono ${value} se ${side === "left" ? "chhote" : "bade"} hain, isliye dono ${side} subtree mein hain. Jawab bhi wahin hoga. ${side} child, yaani node ${child}, par jao.`,
      `नोड ${value} पर: ${p} और ${q} दोनों ${value} से ${side === "left" ? "छोटे" : "बड़े"} हैं, इसलिए दोनों ${side === "left" ? "लेफ्ट" : "राइट"} सबट्री में हैं। जवाब भी वहीं होगा। ${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड, यानी नोड ${child}, पर जाओ।`
    ),
  split: ({ p, q, value }) =>
    t(
      `At node ${value}: ${p} and ${q} are on different sides of it. One is smaller and one is bigger, so the paths to them split here. Node ${value} is the lowest common ancestor.`,
      `Node ${value} par: ${p} aur ${q} uske alag-alag taraf hain. Ek chhota hai aur ek bada, isliye un tak ke raaste yahin alag ho jaate hain. Node ${value} hi lowest common ancestor hai.`,
      `नोड ${value} पर: ${p} और ${q} उसके अलग-अलग तरफ हैं। एक छोटा है और एक बड़ा, इसलिए उन तक के रास्ते यहीं अलग हो जाते हैं। नोड ${value} ही लोएस्ट कॉमन एन्सेस्टर है।`
    ),
  isOne: ({ p, q, value }) =>
    t(
      `Node ${value} is itself one of the two keys, ${p} or ${q}, and the other key is below it. A node counts as its own descendant, so node ${value} is the lowest common ancestor.`,
      `Node ${value} khud ${p} ya ${q} mein se ek hai, aur doosri key uske neeche hai. Ek node apna khud ka descendant maana jaata hai, isliye node ${value} hi lowest common ancestor hai.`,
      `नोड ${value} खुद ${p} या ${q} में से एक है, और दूसरी की उसके नीचे है। एक नोड अपना खुद का डिसेंडेंट माना जाता है, इसलिए नोड ${value} ही लोएस्ट कॉमन एन्सेस्टर है।`
    ),
  done: ({ p, q, value, depth }) =>
    t(
      `Done. The lowest common ancestor of ${p} and ${q} is ${value}, at depth ${depth}. We looked at only one node per level, so the walk costs the height of the tree, about log n for a balanced one.`,
      `Ho gaya. ${p} aur ${q} ka lowest common ancestor ${value} hai, depth ${depth} par. Hamne har level par sirf ek node dekha, isliye walk ki cost tree ki height jitni hai, balanced tree mein lagbhag log n.`,
      `हो गया। ${p} और ${q} का लोएस्ट कॉमन एन्सेस्टर ${value} है, डेप्थ ${depth} पर। हमने हर लेवल पर सिर्फ एक नोड देखा, इसलिए वॉक की कॉस्ट ट्री की हाइट जितनी है, बैलेंस्ड ट्री में लगभग log n।`
    ),
};

/** Ids of the nodes from `from` down to the node holding `key`. */
function pathTo(nodes, from, key) {
  const out = [];
  let at = from;
  while (at !== null) {
    out.push(at);
    if (nodes[at].value === key) break;
    at = key < nodes[at].value ? nodes[at].left : nodes[at].right;
  }
  return out;
}

/**
 * @param {number[]} values  inserted in order to build the BST
 * @param {number} p  a key in the tree
 * @param {number} q  another key in the tree
 * @returns { nodes, root, pId, qId, steps } each step: { current, path, marks, line, message, narration, authored }
 *   marks  { [id]: state name } for p, q, visited nodes and the answer
 *   path   ids from the root to the node being looked at; at the end it also holds the routes down to p and q
 */
export function lcaSteps(values, p, q) {
  const { nodes, root } = buildBST(values);
  const idOf = (key) => Object.keys(nodes).find((id) => nodes[id].value === key);
  const pId = idOf(p);
  const qId = idOf(q);
  if (pId === undefined || qId === undefined) throw new Error("Both keys must be in the tree.");

  const steps = [];
  const v = (id) => nodes[id].value;
  const base = () => ({ [pId]: "compare", [qId]: "compare" });
  const push = (line, message, { en, ...authored }, current, path, extra = {}) =>
    steps.push({ current, path: path.slice(), marks: { ...base(), ...Object.fromEntries(path.map((id) => [id, "visited"])), ...extra, [current]: extra[current] ?? "active" }, line, message, narration: en, authored });

  const path = [];
  push(1, `lca(${p}, ${q})`, SAY.start({ p, q, root: v(root) }), root, path);

  let cur = root;
  for (;;) {
    path.push(cur);
    const value = v(cur);
    if (p < value && q < value) {
      push(3, `${p}, ${q} < ${value}: go left`, SAY.both({ p, q, value, side: "left", child: v(nodes[cur].left) }), cur, path);
      cur = nodes[cur].left;
    } else if (p > value && q > value) {
      push(4, `${p}, ${q} > ${value}: go right`, SAY.both({ p, q, value, side: "right", child: v(nodes[cur].right) }), cur, path);
      cur = nodes[cur].right;
    } else {
      const isOne = value === p || value === q;
      push(5, `split at ${value}`, (isOne ? SAY.isOne : SAY.split)({ p, q, value }), cur, path, { [cur]: "done" });
      break;
    }
  }

  const routes = [...pathTo(nodes, cur, p), ...pathTo(nodes, cur, q)];
  const highlight = [...new Set([...path, ...routes])];
  push(5, `LCA = ${v(cur)}`, SAY.done({ p, q, value: v(cur), depth: path.length - 1 }), cur, highlight, { [cur]: "done" });
  return { nodes, root, pId, qId, steps };
}
