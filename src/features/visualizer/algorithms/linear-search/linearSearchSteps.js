// Pure step generator for the Linear Search visualizer.

export const CODE = {
  1: "for (int i = 0; i < n; i++) {",
  2: "  if (a[i] == target) return i;",
  3: "}",
  4: "return -1;",
};

export const INITIAL_STATE = {
  index: null,
  value: null,
  checkedIndices: [],
  found: null,
  comparisons: 0,
  result: null,
  line: 1,
  message: "Enter an array and target, then run Linear Search.",
};

const SAY = {
  initialize: ({ length, target }) => ({
    en: `We will search this array of ${length} elements for ${target}, checking from index 0 one element at a time.`,
    hinglish: {
      text: `Hum is ${length} elements wale array mein ${target} ko search karenge, index 0 se ek-ek element check karte hue.`,
      speech: `हम इस ${length} एलिमेंट्स वाले ऐरे में ${target} को सर्च करेंगे, इंडेक्स 0 से एक-एक एलिमेंट चेक करते हुए।`,
    },
  }),
  compare: ({ index, value, target }) => ({
    en: `At index ${index}, the value is ${value}. Compare it with the target ${target}.`,
    hinglish: {
      text: `Index ${index} par value ${value} hai. Isse target ${target} se compare karein.`,
      speech: `इंडेक्स ${index} पर वैल्यू ${value} है। इसे टारगेट ${target} से कम्पेयर करें।`,
    },
  }),
  found: ({ index, value }) => ({
    en: `${value} is equal to the target. We found the target at index ${index}, so stop and return it.`,
    hinglish: {
      text: `${value} target ke barabar hai. Target index ${index} par mil gaya, isliye ruk kar index return karein.`,
      speech: `${value} टारगेट के बराबर है। टारगेट इंडेक्स ${index} पर मिल गया, इसलिए रुककर इंडेक्स रिटर्न करें।`,
    },
  }),
  advance: ({ index, nextIndex, value, target }) => ({
    en: `${value} does not equal ${target}, so index ${index} is checked and the scan advances to index ${nextIndex}.`,
    hinglish: {
      text: `${value}, ${target} ke barabar nahi hai, isliye index ${index} check ho gaya aur scan ab index ${nextIndex} par jayega.`,
      speech: `${value}, ${target} के बराबर नहीं है, इसलिए इंडेक्स ${index} चेक हो गया और स्कैन अब इंडेक्स ${nextIndex} पर जाएगा।`,
    },
  }),
  finished: ({ target }) => ({
    en: `Every element has been checked and ${target} is not in the array. Stop and return minus one.`,
    hinglish: {
      text: `Har element check ho chuka hai aur ${target} array mein nahi mila. Ruk kar minus one return karein.`,
      speech: `हर एलिमेंट चेक हो चुका है और ${target} ऐरे में नहीं मिला। रुककर माइनस वन रिटर्न करें।`,
    },
  }),
};

export function linearSearchSteps(array, target) {
  if (!Array.isArray(array) || array.length === 0) throw new Error("Enter at least one array value.");
  if (!array.every(Number.isFinite)) throw new Error("Use numbers only in the array.");
  if (!Number.isFinite(target)) throw new TypeError("Enter a valid target.");

  const steps = [];
  const checkedIndices = [];
  let comparisons = 0;

  const push = (line, message, { en, ...authored }, extra = {}) => {
    steps.push({
      array,
      index: null,
      value: null,
      checkedIndices: [...checkedIndices],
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

  push(1, `search ${target} in [${array.join(", ")}]`, SAY.initialize({ length: array.length, target }));

  for (let i = 0; i < array.length; i++) {
    const value = array[i];
    comparisons++;
    push(
      1,
      `i = ${i}; check a[${i}] = ${value}`,
      SAY.compare({ index: i, value, target }),
      { index: i, value }
    );
    push(
      2,
      `a[${i}] == ${target} ? ${value === target ? "true" : "false"}`,
      value === target
        ? SAY.found({ index: i, value })
        : SAY.advance({ index: i, nextIndex: i + 1 < array.length ? i + 1 : array.length, value, target }),
      { index: i, value, found: value === target ? i : null, result: value === target ? i : null }
    );

    checkedIndices.push(i);
    if (value === target) return steps;
  }

  push(3, "}", SAY.finished({ target }));
  push(4, "return -1", SAY.finished({ target }), { found: null, result: -1 });
  return steps;
}

export function parseLinearArray(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums;
}
