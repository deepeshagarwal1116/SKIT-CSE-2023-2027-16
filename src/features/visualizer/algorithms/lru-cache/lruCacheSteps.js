export const OPERATIONS = {
  get: "get(key)",
  put: "put(key, value)",
};

export const CODE = {
  1: "Node* node = cache.get(key);",
  2: "if (node == nullptr) return -1; // cache miss",
  3: "remove(node); // detach from current position",
  4: "addAfterHead(node); // mark most recently used",
  5: "return node.value; // cache hit",
  6: "if (cache.contains(key)) {",
  7: "  node.value = value;",
  8: "  node = new Node(key, value);",
  9: "  addAfterHead(node);",
  10: "cache.set(key, node);",
  11: "if (cache.size > capacity) {",
  12: "  remove(tail.prev); cache.delete(tail.prev.key);",
  13: "}",
};

const SAY = {
  start: ({ operation, key, value, capacity }) => ({
    en: operation === "get"
      ? `Run get(${key}) with cache capacity ${capacity}.`
      : `Run put(${key}, ${value}) with cache capacity ${capacity}.`,
    hinglish: {
      text: operation === "get"
        ? `Capacity ${capacity} wale cache mein get(${key}) karenge.`
        : `Capacity ${capacity} wale cache mein put(${key}, ${value}) karenge.`,
      speech: operation === "get"
        ? `कैपेसिटी ${capacity} वाले कैश में get(${key}) करेंगे।`
        : `कैपेसिटी ${capacity} वाले कैश में put(${key}, ${value}) करेंगे।`,
    },
  }),
  lookup: ({ key, found }) => ({
    en: found ? `HashMap contains key ${key}; follow it to the cache node.` : `HashMap does not contain key ${key}; this is a cache miss.`,
    hinglish: {
      text: found ? `HashMap mein key ${key} hai; uske cache node par jayenge.` : `HashMap mein key ${key} nahi hai; yeh cache miss hai.`,
      speech: found ? `हैशमैप में की ${key} है; उसके कैश नोड पर जाएंगे।` : `हैशमैप में की ${key} नहीं है; यह कैश मिस है।`,
    },
  }),
  hit: ({ key, value }) => ({
    en: `Cache hit: get(${key}) returns ${value}.`,
    hinglish: { text: `Cache hit: get(${key}) ka result ${value} hai.`, speech: `कैश हिट: get(${key}) का रिज़ल्ट ${value} है।` },
  }),
  miss: ({ key }) => ({
    en: `Cache miss: key ${key} is not present, so get returns -1.`,
    hinglish: { text: `Cache miss: key ${key} nahi hai, isliye get -1 return karega.`, speech: `कैश मिस: की ${key} नहीं है, इसलिए get -1 रिटर्न करेगा।` },
  }),
  detach: ({ key }) => ({
    en: `Detach key ${key} from its current list position before moving it to the head.`,
    hinglish: { text: `Key ${key} ko head par le jaane se pehle current position se detach karenge.`, speech: `की ${key} को हेड पर ले जाने से पहले करंट पोज़िशन से डिटैच करेंगे।` },
  }),
  promote: ({ key }) => ({
    en: `Link key ${key} after head; it is now the most recently used entry.`,
    hinglish: { text: `Key ${key} ko head ke baad link karenge; ab yeh most recently used hai.`, speech: `की ${key} को हेड के बाद लिंक करेंगे; अब यह मोस्ट रिसेंटली यूज़्ड है।` },
  }),
  updated: ({ key, value }) => ({
    en: `Update key ${key} to value ${value}; the key remains one cache entry.`,
    hinglish: { text: `Key ${key} ki value ${value} karenge; cache mein key ek hi baar rahegi.`, speech: `की ${key} की वैल्यू ${value} करेंगे; कैश में की एक ही बार रहेगी।` },
  }),
  create: ({ key, value }) => ({
    en: `Create a new list node for key ${key} and value ${value}.`,
    hinglish: { text: `Key ${key} aur value ${value} ke liye naya list node banayenge.`, speech: `की ${key} और वैल्यू ${value} के लिए नया लिस्ट नोड बनाएंगे।` },
  }),
  insert: ({ key }) => ({
    en: `Connect key ${key} at the head of the doubly linked list.`,
    hinglish: { text: `Key ${key} ko doubly linked list ke head par connect karenge.`, speech: `की ${key} को डबल्ली लिंक्ड लिस्ट के हेड पर कनेक्ट करेंगे।` },
  }),
  evict: ({ key }) => ({
    en: `Capacity is exceeded. Remove tail key ${key}, the least recently used entry, from the list and HashMap.`,
    hinglish: { text: `Capacity exceed hui. Tail ki least recently used key ${key} ko list aur HashMap se remove karenge.`, speech: `कैपेसिटी एक्सीड हुई। टेल की लीस्ट रिसेंटली यूज़्ड की ${key} को लिस्ट और हैशमैप से रिमूव करेंगे।` },
  }),
  done: ({ operation, result, order }) => ({
    en: `${operation} is complete. ${result}. Recency, most to least recent: ${order.length ? order.join(" → ") : "empty"}.`,
    hinglish: {
      text: `${operation} poora hua. ${result}. Most se least recent order: ${order.length ? order.join(" se ") : "empty"}.`,
      speech: `${operation} पूरा हुआ। ${result}। मोस्ट से लीस्ट रिसेंट ऑर्डर: ${order.length ? order.join(" से ") : "खाली"}।`,
    },
  }),
};

