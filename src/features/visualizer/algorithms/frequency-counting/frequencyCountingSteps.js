import { parseNumbers } from "../../kits/parse.js";

const MIN_VALUE = -999;
const MAX_VALUE = 999;
const MAX_ITEMS = 12;

export const CODE = {
  1: "Map<int, int> frequency;",
  2: "for (int value : input) {",
  3: "  frequency[value]++;",
  4: "}",
  5: "int bestValue = none;",
  6: "int bestCount = 0;",
  7: "for (auto [value, count] : frequency) {",
  8: "  if (count > bestCount) {",
  9: "    bestValue = value;",
  10: "    bestCount = count;",
  11: "  }",
  12: "}",
};

const SAY = {
  start: ({ length }) => ({
    en: `Scan ${length} values and maintain a hash map that stores each distinct value and its count.`,
    hinglish: {
      text: `${length} values ko scan karein aur har distinct value aur uski count wala hash map maintain karein.`,
      speech: `${length} वैल्यूज़ को स्कैन करें और हर डिस्टिंक्ट वैल्यू और उसकी काउंट वाला हैश मैप मेंटेन करें।`,
    },
  }),
  scan: ({ index, value }) => ({
    en: `Read value ${value} at index ${index}, then update its map entry.`,
    hinglish: {
      text: `Index ${index} ki value ${value} padhkar uska map entry update karein.`,
      speech: `इंडेक्स ${index} की वैल्यू ${value} पढ़कर उसका मैप एंट्री अपडेट करें।`,
    },
  }),
  first: ({ value, count }) => ({
    en: `Value ${value} is not in the map yet, so create it with count ${count}.`,
    hinglish: {
      text: `Value ${value} map mein nahi hai, isliye count ${count} ke saath naya entry banayein.`,
      speech: `वैल्यू ${value} मैप में नहीं है, इसलिए काउंट ${count} के साथ नई एंट्री बनाएँ।`,
    },
  }),
  increment: ({ value, count }) => ({
    en: `Value ${value} is already in the map. Increase its count to ${count}.`,
    hinglish: {
      text: `Value ${value} map mein already hai. Uski count badhakar ${count} karein.`,
      speech: `वैल्यू ${value} मैप में पहले से है। उसकी काउंट बढ़ाकर ${count} करें।`,
    },
  }),
  scanDone: ({ distinct }) => ({
    en: `The input scan is complete. The map contains ${distinct} distinct values.`,
    hinglish: {
      text: `Input scan complete hai. Map mein ${distinct} distinct values hain.`,
      speech: `इनपुट स्कैन पूरा है। मैप में ${distinct} डिस्टिंक्ट वैल्यूज़ हैं।`,
    },
  }),
  consider: ({ value, count, bestCount }) => ({
    en: `Consider value ${value} with count ${count}; the current highest count is ${bestCount}.`,
    hinglish: {
      text: `Value ${value} ki count ${count} consider karein; abhi highest count ${bestCount} hai.`,
      speech: `वैल्यू ${value} की काउंट ${count} कन्सीडर करें; अभी हाईएस्ट काउंट ${bestCount} है।`,
    },
  }),
  best: ({ value, count }) => ({
    en: `Value ${value} becomes the most frequent value with count ${count}.`,
    hinglish: {
      text: `Value ${value} count ${count} ke saath sabse frequent value ban jaati hai.`,
      speech: `वैल्यू ${value} काउंट ${count} के साथ सबसे फ़्रीक्वेंट वैल्यू बन जाती है।`,
    },
  }),
  done: ({ value, count }) => ({
    en: value === null
      ? "The array is empty, so no frequency can be reported."
      : `Frequency counting is complete. ${value} occurs ${count} times, the highest frequency.`,
    hinglish: {
      text: value === null
        ? "Array empty hai, isliye koi frequency report nahi ho sakti."
        : `Frequency counting complete hai. ${value} sabse zyada, ${count} baar aata hai.`,
      speech: value === null
        ? "ऐरे एम्प्टी है, इसलिए कोई फ़्रीक्वेंसी रिपोर्ट नहीं हो सकती।"
        : `फ़्रीक्वेंसी काउंटिंग पूरी है। ${value} सबसे ज़्यादा, ${count} बार आता है।`,
    },
  }),
};

export function parseFrequencyArray(input) {
  try {
    return parseNumbers(input, { min: MIN_VALUE, max: MAX_VALUE, minCount: 1, maxCount: MAX_ITEMS });
  } catch (error) {
    throw new Error(error.message);
  }
}

export function frequencyCountingSteps(input) {
  if (!Array.isArray(input) || input.length < 1) throw new Error("Enter at least one number.");
  if (input.length > MAX_ITEMS) throw new Error(`Use ${MAX_ITEMS} numbers or fewer.`);
  if (input.some((value) => !Number.isSafeInteger(value) || value < MIN_VALUE || value > MAX_VALUE)) {
    throw new Error(`Use whole numbers from ${MIN_VALUE} to ${MAX_VALUE}.`);
  }

  const array = [...input];
  const counts = new Map();
  const steps = [];
  let index = null;
  let value = null;
  let activeKeyIndex = null;
  let mostFrequent = null;

  const entries = () => [...counts.entries()].map(([key, count]) => ({ key, count }));
  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      array: [...array],
      entries: entries(),
      index,
      value,
      activeKeyIndex,
      mostFrequent,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, "frequency = empty map", SAY.start({ length: array.length }), { event: "start" });

  for (let position = 0; position < array.length; position++) {
    index = position;
    value = array[position];
    push(2, `i = ${position}`, SAY.scan({ index: position, value }), { event: "scan" });
    const existing = counts.get(value);
    activeKeyIndex = [...counts.keys()].indexOf(value);
    if (existing === undefined) {
      counts.set(value, 1);
      activeKeyIndex = [...counts.keys()].indexOf(value);
      push(3, `frequency[${value}] = 1`, SAY.first({ value, count: 1 }), { event: "insert", activeKeyIndex });
    } else {
      counts.set(value, existing + 1);
      push(3, `frequency[${value}] = ${existing + 1}`, SAY.increment({ value, count: existing + 1 }), { event: "increment", activeKeyIndex });
    }
  }

  index = null;
  value = null;
  activeKeyIndex = null;
  push(4, "Finished input scan", SAY.scanDone({ distinct: counts.size }), { event: "scan-done" });

  for (const [key, count] of counts) {
    activeKeyIndex = entries().findIndex((entry) => entry.key === key);
    push(7, `consider frequency[${key}] = ${count}`, SAY.consider({ value: key, count, bestCount: mostFrequent?.count ?? 0 }), { event: "consider", activeKeyIndex });
    if (!mostFrequent || count > mostFrequent.count) {
      const previousCount = mostFrequent?.count ?? 0;
      mostFrequent = { key, count };
      push(8, `count ${count} > bestCount ${previousCount}`, SAY.best({ value: key, count }), { event: "new-best", activeKeyIndex });
    }
  }

  activeKeyIndex = null;
  push(12, mostFrequent ? `${mostFrequent.key} occurs ${mostFrequent.count} times` : "No frequency", SAY.done(mostFrequent ?? { value: null, count: 0 }), { event: "done" });
  return steps;
}
