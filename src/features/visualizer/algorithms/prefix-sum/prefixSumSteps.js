// Pure step generator for building prefix sums and answering one inclusive range query.

import { parseNumbers } from "../../kits/parse.js";

const MIN_VALUE = -999;
const MAX_VALUE = 999;
const MAX_ITEMS = 12;

export const CODE = {
  1: "int[] prefix = new int[n + 1];",
  2: "prefix[0] = 0;",
  3: "for (int i = 0; i < n; i++) {",
  4: "  prefix[i + 1] = prefix[i] + a[i];",
  5: "}",
  6: "int rangeSum(int left, int right) {",
  7: "  return prefix[right + 1] - prefix[left];",
  8: "}",
};

const SAY = {
  create: ({ length }) => ({
    en: `Create a prefix array with ${length + 1} positions. Its first position represents the sum before the input begins.`,
    hinglish: {
      text: `${length + 1} positions ka prefix array banayein. Pehli position input shuru hone se pehle ke sum ko represent karti hai.`,
      speech: `${length + 1} पोज़िशन्स का प्रीफिक्स ऐरे बनाएँ। पहली पोज़िशन इनपुट शुरू होने से पहले के सम को दर्शाती है।`,
    },
  }),
  zero: () => ({
    en: "Set prefix index 0 to zero. This extra starting value makes range queries work even when the range starts at index 0.",
    hinglish: {
      text: "Prefix index 0 ko zero set karein. Yeh extra starting value index 0 se shuru hone wali range ko bhi aasaan banati hai.",
      speech: "प्रीफिक्स इंडेक्स 0 को ज़ीरो सेट करें। यह एक्स्ट्रा स्टार्टिंग वैल्यू इंडेक्स 0 से शुरू होने वाली रेंज को भी आसान बनाती है।",
    },
  }),
  loop: ({ index, length, continues }) => ({
    en: continues
      ? `Index ${index} is still inside the input of length ${length}, so add this value to the running total.`
      : `Index ${index} has reached the input length ${length}. The prefix array is complete.`,
    hinglish: {
      text: continues
        ? `Index ${index}, length ${length} ke input ke andar hai, isliye is value ko running total mein jodein.`
        : `Index ${index}, input ki length ${length} tak pahunch gaya. Prefix array complete hai.`,
      speech: continues
        ? `इंडेक्स ${index}, लेंथ ${length} के इनपुट के अंदर है, इसलिए इस वैल्यू को रनिंग टोटल में जोड़ें।`
        : `इंडेक्स ${index}, इनपुट की लेंथ ${length} तक पहुँच गया। प्रीफिक्स ऐरे कम्प्लीट है।`,
    },
  }),
  add: ({ index, value, previous, total }) => ({
    en: `Add input value ${value} at index ${index} to the previous prefix sum ${previous}. The new prefix sum is ${total}.`,
    hinglish: {
      text: `Index ${index} ki input value ${value} ko pichhle prefix sum ${previous} mein jodein. Naya prefix sum ${total} hai.`,
      speech: `इंडेक्स ${index} की इनपुट वैल्यू ${value} को पिछले प्रीफिक्स सम ${previous} में जोड़ें। नया प्रीफिक्स सम ${total} है।`,
    },
  }),
  store: ({ prefixIndex, total }) => ({
    en: `Store ${total} at prefix index ${prefixIndex}. It is the sum of all input values before that index.`,
    hinglish: {
      text: `${total} ko prefix index ${prefixIndex} par store karein. Yeh us index se pehle ki sabhi input values ka sum hai.`,
      speech: `${total} को प्रीफिक्स इंडेक्स ${prefixIndex} पर स्टोर करें। यह उस इंडेक्स से पहले की सभी इनपुट वैल्यूज़ का सम है।`,
    },
  }),
  ready: () => ({
    en: "Every prefix position is filled. A range sum can now be found by subtracting two prefix sums.",
    hinglish: {
      text: "Har prefix position bhar gayi hai. Ab do prefix sums ko subtract karke range sum nikaal sakte hain.",
      speech: "हर प्रीफिक्स पोज़िशन भर गई है। अब दो प्रीफिक्स सम को सब्ट्रैक्ट करके रेंज सम निकाल सकते हैं।",
    },
  }),
  query: ({ left, right, beforeRight, beforeLeft }) => ({
    en: `For the inclusive range ${left} to ${right}, subtract the sum before index ${left} (${beforeLeft}) from the sum through index ${right} (${beforeRight}).`,
    hinglish: {
      text: `Inclusive range ${left} se ${right} ke liye, index ${right} tak ke sum ${beforeRight} mein se index ${left} se pehle ka sum ${beforeLeft} ghataayein.`,
      speech: `इन्क्लूसिव रेंज ${left} से ${right} के लिए, इंडेक्स ${right} तक के सम ${beforeRight} में से इंडेक्स ${left} से पहले का सम ${beforeLeft} घटाएँ।`,
    },
  }),
  answer: ({ left, right, throughRight, beforeLeft, sum }) => ({
    en: `The range sum is prefix[${right + 1}] (${throughRight}) minus prefix[${left}] (${beforeLeft}), which equals ${sum}.`,
    hinglish: {
      text: `Range sum, prefix[${right + 1}] (${throughRight}) mein se prefix[${left}] (${beforeLeft}) ghataane par ${sum} hai.`,
      speech: `रेंज सम, प्रीफिक्स[${right + 1}] (${throughRight}) में से प्रीफिक्स[${left}] (${beforeLeft}) घटाने पर ${sum} है।`,
    },
  }),
};

