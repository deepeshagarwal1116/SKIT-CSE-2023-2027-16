// Pure step generator for the Binary Search visualizer. Kept free of React so it can be
// unit-tested; the component only renders the step it is given.

/** Shown in the code panel; the keys are line numbers referenced by `line` below. */
export const CODE = {
  1: "int lo = 0, hi = n - 1;",
  2: "while (lo <= hi) {",
  3: "  int mid = lo + (hi - lo) / 2;",
  4: "  if (a[mid] == target) return mid;",
  5: "  if (a[mid] < target) lo = mid + 1;",
  6: "  else hi = mid - 1;",
  7: "}",
  8: "return -1;",
};

/**
 * What each step says, in every hand-written language. English (`en`) is also the source
 * for machine translation. Hinglish has `text` (Roman letters, shown on screen) and
 * `speech` (the same words in Devanagari, so a Hindi voice pronounces them naturally).
 *
 * Name things ("the low pointer", "the middle index") rather than using bare variable
 * names: "Low moves to index 5" was machine-translated as "moves less" in Marathi.
 */
const SAY = {
  start: ({ target, hi }) => ({
    en: `We are searching for ${target}. We start with the whole array, from index 0 to index ${hi}.`,
    hinglish: {
      text: `Hum ${target} ko search kar rahe hain. Shuru mein poora array dekhte hain, index 0 se index ${hi} tak.`,
      speech: `हम ${target} को सर्च कर रहे हैं। शुरू में पूरा ऐरे देखते हैं, इंडेक्स 0 से इंडेक्स ${hi} तक।`,
    },
  }),
  keepSearching: ({ lo, hi }) => ({
    en: `The range from index ${lo} to index ${hi} is not empty, so we keep searching.`,
    hinglish: {
      text: `Index ${lo} se index ${hi} tak ki range khaali nahi hai, isliye search jaari rakhte hain.`,
      speech: `इंडेक्स ${lo} से इंडेक्स ${hi} तक की रेंज खाली नहीं है, इसलिए सर्च जारी रखते हैं।`,
    },
  }),
  middle: ({ mid, value }) => ({
    en: `The middle index is ${mid}, and the value there is ${value}.`,
    hinglish: {
      text: `Middle index ${mid} hai, aur wahan ki value ${value} hai.`,
      speech: `मिडल इंडेक्स ${mid} है, और वहाँ की वैल्यू ${value} है।`,
    },
  }),
  found: ({ mid, value }) => ({
    en: `${value} is equal to the target. We found it at index ${mid}.`,
    hinglish: {
      text: `${value} target ke barabar hai. Humein target index ${mid} par mil gaya!`,
      speech: `${value} टारगेट के बराबर है। हमें टारगेट इंडेक्स ${mid} पर मिल गया!`,
    },
  }),
  goRight: ({ value, target, next }) => ({
    en: `${value} is smaller than ${target}, so the target can only be on the right side. The low pointer moves to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se chhota hai, isliye target sirf right side mein ho sakta hai. Low pointer ab index ${next} par jayega.`,
      speech: `${value}, ${target} से छोटा है, इसलिए टारगेट सिर्फ राइट साइड में हो सकता है। लो पॉइंटर अब इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  goLeft: ({ value, target, next }) => ({
    en: `${value} is greater than ${target}, so the target can only be on the left side. The high pointer moves to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se bada hai, isliye target sirf left side mein ho sakta hai. High pointer ab index ${next} par jayega.`,
      speech: `${value}, ${target} से बड़ा है, इसलिए टारगेट सिर्फ लेफ्ट साइड में हो सकता है। हाई पॉइंटर अब इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  empty: () => ({
    en: `The low pointer is now past the high pointer, so there is nothing left to search.`,
    hinglish: {
      text: `Ab low pointer, high pointer se aage nikal gaya hai, isliye search karne ke liye kuch nahi bacha.`,
      speech: `अब लो पॉइंटर, हाई पॉइंटर से आगे निकल गया है, इसलिए सर्च करने के लिए कुछ नहीं बचा।`,
    },
  }),
  notFound: ({ target, lo }) => ({
    en: `${target} is not in the array. It would be inserted at index ${lo}.`,
    hinglish: {
      text: `${target} array mein nahi hai. Agar insert karein to yeh index ${lo} par aayega.`,
      speech: `${target} ऐरे में नहीं है। अगर इन्सर्ट करें तो यह इंडेक्स ${lo} पर आएगा।`,
    },
  }),
};

/**
 * Each step has `message` (short technical line, shown under the explanation),
 * `narration` (plain English sentence to read aloud and to machine-translate) and
 * `authored` (hand-written versions keyed by language code, e.g. `authored.hinglish`).
 *
 * @param {number[]} array  sorted ascending
 * @param {number} target
 */
export function binarySearchSteps(array, target) {
  const steps = [];
  let lo = 0;
  let hi = array.length - 1;
  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ lo, hi, mid: null, found: null, line, message, narration: en, authored, ...extra });

  push(1, `lo = 0, hi = ${hi}`, SAY.start({ target, hi }));

  while (true) {
    if (lo > hi) {
      push(2, `lo (${lo}) > hi (${hi})`, SAY.empty());
      push(8, `return -1`, SAY.notFound({ target, lo }));
      return steps;
    }
    push(2, `lo (${lo}) <= hi (${hi})`, SAY.keepSearching({ lo, hi }));

    const mid = lo + Math.floor((hi - lo) / 2);
    const value = array[mid];
    push(3, `mid = ${lo} + (${hi} - ${lo}) / 2 = ${mid}`, SAY.middle({ mid, value }), { mid });

    if (value === target) {
      push(4, `a[${mid}] == ${target}`, SAY.found({ mid, value }), { mid, found: mid });
      return steps;
    }

    if (value < target) {
      push(5, `a[${mid}] < ${target}  =>  lo = ${mid + 1}`, SAY.goRight({ value, target, next: mid + 1 }), { mid });
      lo = mid + 1;
    } else {
      push(6, `a[${mid}] > ${target}  =>  hi = ${mid - 1}`, SAY.goLeft({ value, target, next: mid - 1 }), { mid });
      hi = mid - 1;
    }
  }
}

/** Parse "1, 3, 5" into sorted numbers. Throws a readable error for bad input. */
export function parseArrayInput(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  // Keep the array on one row: pointers are positioned against a single line of cells.
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums.sort((a, b) => a - b);
}
