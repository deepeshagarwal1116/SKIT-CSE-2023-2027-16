// Step generator for the AVL Tree Rotations visualizer (TreeView kit). Pure: no React.
// Two modes:
//   build   insert the values one at a time into an empty AVL tree, rebalancing after each one
//   delete  build the AVL tree from the values (no steps), then delete one key and rebalance
// Every step carries a snapshot of the whole tree, because rotations move nodes, and the
// balance factor of every node (left height minus right height), shown as a badge.

export const MODES = {
  build: { label: "Insert values one by one" },
  delete: { label: "Delete a key" },
};

const HELPERS = {
  1: "int height(Node* n) { return n ? n->h : 0; }",
  2: "int balance(Node* n) { return height(n->left) - height(n->right); }",
  3: "Node* rotateRight(Node* z) {",
  4: "  Node* y = z->left;  z->left = y->right;  y->right = z;",
  5: "  update(z); update(y); return y;  // y is the new subtree root",
  6: "}",
  7: "Node* rotateLeft(Node* z) {",
  8: "  Node* y = z->right;  z->right = y->left;  y->left = z;",
  9: "  update(z); update(y); return y;",
  10: "}",
};

export const CODE = {
  build: {
    ...HELPERS,
    11: "Node* insert(Node* n, int key) {",
    12: "  if (n == nullptr) return new Node(key);  // height 1",
    13: "  if (key < n->val) n->left = insert(n->left, key);",
    14: "  else if (key > n->val) n->right = insert(n->right, key);",
    15: "  else return n;  // no duplicates",
    16: "  update(n);  // h = 1 + max(height(left), height(right))",
    17: "  int b = balance(n);",
    18: "  if (b > 1 && balance(n->left) > 0) return rotateRight(n);   // LL",
    19: "  if (b < -1 && balance(n->right) < 0) return rotateLeft(n);  // RR",
    20: "  if (b > 1) { n->left = rotateLeft(n->left); return rotateRight(n); }    // LR",
    21: "  if (b < -1) { n->right = rotateRight(n->right); return rotateLeft(n); } // RL",
    22: "  return n;",
    23: "}",
  },
  delete: {
    ...HELPERS,
    11: "Node* remove(Node* n, int key) {",
    12: "  if (n == nullptr) return nullptr;  // key not found",
    13: "  if (key < n->val) n->left = remove(n->left, key);",
    14: "  else if (key > n->val) n->right = remove(n->right, key);",
    15: "  else if (!n->left || !n->right) return n->left ? n->left : n->right;",
    16: "  else {",
    17: "    Node* s = minNode(n->right);  // in-order successor",
    18: "    n->val = s->val;  n->right = remove(n->right, s->val);",
    19: "  }",
    20: "  update(n);",
    21: "  int b = balance(n);",
    22: "  if (b > 1 && balance(n->left) >= 0) return rotateRight(n);   // LL",
    23: "  if (b < -1 && balance(n->right) <= 0) return rotateLeft(n);  // RR",
    24: "  if (b > 1) { n->left = rotateLeft(n->left); return rotateRight(n); }    // LR",
    25: "  if (b < -1) { n->right = rotateRight(n->right); return rotateLeft(n); } // RL",
    26: "  return n;",
    27: "}",
  },
};

// Which code line each kind of step points at.
const LINE = {
  build: { start: 11, first: 12, duplicate: 15, place: 12, up: 16, unbalanced: 17, LL: 18, RR: 19, LR: 20, RL: 21, right: 4, left: 8, fixed: 22, done: 23 },
  delete: { start: 11, notFound: 12, found: 15, foundTwo: 17, removed: 15, removedTwo: 18, up: 20, unbalanced: 21, LL: 22, RR: 23, LR: 24, RL: 25, right: 4, left: 8, fixed: 26, done: 27 },
};

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const DEV = { left: "लेफ्ट", right: "राइट" };
const opposite = (side) => (side === "left" ? "right" : "left");
const cap = (side) => side[0].toUpperCase() + side.slice(1);
const list = (items) => items.join(", ");
const sign = (b) => (b > 0 ? `+${b}` : `${b}`);
// Balance factors are read aloud, so "+2" is written out as words.
const bfEn = (b) => (b > 0 ? `plus ${b}` : b < 0 ? `minus ${-b}` : "0");
const bfDev = (b) => (b > 0 ? `प्लस ${b}` : b < 0 ? `माइनस ${-b}` : "0");
const checkedEn = (checked) => list(checked.map((c) => `node ${c.value}: ${bfEn(c.bf)}`));
const checkedDev = (checked) => list(checked.map((c) => `नोड ${c.value}: ${bfDev(c.bf)}`));

