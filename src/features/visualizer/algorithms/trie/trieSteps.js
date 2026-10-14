export const OPERATIONS = {
  insert: "Insert word",
  search: "Search complete word",
  prefix: "Search prefix",
  delete: "Delete word",
};

export const CODE = {
  1: "node = root;",
  2: "for (char of input) {",
  3: "  if (node.children[char] does not exist) {",
  4: "    node.children[char] = new Node(char);",
  5: "  node = node.children[char];",
  6: "node.isWord = true;",
  7: "return node.isWord;",
  8: "return all words below node;",
  9: "if (!node.isWord) return not found;",
  10: "node.isWord = false;",
  11: "prune empty non-terminal nodes from the bottom up;",
  12: "return result;",
};

const SAY = {
  start: ({ operation, word }) => ({
    en: operation === "prefix" && word === ""
      ? "Search the empty prefix; every stored word matches."
      : `${OPERATIONS[operation]}: follow the characters in "${word}" from the root.`,
    hinglish: {
      text: operation === "prefix" && word === ""
        ? "Empty prefix search karenge; har stored word match karega."
        : `${OPERATIONS[operation]} ke liye root se "${word}" ke characters follow karenge.`,
      speech: operation === "prefix" && word === ""
        ? "एम्प्टी प्रीफिक्स सर्च करेंगे; हर स्टोर्ड वर्ड मैच करेगा।"
        : `${OPERATIONS[operation]} के लिए रूट से "${word}" के कैरेक्टर्स फॉलो करेंगे।`,
    },
  }),
  atRoot: () => ({
    en: "Start at the root. No character has been consumed yet.",
    hinglish: { text: "Root se shuru karte hain. Abhi koi character consume nahi hua.", speech: "रूट से शुरू करते हैं। अभी कोई कैरेक्टर कंज़्यूम नहीं हुआ।" },
  }),
  compare: ({ character, exists }) => ({
    en: exists
      ? `Compare "${character}": its child exists, so follow that edge.`
      : `Compare "${character}": there is no matching child yet.`,
    hinglish: {
      text: exists
        ? `"${character}" child mil gaya, isliye us edge ko follow karenge.`
        : `"${character}" ka matching child abhi nahi hai.`,
      speech: exists
        ? `"${character}" चाइल्ड मिल गया, इसलिए उस एज को फॉलो करेंगे।`
        : `"${character}" का मैचिंग चाइल्ड अभी नहीं है।`,
    },
  }),
  create: ({ character }) => ({
    en: `Create a new Trie node for "${character}".`,
    hinglish: { text: `"${character}" ke liye naya Trie node banayenge.`, speech: `"${character}" के लिए नया ट्राई नोड बनाएंगे।` },
  }),
  advance: ({ character, path }) => ({
    en: `Move to "${character}". The traversed path is "${path}".`,
    hinglish: { text: `"${character}" par move karenge. Traversed path "${path}" hai.`, speech: `"${character}" पर मूव करेंगे। ट्रैवर्स्ड पाथ "${path}" है।` },
  }),
  markWord: ({ word }) => ({
    en: `"${word}" is now marked as a complete word.`,
    hinglish: { text: `"${word}" ab complete word mark ho gaya hai.`, speech: `"${word}" अब कम्प्लीट वर्ड मार्क हो गया है।` },
  }),
  duplicate: ({ word }) => ({
    en: `"${word}" is already a complete word; the Trie stays unchanged.`,
    hinglish: { text: `"${word}" pehle se complete word hai; Trie nahi badlega.`, speech: `"${word}" पहले से कम्प्लीट वर्ड है; ट्राई नहीं बदलेगा।` },
  }),
  found: ({ word }) => ({
    en: `"${word}" is present and marked as a complete word.`,
    hinglish: { text: `"${word}" Trie mein complete word ke roop mein hai.`, speech: `"${word}" ट्राई में कम्प्लीट वर्ड के रूप में है।` },
  }),
  prefixOnly: ({ word }) => ({
    en: `"${word}" exists as a path, but it is not marked as a complete word.`,
    hinglish: { text: `"${word}" ka path hai, lekin yeh complete word mark nahi hai.`, speech: `"${word}" का पाथ है, लेकिन यह कम्प्लीट वर्ड मार्क नहीं है।` },
  }),
  missing: ({ character, word }) => ({
    en: `The path for "${word}" stops at "${character}"; the word or prefix is not present.`,
    hinglish: {
      text: `"${word}" ka path "${character}" par ruk gaya; word ya prefix nahi mila.`,
      speech: `"${word}" का पाथ "${character}" पर रुक गया; वर्ड या प्रीफिक्स नहीं मिला।`,
    },
  }),
  prefixFound: ({ prefix, words }) => ({
    en: words.length
      ? `Prefix "${prefix}" matches ${words.length} word${words.length === 1 ? "" : "s"}: ${words.join(", ")}.`
      : `Prefix "${prefix}" is present, but no complete words are stored below it yet.`,
    hinglish: {
      text: words.length
        ? `Prefix "${prefix}" se yeh words match hue: ${words.join(", ")}.`
        : `Prefix "${prefix}" hai, lekin iske neeche koi complete word nahi hai.`,
      speech: words.length
        ? `प्रीफिक्स "${prefix}" से ये वर्ड मैच हुए: ${words.join(", ")}।`
        : `प्रीफिक्स "${prefix}" है, लेकिन इसके नीचे कोई कम्प्लीट वर्ड नहीं है।`,
    },
  }),
  notFound: ({ word }) => ({
    en: `"${word}" is not stored as a complete word, so nothing is deleted.`,
    hinglish: { text: `"${word}" complete word ke roop mein nahi hai, isliye kuch delete nahi hoga.`, speech: `"${word}" कम्प्लीट वर्ड के रूप में नहीं है, इसलिए कुछ डिलीट नहीं होगा।` },
  }),
  unmark: ({ word }) => ({
    en: `Unmark "${word}" as a complete word. Its path may still be shared by longer words.`,
    hinglish: { text: `"${word}" ko complete word se unmark karenge; iska path longer words share kar sakte hain.`, speech: `"${word}" को कम्प्लीट वर्ड से अनमार्क करेंगे; इसका पाथ लंबे वर्ड शेयर कर सकते हैं।` },
  }),
  prune: ({ character }) => ({
    en: `Remove the now-unused "${character}" node; no remaining word needs it.`,
    hinglish: { text: `Ab unused "${character}" node hata denge; kisi word ko iski zaroorat nahi hai.`, speech: `अब अनयूज़्ड "${character}" नोड हटा देंगे; किसी वर्ड को इसकी ज़रूरत नहीं है।` },
  }),
  done: ({ operation, result, words }) => ({
    en: `${OPERATIONS[operation]} is complete. ${result}. Stored words: ${words.length ? words.join(", ") : "none"}.`,
    hinglish: {
      text: `${OPERATIONS[operation]} poora hua. ${result}. Stored words: ${words.length ? words.join(", ") : "none"}.`,
      speech: `${OPERATIONS[operation]} पूरा हुआ। ${result}। स्टोर्ड वर्ड्स: ${words.length ? words.join(", ") : "कोई नहीं"}।`,
    },
  }),
};

