// Pure step generator for the Exponential Search visualizer.

export const CODE = {
  1: "if (n == 0) return -1;",
  2: "if (a[0] == target) return 0;",
  3: "int bound = 1;",
  4: "while (bound < n && a[bound] < target) {",
  5: "  int prev = bound;",
  6: "  bound = min(2 * bound, n - 1);",
  7: "}",
  8: "int lo = prev, hi = bound;",
  9: "while (lo <= hi) {",
  10: "  int mid = lo + (hi - lo) / 2;",
  11: "  if (a[mid] == target) return mid;",
  12: "}",
  13: "return -1;",
};

export const INITIAL_STATE = {
  array: null,
  bound: null,
  prev: null,
  lo: null,
  hi: null,
  mid: null,
  found: null,
  checkedIndices: [],
  result: null,
  line: 1,
  message: "Enter a sorted array and target, then run Exponential Search.",
};

const SAY = {
  empty: () => ({
    en: "The array is empty, so the target cannot be present. Return minus one.",
    hinglish: {
      text: "Array khaali hai, isliye target present nahi ho sakta. Minus one return karein.",
      speech: "ऐरे खाली है, इसलिए टारगेट प्रेजेंट नहीं हो सकता। माइनस वन रिटर्न करें।",
    },
  }),
  firstFound: ({ target }) => ({
    en: `The first element equals target ${target}. We found the target at index zero.`,
    hinglish: {
      text: `Pehla element target ${target} ke barabar hai. Target index zero par mil gaya.`,
      speech: `पहला एलिमेंट टारगेट ${target} के बराबर है। टारगेट इंडेक्स ज़ीरो पर मिल गया।`,
    },
  }),
  initialize: ({ length, target }) => ({
    en: `We are searching a sorted array of ${length} elements for ${target}. Start expansion at index one.`,
    hinglish: {
      text: `Hum ${length} elements wale sorted array mein ${target} ko search karenge. Expansion index one se shuru hoti hai.`,
      speech: `हम ${length} एलिमेंट्स वाले सॉर्टेड ऐरे में ${target} को सर्च करेंगे। एक्सपैंशन इंडेक्स वन से शुरू होती है।`,
    },
  }),
  bound: ({ bound, value, target }) => ({
    en: `At bound index ${bound}, the value is ${value}. Compare it with target ${target}.`,
    hinglish: {
      text: `Bound index ${bound} par value ${value} hai. Isse target ${target} se compare karein.`,
      speech: `बाउंड इंडेक्स ${bound} पर वैल्यू ${value} है। इसे टारगेट ${target} से कम्पेयर करें।`,
    },
  }),
  expand: ({ bound, nextBound }) => ({
    en: `The bound value is smaller than the target, so the previous bound becomes index ${bound} and we expand to index ${nextBound}.`,
    hinglish: {
      text: `Bound value target se chhoti hai, isliye previous bound index ${bound} banega aur hum index ${nextBound} tak expand karenge.`,
      speech: `बाउंड वैल्यू टारगेट से छोटी है, इसलिए प्रीवियस बाउंड इंडेक्स ${bound} बनेगा और हम इंडेक्स ${nextBound} तक एक्सपैंड करेंगे।`,
    },
  }),
  bounded: ({ prev, bound }) => ({
    en: `The target lies in or before this bound. Binary search the range from index ${prev} to index ${bound}.`,
    hinglish: {
      text: `Target is bound mein ya isse pehle ho sakta hai. Index ${prev} se index ${bound} tak binary search karein.`,
      speech: `टारगेट इस बाउंड में या इससे पहले हो सकता है। इंडेक्स ${prev} से इंडेक्स ${bound} तक बाइनरी सर्च करें।`,
    },
  }),
  middle: ({ mid, value, target }) => ({
    en: `The middle index is ${mid}, with value ${value}. Compare it with target ${target}.`,
    hinglish: {
      text: `Middle index ${mid} hai, aur value ${value} hai. Isse target ${target} se compare karein.`,
      speech: `मिडल इंडेक्स ${mid} है, और वैल्यू ${value} है। इसे टारगेट ${target} से कम्पेयर करें।`,
    },
  }),
  found: ({ mid, value }) => ({
    en: `${value} equals the target. We found it at index ${mid}.`,
    hinglish: {
      text: `${value} target ke barabar hai. Target index ${mid} par mil gaya.`,
      speech: `${value} टारगेट के बराबर है। टारगेट इंडेक्स ${mid} पर मिल गया।`,
    },
  }),
  right: ({ mid, lo }) => ({
    en: `The middle value is smaller, so move the low pointer from index ${mid} to index ${lo}.`,
    hinglish: {
      text: `Middle value chhoti hai, isliye low pointer index ${mid} se index ${lo} par move karein.`,
      speech: `मिडल वैल्यू छोटी है, इसलिए लो पॉइंटर इंडेक्स ${mid} से इंडेक्स ${lo} पर मूव करें।`,
    },
  }),
  left: ({ mid, hi }) => ({
    en: `The middle value is larger, so move the high pointer from index ${mid} to index ${hi}.`,
    hinglish: {
      text: `Middle value badi hai, isliye high pointer index ${mid} se index ${hi} par move karein.`,
      speech: `मिडल वैल्यू बड़ी है, इसलिए हाई पॉइंटर इंडेक्स ${mid} से इंडेक्स ${hi} पर मूव करें।`,
    },
  }),
  notFound: ({ target }) => ({
    en: `The bounded binary search is complete and ${target} is not in the array. Return minus one.`,
    hinglish: {
      text: `Bounded binary search poori ho gayi aur ${target} array mein nahi hai. Minus one return karein.`,
      speech: `बाउंडेड बाइनरी सर्च पूरी हो गई और ${target} ऐरे में नहीं है। माइनस वन रिटर्न करें।`,
    },
  }),
};