const SAY = {
  startBuild: ({ values }) =>
    t(
      `Build an AVL tree by inserting ${list(values)} one at a time. An AVL tree is a binary search tree that stays balanced: at every node, the left and right subtree heights differ by at most 1. The small number above each node is its balance factor: left height minus right height.`,
      `${list(values)} ko ek-ek karke insert karke AVL tree banao. AVL tree ek binary search tree hai jo balanced rehta hai: har node par left aur right subtree ki height mein zyada se zyada 1 ka farak hota hai. Har node ke upar chhota number uska balance factor hai: left height minus right height.`,
      `${list(values)} को एक-एक करके इन्सर्ट करके AVL ट्री बनाओ। AVL ट्री एक बाइनरी सर्च ट्री है जो बैलेंस्ड रहता है: हर नोड पर लेफ्ट और राइट सबट्री की हाइट में ज़्यादा से ज़्यादा 1 का फ़र्क होता है। हर नोड के ऊपर छोटा नंबर उसका बैलेंस फैक्टर है: लेफ्ट हाइट माइनस राइट हाइट।`
    ),
  first: ({ key }) =>
    t(
      `Insert ${key}. The tree is empty, so ${key} becomes the root. A single node is balanced: its balance factor is 0.`,
      `${key} insert karo. Tree khaali hai, isliye ${key} root ban jaata hai. Akela node balanced hota hai: uska balance factor 0 hai.`,
      `${key} इन्सर्ट करो। ट्री खाली है, इसलिए ${key} रूट बन जाता है। अकेला नोड बैलेंस्ड होता है: उसका बैलेंस फैक्टर 0 है।`
    ),
  duplicate: ({ key }) =>
    t(
      `Insert ${key}. ${key} is already in the tree, and this AVL tree stores no duplicates, so nothing changes.`,
      `${key} insert karo. ${key} pehle se tree mein hai, aur yeh AVL tree duplicates store nahi karta, isliye kuch nahi badalta.`,
      `${key} इन्सर्ट करो। ${key} पहले से ट्री में है, और ये AVL ट्री डुप्लिकेट्स स्टोर नहीं करता, इसलिए कुछ नहीं बदलता।`
    ),
  place: ({ key, route, parent, side }) =>
    t(
      `Insert ${key}. As in a normal binary search tree, ${route.length === 1 ? "compare it with the root" : `compare and go down the path ${list(route)}`}. Node ${parent} has no ${side} child, so ${key} becomes a new leaf there.`,
      `${key} insert karo. Normal binary search tree ki tarah ${route.length === 1 ? "root se compare karo" : `compare karke path ${list(route)} par neeche jao`}. Node ${parent} ka koi ${side} child nahi hai, isliye ${key} wahan naya leaf ban jaata hai.`,
      `${key} इन्सर्ट करो। नॉर्मल बाइनरी सर्च ट्री की तरह ${route.length === 1 ? "रूट से कंपेयर करो" : `कंपेयर करके पाथ ${list(route)} पर नीचे जाओ`}। नोड ${parent} का कोई ${DEV[side]} चाइल्ड नहीं है, इसलिए ${key} वहाँ नया लीफ़ बन जाता है।`
    ),
  up: ({ checked }) =>
    t(
      `Walk back up and update each height. Balance factors on the way: ${checkedEn(checked)}. All of them are minus 1, 0 or plus 1, so the tree is still balanced and no rotation is needed.`,
      `Wapas upar jao aur har height update karo. Raaste ke balance factors: ${list(checked.map((c) => `node ${c.value}: ${bfEn(c.bf)}`))}. Sab minus 1, 0 ya plus 1 hain, isliye tree abhi bhi balanced hai aur koi rotation nahi chahiye.`,
      `वापस ऊपर जाओ और हर हाइट अपडेट करो। रास्ते के बैलेंस फैक्टर्स: ${checkedDev(checked)}। सब माइनस 1, 0 या प्लस 1 हैं, इसलिए ट्री अभी भी बैलेंस्ड है और कोई रोटेशन नहीं चाहिए।`
    ),
  unbalanced: ({ checked, z, bf }) => {
    const heavy = bf > 0 ? "left" : "right";
    return t(
      `Walk back up and update each height. ${checked.length ? `Balance factors on the way: ${checkedEn(checked)}. ` : ""}Node ${z} has balance factor ${bfEn(bf)}: its ${heavy} side is 2 levels taller. This node is unbalanced and must be fixed with a rotation.`,
      `Wapas upar jao aur har height update karo. ${checked.length ? `Raaste ke balance factors: ${list(checked.map((c) => `node ${c.value}: ${bfEn(c.bf)}`))}. ` : ""}Node ${z} ka balance factor ${bfEn(bf)} hai: uski ${heavy} side 2 level oonchi hai. Yeh node unbalanced hai aur ise rotation se theek karna hoga.`,
      `वापस ऊपर जाओ और हर हाइट अपडेट करो। ${checked.length ? `रास्ते के बैलेंस फैक्टर्स: ${checkedDev(checked)}। ` : ""}नोड ${z} का बैलेंस फैक्टर ${bfDev(bf)} है: उसकी ${DEV[heavy]} साइड 2 लेवल ऊँची है। ये नोड अनबैलेंस्ड है और इसे रोटेशन से ठीक करना होगा।`
    );
  },
  // outer: which child of z is taller; inner: which child of that child is taller (or, when
  // both are equal after a delete, the same side as outer).
  whichCase: ({ z, y, x, outer, inner, even }) => {
    const name = `${cap(outer)}-${cap(inner)}`;
    const dev = `${DEV[outer]}-${DEV[inner]}`;
    if (outer === inner) {
      const insideEn = even ? `inside ${y} both sides are equally tall` : `inside ${y} it is on the ${inner} again (toward ${x})`;
      const insideHi = even ? `${y} ke andar dono sides barabar oonchi hain` : `${y} ke andar bhi ${inner} mein hai (${x} ki taraf)`;
      const insideDev = even ? `${y} के अंदर दोनों साइड्स बराबर ऊँची हैं` : `${y} के अंदर भी ${DEV[inner]} में है (${x} की तरफ़)`;
      return t(
        `Which case is it? The extra height is in the ${outer} child ${y}, and ${insideEn}. ${name} case: one ${opposite(outer)} rotation at ${z} fixes it.`,
        `Kaunsa case hai? Extra height ${outer} child ${y} mein hai, aur ${insideHi}. Yeh ${name} case hai: ${z} par ek ${opposite(outer)} rotation se theek ho jaayega.`,
        `कौनसा केस है? एक्स्ट्रा हाइट ${DEV[outer]} चाइल्ड ${y} में है, और ${insideDev}। ये ${dev} केस है: ${z} पर एक ${DEV[opposite(outer)]} रोटेशन से ठीक हो जाएगा।`
      );
    }
    return t(
      `Which case is it? The extra height is in the ${outer} child ${y}, but inside ${y} it is on the ${inner} (toward ${x}). ${name} case, a zig-zag: first rotate ${opposite(inner)} at ${y} to straighten it, then rotate ${opposite(outer)} at ${z}.`,
      `Kaunsa case hai? Extra height ${outer} child ${y} mein hai, lekin ${y} ke andar ${inner} mein hai (${x} ki taraf). Yeh ${name} case hai, ek zig-zag: pehle ${y} par ${opposite(inner)} rotate karke use seedha karo, phir ${z} par ${opposite(outer)} rotate karo.`,
      `कौनसा केस है? एक्स्ट्रा हाइट ${DEV[outer]} चाइल्ड ${y} में है, लेकिन ${y} के अंदर ${DEV[inner]} में है (${x} की तरफ़)। ये ${dev} केस है, एक ज़िग-ज़ैग: पहले ${y} पर ${DEV[opposite(inner)]} रोटेट करके उसे सीधा करो, फिर ${z} पर ${DEV[opposite(outer)]} रोटेट करो।`
    );
  },
  // dir "right": z's left child y moves up, z becomes y's right child, y's old right child
  // (moved) becomes z's left child. "left" is the mirror image.
  rotate: ({ dir, z, y, moved }) => {
    const up = opposite(dir);
    return t(
      `Rotate ${dir} at ${z}: its ${up} child ${y} moves up into its place and ${z} becomes the ${dir} child of ${y}${moved !== null ? `. ${y}'s old ${dir} child ${moved} moves across to become the ${up} child of ${z}` : ""}. The binary search tree order stays correct.`,
      `${z} par ${dir} rotate karo: uska ${up} child ${y} upar aakar uski jagah le leta hai aur ${z}, ${y} ka ${dir} child ban jaata hai${moved !== null ? `. ${y} ka purana ${dir} child ${moved} khisak kar ${z} ka ${up} child ban jaata hai` : ""}. Binary search tree ka order sahi rehta hai.`,
      `${z} पर ${DEV[dir]} रोटेट करो: उसका ${DEV[up]} चाइल्ड ${y} ऊपर आकर उसकी जगह ले लेता है और ${z}, ${y} का ${DEV[dir]} चाइल्ड बन जाता है${moved !== null ? `। ${y} का पुराना ${DEV[dir]} चाइल्ड ${moved} खिसक कर ${z} का ${DEV[up]} चाइल्ड बन जाता है` : ""}। बाइनरी सर्च ट्री का ऑर्डर सही रहता है।`
    );
  },
  fixedInsert: ({ z, top }) =>
    t(
      `Balanced again. Node ${top} now sits where ${z} was, and this subtree is back to the height it had before the insert, so nothing above it changes. One fix per insert is always enough.`,
      `Phir se balanced. Node ${top} ab ${z} ki jagah par hai, aur yeh subtree wapas utni hi height ka hai jitna insert se pehle tha, isliye upar kuch nahi badalta. Har insert mein ek fix hamesha kaafi hai.`,
      `फिर से बैलेंस्ड। नोड ${top} अब ${z} की जगह पर है, और ये सबट्री वापस उतनी ही हाइट का है जितना इन्सर्ट से पहले था, इसलिए ऊपर कुछ नहीं बदलता। हर इन्सर्ट में एक फ़िक्स हमेशा काफ़ी है।`
    ),
  doneBuild: ({ n, height, bstHeight, rotations }) => {
    const rotEn = rotations === 0 ? "This order never needed a rotation" : `It took ${rotations} rotation${rotations === 1 ? "" : "s"} to keep it balanced`;
    const rotHi = rotations === 0 ? "Is order mein koi rotation nahi laga" : `Balanced rakhne ke liye ${rotations} rotation lage`;
    const rotDev = rotations === 0 ? "इस ऑर्डर में कोई रोटेशन नहीं लगा" : `बैलेंस्ड रखने के लिए ${rotations} रोटेशन लगे`;
    const taller = bstHeight > height;
    return t(
      `Done. All ${n} keys are in the AVL tree, and its height is ${height}${taller ? `. A plain binary search tree built from the same order would have height ${bstHeight}` : ""}. ${rotEn}, so search, insert and delete all stay O(log n).`,
      `Ho gaya. Saari ${n} keys AVL tree mein hain, aur uski height ${height} hai${taller ? `. Isi order se bana normal binary search tree ${bstHeight} height ka hota` : ""}. ${rotHi}, isliye search, insert aur delete sab O(log n) rehte hain.`,
      `हो गया। सारी ${n} कीज़ AVL ट्री में हैं, और उसकी हाइट ${height} है${taller ? `। इसी ऑर्डर से बना नॉर्मल बाइनरी सर्च ट्री ${bstHeight} हाइट का होता` : ""}। ${rotDev}, इसलिए सर्च, इन्सर्ट और डिलीट सब O(log n) रहते हैं।`
    );
  },
  startDelete: ({ key }) =>
    t(
      `Delete ${key} from this AVL tree. First remove it exactly as in a normal binary search tree. Then walk back up to the root: unlike insert, a delete can unbalance several ancestors, so every one of them is checked.`,
      `Is AVL tree se ${key} delete karo. Pehle use bilkul normal binary search tree ki tarah hatao. Phir root tak wapas upar jao: insert ke ulat, delete kai ancestors ko unbalanced kar sakta hai, isliye har ek ko check karte hain.`,
      `इस AVL ट्री से ${key} डिलीट करो। पहले उसे बिल्कुल नॉर्मल बाइनरी सर्च ट्री की तरह हटाओ। फिर रूट तक वापस ऊपर जाओ: इन्सर्ट के उलट, डिलीट कई एंसेस्टर्स को अनबैलेंस्ड कर सकता है, इसलिए हर एक को चेक करते हैं।`
    ),
  notFound: ({ key, route }) =>
    t(
      `Compare and go down the path ${list(route)}. The search ends at an empty spot, so ${key} is not in the tree and nothing changes.`,
      `Compare karke path ${list(route)} par neeche jao. Search ek khaali jagah par khatam hota hai, isliye ${key} tree mein nahi hai aur kuch nahi badalta.`,
      `कंपेयर करके पाथ ${list(route)} पर नीचे जाओ। सर्च एक खाली जगह पर खत्म होता है, इसलिए ${key} ट्री में नहीं है और कुछ नहीं बदलता।`
    ),
  found: ({ key, route, kind, child, succ }) => {
    const how = {
      leaf: t(`It is a leaf, so simply remove it.`, `Yeh ek leaf hai, isliye ise seedha hata do.`, `ये एक लीफ़ है, इसलिए इसे सीधा हटा दो।`),
      one: t(`It has only one child, ${child}, which takes its place.`, `Iska sirf ek child hai, ${child}, jo iski jagah le lega.`, `इसका सिर्फ एक चाइल्ड है, ${child}, जो इसकी जगह ले लेगा।`),
      two: t(
        `It has two children, so copy in its in-order successor ${succ}, the smallest key in its right subtree, and then remove the old ${succ} node instead.`,
        `Iske do children hain, isliye iska in-order successor ${succ}, yaani right subtree ki sabse chhoti key, yahan copy karo, aur phir purana ${succ} node hatao.`,
        `इसके दो चिल्ड्रन हैं, इसलिए इसका इन-ऑर्डर सक्सेसर ${succ}, यानी राइट सबट्री की सबसे छोटी की, यहाँ कॉपी करो, और फिर पुराना ${succ} नोड हटाओ।`
      ),
    }[kind];
    const atRoot = route.length === 1;
    return t(
      `${atRoot ? `${key} is the root.` : `Compare and go down the path ${list(route)} to find ${key}.`} ${how.en}`,
      `${atRoot ? `${key} root hai.` : `Compare karke path ${list(route)} par neeche jao aur ${key} dhoondho.`} ${how.hinglish.text}`,
      `${atRoot ? `${key} रूट है।` : `कंपेयर करके पाथ ${list(route)} पर नीचे जाओ और ${key} ढूंढो।`} ${how.hinglish.speech}`
    );
  },
  removed: ({ key, succ }) =>
    t(
      `${key} is removed${succ !== null ? ` (its node now holds ${succ})` : ""}. The heights below this point did not change, but an ancestor above may now be too short on one side.`,
      `${key} hat gaya${succ !== null ? ` (uske node mein ab ${succ} hai)` : ""}. Neeche ki heights nahi badli, lekin upar ke kisi ancestor ki ek side ab bahut chhoti ho sakti hai.`,
      `${key} हट गया${succ !== null ? ` (उसके नोड में अब ${succ} है)` : ""}। नीचे की हाइट्स नहीं बदलीं, लेकिन ऊपर के किसी एंसेस्टर की एक साइड अब बहुत छोटी हो सकती है।`
    ),
  fixedDelete: ({ top, more }) =>
    t(
      `Node ${top} now roots this subtree and it is balanced again. ${more ? "After a delete the subtree can end up one level shorter, so keep walking up and checking the ancestors." : "This was the top of the tree, so the walk is over."}`,
      `Node ${top} ab is subtree ka root hai aur yeh phir se balanced hai. ${more ? "Delete ke baad subtree ek level chhota ho sakta hai, isliye upar ke ancestors check karte raho." : "Yeh tree ka top tha, isliye walk khatam."}`,
      `नोड ${top} अब इस सबट्री का रूट है और ये फिर से बैलेंस्ड है। ${more ? "डिलीट के बाद सबट्री एक लेवल छोटा हो सकता है, इसलिए ऊपर के एंसेस्टर्स चेक करते रहो।" : "ये ट्री का टॉप था, इसलिए वॉक खत्म।"}`
    ),
  doneDelete: ({ key, height, rotations, inorder }) =>
    inorder.length
      ? t(
          `Done. ${key} is deleted and every node is balanced again. Height ${height}, rotations used: ${rotations}. In-order is still sorted: ${list(inorder)}.`,
          `Ho gaya. ${key} delete ho gaya aur har node phir se balanced hai. Height ${height}, rotations: ${rotations}. In-order ab bhi sorted hai: ${list(inorder)}.`,
          `हो गया। ${key} डिलीट हो गया और हर नोड फिर से बैलेंस्ड है। हाइट ${height}, रोटेशन्स: ${rotations}। इन-ऑर्डर अब भी सॉर्टेड है: ${list(inorder)}।`
        )
      : t(`Done. ${key} was the only node, so the tree is now empty.`, `Ho gaya. ${key} akela node tha, isliye ab tree khaali hai.`, `हो गया। ${key} अकेला नोड था, इसलिए अब ट्री खाली है।`),
};

