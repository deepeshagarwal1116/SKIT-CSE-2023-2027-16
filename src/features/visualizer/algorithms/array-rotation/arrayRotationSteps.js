import { parseNumbers } from "../../kits/parse.js";

const MIN_VALUE = -999;
const MAX_VALUE = 999;
const MAX_ITEMS = 12;

export const CODE = {
  1: "int[] rotateRight(int[] a, int k) {",
  2: "  int n = a.length;",
  3: "  if (n == 0) return a;",
  4: "  k = ((k % n) + n) % n;",
  5: "  reverse(a, 0, n - 1);",
  6: "  reverse(a, 0, k - 1);",
  7: "  reverse(a, k, n - 1);",
  8: "  return a;",
  10: "void reverse(int[] a, int left, int right) {",
  11: "  while (left < right) {",
  12: "    swap(a[left], a[right]);",
  13: "    left++; right--;",
  14: "  }",
  15: "}",
};

const SAY = {
  start: ({ length }) => ({
    en: `Start with ${length} values. A right rotation moves each value toward a higher index, wrapping the last values to the front.`,
    hinglish: {
      text: `${length} values se shuru karein. Right rotation har value ko aage le jaati hai aur aakhri values ko shuru mein laati hai.`,
      speech: `${length} वैल्यूज़ से शुरू करें। राइट रोटेशन हर वैल्यू को आगे ले जाती है और आख़िरी वैल्यूज़ को शुरू में लाती है।`,
    },
  }),
  normalize: ({ requested, effective, length }) => ({
    en: `Normalize ${requested} steps modulo ${length}. The effective right rotation is ${effective}; a negative request rotates left.`,
    hinglish: {
      text: `${requested} steps ko ${length} se modulo karein. Effective right rotation ${effective} hai; negative request left rotate karti hai.`,
      speech: `${requested} स्टेप्स को ${length} से मॉड्यूलो करें। इफेक्टिव राइट रोटेशन ${effective} है; नेगेटिव रिक्वेस्ट लेफ्ट रोटेट करती है।`,
    },
  }),
  call: ({ label, left, right }) => ({
    en: `Reverse the ${label} segment from index ${left} through index ${right}.`,
    hinglish: {
      text: `${label} segment ko index ${left} se index ${right} tak reverse karein.`,
      speech: `${label} सेगमेंट को इंडेक्स ${left} से इंडेक्स ${right} तक रिवर्स करें।`,
    },
  }),
  check: ({ left, right, continues }) => ({
    en: continues
      ? `The left index ${left} is before the right index ${right}, so swap the two values.`
      : `The left index ${left} has met or passed the right index ${right}; this segment is reversed.`,
    hinglish: {
      text: continues
        ? `Left index ${left}, right index ${right} se pehle hai, isliye dono values swap karein.`
        : `Left index ${left}, right index ${right} tak pahunch gaya ya aage nikal gaya; segment reverse ho gaya.`,
      speech: continues
        ? `लेफ्ट इंडेक्स ${left}, राइट इंडेक्स ${right} से पहले है, इसलिए दोनों वैल्यूज़ स्वैप करें।`
        : `लेफ्ट इंडेक्स ${left}, राइट इंडेक्स ${right} तक पहुँच गया या आगे निकल गया; सेगमेंट रिवर्स हो गया।`,
    },
  }),
  swap: ({ left, right, leftValue, rightValue }) => ({
    en: `Swap index ${left} value ${leftValue} with index ${right} value ${rightValue}.`,
    hinglish: {
      text: `Index ${left} ki value ${leftValue} ko index ${right} ki value ${rightValue} se swap karein.`,
      speech: `इंडेक्स ${left} की वैल्यू ${leftValue} को इंडेक्स ${right} की वैल्यू ${rightValue} से स्वैप करें।`,
    },
  }),
  move: ({ left, right }) => ({
    en: `Move the left index to ${left} and the right index to ${right} to work inward.`,
    hinglish: {
      text: `Andar ki taraf kaam karne ke liye left index ${left} aur right index ${right} karein.`,
      speech: `अंदर की तरफ़ काम करने के लिए लेफ्ट इंडेक्स ${left} और राइट इंडेक्स ${right} करें।`,
    },
  }),
  skipped: ({ label }) => ({
    en: `The ${label} segment has fewer than two values, so it needs no swaps.`,
    hinglish: {
      text: `${label} segment mein do se kam values hain, isliye swap ki zaroorat nahi hai.`,
      speech: `${label} सेगमेंट में दो से कम वैल्यूज़ हैं, इसलिए स्वैप की ज़रूरत नहीं है।`,
    },
  }),
  complete: ({ result, swaps }) => ({
    en: `The array is now rotated right. The three reversals used ${swaps} swaps and produced [${result.join(", ")}].`,
    hinglish: {
      text: `Array ab right rotate ho gaya. Teen reversals mein ${swaps} swaps lage aur result [${result.join(", ")}] hai.`,
      speech: `ऐरे अब राइट रोटेट हो गया। तीन रिवर्सल में ${swaps} स्वैप लगे और रिज़ल्ट [${result.join(", ")}] है।`,
    },
  }),
};

