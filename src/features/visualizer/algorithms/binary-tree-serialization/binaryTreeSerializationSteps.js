import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

export const CODE = {
  1: "queue.push(root);",
  2: "while (!queue.empty()) {",
  3: "  node = queue.front(); queue.pop();",
  4: "  output.push(node ? node.value : null);",
  5: "  if (node) queue.push(node.left, node.right);",
  6: "}",
  7: "return output.join(',');",
  8: "tokens = serialized.split(',');",
  9: "root = create(tokens[0]);",
  10: "for each token: attach to next parent queue;",
  11: "return root;",
};

const SAY = {
  start: ({ mode }) => ({
    en: mode === "serialize"
      ? "Start breadth-first serialization. Every processed node contributes a value, and every missing child contributes a null marker."
      : "Start breadth-first deserialization. Tokens are consumed left to right and attached to parent nodes through a queue.",
    hinglish: {
      text: mode === "serialize"
        ? "Breadth-first serialization shuru karo. Har processed node value deta hai aur har missing child null marker deta hai."
        : "Breadth-first deserialization shuru karo. Tokens ko left-to-right consume karke queue se parent nodes par attach karo.",
      speech: mode === "serialize"
        ? "ब्रेड्थ-फर्स्ट सीरियलाइज़ेशन शुरू करो। हर प्रोसेस्ड नोड वैल्यू देता है और हर मिसिंग चाइल्ड नल मार्कर देता है।"
        : "ब्रेड्थ-फर्स्ट डीसीरियलाइज़ेशन शुरू करो। टोकन्स को लेफ्ट टू राइट कंज्यूम करके क्यू से पैरेंट नोड्स पर अटैच करो।",
    },
  }),
  process: ({ value }) => ({
    en: `Process node ${value} and append it to the serialized output.`,
    hinglish: {
      text: `Node ${value} process karo aur serialized output mein append karo.`,
      speech: `नोड ${value} प्रोसेस करो और सीरियलाइज़्ड आउटपुट में अपेंड करो।`,
    },
  }),
  marker: ({ side, parent }) => ({
    en: `Node ${parent} has no ${side} child, so append the null marker.`,
    hinglish: {
      text: `Node ${parent} ka ${side} child nahi hai, isliye null marker append karo.`,
      speech: `नोड ${parent} का ${side} चाइल्ड नहीं है, इसलिए नल मार्कर अपेंड करो।`,
    },
  }),
  token: ({ token, index }) => ({
    en: `Read token ${index + 1}: ${token}.`,
    hinglish: {
      text: `Token ${index + 1}: ${token} read karo.`,
      speech: `टोकन ${index + 1}: ${token} रीड करो।`,
    },
  }),
  attach: ({ token, side, parent }) => ({
    en: `Create child ${token} and attach it as the ${side} child of ${parent}.`,
    hinglish: {
      text: `Child ${token} create karo aur ${parent} ka ${side} child banaao.`,
      speech: `चाइल्ड ${token} क्रिएट करो और ${parent} का ${side} चाइल्ड बनाओ।`,
    },
  }),
  nullToken: ({ side, parent }) => ({
    en: `Token is null, so leave the ${side} child of ${parent} empty.`,
    hinglish: {
      text: `Token null hai, isliye ${parent} ka ${side} child khaali chhodo.`,
      speech: `टोकन नल है, इसलिए ${parent} का ${side} चाइल्ड खाली छोड़ो।`,
    },
  }),
  done: ({ mode, result }) => ({
    en: mode === "serialize"
      ? `Serialization is complete: ${result}.`
      : `Deserialization is complete. The reconstructed tree is ${result}.`,
    hinglish: {
      text: mode === "serialize"
        ? `Serialization complete: ${result}.`
        : `Deserialization complete. Reconstructed tree ${result} hai.`,
      speech: mode === "serialize"
        ? `सीरियलाइज़ेशन कम्पलीट: ${result}.`
        : `डीसीरियलाइज़ेशन कम्पलीट। रिकंस्ट्रक्टेड ट्री ${result} है।`,
    },
  }),
};

