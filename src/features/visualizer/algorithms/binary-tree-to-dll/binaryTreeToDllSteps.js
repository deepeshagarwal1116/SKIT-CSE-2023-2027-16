import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

export const CODE = {
  1: "void convert(Node* node) {",
  2: "  if (node == nullptr) return;",
  3: "  Node* originalRight = node->right;",
  4: "  convert(node->left);",
  5: "  node->left = tail;  // left becomes prev",
  6: "  if (tail) tail->right = node;  // right becomes next",
  7: "  else head = node;",
  8: "  tail = node;",
  9: "  convert(originalRight);",
  10: "}",
  11: "head->left = nullptr; tail->right = nullptr;",
};

const words = (en, text, speech) => ({ en, hinglish: { text, speech } });
const nodeValue = (nodes, id) => id === null ? "null" : String(nodes[id].value);
const cloneLinks = (links) => Object.fromEntries(
  Object.entries(links).map(([id, link]) => [id, { ...link }])
);

/**
 * Convert a binary tree in place by inorder traversal. The original right child is
 * saved before recursive conversion because right pointers become DLL next pointers.
 */
export function convertBinaryTreeToDLL(root) {
  let head = null;
  let tail = null;

  function convert(node) {
    if (node === null) return;
    const originalRight = node.right;
    convert(node.left);
    node.left = tail;
    if (tail !== null) tail.right = node;
    else head = node;
    tail = node;
    convert(originalRight);
  }

  convert(root);
  if (head !== null) head.left = null;
  if (tail !== null) tail.right = null;
  return { head, tail };
}

/**
 * Build replayable snapshots of the recursive inorder conversion.
 * Level-order input is comma-separated; null marks a missing child.
 */