/**
 * Rotate a small integer array right by k positions using three reversals.
 * Negative k values rotate left.
 * @param {number[]} array Input values.
 * @param {number} k Requested rotation count.
 */
export function arrayRotationSteps(array, k) {
  if (!Array.isArray(array) || array.length < 1) throw new Error("Enter at least one number.");
  if (array.length > MAX_ITEMS) throw new Error(`Use ${MAX_ITEMS} numbers or fewer.`);
  if (array.some((value) => !Number.isSafeInteger(value) || value < MIN_VALUE || value > MAX_VALUE)) {
    throw new Error(`Use whole numbers from ${MIN_VALUE} to ${MAX_VALUE} in the array.`);
  }
  if (!Number.isSafeInteger(k)) throw new Error("Enter a whole-number rotation count.");

  const result = [...array];
  const effective = ((k % result.length) + result.length) % result.length;
  const steps = [];
  let swaps = 0;
  let phase = "setup";
  let left = null;
  let right = null;
  let event = "start";

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      phase,
      event,
      array: [...result],
      left,
      right,
      swaps,
      effective,
      requested: k,
      result: null,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, `rotateRight(array, ${k})`, SAY.start({ length: result.length }));

  event = "normalize";
  push(
    4,
    `k = ((${k} % ${result.length}) + ${result.length}) % ${result.length} = ${effective}`,
    SAY.normalize({ requested: k, effective, length: result.length })
  );

  const reverse = (start, end, label, callLine) => {
    phase = label;
    event = "call";
    left = start;
    right = end;
    push(callLine, `reverse(array, ${start}, ${end})`, SAY.call({ label, left: start, right: end }));

    if (start >= end) {
      event = "skipped";
      push(11, `${start} < ${end} is false`, SAY.skipped({ label }));
      return;
    }

    left = start;
    right = end;
    while (true) {
      event = "check";
      const continues = left < right;
      push(
        11,
        `${left} < ${right} is ${continues}`,
        SAY.check({ left, right, continues })
      );
      if (!continues) break;

      const leftValue = result[left];
      const rightValue = result[right];
      [result[left], result[right]] = [rightValue, leftValue];
      swaps++;
      event = "swap";
      push(
        12,
        `swap(array[${left}], array[${right}])`,
        SAY.swap({ left, right, leftValue, rightValue })
      );

      left++;
      right--;
      event = "move";
      push(13, `left = ${left}; right = ${right}`, SAY.move({ left, right }));
    }
  };

  reverse(0, result.length - 1, "whole array", 5);
  reverse(0, effective - 1, "first segment", 6);
  reverse(effective, result.length - 1, "remaining segment", 7);

  phase = "complete";
  left = null;
  right = null;
  event = "complete";
  push(8, `return [${result.join(", ")}]`, SAY.complete({ result, swaps }), { result: [...result] });
  return steps;
}

/** Parse a small input array while preserving its original order. */
export function parseArrayRotationArray(text) {
  return parseNumbers(text, { min: MIN_VALUE, max: MAX_VALUE, maxCount: MAX_ITEMS });
}
