import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

export const CODE = {
  1: "inorder = collectInorder(root)",
  2: "for each node at inorder index i:",
  3: "  if double && node.left == null:",
  4: "    node.left = predecessor(i); lTag = THREAD",
  5: "  if node.right == null:",
  6: "    node.right = successor(i); rTag = THREAD",
  7: "leftmost = root; while left child exists: leftmost = leftmost.left",
  8: "current = leftmost",
  9: "while current != null:",
  10: "  visit(current)",
  11: "  if current.rTag == THREAD: current = current.right",
  12: "  else: current = leftmost(current.right)",
  13: "For reverse: mirror the rules using left threads and rightmost()",
};

const words = (en) => ({ en, hinglish: { text: en, speech: en } });
const nodeValue = (nodes, id) => id === null ? "null" : String(nodes[id].value);

function validateVariant(variant) {
  if (variant !== "single" && variant !== "double") {
    throw new Error("Choose single or double threading.");
  }
}

/**
 * Construct a threaded representation without mutating the parsed child links.
 * A thread flag is true for every originally-null pointer, including the null
 * boundary thread on the leftmost/rightmost node.
 */
export function buildThreadedBinaryTree(input, variant = "double") {
  validateVariant(variant);
  const { nodes, root } = parseBinaryTree(input, { allowDuplicates: true, allowEmpty: true });
  const inorder = [];

  function collect(id) {
    if (id === null) return;
    collect(nodes[id].left);
    inorder.push(id);
    collect(nodes[id].right);
  }

  collect(root);
  const leftLinks = Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, node.left]));
  const rightLinks = Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, node.right]));
  const leftThreadFlags = Object.fromEntries(Object.keys(nodes).map((id) => [id, false]));
  const rightThreadFlags = Object.fromEntries(Object.keys(nodes).map((id) => [id, false]));

  for (let index = 0; index < inorder.length; index += 1) {
    const id = inorder[index];
    if (variant === "double" && nodes[id].left === null) {
      leftLinks[id] = inorder[index - 1] ?? null;
      leftThreadFlags[id] = true;
    }
    if (nodes[id].right === null) {
      rightLinks[id] = inorder[index + 1] ?? null;
      rightThreadFlags[id] = true;
    }
  }

  return { nodes, root, inorder, variant, leftLinks, rightLinks, leftThreadFlags, rightThreadFlags };
}

function leftmost(tree, id) {
  let current = id;
  while (current !== null && !tree.leftThreadFlags[current] && tree.leftLinks[current] !== null) {
    current = tree.leftLinks[current];
  }
  return current;
}

function rightmost(tree, id) {
  let current = id;
  while (current !== null && !tree.rightThreadFlags[current] && tree.rightLinks[current] !== null) {
    current = tree.rightLinks[current];
  }
  return current;
}

function traverseThreaded(tree, direction) {
  if (direction === "reverse" && tree.variant !== "double") {
    throw new Error("Reverse inorder traversal requires a double-threaded tree.");
  }

  const visited = [];
  const seen = new Set();
  let current = direction === "forward" ? leftmost(tree, tree.root) : rightmost(tree, tree.root);

  while (current !== null) {
    if (seen.has(current)) throw new Error("Threaded traversal encountered a cycle.");
    seen.add(current);
    visited.push(current);

    if (direction === "forward") {
      current = tree.rightThreadFlags[current]
        ? tree.rightLinks[current]
        : leftmost(tree, tree.rightLinks[current]);
    } else {
      current = tree.leftThreadFlags[current]
        ? tree.leftLinks[current]
        : rightmost(tree, tree.leftLinks[current]);
    }
  }

  if (visited.length !== tree.inorder.length) {
    throw new Error("Threaded traversal did not visit every node exactly once.");
  }
  return visited;
}

export function threadedInorderForward(tree) {
  return traverseThreaded(tree, "forward");
}

export function threadedInorderReverse(tree) {
  return traverseThreaded(tree, "reverse");
}

const threadEdgesOf = (leftLinks, rightLinks, leftFlags, rightFlags) => [
  ...Object.keys(leftFlags).filter((id) => leftFlags[id] && leftLinks[id] !== null)
    .map((from) => ({ from, to: leftLinks[from], type: "predecessor" })),
  ...Object.keys(rightFlags).filter((id) => rightFlags[id] && rightLinks[id] !== null)
    .map((from) => ({ from, to: rightLinks[from], type: "successor" })),
];

/**
 * Create replayable construction and traversal snapshots for a threaded tree.
 * All traversal movement follows the stored thread/child links, not the inorder
 * array; the array is only used to construct the predecessor/successor metadata.
 */
