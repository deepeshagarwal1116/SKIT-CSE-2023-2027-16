export const OPERATIONS = {
  get: "get(key)",
  put: "put(key, value)",
};

export const CODE = {
  1: "Entry* node = keyToEntry.get(key);",
  2: "if (node == nullptr) return -1; // cache miss",
  3: "removeFromBucket(node.frequency, key);",
  4: "node.frequency++;",
  5: "addToBucket(node.frequency, key); // most recent in this bucket",
  6: "if (oldBucketWasMin) minFrequency++;",
  7: "return node.value; // cache hit",
  8: "if (keyToEntry.contains(key)) {",
  9: "  node.value = value;",
  10: "  promote(node); // an update counts as an access",
  11: "  return;",
  12: "if (size == capacity) evictLRU(minFrequency);",
  13: "node = new Entry(key, value, 1);",
  14: "keyToEntry.set(key, node); addToBucket(1, key);",
  15: "minFrequency = 1;",
  16: "return; // operation complete",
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
      || !Number.isSafeInteger(entry.value) || entry.value < 0 || entry.value > 99
      || (entry.frequency !== undefined && (!Number.isSafeInteger(entry.frequency) || entry.frequency < 1))) {
      throw new RangeError("Cache keys and values must be whole numbers from 0 to 99 and frequencies must be positive whole numbers.");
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

const makeNarration = (en, text, speech) => ({
  en,
  hinglish: { text, speech },
});

const SAY = {
  start: ({ operation, key, value, capacity }) => makeNarration(
    operation === "get"
      ? `Run get(${key}) with cache capacity ${capacity}.`
      : `Run put(${key}, ${value}) with cache capacity ${capacity}.`,
    operation === "get"
      ? `Capacity ${capacity} wale cache mein get(${key}) karenge.`
      : `Capacity ${capacity} wale cache mein put(${key}, ${value}) karenge.`,
    operation === "get"
      ? `कैपेसिटी ${capacity} वाले कैश में get(${key}) करेंगे।`
      : `कैपेसिटी ${capacity} वाले कैश में put(${key}, ${value}) करेंगे।`
  ),
  lookup: ({ key, found }) => makeNarration(
    found
      ? `HashMap contains key ${key}; follow it to the cache entry.`
      : `HashMap does not contain key ${key}; this is a cache miss.`,
    found ? `HashMap mein key ${key} hai; cache entry tak jayenge.` : `HashMap mein key ${key} nahi hai; yeh cache miss hai.`,
    found ? `हैशमैप में की ${key} है; कैश एंट्री तक जाएंगे।` : `हैशमैप में की ${key} नहीं है; यह कैश मिस है।`
  ),
  miss: ({ key }) => makeNarration(
    `Cache miss: key ${key} is absent, so get returns -1 and the cache is unchanged.`,
    `Cache miss: key ${key} nahi hai, isliye get -1 return karega aur cache nahi badlega.`,
    `कैश मिस: की ${key} नहीं है, इसलिए get -1 रिटर्न करेगा और कैश नहीं बदलेगा।`
  ),
  hit: ({ key, value, frequency }) => makeNarration(
    `Cache hit: key ${key} has value ${value} at frequency ${frequency}; this successful get counts as an access.`,
    `Cache hit: key ${key} ki value ${value} aur frequency ${frequency} hai; get ek access count hoga.`,
    `कैश हिट: की ${key} की वैल्यू ${value} और फ़्रीक्वेंसी ${frequency} है; get एक एक्सेस गिना जाएगा।`
  ),
  remove: ({ key, frequency }) => makeNarration(
    `Remove key ${key} from the least-to-most-recent order in frequency bucket ${frequency}.`,
    `Key ${key} ko frequency bucket ${frequency} ke least-to-most-recent order se hatayenge.`,
    `की ${key} को फ़्रीक्वेंसी बकेट ${frequency} के लीस्ट-टू-मोस्ट-रिसेंट क्रम से हटाएंगे।`
  ),
  increment: ({ key, frequency }) => makeNarration(
    `Increase key ${key}'s frequency to ${frequency}.`,
    `Key ${key} ki frequency ${frequency} karenge.`,
    `की ${key} की फ़्रीक्वेंसी ${frequency} करेंगे।`
  ),
  add: ({ key, frequency }) => makeNarration(
    `Append key ${key} as most recently used in frequency bucket ${frequency}.`,
    `Key ${key} ko frequency bucket ${frequency} mein most recently used rakhenge.`,
    `की ${key} को फ़्रीक्वेंसी बकेट ${frequency} में मोस्ट रिसेंटली यूज़्ड रखेंगे।`
  ),
  minUpdate: ({ frequency }) => makeNarration(
    `The old minimum-frequency bucket became empty; update minFrequency to ${frequency}.`,
    `Purana minimum-frequency bucket khali hua; minFrequency ${frequency} karenge.`,
    `पुराना मिनिमम-फ़्रीक्वेंसी बकेट खाली हुआ; minFrequency ${frequency} करेंगे।`
  ),
  returned: ({ key, value }) => makeNarration(
    `Return value ${value} for key ${key}.`,
    `Key ${key} ke liye value ${value} return karenge.`,
    `की ${key} के लिए वैल्यू ${value} रिटर्न करेंगे।`
  ),
  update: ({ key, value }) => makeNarration(
    `Update the existing key ${key} to value ${value}; it remains one entry.`,
    `Existing key ${key} ki value ${value} karenge; ek hi entry rahegi.`,
    `मौजूदा की ${key} की वैल्यू ${value} करेंगे; एक ही एंट्री रहेगी।`
  ),
  updateDone: ({ key, frequency }) => makeNarration(
    `Update of key ${key} is complete; its new frequency is ${frequency}.`,
    `Key ${key} ka update poora hua; nayi frequency ${frequency} hai.`,
    `की ${key} का अपडेट पूरा हुआ; नई फ़्रीक्वेंसी ${frequency} है।`
  ),
  evict: ({ key, frequency }) => makeNarration(
    `Capacity is full. Evict key ${key}, the least-recently-used entry in minimum-frequency bucket ${frequency}.`,
    `Capacity full hai. Minimum-frequency bucket ${frequency} ki least-recently-used key ${key} ko evict karenge.`,
    `कैपेसिटी फुल है। मिनिमम-फ़्रीक्वेंसी बकेट ${frequency} की लीस्ट-रिसेंटली-यूज़्ड की ${key} को इविक्ट करेंगे।`
  ),
  create: ({ key, value }) => makeNarration(
    `Create key ${key} with value ${value} and initial frequency 1.`,
    `Key ${key}, value ${value} aur initial frequency 1 ke saath entry banayenge.`,
    `की ${key}, वैल्यू ${value} और इनिशियल फ़्रीक्वेंसी 1 के साथ एंट्री बनाएंगे।`
  ),
  inserted: ({ key }) => makeNarration(
    `Add key ${key} to the HashMap and frequency-1 bucket as most recently used.`,
    `Key ${key} ko HashMap aur frequency-1 bucket mein most recently used add karenge.`,
    `की ${key} को हैशमैप और फ़्रीक्वेंसी-1 बकेट में मोस्ट रिसेंटली यूज़्ड जोड़ेंगे।`
  ),
  minimumOne: () => makeNarration(
    "A new entry starts at frequency 1, so minFrequency is 1.",
    "Nayi entry frequency 1 se shuru hoti hai, isliye minFrequency 1 hai.",
    "नई एंट्री फ़्रीक्वेंसी 1 से शुरू होती है, इसलिए minFrequency 1 है।"
  ),
  done: ({ operation, result, buckets }) => {
    const state = buckets.length
      ? buckets.map(({ frequency, keys }) => `frequency ${frequency}: ${keys.join(", ")}`).join("; ")
      : "empty";
    return makeNarration(
      `${operation} is complete. ${result}. Buckets from least to most frequent (each least to most recent): ${state}.`,
      `${operation} poora hua. ${result}. Least se most frequent buckets: ${state}.`,
      `${operation} पूरा हुआ। ${result}। लीस्ट से मोस्ट फ़्रीक्वेंट बकेट: ${state}।`
    );
  },
};

/**
 * Generate deterministic snapshots for an LFU get/put operation.
 * Each frequency bucket stores keys from least to most recently used.
 */
export function lfuCacheSteps(capacity, initialEntries, operation, key, value) {
  validateCache(capacity, initialEntries, operation, key, value);
  const map = new Map();
  const buckets = new Map();
  for (const entry of initialEntries) {
    const node = { key: entry.key, value: entry.value, frequency: entry.frequency ?? 1 };
    map.set(node.key, node);
    if (!buckets.has(node.frequency)) buckets.set(node.frequency, []);
    buckets.get(node.frequency).push(node.key);
  }
  let minFrequency = buckets.size ? Math.min(...buckets.keys()) : 0;
  const steps = [];
  let currentKey = null;
  let checkingKey = null;
  let changedKey = null;
  let evictedKey = null;
  let hit = null;
  let returnValue = null;
  let result = "in progress";

  const snapshotBuckets = () => [...buckets.entries()]
    .filter(([, keys]) => keys.length > 0)
    .sort(([left], [right]) => left - right)
    .map(([frequency, keys]) => ({ frequency, keys: [...keys] }));
  const push = (line, message, authored, extra = {}) => {
    const frequencyBuckets = snapshotBuckets();
    const mapEntries = [...map.values()].map((entry) => ({ ...entry }));
    const cache = frequencyBuckets.flatMap(({ keys }) => keys.map((entryKey) => ({ ...map.get(entryKey) })));
    steps.push({
      capacity,
      operation,
      key,
      value,
      cache,
      mapEntries,
      frequencyBuckets,
      minFrequency,
      currentKey,
      checkingKey,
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
    push(16, text, SAY.done({ operation: OPERATIONS[operation], result: text, buckets: snapshotBuckets() }), { finished: true });
    return steps;
  };
  const promote = (entry) => {
    const oldFrequency = entry.frequency;
    const oldBucket = buckets.get(oldFrequency);
    oldBucket.splice(oldBucket.indexOf(entry.key), 1);
    push(3, `Remove key ${entry.key} from frequency ${oldFrequency}`, SAY.remove({ key: entry.key, frequency: oldFrequency }));
    if (oldBucket.length === 0) buckets.delete(oldFrequency);

    entry.frequency += 1;
    push(4, `Increase key ${entry.key} frequency to ${entry.frequency}`, SAY.increment({ key: entry.key, frequency: entry.frequency }));
    if (!buckets.has(entry.frequency)) buckets.set(entry.frequency, []);
    buckets.get(entry.frequency).push(entry.key);
    changedKey = entry.key;
    push(5, `Add key ${entry.key} to frequency ${entry.frequency}`, SAY.add({ key: entry.key, frequency: entry.frequency }));

    if (oldFrequency === minFrequency && !buckets.has(oldFrequency)) {
      minFrequency = entry.frequency;
      push(6, `Update minimum frequency to ${minFrequency}`, SAY.minUpdate({ frequency: minFrequency }));
    }
  };

  push(1, `Start ${operation}(${key}${operation === "put" ? `, ${value}` : ""})`, SAY.start({
    operation, key, value, capacity,
  }));

  if (operation === "get") {
    checkingKey = key;
    const entry = map.get(key);
    push(1, `Look up key ${key} in the HashMap`, SAY.lookup({ key, found: Boolean(entry) }));
    checkingKey = null;
    if (!entry) {
      hit = false;
      returnValue = -1;
      return finish(`Miss; return -1 for key ${key}`);
    }

    hit = true;
    currentKey = key;
    returnValue = entry.value;
    push(3, `Cache hit for key ${key}`, SAY.hit({ key, value: entry.value, frequency: entry.frequency }));
    promote(entry);
    push(7, `Return ${entry.value} for key ${key}`, SAY.returned({ key, value: entry.value }));
    return finish(`Hit; return ${entry.value}`);
  }

  checkingKey = key;
  const existing = map.get(key);
  push(8, `Check whether key ${key} exists`, SAY.lookup({ key, found: Boolean(existing) }));
  checkingKey = null;
  if (existing) {
    currentKey = key;
    existing.value = value;
    changedKey = key;
    push(9, `Update key ${key} to value ${value}`, SAY.update({ key, value }));
    promote(existing);
    push(11, `Finish update for key ${key}`, SAY.updateDone({ key, frequency: existing.frequency }));
    return finish(`Updated key ${key} to ${value}; frequency ${existing.frequency}`);
  }

  if (map.size === capacity) {
    const evictionBucket = buckets.get(minFrequency);
    const leastRecentKey = evictionBucket[0];
    currentKey = leastRecentKey;
    evictedKey = leastRecentKey;
    evictionBucket.shift();
    if (evictionBucket.length === 0) buckets.delete(minFrequency);
    map.delete(leastRecentKey);
    push(12, `Evict key ${leastRecentKey} from frequency ${minFrequency}`, SAY.evict({
      key: leastRecentKey, frequency: minFrequency,
    }));
  }

  const entry = { key, value, frequency: 1 };
  currentKey = key;
  map.set(key, entry);
  push(13, `Create key ${key} at frequency 1`, SAY.create({ key, value }));
  if (!buckets.has(1)) buckets.set(1, []);
  buckets.get(1).push(key);
  changedKey = key;
  push(14, `Add key ${key} to the HashMap and frequency-1 bucket`, SAY.inserted({ key }));
  minFrequency = 1;
  push(15, "Set minFrequency to 1", SAY.minimumOne());

  return finish(evictedKey === null
    ? `Inserted key ${key} at frequency 1`
    : `Inserted key ${key}; evicted LFU key ${evictedKey}`);
}
