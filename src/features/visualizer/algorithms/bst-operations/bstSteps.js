// Step generator for the BST Insert / Search / Delete visualizer (TreeView kit). Pure: no React.
// The input values are inserted into a binary search tree; then one operation runs on a key.
// Every step carries a snapshot of the whole tree, because insert and delete change it.
import { buildBST } from "../tree-traversals/traversalSteps.js";

export const MODES = {
  search: { label: "Search" },
  insert: { label: "Insert" },
  delete: { label: "Delete" },
};

export const CODE = {
  search: {
    1: "Node* search(Node* root, int key) {",
    2: "  while (root != nullptr) {",
    3: "    if (key == root->val) return root;",
    4: "    if (key < root->val) root = root->left;",
    5: "    else root = root->right;",
    6: "  }",
    7: "  return nullptr;  // not in the tree",
    8: "}",
  },
  insert: {
    1: "Node* insert(Node* root, int key) {",
    2: "  if (root == nullptr) return new Node(key);",
    3: "  if (key < root->val) root->left = insert(root->left, key);",
    4: "  else if (key > root->val) root->right = insert(root->right, key);",
    5: "  return root;  // equal key: already present, nothing to do",
    6: "}",
  },
  delete: {
    1: "Node* remove(Node* root, int key) {",
    2: "  if (root == nullptr) return nullptr;",
    3: "  if (key < root->val) root->left = remove(root->left, key);",
    4: "  else if (key > root->val) root->right = remove(root->right, key);",
    5: "  else {",
    6: "    if (!root->left) return root->right;  // 0 or 1 child",
    7: "    if (!root->right) return root->left;",
    8: "    Node* s = minNode(root->right);  // in-order successor",
    9: "    root->val = s->val;",
    10: "    root->right = remove(root->right, s->val);",
    11: "  }",
    12: "  return root;",
    13: "}",
  },
};

// Which code line each kind of step points at.
const LINE = {
  search: { start: 1, equal: 3, left: 4, right: 5, end: 7 },
  insert: { start: 1, equal: 5, left: 3, right: 4, end: 2 },
  delete: { start: 1, equal: 5, left: 3, right: 4, end: 2 },
};

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const SIDE = { left: { dev: "लेफ्ट" }, right: { dev: "राइट" } };
const cmpWord = (side) => (side === "left" ? { en: "smaller", hi: "chhota", dev: "छोटा" } : { en: "bigger", hi: "bada", dev: "बड़ा" });
const list = (items) => items.join(", ");