// ---- tree helpers (pure, on a { [id]: { value, left, right, height } } map) ----

const heightOf = (nodes, id) => (id === null || id === undefined ? 0 : 1 + Math.max(heightOf(nodes, nodes[id].left), heightOf(nodes, nodes[id].right)));

/** Balance factor of every node, computed from the tree's shape. */
export function balanceFactors(nodes, root) {
  const bf = {};
  const walk = (id) => {
    if (id === null || id === undefined) return 0;
    const l = walk(nodes[id].left);
    const r = walk(nodes[id].right);
    bf[id] = l - r;
    return 1 + Math.max(l, r);
  };
  walk(root);
  return bf;
}

export const inorderOf = (nodes, id, out = []) => {
  if (id === null || id === undefined) return out;
  inorderOf(nodes, nodes[id].left, out);
  out.push(nodes[id].value);
  inorderOf(nodes, nodes[id].right, out);
  return out;
};

// Height of the plain (never rebalanced) BST built from the same insert order.
const plainBstHeight = (values) => {
  const nodes = {};
  let root = null;
  values.forEach((value, id) => {
    if (root === null) {
      nodes[id] = { value, left: null, right: null };
      root = id;
      return;
    }
    let at = root;
    for (;;) {
      if (value === nodes[at].value) return;
      const side = value < nodes[at].value ? "left" : "right";
      if (nodes[at][side] === null) {
        nodes[id] = { value, left: null, right: null };
        nodes[at][side] = id;
        return;
      }
      at = nodes[at][side];
    }
  });
  return heightOf(nodes, root);
};