/**
 * Build inclusive prefix sums and calculate one inclusive range sum.
 * @param {number[]} array Input integers.
 * @param {number} left Zero-based inclusive range start.
 * @param {number} right Zero-based inclusive range end.
 */
export function prefixSumSteps(array, left, right) {
  if (!Array.isArray(array) || array.length < 1) throw new Error("Enter at least one number.");
  if (array.length > MAX_ITEMS) throw new Error(`Use ${MAX_ITEMS} numbers or fewer.`);
  if (array.some((value) => !Number.isSafeInteger(value) || value < MIN_VALUE || value > MAX_VALUE)) {
    throw new Error(`Use whole numbers from ${MIN_VALUE} to ${MAX_VALUE} in the array.`);
  }
  if (!Number.isSafeInteger(left) || left < 0 || left >= array.length) {
    throw new Error(`Choose a left index from 0 to ${array.length - 1}.`);
  }
  if (!Number.isSafeInteger(right) || right < left || right >= array.length) {
    throw new Error(`Choose a right index from ${left} to ${array.length - 1}.`);
  }

  const prefix = Array(array.length + 1).fill(null);
  const steps = [];
  let index = 0;
  let completedThrough = -1;
  let event = "create";
  let comparisons = 0;
  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      phase: "build",
      event,
      index: null,
      prefixIndex: null,
      completedThrough,
      prefix: [...prefix],
      left,
      right,
      sum: null,
      comparisons,
      result: null,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, `prefix has ${array.length + 1} positions`, SAY.create({ length: array.length }));

  prefix[0] = 0;
  event = "initialize";
  push(2, "prefix[0] = 0", SAY.zero(), { prefix: [...prefix], completedThrough: 0 });

  for (index = 0; index < array.length; index++) {
    event = "loop";
    comparisons++;
    push(
      3,
      `i (${index}) < n (${array.length})`,
      SAY.loop({ index, length: array.length, continues: true }),
      { index }
    );

    const total = prefix[index] + array[index];
    event = "add";
    push(
      4,
      `prefix[${index}] + a[${index}] = ${prefix[index]} + ${array[index]} = ${total}`,
      SAY.add({ index, value: array[index], previous: prefix[index], total }),
      { index, prefixIndex: index, sum: total }
    );

    prefix[index + 1] = total;
    completedThrough = index + 1;
    event = "store";
    push(
      4,
      `prefix[${index + 1}] = ${total}`,
      SAY.store({ prefixIndex: index + 1, total }),
      { index, prefixIndex: index + 1, prefix: [...prefix], sum: total }
    );
  }

  event = "loop";
  comparisons++;
  push(
    3,
    `i (${index}) >= n (${array.length})`,
    SAY.loop({ index, length: array.length, continues: false }),
    { index }
  );
  event = "ready";
  push(5, "prefix array complete", SAY.ready(), { phase: "query" });

  const beforeLeft = prefix[left];
  const throughRight = prefix[right + 1];
  event = "query";
  push(
    7,
    `prefix[${right + 1}] - prefix[${left}] = ${throughRight} - ${beforeLeft}`,
    SAY.query({ left, right, beforeRight: throughRight, beforeLeft }),
    { phase: "query", prefixIndex: right + 1, sum: throughRight - beforeLeft }
  );

  const result = throughRight - beforeLeft;
  event = "answer";
  push(
    7,
    `rangeSum(${left}, ${right}) = ${result}`,
    SAY.answer({ left, right, throughRight, beforeLeft, sum: result }),
    { phase: "query", prefixIndex: right + 1, sum: result, result }
  );
  return steps;
}

/** Parse a small input array while preserving its original order. */
export function parsePrefixSumArray(text) {
  return parseNumbers(text, { min: MIN_VALUE, max: MAX_VALUE, maxCount: MAX_ITEMS });
}