const SAY = {
  start: ({ op, key, root }) =>
    ({
      search: t(
        `Search for ${key}. A binary search tree keeps smaller keys on the left and larger keys on the right, so at every node we compare and go only one way. We start at the root, node ${root}.`,
        `${key} ko dhoondho. Binary search tree mein chhoti keys left mein aur badi keys right mein hoti hain, isliye har node par compare karke sirf ek taraf jaate hain. Hum root, yaani node ${root}, se shuru karte hain.`,
        `${key} को ढूंढो। बाइनरी सर्च ट्री में छोटी कीज़ लेफ्ट में और बड़ी कीज़ राइट में होती हैं, इसलिए हर नोड पर कंपेयर करके सिर्फ एक तरफ जाते हैं। हम रूट, यानी नोड ${root}, से शुरू करते हैं।`
      ),
      insert: t(
        `Insert ${key}. First we search for the place where it belongs, using the same compare-and-go rule. We start at the root, node ${root}.`,
        `${key} ko insert karo. Pehle hum us jagah ko dhoondhte hain jahan woh fit hota hai, wahi compare-and-go rule se. Hum root, yaani node ${root}, se shuru karte hain.`,
        `${key} को इन्सर्ट करो। पहले हम उस जगह को ढूंढते हैं जहाँ वो फिट होता है, वही कंपेयर-एंड-गो रूल से। हम रूट, यानी नोड ${root}, से शुरू करते हैं।`
      ),
      delete: t(
        `Delete ${key}. First we find its node with the same compare-and-go rule. How we remove it then depends on how many children it has. We start at the root, node ${root}.`,
        `${key} ko delete karo. Pehle wahi compare-and-go rule se uska node dhoondhte hain. Phir kaise hatayenge, yeh uske children ki ginti par depend karta hai. Hum root, yaani node ${root}, se shuru karte hain.`,
        `${key} को डिलीट करो। पहले वही कंपेयर-एंड-गो रूल से उसका नोड ढूंढते हैं। फिर कैसे हटाएंगे, ये उसके चिल्ड्रन की गिनती पर डिपेंड करता है। हम रूट, यानी नोड ${root}, से शुरू करते हैं।`
      ),
    })[op],
  go: ({ key, value, side, child }) =>
    t(
      `Compare ${key} with ${value}. ${key} is ${cmpWord(side).en}, so it can only be in the ${side} subtree. Move to the ${side} child, node ${child}.`,
      `${key} ko ${value} se compare karo. ${key} ${cmpWord(side).hi} hai, isliye woh sirf ${side} subtree mein ho sakta hai. ${side} child, yaani node ${child}, par jao.`,
      `${key} को ${value} से कंपेयर करो। ${key} ${cmpWord(side).dev} है, इसलिए वो सिर्फ ${SIDE[side].dev} सबट्री में हो सकता है। ${SIDE[side].dev} चाइल्ड, यानी नोड ${child}, पर जाओ।`
    ),
  end: ({ op, key, value, side }) =>
    ({
      search: t(
        `${key} is ${cmpWord(side).en} than ${value}, but there is no ${side} child to go to. The search ends at an empty spot, so ${key} is not in the tree.`,
        `${key}, ${value} se ${cmpWord(side).hi} hai, lekin jaane ke liye koi ${side} child nahi hai. Search ek khaali jagah par khatam hota hai, isliye ${key} tree mein nahi hai.`,
        `${key}, ${value} से ${cmpWord(side).dev} है, लेकिन जाने के लिए कोई ${SIDE[side].dev} चाइल्ड नहीं है। सर्च एक खाली जगह पर खत्म होता है, इसलिए ${key} ट्री में नहीं है।`
      ),
      insert: t(
        `${key} is ${cmpWord(side).en} than ${value}, and there is no ${side} child. This empty spot is exactly where ${key} belongs.`,
        `${key}, ${value} se ${cmpWord(side).hi} hai, aur koi ${side} child nahi hai. Yahi khaali jagah ${key} ki sahi jagah hai.`,
        `${key}, ${value} से ${cmpWord(side).dev} है, और कोई ${SIDE[side].dev} चाइल्ड नहीं है। यही खाली जगह ${key} की सही जगह है।`
      ),
      delete: t(
        `${key} is ${cmpWord(side).en} than ${value}, but there is no ${side} child to go to. ${key} is not in the tree, so there is nothing to delete.`,
        `${key}, ${value} se ${cmpWord(side).hi} hai, lekin jaane ke liye koi ${side} child nahi hai. ${key} tree mein nahi hai, isliye delete karne ke liye kuch nahi hai.`,
        `${key}, ${value} से ${cmpWord(side).dev} है, लेकिन जाने के लिए कोई ${SIDE[side].dev} चाइल्ड नहीं है। ${key} ट्री में नहीं है, इसलिए डिलीट करने के लिए कुछ नहीं है।`
      ),
    })[op],
  equal: ({ op, key, value, comparisons }) =>
    ({
      search: t(
        `${key} equals ${value}. Found it, after ${comparisons} comparison${comparisons === 1 ? "" : "s"}. A balanced tree needs only about log n of them.`,
        `${key}, ${value} ke barabar hai. Mil gaya, ${comparisons} comparison ke baad. Balanced tree mein sirf lagbhag log n comparison lagte hain.`,
        `${key}, ${value} के बराबर है। मिल गया, ${comparisons} कंपेरिज़न के बाद। बैलेंस्ड ट्री में सिर्फ लगभग log n कंपेरिज़न लगते हैं।`
      ),
      insert: t(
        `${key} equals ${value}: it is already in the tree. This tree does not store duplicates, so nothing changes.`,
        `${key}, ${value} ke barabar hai: woh pehle se tree mein hai. Yeh tree duplicates store nahi karta, isliye kuch nahi badalta.`,
        `${key}, ${value} के बराबर है: वो पहले से ट्री में है। ये ट्री डुप्लिकेट्स स्टोर नहीं करता, इसलिए कुछ नहीं बदलता।`
      ),
      delete: t(
        `${key} equals ${value}: this is the node to delete.`,
        `${key}, ${value} ke barabar hai: yahi woh node hai jise delete karna hai.`,
        `${key}, ${value} के बराबर है: यही वो नोड है जिसे डिलीट करना है।`
      ),
    })[op],
  create: ({ key, parent, side }) =>
    t(
      `Create a new node ${key} and attach it as the ${side} child of node ${parent}. Every other node stays exactly where it was.`,
      `Ek naya node ${key} banao aur use node ${parent} ke ${side} child ki tarah jodo. Baaki har node wahin rehta hai jahan tha.`,
      `एक नया नोड ${key} बनाओ और उसे नोड ${parent} के ${SIDE[side].dev} चाइल्ड की तरह जोड़ो। बाकी हर नोड वहीं रहता है जहाँ था।`
    ),
  insertDone: ({ key, inorder }) =>
    t(
      `Done. ${key} is in the tree. Reading the tree in-order still gives sorted keys: ${list(inorder)}.`,
      `Ho gaya. ${key} ab tree mein hai. Tree ko in-order padhne par ab bhi sorted keys milti hain: ${list(inorder)}.`,
      `हो गया। ${key} अब ट्री में है। ट्री को इन-ऑर्डर पढ़ने पर अब भी सॉर्टेड कीज़ मिलती हैं: ${list(inorder)}।`
    ),
  leaf: ({ value }) =>
    t(
      `Node ${value} has no children, so it can simply be removed. Its parent just forgets it.`,
      `Node ${value} ke koi children nahi hain, isliye use seedha hata sakte hain. Uska parent use bhool jaata hai.`,
      `नोड ${value} के कोई चिल्ड्रन नहीं हैं, इसलिए उसे सीधा हटा सकते हैं। उसका पैरेंट उसे भूल जाता है।`
    ),
  oneChild: ({ value, side, child }) =>
    t(
      `Node ${value} has only a ${side} child, node ${child}. Remove it by letting that child take its place. The child's whole subtree moves up with it.`,
      `Node ${value} ka sirf ek ${side} child hai, node ${child}. Us child ko uski jagah de do. Child ka poora subtree uske saath upar aa jaata hai.`,
      `नोड ${value} का सिर्फ एक ${SIDE[side].dev} चाइल्ड है, नोड ${child}। उस चाइल्ड को उसकी जगह दे दो। चाइल्ड का पूरा सबट्री उसके साथ ऊपर आ जाता है।`
    ),
  twoChildren: ({ value }) =>
    t(
      `Node ${value} has two children, so we cannot just remove it. Instead we replace its key with the in-order successor: the smallest key in its right subtree. That keeps the BST order correct.`,
      `Node ${value} ke do children hain, isliye use seedha nahi hata sakte. Iski jagah uski key ko in-order successor se badalte hain: yaani right subtree ki sabse chhoti key. Isse BST ka order sahi rehta hai.`,
      `नोड ${value} के दो चिल्ड्रन हैं, इसलिए उसे सीधा नहीं हटा सकते। इसकी जगह उसकी की को इन-ऑर्डर सक्सेसर से बदलते हैं: यानी राइट सबट्री की सबसे छोटी की। इससे BST का ऑर्डर सही रहता है।`
    ),
  succGo: ({ value, first }) =>
    first
      ? t(
          `Go to the right child, node ${value}. Now keep going left, because the smallest key is always the leftmost one.`,
          `Right child, yaani node ${value}, par jao. Ab left jaate raho, kyunki sabse chhoti key hamesha sabse left wali hoti hai.`,
          `राइट चाइल्ड, यानी नोड ${value}, पर जाओ। अब लेफ्ट जाते रहो, क्योंकि सबसे छोटी की हमेशा सबसे लेफ्ट वाली होती है।`
        )
      : t(
          `Node ${value} is further left, so look at it: there may be something smaller still.`,
          `Node ${value} aur left mein hai, use dekho: shayad isse bhi chhota kuch ho.`,
          `नोड ${value} और लेफ्ट में है, उसे देखो: शायद इससे भी छोटा कुछ हो।`
        ),
  succFound: ({ value }) =>
    t(
      `Node ${value} has no left child, so ${value} is the smallest key in the right subtree. This is the in-order successor.`,
      `Node ${value} ka koi left child nahi hai, isliye ${value} right subtree ki sabse chhoti key hai. Yahi in-order successor hai.`,
      `नोड ${value} का कोई लेफ्ट चाइल्ड नहीं है, इसलिए ${value} राइट सबट्री की सबसे छोटी की है। यही इन-ऑर्डर सक्सेसर है।`
    ),
  copy: ({ key, succ }) =>
    t(
      `Copy the successor's key ${succ} into the node we are deleting. Now ${key} is gone from the tree, but ${succ} appears twice, so the old successor node must be removed.`,
      `Successor ki key ${succ} ko us node mein copy karo jise delete kar rahe hain. Ab ${key} tree se ja chuka hai, lekin ${succ} do baar aa raha hai, isliye purana successor node hatana hoga.`,
      `सक्सेसर की की ${succ} को उस नोड में कॉपी करो जिसे डिलीट कर रहे हैं। अब ${key} ट्री से जा चुका है, लेकिन ${succ} दो बार आ रहा है, इसलिए पुराना सक्सेसर नोड हटाना होगा।`
    ),
  removeSucc: ({ succ }) =>
    t(
      `Remove the old successor node ${succ}. It has no left child, so its right child (if it has one) simply takes its place.`,
      `Purane successor node ${succ} ko hatao. Uska koi left child nahi hai, isliye uska right child (agar hai) seedha uski jagah le leta hai.`,
      `पुराने सक्सेसर नोड ${succ} को हटाओ। उसका कोई लेफ्ट चाइल्ड नहीं है, इसलिए उसका राइट चाइल्ड (अगर है) सीधा उसकी जगह ले लेता है।`
    ),
  deleteDone: ({ key, inorder }) =>
    inorder.length
      ? t(
          `Done. ${key} is removed and the tree is still a valid binary search tree. In-order is still sorted: ${list(inorder)}.`,
          `Ho gaya. ${key} hat gaya aur tree ab bhi ek valid binary search tree hai. In-order ab bhi sorted hai: ${list(inorder)}.`,
          `हो गया। ${key} हट गया और ट्री अब भी एक वैलिड बाइनरी सर्च ट्री है। इन-ऑर्डर अब भी सॉर्टेड है: ${list(inorder)}।`
        )
      : t(`Done. ${key} was the only node, so the tree is now empty.`, `Ho gaya. ${key} akela node tha, isliye ab tree khaali hai.`, `हो गया। ${key} अकेला नोड था, इसलिए अब ट्री खाली है।`),
};