/**
 * @param {number[]} values  build: inserted in this order; delete: build the starting tree
 * @param {"build"|"delete"} mode
 * @param {number} [key]     the key to delete (delete mode)
 * @returns { steps } each step: { nodes, root, marks, path, bf, height, rotations, lastCase,
 *   line, message, narration, authored }
 *   marks  { [id]: state name from kits/theme.js } for nodes that are not plain
 *   path   ids of a root-to-node path whose edges are highlighted
 *   bf     { [id]: balance factor } for the badges
 */
export function avlSteps(values, mode, key) {
  const nodes = {};
  let root = null;
  let nextId = 0;
  let rotations = 0;
  let lastCase = null;
  let recording = mode === "build";
  const steps = [];
  const L = LINE[mode];

  const v = (id) => nodes[id].value;
  const h = (id) => (id === null ? 0 : nodes[id].height);
  const update = (id) => {
    nodes[id].height = 1 + Math.max(h(nodes[id].left), h(nodes[id].right));
  };
  const balance = (id) => h(nodes[id].left) - h(nodes[id].right);
  const replaceChild = (parent, oldId, newId) => {
    if (parent === undefined) root = newId;
    else if (nodes[parent].left === oldId) nodes[parent].left = newId;
    else nodes[parent].right = newId;
  };
  const push = (line, message, { en, ...authored }, marks = {}, path = []) => {
    if (!recording) return;
    steps.push({
      nodes: structuredClone(nodes),
      root,
      marks,
      path,
      bf: balanceFactors(nodes, root),
      height: heightOf(nodes, root),
      rotations,
      lastCase,
      line,
      message,
      narration: en,
      authored,
    });
  };
  const visited = (ids) => Object.fromEntries(ids.map((id) => [id, "visited"]));

  // Rotate `dir` at z, whose parent is `parent` (undefined for the root). Returns the new subtree root.
  const rotate = (z, dir, parent) => {
    const up = opposite(dir);
    const y = nodes[z][up];
    const moved = nodes[y][dir];
    nodes[z][up] = moved;
    nodes[y][dir] = z;
    update(z);
    update(y);
    replaceChild(parent, z, y);
    rotations += 1;
    const marks = { [y]: "active", [z]: "compare" };
    if (moved !== null) marks[moved] = "queued";
    push(L[dir], `rotate${cap(dir)}(${v(z)})`, SAY.rotate({ dir, z: v(z), y: v(y), moved: moved === null ? null : v(moved) }), marks);
    return y;
  };

  // Walk back up `path` (root first), updating heights and fixing every unbalanced node.
  // Insert stops after the first fix: the subtree is back to its old height.
  const retrace = (path, { stopAfterFix }) => {
    let checked = [];
    for (let i = path.length - 1; i >= 0; i -= 1) {
      const z = path[i];
      update(z);
      const b = balance(z);
      if (Math.abs(b) <= 1) {
        checked.push({ id: z, value: v(z), bf: b });
        continue;
      }
      push(L.unbalanced, `bf(${v(z)}) = ${sign(b)}`, SAY.unbalanced({ checked, z: v(z), bf: b }), { ...visited(checked.map((c) => c.id)), [z]: "swap" });
      checked = [];

      const outer = b > 0 ? "left" : "right";
      const y = nodes[z][outer];
      const by = balance(y);
      const even = by === 0;
      const inner = even || (by > 0) === (outer === "left") ? outer : opposite(outer);
      const x = nodes[y][inner];
      lastCase = `${outer[0]}${inner[0]}`.toUpperCase();
      const plan = outer === inner ? `rotate${cap(opposite(outer))}(${v(z)})` : `rotate${cap(opposite(inner))}(${v(y)}), rotate${cap(opposite(outer))}(${v(z)})`;
      push(L[lastCase], `${lastCase} case: ${plan}`, SAY.whichCase({ z: v(z), y: v(y), x: v(x), outer, inner, even }), { [z]: "swap", [y]: "active", [x]: "compare" });

      const parent = i > 0 ? path[i - 1] : undefined;
      if (outer !== inner) rotate(y, opposite(inner), z);
      const top = rotate(z, opposite(outer), parent);
      const subtree = Object.fromEntries([top, nodes[top].left, nodes[top].right].filter((id) => id !== null).map((id) => [id, "done"]));
      if (stopAfterFix) {
        push(L.fixed, `subtree root = ${v(top)}`, SAY.fixedInsert({ z: v(z), top: v(top) }), subtree);
        return;
      }
      push(L.fixed, `subtree root = ${v(top)}`, SAY.fixedDelete({ top: v(top), more: i > 0 }), subtree);
    }
    if (checked.length) push(L.up, `bf: ${checked.map((c) => `${c.value}=${sign(c.bf)}`).join(", ")}`, SAY.up({ checked }), visited(checked.map((c) => c.id)));
  };

  const insert = (k) => {
    if (root === null) {
      nodes[nextId] = { value: k, left: null, right: null, height: 1 };
      root = nextId++;
      push(L.first, `insert(${k}): new root`, SAY.first({ key: k }), { [root]: "done" }, [root]);
      return;
    }
    const path = [];
    let cur = root;
    for (;;) {
      path.push(cur);
      if (k === v(cur)) {
        push(L.duplicate, `insert(${k}): already present`, SAY.duplicate({ key: k }), { ...visited(path), [cur]: "compare" }, path.slice());
        return;
      }
      const side = k < v(cur) ? "left" : "right";
      if (nodes[cur][side] === null) {
        const id = nextId++;
        nodes[id] = { value: k, left: null, right: null, height: 1 };
        nodes[cur][side] = id;
        const route = path.map(v);
        push(L.place, `insert(${k}): ${route.join(" → ")} → new leaf`, SAY.place({ key: k, route, parent: v(cur), side }), { ...visited(path), [id]: "done" }, [...path, id]);
        retrace(path, { stopAfterFix: true });
        return;
      }
      cur = nodes[cur][side];
    }
  };

  if (mode === "build") {
    push(L.start, `insert ${values.join(", ")}`, SAY.startBuild({ values }));
    for (const k of values) insert(k);
    const unique = [...new Set(values)];
    push(L.done, `height ${heightOf(nodes, root)}, rotations ${rotations}`, SAY.doneBuild({ n: unique.length, height: heightOf(nodes, root), bstHeight: plainBstHeight(values), rotations }));
    return { steps };
  }

  // Delete mode: build silently, then record the delete.
  for (const k of values) insert(k);
  rotations = 0;
  lastCase = null;
  recording = true;
  push(L.start, `remove(${key})`, SAY.startDelete({ key }));

  const path = [];
  let cur = root;
  while (cur !== null && v(cur) !== key) {
    path.push(cur);
    cur = key < v(cur) ? nodes[cur].left : nodes[cur].right;
  }
  if (cur === null) {
    const last = path.at(-1);
    push(L.notFound, `remove(${key}): not found`, SAY.notFound({ key, route: path.map(v) }), { ...visited(path), ...(last !== undefined ? { [last]: "compare" } : {}) }, path.slice());
    push(L.done, `unchanged`, SAY.doneDelete({ key, height: heightOf(nodes, root), rotations, inorder: inorderOf(nodes, root) }));
    return { steps };
  }

  const target = cur;
  const route = [...path, target].map(v);
  const parent = path.at(-1);
  let retracePath;
  if (nodes[target].left === null || nodes[target].right === null) {
    const child = nodes[target].left ?? nodes[target].right;
    const marks = { ...visited(path), [target]: "swap" };
    if (child !== null) marks[child] = "compare";
    push(L.found, `found ${key}: ${child === null ? "leaf" : "one child"}`, SAY.found({ key, route, kind: child === null ? "leaf" : "one", child: child === null ? null : v(child) }), marks, [...path, target]);
    replaceChild(parent, target, child);
    delete nodes[target];
    push(L.removed, `removed ${key}`, SAY.removed({ key, succ: null }), child === null ? {} : { [child]: "done" });
    retracePath = path;
  } else {
    const succPath = [nodes[target].right];
    while (nodes[succPath.at(-1)].left !== null) succPath.push(nodes[succPath.at(-1)].left);
    const s = succPath.at(-1);
    const succ = v(s);
    push(L.foundTwo, `found ${key}: two children, successor ${succ}`, SAY.found({ key, route, kind: "two", succ }), { ...visited(path), ...visited(succPath), [target]: "swap", [s]: "done" }, [...path, target, ...succPath]);
    nodes[target].value = succ;
    const succParent = succPath.length > 1 ? succPath.at(-2) : target;
    replaceChild(succParent, s, nodes[s].right);
    delete nodes[s];
    push(L.removedTwo, `${key} → ${succ}, removed old ${succ}`, SAY.removed({ key, succ }), { [target]: "done" });
    retracePath = [...path, target, ...succPath.slice(0, -1)];
  }
  retrace(retracePath, { stopAfterFix: false });
  push(L.done, `height ${heightOf(nodes, root)}, rotations ${rotations}`, SAY.doneDelete({ key, height: heightOf(nodes, root), rotations, inorder: inorderOf(nodes, root) }));
  return { steps };
}
