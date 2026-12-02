import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

const COMMON_CODE = {
  1: "while (current != nullptr) {",
  2: "  if (current->left == nullptr) {",
  4: "    current = current->right;",
  5: "  Node* predecessor = current->left;",
  6: "  while (predecessor->right != nullptr && predecessor->right != current)",
  7: "    predecessor = predecessor->right;",
  8: "  if (predecessor->right == nullptr) {",
  9: "    predecessor->right = current;  // create thread",
  11: "    current = current->left;",
  12: "  } else {",
  13: "    predecessor->right = nullptr;  // remove thread",
  15: "    current = current->right;",
  16: "  }",
  17: "}",
};

export const CODE = {
  inorder: {
    ...COMMON_CODE,
    3: "    visit(current);  // no left child",
    10: "    // inorder: do not visit until the thread is removed",
    14: "    visit(current);  // left subtree is complete",
  },
  preorder: {
    ...COMMON_CODE,
    3: "    visit(current);  // no left child",
    10: "    visit(current);  // before entering left subtree",
    14: "    // preorder: already visited when the thread was created",
  },
};

const words = (en, text, speech) => ({ en, hinglish: { text, speech } });
const nodeValue = (nodes, id) => id === null ? "null" : String(nodes[id].value);

function validateOrder(order) {
  if (order !== "inorder" && order !== "preorder") {
    throw new Error("Choose Morris inorder or Morris preorder.");
  }
}

/**
 * Morris traversal visits every node in O(n) time with O(1) auxiliary pointers.
 * Temporary predecessor threads are removed before the traversal completes.
 */
export function morrisTraversal(root, order = "inorder") {
  validateOrder(order);
  const output = [];
  let current = root;

  while (current !== null) {
    if (current.left === null) {
      output.push(current.value);
      current = current.right;
      continue;
    }

    let predecessor = current.left;
    while (predecessor.right !== null && predecessor.right !== current) {
      predecessor = predecessor.right;
    }

    if (predecessor.right === null) {
      if (order === "preorder") output.push(current.value);
      predecessor.right = current;
      current = current.left;
    } else {
      predecessor.right = null;
      if (order === "inorder") output.push(current.value);
      current = current.right;
    }
  }

  return output;
}

/**
 * Generate a replayable Morris traversal trace. The input tree is kept immutable
 * for drawing; rightLinks models the temporary pointer writes made by the algorithm.
 */