function validateCache(capacity, entries, operation, key, value) {
  if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 5) {
    throw new RangeError("Capacity must be a whole number from 1 to 5.");
  }
  if (!Array.isArray(entries) || entries.length > capacity) {
    throw new RangeError("Initial cache entries must fit within the capacity.");
  }
  const keys = new Set();
  for (const entry of entries) {
    if (!entry || !Number.isSafeInteger(entry.key) || entry.key < 0 || entry.key > 99
      || !Number.isSafeInteger(entry.value) || entry.value < 0 || entry.value > 99) {
      throw new RangeError("Cache keys and values must be whole numbers from 0 to 99.");
    }
    if (keys.has(entry.key)) throw new RangeError("Initial cache keys must be unique.");
    keys.add(entry.key);
  }
  if (!Object.hasOwn(OPERATIONS, operation)) {
    throw new RangeError("Choose get or put.");
  }
  if (!Number.isSafeInteger(key) || key < 0 || key > 99) {
    throw new RangeError("Key must be a whole number from 0 to 99.");
  }
  if (operation === "put" && (!Number.isSafeInteger(value) || value < 0 || value > 99)) {
    throw new RangeError("Value must be a whole number from 0 to 99.");
  }
}

/**
 * Generate deterministic snapshots for an LRU get/put operation.
 * Cache order is always most-recently-used to least-recently-used.
 */
export function lruCacheSteps(capacity, initialEntries, operation, key, value) {
  validateCache(capacity, initialEntries, operation, key, value);
  const cache = initialEntries.map((entry) => ({ ...entry }));
  const map = new Map(cache.map((entry) => [entry.key, entry]));
  const steps = [];
  let currentKey = null;
  let checkingKey = null;
  let detachedKey = null;
  let changedKey = null;
  let evictedKey = null;
  let hit = null;
  let returnValue = null;
  let result = "in progress";

  const push = (line, message, authored, extra = {}) => {
    const list = cache.map((entry) => ({ ...entry }));
    const indexByKey = new Map(list.map((entry, index) => [entry.key, index]));
    const next = list.map((_, index) => index + 1 < list.length ? index + 1 : list.length);
    const previous = list.map((_, index) => index - 1);
    steps.push({
      capacity,
      operation,
      key,
      value,
      cache: list,
      mapEntries: [...map.values()].map((entry) => ({ ...entry })),
      listKeys: list.map((entry) => entry.key),
      next,
      previous,
      headKey: list[0]?.key ?? null,
      tailKey: list.at(-1)?.key ?? null,
      currentKey,
      currentIndex: currentKey === null ? null : indexByKey.get(currentKey) ?? null,
      checkingKey,
      detachedKey,
      changedKey,
      evictedKey,
      hit,
      returnValue,
      result,
      line,
      message,
      narration: authored.en,
      authored,
      ...extra,
    });
  };
  const finish = (text) => {
    result = text;
    push(13, text, SAY.done({ operation: OPERATIONS[operation], result: text, order: cache.map((entry) => entry.key) }), { finished: true });
    return steps;
  };
  const moveToFront = (entry) => {
    const index = cache.indexOf(entry);
    if (index <= 0) return;
    currentKey = entry.key;
    detachedKey = entry.key;
    cache.splice(index, 1);
    push(3, `Detach key ${entry.key} from its old position`, SAY.detach({ key: entry.key }));
    cache.unshift(entry);
    detachedKey = null;
    changedKey = entry.key;
    push(4, `Promote key ${entry.key} after head`, SAY.promote({ key: entry.key }));
  };

  push(1, `Start ${operation}(${key}${operation === "put" ? `, ${value}` : ""})`, SAY.start({
    operation,
    key,
    value,
    capacity,
  }));

  if (operation === "get") {
    checkingKey = key;
    const entry = map.get(key);
    push(1, `Look up key ${key} in the HashMap`, SAY.lookup({ key, found: Boolean(entry) }));
    checkingKey = null;
    if (!entry) {
      hit = false;
      returnValue = -1;
      result = "miss";
      push(2, `Miss: ${key} is absent`, SAY.miss({ key }));
      return finish(`Miss; return -1 for key ${key}`);
    }

    hit = true;
    currentKey = key;
    returnValue = entry.value;
    result = `hit (${entry.value})`;
    push(5, `Hit: return ${entry.value}`, SAY.hit({ key, value: entry.value }));
    moveToFront(entry);
    return finish(`Hit; return ${entry.value}`);
  }

  checkingKey = key;
  const existing = map.get(key);
  push(6, `Check whether key ${key} exists`, SAY.lookup({ key, found: Boolean(existing) }));
  checkingKey = null;

  if (existing) {
    currentKey = key;
    existing.value = value;
    changedKey = key;
    result = "updated";
    push(7, `Update key ${key} to ${value}`, SAY.updated({ key, value }));
    moveToFront(existing);
    return finish(`Updated key ${key} to ${value}`);
  }

  const entry = { key, value };
  currentKey = key;
  detachedKey = key;
  map.set(key, entry);
  push(8, `Create node for key ${key}`, SAY.create({ key, value }));
  cache.unshift(entry);
  detachedKey = null;
  changedKey = key;
  result = "inserted";
  push(9, `Link new key ${key} after head`, SAY.insert({ key }));
  push(10, `Add key ${key} to the HashMap`, SAY.insert({ key }));

  if (cache.length > capacity) {
    const evicted = cache.pop();
    map.delete(evicted.key);
    currentKey = evicted.key;
    evictedKey = evicted.key;
    changedKey = evicted.key;
    result = `evicted ${evicted.key}`;
    push(12, `Evict least-recently-used key ${evicted.key}`, SAY.evict({ key: evicted.key }));
  }

  return finish(evictedKey === null
    ? `Inserted key ${key}`
    : `Inserted key ${key}; evicted least-recently-used key ${evictedKey}`);
}
