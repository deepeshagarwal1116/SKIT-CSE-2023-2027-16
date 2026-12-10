// Pure step generator for the Interpolation Search visualizer.

export const CODE = {
  1: "int lo = 0, hi = n - 1;",
  2: "while (lo <= hi && target >= a[lo] && target <= a[hi]) {",
  3: "  if (a[lo] == a[hi]) {",
  4: "    if (a[lo] == target) return lo;",
  5: "    return -1;",
  6: "  }",
  7: "  pos = lo + ((target - a[lo]) * (hi - lo)) / (a[hi] - a[lo]);",
  8: "  if (a[pos] == target) return pos;",
  9: "  if (a[pos] < target) lo = pos + 1;",
  10: "  else hi = pos - 1;",
  11: "}",
  12: "return -1;",
};

export const INITIAL_STATE = {
  lo: null,
  hi: null,
  pos: null,
  found: null,
  comparisons: 0,
  result: null,
  line: 1,
  message: "Enter a sorted, uniformly distributed array and target, then run Interpolation Search.",
};

const SAY = {
  start: ({ lo, hi, target }) => ({
    en: `We start with the whole range from index ${lo} to index ${hi}, searching for ${target}.`,
    hinglish: {
      text: `Hum poore range index ${lo} se index ${hi} tak ${target} ko search karenge.`,
      speech: `हम पूरे रेंज इंडेक्स ${lo} से इंडेक्स ${hi} तक ${target} को सर्च करेंगे।`,
    },
  }),
  bounds: ({ target, loValue, hiValue }) => ({
    en: `The target ${target} is compared with endpoint values ${loValue} and ${hiValue}.`,
    hinglish: {
      text: `Target ${target} ko endpoint values ${loValue} aur ${hiValue} se compare karte hain.`,
      speech: `टारगेट ${target} को एंडपॉइंट वैल्यूज़ ${loValue} और ${hiValue} से कम्पेयर करते हैं।`,
    },
  }),
  equalValues: ({ value, target }) => ({
    en: `Both endpoints equal ${value}, so only this value remains in the range. Compare it with ${target}.`,
    hinglish: {
      text: `Dono endpoints ${value} ke barabar hain, isliye range mein sirf yahi value bachi hai. Ise ${target} se compare karein.`,
      speech: `दोनों एंडपॉइंट्स ${value} के बराबर हैं, इसलिए रेंज में सिर्फ यही वैल्यू बची है। इसे ${target} से कम्पेयर करें।`,
    },
  }),
  formula: ({ pos, lo, hi, loValue, hiValue, target }) => ({
    en: `Using the endpoints ${loValue} and ${hiValue}, the estimated position for ${target} is index ${pos} within the range ${lo} to ${hi}.`,
    hinglish: {
      text: `Endpoints ${loValue} aur ${hiValue} se target ${target} ka estimated position range ${lo} se ${hi} mein index ${pos} hai.`,
      speech: `एंडपॉइंट्स ${loValue} और ${hiValue} से टारगेट ${target} का एस्टिमेटेड पोजिशन रेंज ${lo} से ${hi} में इंडेक्स ${pos} है।`,
    },
  }),
  found: ({ pos, value }) => ({
    en: `The estimated position contains ${value}, which equals the target. We found it at index ${pos}.`,
    hinglish: {
      text: `Estimated position par ${value} hai, jo target ke barabar hai. Target index ${pos} par mil gaya.`,
      speech: `एस्टिमेटेड पोजिशन पर ${value} है, जो टारगेट के बराबर है। टारगेट इंडेक्स ${pos} पर मिल गया।`,
    },
  }),
  goRight: ({ pos, value, target, next }) => ({
    en: `${value} is smaller than ${target}, so the target must be to the right. Low moves to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se chhota hai, isliye target right mein hoga. Low ab index ${next} par jayega.`,
      speech: `${value}, ${target} से छोटा है, इसलिए टारगेट राइट में होगा। लो अब इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  goLeft: ({ pos, value, target, next }) => ({
    en: `${value} is greater than ${target}, so the target must be to the left. High moves to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se bada hai, isliye target left mein hoga. High ab index ${next} par jayega.`,
      speech: `${value}, ${target} से बड़ा है, इसलिए टारगेट लेफ्ट में होगा। हाई अब इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  outOfRange: ({ target, loValue, hiValue }) => ({
    en: `The target ${target} is outside the endpoint range ${loValue} to ${hiValue}, so it cannot occur in the array.`,
    hinglish: {
      text: `Target ${target} endpoint range ${loValue} se ${hiValue} ke bahar hai, isliye woh array mein nahi ho sakta.`,
      speech: `टारगेट ${target} एंडपॉइंट रेंज ${loValue} से ${hiValue} के बाहर है, इसलिए वह ऐरे में नहीं हो सकता।`,
    },
  }),
  notFound: ({ target }) => ({
    en: `${target} is not in the array. Stop and return minus one.`,
    hinglish: {
      text: `${target} array mein nahi mila. Ruk kar minus one return karein.`,
      speech: `${target} ऐरे में नहीं मिला। रुककर माइनस वन रिटर्न करें।`,
    },
  }),
};

export function interpolationSearchSteps(array, target) {
  if (!Array.isArray(array) || array.length === 0) throw new Error("Enter at least one array value.");
  if (!array.every(Number.isFinite)) throw new Error("Use numbers only in the array.");
  if (!Number.isFinite(target)) throw new TypeError("Enter a valid target.");

  const steps = [];
  let lo = 0;
  let hi = array.length - 1;
  let comparisons = 0;

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({
      lo,
      hi,
      pos: null,
      found: null,
      comparisons,
      result: null,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });

  push(1, `lo = 0, hi = ${hi}`, SAY.start({ lo, hi, target }));

  while (lo <= hi) {
    const loValue = array[lo];
    const hiValue = array[hi];
    comparisons++;
    push(2, `check target range: ${loValue} <= ${target} <= ${hiValue}`, SAY.bounds({ target, loValue, hiValue }));

    if (target < loValue || target > hiValue) {
      push(12, `target outside [${loValue}, ${hiValue}]`, SAY.outOfRange({ target, loValue, hiValue }));
      push(12, "return -1", SAY.notFound({ target }), { result: -1 });
      return steps;
    }

    if (lo === hi) {
      comparisons++;
      if (array[lo] === target) {
        push(4, `a[${lo}] == ${target}`, SAY.found({ pos: lo, value: target }), { pos: lo, found: lo, result: lo });
        return steps;
      }
      push(5, "return -1", SAY.notFound({ target }), { result: -1 });
      return steps;
    }

    if (loValue === hiValue) {
      push(3, `a[${lo}] == a[${hi}] == ${loValue}`, SAY.equalValues({ value: loValue, target }));
      if (loValue === target) {
        push(4, `a[${lo}] == ${target}`, SAY.found({ pos: lo, value: target }), { pos: lo, found: lo, result: lo });
        return steps;
      }
      push(5, "return -1", SAY.notFound({ target }), { result: -1 });
      return steps;
    }

    const pos = lo + Math.floor(((target - loValue) * (hi - lo)) / (hiValue - loValue));
    comparisons++;
    push(
      7,
      `pos = ${lo} + ((${target} - ${loValue}) * (${hi} - ${lo})) / (${hiValue} - ${loValue}) = ${pos}`,
      SAY.formula({ pos, lo, hi, loValue, hiValue, target }),
      { pos }
    );

    const value = array[pos];
    comparisons++;
    if (value === target) {
      push(8, `a[${pos}] == ${target}`, SAY.found({ pos, value }), { pos, found: pos, result: pos });
      return steps;
    }

    if (value < target) {
      const next = pos + 1;
      push(9, `a[${pos}] < ${target} => lo = ${next}`, SAY.goRight({ pos, value, target, next }), { pos });
      lo = next;
    } else {
      const next = pos - 1;
      push(10, `a[${pos}] > ${target} => hi = ${next}`, SAY.goLeft({ pos, value, target, next }), { pos });
      hi = next;
    }
  }

  push(12, "return -1", SAY.notFound({ target }), { result: -1 });
  return steps;
}

export function parseInterpolationArray(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums.sort((a, b) => a - b);
}
