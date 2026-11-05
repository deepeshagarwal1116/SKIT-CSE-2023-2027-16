import { parseNumbers } from "../../kits/parse.js";

const MIN_VALUE = -999;
const MAX_VALUE = 999;
const MAX_ITEMS = 12;

export const CODE = {
  1: "int current = a[0], best = a[0];",
  2: "int currentStart = 0, bestStart = 0, bestEnd = 0;",
  3: "for (int i = 1; i < n; i++) {",
  4: "  if (a[i] > current + a[i]) {",
  5: "    current = a[i];",
  6: "    currentStart = i;",
  7: "  } else {",
  8: "    current += a[i];",
  9: "  }",
  10: "  if (current > best) {",
  11: "    best = current;",
  12: "    bestStart = currentStart;",
  13: "    bestEnd = i;",
  14: "  }",
  15: "}",
  16: "return best;",
};

const SAY = {
  initialize: ({ value }) => ({
    en: `Use the first value, ${value}, to initialize both the best sum ending here and the overall best. This also handles all-negative arrays.`,
    hinglish: {
      text: `Pehli value ${value} se yahin khatam hone wala sum aur overall best initialize karein. Isse all-negative array bhi handle hota hai.`,
      speech: `पहली वैल्यू ${value} से यहीं ख़त्म होने वाला सम और ओवरऑल बेस्ट इनिशियलाइज़ करें। इससे ऑल-नेगेटिव ऐरे भी हैंडल होता है।`,
    },
  }),
  loop: ({ index, continues }) => ({
    en: continues
      ? `Index ${index} is inside the array, so compare starting a new subarray here with extending the current one.`
      : `Index ${index} has reached the array length. The maximum subarray has been found.`,
    hinglish: {
      text: continues
        ? `Index ${index} array ke andar hai, isliye yahan naya subarray shuru karne aur current ko badhane mein compare karein.`
        : `Index ${index} array ki length tak pahunch gaya. Maximum subarray mil gaya hai.`,
      speech: continues
        ? `इंडेक्स ${index} ऐरे के अंदर है, इसलिए यहाँ नया सबऐरे शुरू करने और करंट को बढ़ाने में कम्पेयर करें।`
        : `इंडेक्स ${index} ऐरे की लेंथ तक पहुँच गया। मैक्सिमम सबऐरे मिल गया है।`,
    },
  }),
  compare: ({ index, value, currentSum, extended, restart }) => ({
    en: `At index ${index}, the value is ${value}. Extending gives ${currentSum} + ${value} = ${extended}; starting here gives ${value}.`,
    hinglish: {
      text: `Index ${index} par value ${value} hai. Extend karne par ${currentSum} + ${value} = ${extended}; yahan shuru karne par ${restart} hai.`,
      speech: `इंडेक्स ${index} पर वैल्यू ${value} है। एक्सटेंड करने पर ${currentSum} + ${value} = ${extended}; यहाँ शुरू करने पर ${restart} है।`,
    },
  }),
  restart: ({ index, value }) => ({
    en: `${value} is greater than the extended sum, so discard the earlier subarray and restart at index ${index}.`,
    hinglish: {
      text: `${value} extended sum se bada hai, isliye pehle ka subarray chhodkar index ${index} se restart karein.`,
      speech: `${value} एक्सटेंडेड सम से बड़ा है, इसलिए पहले का सबऐरे छोड़कर इंडेक्स ${index} से रीस्टार्ट करें।`,
    },
  }),
  extend: ({ index, value, previous, sum }) => ({
    en: `The extended sum ${previous} + ${value} = ${sum} is at least the new value, so keep the current subarray through index ${index}.`,
    hinglish: {
      text: `Extended sum ${previous} + ${value} = ${sum}, nayi value se kam nahi hai, isliye current subarray ko index ${index} tak rakhein.`,
      speech: `एक्सटेंडेड सम ${previous} + ${value} = ${sum}, नई वैल्यू से कम नहीं है, इसलिए करंट सबऐरे को इंडेक्स ${index} तक रखें।`,
    },
  }),
  bestCheck: ({ sum, best, improves }) => ({
    en: improves
      ? `The current sum ${sum} is greater than the best sum ${best}, so record a new maximum subarray.`
      : `The current sum ${sum} does not exceed the best sum ${best}, so keep the existing maximum.`,
    hinglish: {
      text: improves
        ? `Current sum ${sum}, best sum ${best} se bada hai, isliye naya maximum subarray record karein.`
        : `Current sum ${sum}, best sum ${best} se bada nahi hai, isliye existing maximum rakhein.`,
      speech: improves
        ? `करंट सम ${sum}, बेस्ट सम ${best} से बड़ा है, इसलिए नया मैक्सिमम सबऐरे रिकॉर्ड करें।`
        : `करंट सम ${sum}, बेस्ट सम ${best} से बड़ा नहीं है, इसलिए एग्ज़िस्टिंग मैक्सिमम रखें।`,
    },
  }),
  updateBest: ({ sum, start, end }) => ({
    en: `Record sum ${sum} for the best subarray from index ${start} through index ${end}.`,
    hinglish: {
      text: `Index ${start} se ${end} tak ke best subarray ka sum ${sum} record karein.`,
      speech: `इंडेक्स ${start} से ${end} तक के बेस्ट सबऐरे का सम ${sum} रिकॉर्ड करें।`,
    },
  }),
  complete: ({ sum, start, end }) => ({
    en: `The maximum subarray is from index ${start} through ${end}, with sum ${sum}.`,
    hinglish: {
      text: `Maximum subarray index ${start} se ${end} tak hai, jiska sum ${sum} hai.`,
      speech: `मैक्सिमम सबऐरे इंडेक्स ${start} से ${end} तक है, जिसका सम ${sum} है।`,
    },
  }),
};