export function binaryTreeToDllSteps(input) {
  const { nodes, root } = parseBinaryTree(input, { allowDuplicates: true, allowEmpty: true });
  const steps = [];
  const links = Object.fromEntries(Object.keys(nodes).map((id) => [id, {
    prev: null, next: null, prevSet: false, nextSet: false,
  }]));
  const stack = [];
  const order = [];
  let current = null;
  let previous = null;
  let head = null;
  let tail = null;

  const snapshot = (line, phase, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      phase,
      current,
      previous,
      head,
      tail,
      order: order.slice(),
      visited: order.slice(),
      stack: stack.slice(),
      links: cloneLinks(links),
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  snapshot(1, "start", "Start recursive inorder conversion", words(
    "Convert the tree in inorder: left subtree, current node, then right subtree. The previous pointer will become the DLL tail as we move forward.",
    "Inorder mein left subtree, current node, phir right subtree convert karo. Aage badhte hue previous pointer DLL ke tail ko yaad rakhega.",
    "इन-ऑर्डर में लेफ्ट सबट्री, करंट नोड, फिर राइट सबट्री कन्वर्ट करो। आगे बढ़ते हुए प्रीवियस पॉइंटर डीएलएल की टेल याद रखेगा।",
  ), { current: root });

  if (root === null) {
    snapshot(11, "done", "Empty tree produces an empty DLL", words(
      "The root is null, so there are no nodes to link. Both head and tail remain null.",
      "Root null hai, isliye link karne ke liye koi node nahi. Head aur tail dono null rahenge.",
      "रूट नल है, इसलिए लिंक करने के लिए कोई नोड नहीं। हेड और टेल दोनों नल रहेंगे।",
    ), { current: null, result: [] });
    return { nodes, root, result: [], order: [], head: null, tail: null, steps };
  }

  function walk(id) {
    const node = nodes[id];
    stack.push(id);
    current = id;
    snapshot(1, "enter", `Enter node ${node.value}`, words(
      `Push node ${node.value} onto the recursion stack, then process its left subtree before visiting it.`,
      `Node ${node.value} ko recursion stack par push karo, phir visit se pehle left subtree process karo.`,
      `नोड ${node.value} को रिकर्शन स्टैक पर पुश करो, फिर विज़िट से पहले लेफ्ट सबट्री प्रोसेस करो।`,
    ));

    if (node.left !== null) {
      snapshot(4, "recurse-left", `Recurse to left child ${nodeValue(nodes, node.left)}`, words(
        `Visit the left child ${nodeValue(nodes, node.left)} first to preserve inorder sequence.`,
        `Inorder sequence rakhne ke liye pehle left child ${nodeValue(nodes, node.left)} visit karo.`,
        `इन-ऑर्डर क्रम रखने के लिए पहले लेफ्ट चाइल्ड ${nodeValue(nodes, node.left)} विज़िट करो।`,
      ), { child: node.left });
      walk(node.left);
    } else {
      snapshot(4, "null-left", `Node ${node.value} has no left child`, words(
        `The left subtree of ${node.value} is empty, so its recursive call returns immediately.`,
        `Node ${node.value} ki left subtree khaali hai, isliye recursive call turant return hoti hai.`,
        `नोड ${node.value} की लेफ्ट सबट्री खाली है, इसलिए रिकर्सिव कॉल तुरंत रिटर्न होती है।`,
      ));
    }

    current = id;
    snapshot(3, "save-right", `Save original right child of ${node.value}`, words(
      `Save ${node.right === null ? "null" : `node ${nodeValue(nodes, node.right)}`} before changing pointers; right will become next.`,
      `Pointer badalne se pehle ${node.right === null ? "null" : `node ${nodeValue(nodes, node.right)}`} save karo; right, next banega.`,
      `पॉइंटर बदलने से पहले ${node.right === null ? "नल" : `नोड ${nodeValue(nodes, node.right)}`} सेव करो; राइट, नेक्स्ट बनेगा।`,
    ), { originalRight: node.right });

    order.push(id);
    if (previous === null) {
      head = id;
      links[id].prevSet = true;
      links[id].prev = null;
      snapshot(7, "set-head", `Node ${node.value} is the leftmost node and becomes head`, words(
        `No inorder predecessor exists, so node ${node.value} is the head and its prev pointer is null.`,
        `Inorder predecessor nahi hai, isliye node ${node.value} head hai aur iska prev pointer null hai.`,
        `इन-ऑर्डर प्रीडिसेसर नहीं है, इसलिए नोड ${node.value} हेड है और इसका प्रीव पॉइंटर नल है।`,
      ));
    } else {
      links[id].prev = previous;
      links[id].prevSet = true;
      links[previous].next = id;
      links[previous].nextSet = true;
      snapshot(5, "connect", `Connect ${nodeValue(nodes, previous)} ⇄ ${node.value}`, words(
        `Set node ${node.value}.left to previous node ${nodeValue(nodes, previous)}, and previous.right to ${node.value}.`,
        `Node ${node.value}.left ko previous node ${nodeValue(nodes, previous)} se aur previous.right ko ${node.value} se jodo.`,
        `नोड ${node.value}.लेफ्ट को प्रीवियस नोड ${nodeValue(nodes, previous)} से और प्रीवियस.राइट को ${node.value} से जोड़ो।`,
      ), { connected: [previous, id] });
    }
    previous = id;
    tail = id;
    snapshot(8, "visit", `Visit ${node.value}; it is the current tail`, words(
      `Append ${node.value} in inorder. It is now the tail; the next visited node will link back to it.`,
      `Inorder mein ${node.value} append karo. Ab yeh tail hai; agla visited node isse link hoga.`,
      `इन-ऑर्डर में ${node.value} अपेंड करो। अब यह टेल है; अगला विज़िट किया नोड इससे लिंक होगा।`,
    ));

    if (node.right !== null) {
      snapshot(9, "recurse-right", `Recurse to right child ${nodeValue(nodes, node.right)}`, words(
        `Now process the saved right subtree rooted at ${nodeValue(nodes, node.right)}.`,
        `Ab ${nodeValue(nodes, node.right)} se shuru hone wali saved right subtree process karo.`,
        `अब ${nodeValue(nodes, node.right)} से शुरू होने वाली सेव्ड राइट सबट्री प्रोसेस करो।`,
      ), { child: node.right });
      walk(node.right);
    } else {
      snapshot(9, "null-right", `Node ${node.value} has no right child`, words(
        `The right subtree of ${node.value} is empty, so its recursive call returns immediately.`,
        `Node ${node.value} ki right subtree khaali hai, isliye recursive call turant return hoti hai.`,
        `नोड ${node.value} की राइट सबट्री खाली है, इसलिए रिकर्सिव कॉल तुरंत रिटर्न होती है।`,
      ));
    }

    stack.pop();
    current = stack.length ? stack[stack.length - 1] : null;
    snapshot(10, "return", `Return from node ${node.value}`, words(
      `Both subtrees of ${node.value} are processed. Pop its frame and return to its parent.`,
      `Node ${node.value} ki dono subtrees process ho gayi. Iska frame pop karke parent par return karo.`,
      `नोड ${node.value} की दोनों सबट्री प्रोसेस हो गईं। इसका फ्रेम पॉप करके पैरेंट पर रिटर्न करो।`,
    ), { returned: id });
  }

  walk(root);
  links[head].prev = null;
  links[head].prevSet = true;
  links[tail].next = null;
  links[tail].nextSet = true;
  current = null;
  snapshot(11, "done", `DLL complete: ${order.map((id) => nodes[id].value).join(" ⇄ ")}`, words(
    `The inorder sequence is the DLL from head ${nodeValue(nodes, head)} to tail ${nodeValue(nodes, tail)}. Traverse next forward and prev backward.`,
    `Inorder sequence head ${nodeValue(nodes, head)} se tail ${nodeValue(nodes, tail)} tak DLL hai. Next se aage aur prev se peeche traverse karo.`,
    `इन-ऑर्डर क्रम हेड ${nodeValue(nodes, head)} से टेल ${nodeValue(nodes, tail)} तक डीएलएल है। नेक्स्ट से आगे और प्रीव से पीछे ट्रैवर्स करो।`,
  ), { result: order.map((id) => nodes[id].value) });

  return {
    nodes,
    root,
    result: order.map((id) => nodes[id].value),
    order: order.slice(),
    head,
    tail,
    steps,
  };
}
