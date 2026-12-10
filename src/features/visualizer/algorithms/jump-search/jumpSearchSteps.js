// Pure step generator for the Jump Search visualizer.

export const CODE = {
  1: "int block = (int) sqrt(n);",
  2: "int prev = 0;",
  3: "while (prev < n && a[min(block, n) - 1] < target) {",
  4: "  prev = block;",
  5: "  block += (int) sqrt(n);",
  6: "}",
  7: "for (int i = prev; i < min(block, n); i++) {",
  8: "  if (a[i] == target) return i;",
  9: "}",
  10: "return -1;",
};

export const INITIAL_STATE = {
  prev: null,
  block: null,
  blockEnd: null,
  index: null,
  value: null,
  checkedIndices: [],
  jumpedEndpoints: [],
  found: null,
  comparisons: 0,
  result: null,
  line: 1,
  message: "Enter a sorted array and target, then run Jump Search.",
};

const SAY = {
  initialize: ({ length, block, target }) => ({
    en: `We are searching a sorted array of ${length} elements for ${target}. The initial jump size is ${block}.`,
    hinglish: {
      text: `Hum ${length} elements wale sorted array mein ${target} ko search karenge. Initial jump size ${block} hai.`,
      speech: `हम ${length} एलिमेंट्स वाले सॉर्टेड ऐरे में ${target} को सर्च करेंगे। इनिशियल जंप साइज़ ${block} है।`,
    },
  }),
  endpoint: ({ prev, blockEnd, value, target }) => ({
    en: `The block from index ${prev} to index ${blockEnd} ends at value ${value}. Compare that endpoint with target ${target}.`,
    hinglish: {
      text: `Index ${prev} se index ${blockEnd} tak ke block ka endpoint ${value} hai. Is endpoint ko target ${target} se compare karein.`,
      speech: `इंडेक्स ${prev} से इंडेक्स ${blockEnd} तक के ब्लॉक का एंडपॉइंट ${value} है। इस एंडपॉइंट को टारगेट ${target} से कम्पेयर करें।`,
    },
  }),
  jump: ({ prev, nextBlock, nextEnd }) => ({
    en: `The endpoint is before the target, so skip this block. The next block starts at index ${prev} and its new endpoint is index ${nextEnd}.`,
    hinglish: {
      text: `Endpoint target se pehle hai, isliye block skip karein. Agla block index ${prev} se shuru hoga aur endpoint index ${nextEnd} par hoga.`,
      speech: `एंडपॉइंट टारगेट से पहले है, इसलिए ब्लॉक स्किप करें। अगला ब्लॉक इंडेक्स ${prev} से शुरू होगा और एंडपॉइंट इंडेक्स ${nextEnd} पर होगा।`,
    },
  }),
  scan: ({ prev, blockEnd }) => ({
    en: `The target cannot be after this block, so linearly scan the block from index ${prev} through index ${blockEnd}.`,
    hinglish: {
      text: `Target is block ke baad nahi ho sakta, isliye index ${prev} se index ${blockEnd} tak block ko linearly scan karein.`,
      speech: `टारगेट इस ब्लॉक के बाद नहीं हो सकता, इसलिए इंडेक्स ${prev} से इंडेक्स ${blockEnd} तक ब्लॉक को लीनियरली स्कैन करें।`,
    },
  }),
  compare: ({ index, value, target }) => ({
    en: `At index ${index}, the value is ${value}. Compare it with target ${target}.`,
    hinglish: {
      text: `Index ${index} par value ${value} hai. Isse target ${target} se compare karein.`,
      speech: `इंडेक्स ${index} पर वैल्यू ${value} है। इसे टारगेट ${target} से कम्पेयर करें।`,
    },
  }),
  found: ({ index, value }) => ({
    en: `${value} equals the target. We found it at index ${index}.`,
    hinglish: {
      text: `${value} target ke barabar hai. Target index ${index} par mil gaya.`,
      speech: `${value} टारगेट के बराबर है। टारगेट इंडेक्स ${index} पर मिल गया।`,
    },
  }),
  notFound: ({ target }) => ({
    en: `No element in the selected block equals ${target}, so the target is not in the array. Return minus one.`,
    hinglish: {
      text: `Selected block mein ${target} ke barabar koi element nahi mila, isliye target array mein nahi hai. Minus one return karein.`,
      speech: `सेलेक्टेड ब्लॉक में ${target} के बराबर कोई एलिमेंट नहीं मिला, इसलिए टारगेट ऐरे में नहीं है। माइनस वन रिटर्न करें।`,
    },
  }),
};