/**
 * Trace Kadane's maximum-subarray algorithm and return the best sum and its bounds.
 * @param {number[]} array Input integers.
 */
export function kadaneSteps(array) {
  if (!Array.isArray(array) || array.length < 1) throw new Error("Enter at least one number.");
  if (array.length > MAX_ITEMS) throw new Error(`Use ${MAX_ITEMS} numbers or fewer.`);
  if (array.some((value) => !Number.isSafeInteger(value) || value < MIN_VALUE || value > MAX_VALUE)) {
    throw new Error(`Use whole numbers from ${MIN_VALUE} to ${MAX_VALUE} in the array.`);
  }

  const steps = [];
  let index = 0;
  let currentSum = array[0];
  let currentStart = 0;
  let currentEnd = 0;
  let bestSum = array[0];
  let bestStart = 0;
  let bestEnd = 0;
  let event = "initialize";
  let phase = "scan";

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      phase,
      event,
      array: [...array],
      index,
      currentSum,
      currentStart,
      currentEnd,
      bestSum,
      bestStart,
      bestEnd,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(
    1,
    `current = best = ${array[0]}`,
    SAY.initialize({ value: array[0] }),
    { event: "initialize", currentStart: 0, currentEnd: 0, bestStart: 0, bestEnd: 0 }
  );

  for (index = 1; index < array.length; index++) {
    event = "loop";
    push(
      3,
      `i (${index}) < n (${array.length})`,
      SAY.loop({ index, continues: true })
    );

    const value = array[index];
    const previousSum = currentSum;
    const extendedSum = currentSum + value;
    const restart = value > extendedSum;

    event = "compare";
    push(
      4,
      `a[${index}] (${value}) > current + a[${index}] (${previousSum} + ${value} = ${extendedSum})`,
      SAY.compare({ index, value, currentSum: previousSum, extended: extendedSum, restart })
    );

    if (restart) {
      currentSum = value;
      currentStart = index;
      currentEnd = index;
      event = "restart";
      push(
        5,
        `current = a[${index}] = ${value}; currentStart = ${index}`,
        SAY.restart({ index, value })
      );
    } else {
      currentSum = extendedSum;
      currentEnd = index;
      event = "extend";
      push(
        8,
        `current = ${previousSum} + ${value} = ${currentSum}`,
        SAY.extend({ index, value, previous: previousSum, sum: currentSum })
      );
    }

    const improves = currentSum > bestSum;
    event = "best-check";
    push(
      10,
      `current (${currentSum}) > best (${bestSum}) is ${improves}`,
      SAY.bestCheck({ sum: currentSum, best: bestSum, improves })
    );

    if (improves) {
      bestSum = currentSum;
      bestStart = currentStart;
      bestEnd = currentEnd;
      event = "update-best";
      push(
        11,
        `best = ${bestSum}; bestStart = ${bestStart}; bestEnd = ${bestEnd}`,
        SAY.updateBest({ sum: bestSum, start: bestStart, end: bestEnd })
      );
    }
  }

  index = array.length;
  phase = "complete";
  event = "loop";
  push(
    3,
    `i (${index}) >= n (${array.length})`,
    SAY.loop({ index, continues: false })
  );
  event = "complete";
  push(
    16,
    `maximumSubarray(${bestStart}, ${bestEnd}) = ${bestSum}`,
    SAY.complete({ sum: bestSum, start: bestStart, end: bestEnd }),
    { result: { sum: bestSum, start: bestStart, end: bestEnd, values: array.slice(bestStart, bestEnd + 1) } }
  );

  return steps;
}

/** Parse a small input array while preserving its original order. */
export function parseKadaneArray(text) {
  return parseNumbers(text, { min: MIN_VALUE, max: MAX_VALUE, maxCount: MAX_ITEMS });
}