export function morrisTraversalSteps(input, order = "inorder") {
  validateOrder(order);
  const { nodes, root } = parseBinaryTree(input, { allowDuplicates: true, allowEmpty: true });
  const steps = [];
  const rightLinks = Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, node.right]));
  const threads = {};
  const visited = [];
  let current = root;
  let predecessor = null;
  let searchPath = [];

  const snapshot = (line, phase, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      order,
      line,
      phase,
      current,
      predecessor,
      searchPath: searchPath.slice(),
      threads: Object.entries(threads).map(([from, to]) => ({ from, to })),
      rightLinks: { ...rightLinks },
      visited: visited.slice(),
      output: visited.map((id) => nodes[id].value),
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  snapshot(1, "start", `Start Morris ${order} traversal`, words(
    `Start Morris ${order} traversal at the root. It uses temporary predecessor threads instead of a recursion stack or explicit stack.`,
    `Morris ${order} traversal root se shuru karo. Recursion ya explicit stack ke badle temporary predecessor threads use hote hain.`,
    `मॉरिस ${order === "inorder" ? "इन-ऑर्डर" : "प्री-ऑर्डर"} ट्रैवर्सल रूट से शुरू करो। रिकर्शन या explicit stack की जगह temporary predecessor threads उपयोग होते हैं।`,
  ));

  if (root === null) {
    snapshot(17, "done", "Empty tree has no nodes to visit", words(
      "The root is null, so the traversal output is empty and no temporary thread is created.",
      "Root null hai, isliye traversal output khaali hai aur koi temporary thread nahi banta.",
      "रूट नल है, इसलिए ट्रैवर्सल आउटपुट खाली है और कोई temporary thread नहीं बनता।",
    ), { result: [], treeRestored: true });
    return { nodes, root, order, result: [], steps };
  }

  const visit = (id, phase, line, reason) => {
    visited.push(id);
    snapshot(line, phase, `Visit ${nodeValue(nodes, id)}`, words(
      `${reason} Append ${nodeValue(nodes, id)} to the ${order} traversal output.`,
      `${reason} ${nodeValue(nodes, id)} ko ${order} traversal output mein jodo.`,
      `${reason} ${nodeValue(nodes, id)} को ${order === "inorder" ? "इन-ऑर्डर" : "प्री-ऑर्डर"} आउटपुट में जोड़ो।`,
    ));
  };

  const moveRight = (from) => {
    const next = rightLinks[from];
    const followsThread = Object.hasOwn(threads, from);
    current = next;
    predecessor = null;
    searchPath = [];
    snapshot(4, "move-right", `Move right from ${nodeValue(nodes, from)}${followsThread ? " along its temporary thread" : ""}`, words(
      `Follow the right pointer from ${nodeValue(nodes, from)}${followsThread ? ` along the temporary thread back to node ${nodeValue(nodes, next)}; that thread will be removed when its predecessor is checked` : next === null ? " to null" : ` to node ${nodeValue(nodes, next)}`}.`,
      `${nodeValue(nodes, from)} ke right pointer ko follow karo${followsThread ? ` aur temporary thread se node ${nodeValue(nodes, next)} par lauto; predecessor check mein thread remove hoga` : next === null ? " jo null hai" : ` jo node ${nodeValue(nodes, next)} tak jaata hai`}.`,
      `${nodeValue(nodes, from)} का राइट पॉइंटर फॉलो करो${followsThread ? ` और temporary thread से नोड ${nodeValue(nodes, next)} पर लौटो; predecessor check में thread हटेगा` : next === null ? " जो नल है" : ` जो नोड ${nodeValue(nodes, next)} तक जाता है`}।`,
    ), { from, next, followsThread });
  };

  while (current !== null) {
    const nodeId = current;
    const node = nodes[nodeId];
    predecessor = null;
    searchPath = [];

    if (node.left === null) {
      visit(nodeId, "visit-no-left", 3, "This node has no left child, so it is next in either traversal.");
      moveRight(nodeId);
      continue;
    }

    predecessor = node.left;
    searchPath = [nodeId, predecessor];
    snapshot(5, "find-predecessor", `Begin predecessor search in the left subtree of ${nodeValue(nodes, nodeId)}`, words(
      `Find the inorder predecessor by following right links from ${nodeValue(nodes, predecessor)}, the left child of ${nodeValue(nodes, nodeId)}.`,
      `Inorder predecessor dhoondhne ke liye ${nodeValue(nodes, nodeId)} ke left child ${nodeValue(nodes, predecessor)} se right links follow karo.`,
      `${nodeValue(nodes, nodeId)} का inorder predecessor खोजने के लिए उसके left child ${nodeValue(nodes, predecessor)} से right links follow करो।`,
    ));

    while (rightLinks[predecessor] !== null && rightLinks[predecessor] !== nodeId) {
      const next = rightLinks[predecessor];
      snapshot(6, "inspect-predecessor", `Inspect right link from ${nodeValue(nodes, predecessor)}`, words(
        `Node ${nodeValue(nodes, predecessor)} has a right link to ${nodeValue(nodes, next)}, not to current ${nodeValue(nodes, nodeId)}. Continue along the rightmost path.`,
        `Node ${nodeValue(nodes, predecessor)} ka right link ${nodeValue(nodes, next)} ko hai, current ${nodeValue(nodes, nodeId)} ko nahi. Rightmost path par aage jao.`,
        `नोड ${nodeValue(nodes, predecessor)} का right link ${nodeValue(nodes, next)} को है, current ${nodeValue(nodes, nodeId)} को नहीं। Rightmost path पर आगे बढ़ो।`,
      ), { inspected: predecessor, next });
      predecessor = next;
      searchPath.push(predecessor);
      snapshot(7, "advance-predecessor", `Advance predecessor search to ${nodeValue(nodes, predecessor)}`, words(
        `Move to ${nodeValue(nodes, predecessor)} and continue checking its right pointer.`,
        `${nodeValue(nodes, predecessor)} par jao aur iska right pointer check karte raho.`,
        `${nodeValue(nodes, predecessor)} पर जाओ और इसका right pointer जाँचते रहो।`,
      ), { inspected: predecessor });
    }

    const predecessorRight = rightLinks[predecessor];
    if (predecessorRight === null) {
      threads[predecessor] = nodeId;
      rightLinks[predecessor] = nodeId;
      snapshot(9, "create-thread", `Thread ${nodeValue(nodes, predecessor)} → ${nodeValue(nodes, nodeId)}`, words(
        `The predecessor's right pointer is null. Temporarily point it to current ${nodeValue(nodes, nodeId)} so traversal can return after the left subtree.`,
        `Predecessor ka right pointer null hai. Ise temporarily current ${nodeValue(nodes, nodeId)} par point karo taaki left subtree ke baad wapas laut sake.`,
        `Predecessor का right pointer नल है। इसे temporarily current ${nodeValue(nodes, nodeId)} पर point करो, ताकि left subtree के बाद लौट सकें।`,
      ), { threadedFrom: predecessor, threadedTo: nodeId });

      if (order === "preorder") {
        visit(nodeId, "visit-preorder", 10, "Preorder visits the current node as soon as its thread is created, before entering the left subtree.");
      }

      current = node.left;
      predecessor = null;
      searchPath = [];
      snapshot(11, "move-left", `Move left from ${nodeValue(nodes, nodeId)}`, words(
        `The return thread is in place. Move to the left child ${nodeValue(nodes, current)} to process that subtree.`,
        `Return thread ban gaya. Left subtree process karne ke liye left child ${nodeValue(nodes, current)} par jao.`,
        `Return thread बन गया। Left subtree process करने के लिए left child ${nodeValue(nodes, current)} पर जाओ।`,
      ), { from: nodeId, next: current });
    } else {
      delete threads[predecessor];
      rightLinks[predecessor] = nodes[predecessor].right;
      snapshot(13, "remove-thread", `Remove thread ${nodeValue(nodes, predecessor)} → ${nodeValue(nodes, nodeId)}`, words(
        `The predecessor's right pointer already returns to current ${nodeValue(nodes, nodeId)}. Remove this temporary thread to restore the original null right pointer.`,
        `Predecessor ka right pointer pehle se current ${nodeValue(nodes, nodeId)} par lauta raha hai. Original null pointer restore karne ke liye temporary thread hatao.`,
        `Predecessor का right pointer current ${nodeValue(nodes, nodeId)} पर लौट रहा है। Original नल pointer बहाल करने के लिए temporary thread हटाओ।`,
      ), { removedFrom: predecessor, removedTo: nodeId });

      if (order === "inorder") {
        visit(nodeId, "visit-inorder", 14, "Inorder visits the current node only after its entire left subtree is complete and its thread has been removed.");
      }

      moveRight(nodeId);
    }
  }

  predecessor = null;
  searchPath = [];
  snapshot(17, `done`, `Morris ${order} traversal complete`, words(
    `Traversal is complete with output ${visited.map((id) => nodes[id].value).join(", ")}. Every temporary thread has been removed, restoring the original tree.`,
    `Traversal complete hai, output ${visited.map((id) => nodes[id].value).join(", ")} hai. Saare temporary threads hat gaye aur original tree restore ho gaya.`,
    `ट्रैवर्सल पूरा है, आउटपुट ${visited.map((id) => nodes[id].value).join(", ")} है। सभी temporary threads हट गए और original tree restore हो गया।`,
  ), { result: visited.map((id) => nodes[id].value), treeRestored: true });

  return { nodes, root, order, result: visited.map((id) => nodes[id].value), steps };
}