const copyQueue = (queue) => queue.map((item) => ({ ...item }));
const cloneNodes = (nodes) => Object.fromEntries(Object.entries(nodes).map(([id, node]) => [
  id,
  { ...node },
]));

function serializeTree(nodes, root) {
  if (root === null) return "null";
  const queue = [root];
  const output = [String(nodes[root].value)];
  let head = 0;
  while (head < queue.length) {
    const id = queue[head++];
    for (const side of ["left", "right"]) {
      const child = nodes[id][side];
      if (child === null) output.push("null");
      else {
        output.push(String(nodes[child].value));
        queue.push(child);
      }
    }
  }
  while (output.at(-1) === "null") output.pop();
  return output.join(",");
}

export function serializeSteps(input) {
  const parsed = parseBinaryTree(input, { allowDuplicates: true, allowEmpty: true });
  const { nodes, root } = parsed;
  const steps = [];
  const queue = [];
  const output = [];
  let head = 0;
  let current = null;
  let processed = [];
  let markerSide = null;

  const snapshot = (line, phase, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      phase,
      mode: "serialize",
      message,
      narration: en,
      authored,
      current,
      queue: copyQueue(queue.slice(head)),
      output: output.slice(),
      serialized: output.join(","),
      processed: processed.slice(),
      markerSide,
      nodes: cloneNodes(nodes),
      root,
      ...extra,
    });
  };

  snapshot(1, "serialize-start", "Start BFS serialization", SAY.start({ mode: "serialize" }));
  if (root === null) {
    snapshot(7, "serialize-done", "Serialized representation = null", SAY.done({ mode: "serialize", result: "null" }), {
      serialized: "null",
      result: "null",
    });
    return { ...parsed, serialized: "null", result: "null", steps };
  }

  queue.push(root);
  output.push(String(nodes[root].value));
  snapshot(1, "serialize-queue", "Initialize the BFS queue with the root", SAY.start({ mode: "serialize" }));
  while (head < queue.length) {
    const id = queue[head++];
    current = id;
    processed.push(id);
    snapshot(4, "serialize-node", `Append node ${nodes[id].value}`, SAY.process({ value: nodes[id].value }));

    for (const side of ["left", "right"]) {
      const child = nodes[id][side];
      markerSide = side;
      if (child === null) {
        output.push("null");
        snapshot(5, "serialize-null", `Append null for the missing ${side} child`, SAY.marker({ side, parent: nodes[id].value }));
      } else {
        output.push(String(nodes[child].value));
        queue.push(child);
        snapshot(5, "serialize-child", `Append and enqueue ${side} child ${nodes[child].value}`, SAY.process({ value: nodes[child].value }), {
          child,
          childSide: side,
        });
      }
    }
  }
  while (output.at(-1) === "null") output.pop();
  current = null;
  markerSide = null;
  const serialized = output.join(",");
  snapshot(7, "serialize-done", `Serialized representation = ${serialized}`, SAY.done({ mode: "serialize", result: serialized }), {
    serialized,
    result: serialized,
  });
  return { ...parsed, serialized, result: serialized, steps };
}