export function threadedBinaryTreeSteps(input, variant = "double", direction = "forward") {
  validateVariant(variant);
  if (direction !== "forward" && direction !== "reverse") {
    throw new Error("Choose forward or reverse traversal.");
  }
  if (direction === "reverse" && variant !== "double") {
    throw new Error("Reverse inorder traversal requires a double-threaded tree.");
  }

  const tree = buildThreadedBinaryTree(input, variant);
  const { nodes, root, inorder } = tree;
  const steps = [];
  const leftLinks = Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, node.left]));
  const rightLinks = Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, node.right]));
  const leftThreadFlags = Object.fromEntries(Object.keys(nodes).map((id) => [id, false]));
  const rightThreadFlags = Object.fromEntries(Object.keys(nodes).map((id) => [id, false]));
  const visited = [];

  const snapshot = (line, phase, message, current = null, extra = {}) => {
    steps.push({
      variant,
      direction,
      line,
      phase,
      current,
      visited: visited.slice(),
      output: visited.map((id) => nodes[id].value),
      leftLinks: { ...leftLinks },
      rightLinks: { ...rightLinks },
      leftThreadFlags: { ...leftThreadFlags },
      rightThreadFlags: { ...rightThreadFlags },
      threadEdges: threadEdgesOf(leftLinks, rightLinks, leftThreadFlags, rightThreadFlags),
      message,
      narration: message,
      authored: words(message).hinglish,
      ...extra,
    });
  };

  snapshot(1, "start", `Start with the original ${variant}-threaded tree. Actual child pointers remain unchanged.`);
  snapshot(1, "collect-inorder", root === null
    ? "The tree is empty, so its inorder sequence and all thread pointers are empty."
    : "Read nodes in structural inorder to identify each node's predecessor and successor.", root);

  for (let index = 0; index < inorder.length; index += 1) {
    const id = inorder[index];
    const node = nodes[id];
    const predecessor = inorder[index - 1] ?? null;
    const successor = inorder[index + 1] ?? null;

    if (variant === "double" && node.left === null) {
      leftLinks[id] = predecessor;
      leftThreadFlags[id] = true;
      snapshot(4, "predecessor-thread", predecessor === null
        ? `Node ${nodeValue(nodes, id)} has no inorder predecessor; mark its left pointer as a boundary thread to null.`
        : `Replace the null left pointer of ${nodeValue(nodes, id)} with its inorder predecessor ${nodeValue(nodes, predecessor)}.`, id, {
        threadedFrom: id, threadedTo: predecessor, threadType: "predecessor",
      });
    } else if (variant === "double") {
      snapshot(3, "keep-left-child", `Node ${nodeValue(nodes, id)} has a real left child; preserve that child pointer and keep its left-thread flag false.`, id);
    }

    if (node.right === null) {
      rightLinks[id] = successor;
      rightThreadFlags[id] = true;
      snapshot(6, "successor-thread", successor === null
        ? `Node ${nodeValue(nodes, id)} has no inorder successor; mark its right pointer as a boundary thread to null.`
        : `Replace the null right pointer of ${nodeValue(nodes, id)} with its inorder successor ${nodeValue(nodes, successor)}.`, id, {
        threadedFrom: id, threadedTo: successor, threadType: "successor",
      });
    } else {
      snapshot(5, "keep-right-child", `Node ${nodeValue(nodes, id)} has a real right child; preserve that child pointer and keep its right-thread flag false.`, id);
    }
  }

  const threadedIds = direction === "forward"
    ? threadedInorderForward(tree)
    : threadedInorderReverse(tree);
  snapshot(7, "converted", `Construction is complete. ${variant === "single" ? "Right successor threads" : "Left predecessor and right successor threads"} are distinguished from child links by flags.`);
  snapshot(9, "traversal-start", `Begin ${direction} inorder traversal by finding the ${direction === "forward" ? "leftmost" : "rightmost"} node.`, threadedIds[0] ?? null);

  for (const id of threadedIds) {
    visited.push(id);
    const index = visited.length - 1;
    snapshot(10, "visit", `Visit node ${nodeValue(nodes, id)} as item ${visited.length} in ${direction} inorder.`, id);
    const next = threadedIds[index + 1] ?? null;
    if (direction === "forward" && next !== null) {
      const followsThread = rightThreadFlags[id];
      snapshot(followsThread ? 11 : 12, followsThread ? "follow-successor" : "find-next-leftmost",
        followsThread
          ? `Follow the successor thread from ${nodeValue(nodes, id)} to ${nodeValue(nodes, next)}.`
          : `Follow the actual right child subtree of ${nodeValue(nodes, id)} and find its leftmost node, ${nodeValue(nodes, next)}.`,
        next, { from: id, next, followsThread });
    } else if (direction === "reverse" && next !== null) {
      const followsThread = leftThreadFlags[id];
      snapshot(followsThread ? 13 : 12, followsThread ? "follow-predecessor" : "find-next-rightmost",
        followsThread
          ? `Follow the predecessor thread from ${nodeValue(nodes, id)} to ${nodeValue(nodes, next)}.`
          : `Follow the actual left child subtree of ${nodeValue(nodes, id)} and find its rightmost node, ${nodeValue(nodes, next)}.`,
        next, { from: id, next, followsThread });
    }
  }

  snapshot(13, "done", `${direction === "forward" ? "Forward" : "Reverse"} inorder is complete: ${visited.map((id) => nodeValue(nodes, id)).join(", ") || "(empty tree)"}.`, null, {
    result: visited.map((id) => nodes[id].value),
  });
  return {
    ...tree,
    result: visited.map((id) => nodes[id].value),
    resultIds: visited.slice(),
    steps,
  };
}