function validateWord(word, { allowEmpty = false } = {}) {
  if (typeof word !== "string" || (!allowEmpty && word.length === 0)) {
    throw new RangeError("Enter a non-empty word using lowercase letters a-z.");
  }
  if (word.length > 8 || !/^[a-z]*$/.test(word)) {
    throw new RangeError("Use lowercase letters a-z only, with at most 8 characters.");
  }
}

function makeTrie(words) {
  const root = { id: "root", char: "R", terminal: false, children: {} };
  for (const word of words) {
    let node = root;
    for (const character of word) {
      if (!node.children[character]) {
        node.children[character] = {
          id: `${node.id}/${character}`,
          char: character,
          terminal: false,
          children: {},
        };
      }
      node = node.children[character];
    }
    node.terminal = true;
  }
  return root;
}

function listWords(node, prefix, output = []) {
  if (node.terminal) output.push(prefix);
  for (const character of Object.keys(node.children).sort()) {
    listWords(node.children[character], `${prefix}${character}`, output);
  }
  return output;
}

function snapshot(root) {
  const flat = [];
  const rawEdges = [];
  const place = (node, depth, left, right) => {
    const characters = Object.keys(node.children).sort();
    const leaves = characters.length
      ? characters.reduce((count, character) => count + countLeaves(node.children[character]), 0)
      : 1;
    const x = (left + right) / 2;
    flat.push({ id: node.id, label: node.char, x, y: depth * 100 / 8, terminal: node.terminal });
    if (!characters.length) return;
    let cursor = left;
    for (const character of characters) {
      const child = node.children[character];
      const span = right - left;
      const childLeaves = countLeaves(child);
      const childLeft = cursor;
      const childRight = cursor + span * childLeaves / leaves;
      rawEdges.push({ from: node.id, to: child.id, weight: character });
      place(child, depth + 1, childLeft, childRight);
      cursor = childRight;
    }
  };
  const countLeaves = (node) => {
    const children = Object.keys(node.children);
    return children.length
      ? children.reduce((count, character) => count + countLeaves(node.children[character]), 0)
      : 1;
  };
  place(root, 0, 0, 100);
  return { nodes: flat, edges: rawEdges };
}