export function exponentialSearchSteps(array, target) {
  if (!Array.isArray(array) || array.length === 0) {
    const steps = [];
    const push = (line, message, spoken) => {
      const { en, ...authored } = spoken;
      steps.push({ array, bound: null, prev: null, lo: null, hi: null, mid: null, found: null, checkedIndices: [], result: -1, line, message, narration: en, authored });
    };
    push(1, "n == 0", SAY.empty());
    return steps;
  }
  if (!array.every(Number.isFinite)) throw new Error("Use numbers only in the array.");
  if (!Number.isFinite(target)) throw new TypeError("Enter a valid target.");

  const steps = [];
  const checkedIndices = [];
  let bound = 1;
  let prev = 0;
  let lo = null;
  let hi = null;
  let mid = null;
  let found = null;
  let result = null;

  const push = (line, message, { en, ...authored }, extra = {}) => {
    steps.push({
      array,
      bound,
      prev,
      lo,
      hi,
      mid,
      found,
      checkedIndices: [...checkedIndices],
      result,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  if (array[0] === target) {
    found = 0;
    result = 0;
    push(2, "a[0] == target", SAY.firstFound({ target }), { found: 0, bound: 0, result: 0 });
    return steps;
  }

  push(3, "bound = 1", SAY.initialize({ length: array.length, target }), { bound: 1 });

  while (bound < array.length) {
    const value = array[bound];
    checkedIndices.push(bound);
    push(4, `compare a[${bound}] = ${value} with ${target}`, SAY.bound({ bound, value, target }), { bound, lo: null, hi: null });
    if (value >= target) break;
    if (bound === array.length - 1) break;

    const nextBound = Math.min(bound * 2, array.length - 1);
    push(6, `prev = ${bound}; bound = min(${bound * 2}, ${array.length - 1}) = ${nextBound}`, SAY.expand({ bound, nextBound }), { bound: nextBound });
    prev = bound;
    bound = nextBound;
  }

  lo = prev;
  hi = Math.min(bound, array.length - 1);
  push(8, `binary range [${lo}, ${hi}]`, SAY.bounded({ prev: lo, bound: hi }), { lo, hi, mid: null, bound: hi });

  while (lo <= hi) {
    mid = lo + Math.floor((hi - lo) / 2);
    const value = array[mid];
    push(10, `mid = ${lo} + (${hi} - ${lo}) / 2 = ${mid}`, SAY.middle({ mid, value, target }), { lo, hi, mid, bound: hi });

    if (value === target) {
      found = mid;
      result = mid;
      push(11, `a[${mid}] == ${target}`, SAY.found({ mid, value }), { lo, hi, mid, found: mid, result: mid });
      return steps;
    }
    if (value < target) {
      lo = mid + 1;
      push(12, `a[${mid}] < ${target} => lo = ${lo}`, SAY.right({ mid, lo }), { lo, hi, mid, bound: hi });
    } else {
      hi = mid - 1;
      push(12, `a[${mid}] > ${target} => hi = ${hi}`, SAY.left({ mid, hi }), { lo, hi, mid, bound: hi });
    }
  }

  result = -1;
  push(13, "return -1", SAY.notFound({ target }), { lo, hi, mid: null, found: null, result: -1, bound: hi });
  return steps;
}

export function parseExponentialArray(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums.sort((a, b) => a - b);
}