export function deserializeSteps(serialized) {
  if (typeof serialized !== "string") throw new Error("Enter a serialized binary tree.");
  const text = serialized.trim();
  if (!text) throw new Error("Enter a serialized binary tree, or use null for an empty tree.");
  const tokens = text.split(",").map((token) => token.trim());
  if (tokens.some((token) => token === "")) throw new Error("Separate every token with a comma.");
  if (tokens[0].toLowerCase() === "null") {
    if (tokens.slice(1).some((token) => token.toLowerCase() !== "null")) throw new Error("An empty tree can contain only null.");
    const steps = [{
      line: 11,
      phase: "deserialize-done",
      mode: "deserialize",
      message: "Deserialized representation = empty tree",
      narration: "The null token represents an empty tree.",
      authored: {},
      currentToken: 0,
      tokens,
      parentQueue: [],
      nodes: {},
      root: null,
      result: "null",
      serialized: "null",
    }];
    return { nodes: {}, root: null, result: "null", serialized: "null", steps };
  }
  const values = tokens.map((token) => {
    if (token.toLowerCase() === "null") return null;
    if (!/^-?\d+$/.test(token)) throw new Error("Use whole numbers or null in the serialized input.");
    const value = Number(token);
    if (!Number.isSafeInteger(value) || value < -999 || value > 999) throw new Error("Use node values from -999 to 999.");
    return value;
  });
  if (values.length > 31) throw new Error("Use at most 31 serialized tokens.");

  const steps = [];
  const nodes = {};
  const parentQueue = [];
  let tokenIndex = 0;
  let currentToken = null;

  const snapshot = (line, phase, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      phase,
      mode: "deserialize",
      message,
      narration: en,
      authored,
      currentToken,
      tokens,
      parentQueue: copyQueue(parentQueue),
      nodes: cloneNodes(nodes),
      root: nodes["0"] ? "0" : null,
      ...extra,
    });
  };

  snapshot(8, "deserialize-start", "Start BFS deserialization", SAY.start({ mode: "deserialize" }));
  const root = { value: values[0], left: null, right: null };
  nodes["0"] = root;
  parentQueue.push({ id: "0", value: values[0], side: "root" });
  currentToken = 0;
  snapshot(9, "deserialize-root", `Create root ${values[0]}`, SAY.token({ token: tokens[0], index: 0 }), { currentToken: 0 });
  tokenIndex = 1;
  let parentHead = 0;

  while (tokenIndex < values.length && parentHead < parentQueue.length) {
    const parent = parentQueue[parentHead++];
    for (const side of ["left", "right"]) {
      if (tokenIndex >= values.length) break;
      const token = tokens[tokenIndex];
      const value = values[tokenIndex];
      currentToken = tokenIndex;
      snapshot(10, "deserialize-token", `Read ${token} for the ${side} child`, SAY.token({ token, index: tokenIndex }), {
        currentToken: tokenIndex,
        currentSide: side,
        currentParent: parent.id,
      });
      if (value === null) {
        nodes[parent.id][side] = null;
        snapshot(10, "deserialize-null", `Leave ${side} child of ${parent.value} empty`, SAY.nullToken({ side, parent: parent.value }), {
          currentToken: tokenIndex,
          currentSide: side,
          currentParent: parent.id,
        });
      } else {
        const id = String(tokenIndex);
        nodes[id] = { value, left: null, right: null };
        nodes[parent.id][side] = id;
        parentQueue.push({ id, value, side });
        snapshot(10, "deserialize-child", `Attach ${value} as ${side} child`, SAY.attach({ token: value, side, parent: parent.value }), {
          currentToken: tokenIndex,
          currentSide: side,
          currentParent: parent.id,
          child: id,
        });
      }
      tokenIndex++;
    }
  }
  if (tokenIndex < values.length) throw new Error("The serialized input has tokens after all parents were consumed.");

  currentToken = null;
  const result = serializeTree(nodes, "0");
  snapshot(11, "deserialize-done", `Reconstructed tree = ${result}`, SAY.done({ mode: "deserialize", result }), {
    result,
    serialized: text,
    currentToken: null,
    currentSide: null,
    currentParent: null,
  });
  return { nodes, root: "0", serialized: text, result, steps };
}

export function serializeAndDeserializeSteps(input, mode = "serialize") {
  if (mode === "deserialize") return deserializeSteps(input);
  return serializeSteps(input);
}

export const binaryTreeSerializationSteps = serializeAndDeserializeSteps;