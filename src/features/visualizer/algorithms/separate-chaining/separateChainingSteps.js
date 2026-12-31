const CAPACITY = 7;

export const CODE = {
  1: "int hashKey(int key) {",
  2: "  return key % table.size();",
  3: "}",
  4: "bool insert(int key) {",
  5: "  int bucket = hashKey(key);",
  6: "  for (Node* node = table[bucket]; node; node = node->next)",
  7: "    if (node->key == key) return false;",
  8: "  table[bucket] = new Node(key, table[bucket]);",
  9: "  return true;",
  10: "}",
  11: "Node* search(int key) {",
  12: "  int bucket = hashKey(key);",
  13: "  for (Node* node = table[bucket]; node; node = node->next)",
  14: "    if (node->key == key) return node;",
  15: "  return nullptr;",
  16: "}",
  17: "bool remove(int key) {",
  18: "  return erase(table[hashKey(key)], key);",
  19: "}",
};

const makeNarration = (en, text, speech) => ({
  en,
  hinglish: { text, speech },
});

const SAY = {
  start: ({ operation, key, base }) => makeNarration(
    `Run ${operation} for key ${key}. Division hashing maps it to bucket ${base}.`,
    `Key ${key} ke liye ${operation} run karein. Division hashing se bucket ${base} milta hai.`,
    `की ${key} के लिए ${operation} रन करें। डिविज़न हैशिंग से बकेट ${base} मिलता है।`
  ),
  chainStart: ({ base, length }) => makeNarration(
    `Inspect bucket ${base}, whose linked chain currently contains ${length} key${length === 1 ? "" : "s"}.`,
    `Bucket ${base} inspect karein, jiski linked chain mein abhi ${length} key hain.`,
    `बकेट ${base} इंस्पेक्ट करें, जिसकी लिंक्ड चेन में अभी ${length} की हैं।`
  ),
  visit: ({ key, nodeKey, nodeIndex }) => makeNarration(
    `Visit chain node ${nodeIndex} containing key ${nodeKey} and compare it with ${key}.`,
    `Chain node ${nodeIndex} par key ${nodeKey} ko check karke ${key} se compare karein.`,
    `चेन नोड ${nodeIndex} पर की ${nodeKey} को चेक करके ${key} से कम्पेयर करें।`
  ),
  found: ({ key, base, nodeIndex }) => makeNarration(
    `Key ${key} is found at node ${nodeIndex} in bucket ${base}.`,
    `Key ${key} bucket ${base} ke node ${nodeIndex} par mil gaya.`,
    `की ${key} बकेट ${base} के नोड ${nodeIndex} पर मिल गई।`
  ),
  duplicate: ({ key, base }) => makeNarration(
    `Key ${key} already exists in bucket ${base}, so duplicate insertion is skipped.`,
    `Key ${key} bucket ${base} mein pehle se hai, isliye duplicate insertion skip hoga.`,
    `की ${key} बकेट ${base} में पहले से है, इसलिए डुप्लिकेट इंसर्शन स्किप होगा।`
  ),
  insert: ({ key, base, length }) => makeNarration(
    `Insert key ${key} at the head of bucket ${base}'s chain; its new length is ${length}.`,
    `Key ${key} ko bucket ${base} ki chain ke head par insert karein; nayi length ${length} hai.`,
    `की ${key} को बकेट ${base} की चेन के हेड पर इंसर्ट करें; नई लेंथ ${length} है।`
  ),
  notFound: ({ key, base }) => makeNarration(
    `The chain in bucket ${base} ended and key ${key} was not found.`,
    `Bucket ${base} ki chain khatam hui aur key ${key} nahi mila.`,
    `बकेट ${base} की चेन खत्म हुई और की ${key} नहीं मिली।`
  ),
  delete: ({ key, base, length }) => makeNarration(
    `Remove key ${key} from bucket ${base}; the remaining chain length is ${length}.`,
    `Key ${key} ko bucket ${base} se remove karein; bachi chain length ${length} hai.`,
    `की ${key} को बकेट ${base} से हटाएँ; बची चेन लेंथ ${length} है।`
  ),
  fullDone: ({ key, base }) => makeNarration(
    `Search for key ${key} in bucket ${base} reached the end of the chain.`,
    `Key ${key} ki search bucket ${base} ki chain ke end tak pahunchi.`,
    `की ${key} की सर्च बकेट ${base} की चेन के अंत तक पहुँची।`
  ),
};

export function separateChainingSteps(operation, key, previousTable) {
  if (!["insert", "search", "delete"].includes(operation)) throw new Error("Choose insert, search, or delete.");
  if (!Number.isSafeInteger(key) || key < 0 || key > 99) throw new Error("Key must be a whole number from 0 to 99.");
  if (!Array.isArray(previousTable) || previousTable.length !== CAPACITY) {
    throw new Error("Separate chaining table must contain exactly 7 buckets.");
  }

  const table = previousTable.map((chain) => {
    if (!Array.isArray(chain) || chain.some((item) => !Number.isSafeInteger(item) || item < 0 || item > 99)) {
      throw new Error("Bucket chains must contain whole-number keys from 0 to 99.");
    }
    return chain.slice();
  });

  const base = ((key % CAPACITY) + CAPACITY) % CAPACITY;
  const steps = [];
  let activeIndex = base;
  let nodeIndex = null;
  let chainLength = table[base].length;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      table: table.map((chain) => chain.slice()),
      operation,
      key,
      base,
      activeIndex,
      nodeIndex,
      chainLength,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, `Begin ${operation} for key ${key}`, SAY.start({ operation, key, base }), { event: "start" });
  push(5, `bucket = ${key} % ${CAPACITY} = ${base}`, SAY.chainStart({ key, base, length: chainLength }), { event: "bucket-ready" });

  for (let index = 0; index < table[base].length; index++) {
    nodeIndex = index;
    const nodeKey = table[base][index];
    push(6, `node ${index}: key ${nodeKey}`, SAY.visit({ key, nodeKey, nodeIndex }), { event: "visit" });
    if (nodeKey === key) {
      if (operation === "search") {
        push(14, `key ${key} == node ${index}`, SAY.found({ key, base, nodeIndex }), { event: "found" });
        return steps;
      }
      if (operation === "insert") {
        push(7, `key ${key} already exists at node ${index}`, SAY.duplicate({ key, base }), { event: "duplicate" });
        return steps;
      }
      table[base].splice(index, 1);
      chainLength = table[base].length;
      nodeIndex = null;
      push(18, `remove node ${index} from bucket ${base}`, SAY.delete({ key, base, length: chainLength }), { event: "delete" });
      return steps;
    }
  }

  nodeIndex = null;
  if (operation === "search") {
    push(15, `key ${key} not in bucket ${base}`, SAY.notFound({ key, base }), { event: "not-found" });
  } else if (operation === "delete") {
    push(15, `key ${key} not found in bucket ${base}`, SAY.fullDone({ key, base }), { event: "not-found" });
  } else {
    table[base].unshift(key);
    chainLength = table[base].length;
    nodeIndex = 0;
    push(8, `insert ${key} at head of bucket ${base}`, SAY.insert({ key, base, length: chainLength }), { event: "insert" });
  }
  return steps;
}