function cloneNode(node) {
  return {
    id: node.id,
    char: node.char,
    terminal: node.terminal,
    children: Object.fromEntries(Object.entries(node.children).map(([character, child]) => [character, cloneNode(child)])),
  };
}

function validateOperation(operation) {
  if (!Object.hasOwn(OPERATIONS, operation)) {
    throw new RangeError("Choose insert, search, prefix, or delete.");
  }
}

/**
 * Generate deterministic Trie operation steps.
 * Empty words are invalid; an empty prefix is valid and matches every stored word.
 */
export function trieOperationSteps(currentWords, operation, input) {
  validateOperation(operation);
  if (!Array.isArray(currentWords)) throw new RangeError("Current words must be an array.");
  if (currentWords.length > 8) throw new RangeError("Store up to 8 unique words.");
  for (const word of currentWords) validateWord(word);
  const initialWords = [...new Set(currentWords)].sort();
  validateWord(input, { allowEmpty: operation === "prefix" });
  if (operation === "insert" && !initialWords.includes(input) && initialWords.length >= 8) {
    throw new RangeError("Store up to 8 unique words.");
  }

  const root = makeTrie(initialWords);
  const workingRoot = cloneNode(root);
  let current = "root";
  let checking = null;
  let path = ["root"];
  let matchedWords = [];
  let result = "in progress";
  let changed = false;
  const steps = [];
  const push = (line, message, authored, extra = {}) => {
    const graph = snapshot(workingRoot);
    steps.push({
      operation,
      input,
      current,
      checking,
      path: path.slice(),
      matchedWords: matchedWords.slice(),
      result,
      words: listWords(workingRoot, ""),
      graph,
      line,
      message,
      narration: authored.en,
      authored: { hinglish: authored.hinglish },
      ...extra,
    });
  };

  push(1, `${OPERATIONS[operation]} "${input}"`, SAY.start({ operation, word: input }));
  push(1, "Start at the Trie root", SAY.atRoot());

  let node = workingRoot;
  let missingAt = -1;
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    checking = character;
    const child = node.children[character];
    current = node.id;
    path = pathFromNodeId(node.id);
    push(3, `Check character "${character}"`, SAY.compare({ character, exists: Boolean(child) }));

    if (operation === "insert" && !child) {
      node.children[character] = {
        id: `${node.id}/${character}`,
        char: character,
        terminal: false,
        children: {},
      };
      changed = true;
      current = node.children[character].id;
      path = pathFromNodeId(current);
      push(4, `Create node "${character}"`, SAY.create({ character }));
      node = node.children[character];
      push(5, `Move to "${character}"`, SAY.advance({ character, path: input.slice(0, index + 1) }));
      checking = null;
      continue;
    }
    if (!child) {
      missingAt = index;
      break;
    }
    current = child.id;
    path = pathFromNodeId(current);
    node = child;
    push(5, `Move to "${character}"`, SAY.advance({ character, path: input.slice(0, index + 1) }));
    checking = null;
  }

  if (operation === "insert") {
    if (!node.terminal) {
      node.terminal = true;
      changed = true;
      result = "inserted";
      current = node.id;
      path = pathFromNodeId(node.id);
      push(6, `Mark "${input}" as a complete word`, SAY.markWord({ word: input }));
    } else {
      result = "already exists";
      current = node.id;
      push(6, `"${input}" is already a complete word`, SAY.duplicate({ word: input }));
    }
  } else if (operation === "search") {
    if (missingAt >= 0) {
      result = "not found";
      current = path.at(-1);
      push(12, `"${input}" is not present`, SAY.missing({ character: input[missingAt], word: input }));
    } else if (node.terminal) {
      result = "found";
      current = node.id;
      push(7, `"${input}" is a complete word`, SAY.found({ word: input }));
    } else {
      result = "prefix only";
      current = node.id;
      push(9, `"${input}" is a prefix, not a complete word`, SAY.prefixOnly({ word: input }));
    }
  } else if (operation === "prefix") {
    if (missingAt >= 0) {
      result = "no matches";
      matchedWords = [];
      current = path.at(-1);
      push(12, `No words match "${input}"`, SAY.missing({ character: input[missingAt], word: input }));
    } else {
      matchedWords = listWords(node, input);
      result = matchedWords.length ? "matches found" : "no complete words";
      current = node.id;
      push(8, `Words matching "${input}": ${matchedWords.join(", ") || "none"}`, SAY.prefixFound({
        prefix: input,
        words: matchedWords,
      }));
    }
  } else {
    const ancestors = [];
    node = workingRoot;
    if (missingAt < 0) {
      for (const character of input) {
        ancestors.push([node, character]);
        node = node.children[character];
      }
    }
    if (missingAt >= 0 || !node.terminal) {
      result = "not found";
      current = missingAt >= 0 ? path.at(-1) : node.id;
      push(9, `"${input}" is not stored as a complete word`, SAY.notFound({ word: input }));
    } else {
      node.terminal = false;
      changed = true;
      current = node.id;
      path = pathFromNodeId(node.id);
      push(10, `Unmark "${input}" as a complete word`, SAY.unmark({ word: input }));
      for (const [parent, character] of ancestors.reverse()) {
        const child = parent.children[character];
        if (child.terminal || Object.keys(child.children).length > 0) break;
        delete parent.children[character];
        current = parent.id;
        path = pathFromNodeId(parent.id);
        push(11, `Prune unused node "${character}"`, SAY.prune({ character }));
      }
      result = "deleted";
    }
  }

  checking = null;
  if (!changed && operation === "insert") result = "already exists";
  const finalWords = listWords(workingRoot, "");
  const resultText = operation === "prefix"
    ? (matchedWords.length ? `Matches: ${matchedWords.join(", ")}` : "No matching complete words")
    : result;
  push(12, `Done: ${resultText}`, SAY.done({ operation, result: resultText, words: finalWords }), {
    finished: true,
    matchedWords: matchedWords.slice(),
  });
  return { steps, words: finalWords };
}

function pathFromNodeId(id) {
  return id.split("/").reduce((parts, segment) => {
    if (parts.length === 0) return ["root"];
    parts.push(`${parts.at(-1)}/${segment}`);
    return parts;
  }, []);
}