export function jumpSearchSteps(array, target) {
  if (!Array.isArray(array) || array.length === 0) throw new Error("Enter at least one array value.");
  if (!array.every(Number.isFinite)) throw new Error("Use numbers only in the array.");
  if (!Number.isFinite(target)) throw new TypeError("Enter a valid target.");

  const steps = [];
  const checkedIndices = [];
  const jumpedEndpoints = [];
  let comparisons = 0;
  let prev = 0;
  const blockSize = Math.max(1, Math.floor(Math.sqrt(array.length)));
  let block = blockSize;

  const push = (line, message, { en, ...authored }, extra = {}) => {
    steps.push({
      array,
      prev,
      block,
      blockEnd: null,
      index: null,
      value: null,
      checkedIndices: [...checkedIndices],
      jumpedEndpoints: [...jumpedEndpoints],
      found: null,
      comparisons,
      result: null,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, `block size = floor(sqrt(${array.length})) = ${blockSize}`, SAY.initialize({ length: array.length, block: blockSize, target }), { block: blockSize });

  while (prev < array.length) {
    const blockEnd = Math.min(block, array.length) - 1;
    const endpointValue = array[blockEnd];
    comparisons++;
    push(
      3,
      `compare a[${blockEnd}] = ${endpointValue} with ${target}`,
      SAY.endpoint({ prev, blockEnd, value: endpointValue, target }),
      { blockEnd, index: blockEnd, value: endpointValue }
    );

    if (endpointValue >= target) break;

    jumpedEndpoints.push(blockEnd);
    prev = block;
    block = Math.min(block + blockSize, array.length);
    if (prev >= array.length) break;
    push(
      5,
      `jump to block [${prev}, ${Math.min(block, array.length) - 1}]`,
      SAY.jump({ prev, nextBlock: block, nextEnd: Math.min(block, array.length) - 1 }),
      { blockEnd: Math.min(block, array.length) - 1, jumpedEndpoints: [...jumpedEndpoints] }
    );
  }

  const scanEnd = Math.min(block, array.length);
  push(
    7,
    `linearly scan i = ${prev} to ${scanEnd - 1}`,
    SAY.scan({ prev, blockEnd: scanEnd - 1 }),
    { blockEnd: scanEnd - 1 }
  );

  for (let i = prev; i < scanEnd; i++) {
    const value = array[i];
    comparisons++;
    push(
      7,
      `i = ${i}; check a[${i}] = ${value}`,
      SAY.compare({ index: i, value, target }),
      { index: i, value, blockEnd: scanEnd - 1 }
    );
    push(
      8,
      `a[${i}] == ${target} ? ${value === target ? "true" : "false"}`,
      value === target ? SAY.found({ index: i, value }) : SAY.compare({ index: i, value, target }),
      { index: i, value, blockEnd: scanEnd - 1, found: value === target ? i : null, result: value === target ? i : null }
    );

    checkedIndices.push(i);
    if (value === target) return steps;
  }

  push(10, "return -1", SAY.notFound({ target }), { found: null, result: -1, blockEnd: scanEnd - 1 });
  return steps;
}

export function parseJumpArray(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums.sort((a, b) => a - b);
}

export const parseJumpArrayInput = parseJumpArray;
export const parseArrayInput = parseJumpArray;