const inorderOf = (nodes, id, out = []) => {
  if (id === null || id === undefined) return out;
  inorderOf(nodes, nodes[id].left, out);
  out.push(nodes[id].value);
  inorderOf(nodes, nodes[id].right, out);
  return out;
};

/**
 * Run one operation on a BST built from `values`.
 * @param {number[]} values  inserted in order to build the starting tree
 * @param {"search"|"insert"|"delete"} op
 * @param {number} key
 * @returns { steps } each step: { nodes, root, current, marks, path, inorder, line, message, narration, authored }
 *   marks  { [id]: state name from kits/theme.js } for nodes that are not plain
 *   path   ids from the root down to the node being looked at
 */
export function bstSteps(values, op, key) {
  let { nodes, root } = buildBST(values);
  let nextId = values.length;
  const steps = [];
  let path = [];
  let marks = {};

  const push = (line, message, { en, ...authored }, current = null) =>
    steps.push({
      nodes: structuredClone(nodes),
      root,
      current,
      marks: { ...marks },
      path: path.slice(),
      inorder: inorderOf(nodes, root),
      line,
      message,
      narration: en,
      authored,
    });
  const v = (id) => nodes[id].value;
  const markPath = () => {
    marks = Object.fromEntries(path.map((id) => [id, "visited"]));
  };
  const replaceChild = (parent, oldId, newId) => {
    if (parent === undefined) root = newId;
    else if (nodes[parent].left === oldId) nodes[parent].left = newId;
    else nodes[parent].right = newId;
  };
  const L = LINE[op];

  push(L.start, `${op}(${key})`, SAY.start({ op, key, root: v(root) }), root);

  // 1. Walk down with the compare-and-go rule.
  let cur = root;
  for (;;) {
    path.push(cur);
    markPath();
    marks[cur] = "active";
    if (key === v(cur)) {
      marks[cur] = op === "delete" ? "swap" : op === "insert" ? "compare" : "done";
      push(L.equal, `${key} == ${v(cur)}`, SAY.equal({ op, key, value: v(cur), comparisons: path.length }), cur);
      break;
    }
    const side = key < v(cur) ? "left" : "right";
    const child = nodes[cur][side];
    if (child === null) {
      marks[cur] = "compare";
      push(L.end, `${key} ${side === "left" ? "<" : ">"} ${v(cur)}, no ${side} child`, SAY.end({ op, key, value: v(cur), side }), cur);
      if (op === "insert") {
        const id = nextId++;
        nodes[id] = { value: key, left: null, right: null };
        nodes[cur][side] = id;
        path.push(id);
        markPath();
        marks[id] = "done";
        push(L.end, `new Node(${key})`, SAY.create({ key, parent: v(cur), side }), id);
        path = [];
        marks = { [id]: "done" };
        push(5, `inorder: ${inorderOf(nodes, root).join(" ")}`, SAY.insertDone({ key, inorder: inorderOf(nodes, root) }), id);
      }
      return { steps };
    }
    push(L[side], `${key} ${side === "left" ? "<" : ">"} ${v(cur)}: go ${side}`, SAY.go({ key, value: v(cur), side, child: v(child) }), cur);
    cur = child;
  }

  if (op !== "delete") return { steps };

  // 2. Delete: the node `cur` was found. Its parent is the previous node on the path.
  const parent = path.length > 1 ? path.at(-2) : undefined;
  const node = nodes[cur];
  if (node.left === null || node.right === null) {
    const child = node.left ?? node.right;
    if (child === null) push(6, `${key} is a leaf`, SAY.leaf({ value: key }), cur);
    else {
      const side = node.left === null ? "right" : "left";
      marks[child] = "compare";
      push(side === "right" ? 6 : 7, `${key} has one child: ${v(child)}`, SAY.oneChild({ value: key, side, child: v(child) }), cur);
    }
    replaceChild(parent, cur, child);
    delete nodes[cur];
    path = [];
    marks = child === null ? {} : { [child]: "done" };
    push(12, `inorder: ${inorderOf(nodes, root).join(" ")}`, SAY.deleteDone({ key, inorder: inorderOf(nodes, root) }), child);
    return { steps };
  }

  // Two children: find the in-order successor (leftmost node of the right subtree).
  push(8, `${key} has two children`, SAY.twoChildren({ value: key }), cur);
  let s = node.right;
  const walked = [cur];
  walked.push(s);
  marks = { [cur]: "swap", [s]: "active" };
  path = walked.slice();
  push(8, `s = ${v(s)}`, SAY.succGo({ value: v(s), first: true }), s);
  while (nodes[s].left !== null) {
    s = nodes[s].left;
    path.push(s);
    marks[s] = "active";
    push(8, `s = ${v(s)}`, SAY.succGo({ value: v(s), first: false }), s);
  }
  marks[s] = "done";
  push(8, `successor = ${v(s)}`, SAY.succFound({ value: v(s) }), s);

  const succ = v(s);
  nodes[cur].value = succ;
  marks = { [cur]: "done", [s]: "swap" };
  push(9, `root->val = ${succ}`, SAY.copy({ key, succ }), cur);

  push(10, `remove(${succ}) from the right subtree`, SAY.removeSucc({ succ }), s);
  const succParent = path.at(-2);
  replaceChild(succParent, s, nodes[s].right);
  delete nodes[s];
  path = [];
  marks = { [cur]: "done" };
  push(12, `inorder: ${inorderOf(nodes, root).join(" ")}`, SAY.deleteDone({ key, inorder: inorderOf(nodes, root) }), cur);
  return { steps };
}
