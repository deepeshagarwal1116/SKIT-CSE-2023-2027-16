// Pure step generator for the Lower & Upper Bound visualizer. Kept free of React so it can be
// unit-tested; the component only renders the step it is given.

export const CODE = {
  lower: {
    1: "int lo = 0, hi = n;",
    2: "while (lo < hi) {",
    3: "  int mid = lo + (hi - lo) / 2;",
    4: "  if (a[mid] < target) lo = mid + 1;",
    5: "  else hi = mid;",
    6: "}",
    7: "return lo;",
  },
  upper: {
    1: "int lo = 0, hi = n;",
    2: "while (lo < hi) {",
    3: "  int mid = lo + (hi - lo) / 2;",
    4: "  if (a[mid] <= target) lo = mid + 1;",
    5: "  else hi = mid;",
    6: "}",
    7: "return lo;",
  },
};

const SAY = {
  start: ({ target, hi }) => ({
    en: `We are finding the ${target === null ? "bound" : "bound for " + target + ""}. We start with the whole range: indices 0 through ${hi - 1}.`,
    hinglish: {
      text: `Hum ${target} ke liye bound dhoondh rahe hain. Hum poori range se shuru karte hain: index 0 se ${hi - 1} tak.`,
      speech: `हम ${target} के लिए बाउंड ढूँढ़ रहे हैं। हम पूरी रेंज से शुरू करते हैं: इंडेक्स 0 से ${hi - 1} तक।`,
    },
  }),
  keepSearching: ({ lo, hi }) => ({
    en: `The search range from index ${lo} to index ${hi - 1} is still active, so we keep searching.`,
    hinglish: {
      text: `Index ${lo} se ${hi - 1} tak ki range abhi active hai, isliye search continue rakhein.`,
      speech: `इंडेक्स ${lo} से ${hi - 1} तक की रेंज अभी एक्टिव है, इसलिए सर्च जारी रखें।`,
    },
  }),
  middle: ({ mid, value }) => ({
    en: `The middle index is ${mid}, and the value there is ${value}.`,
    hinglish: {
      text: `Middle index ${mid} hai, aur wahan ki value ${value} hai.`,
      speech: `मिडल इंडेक्स ${mid} है, और वहाँ की वैल्यू ${value} है।`,
    },
  }),
  lowerMoveRight: ({ value, target, next }) => ({
    en: `${value} is less than ${target}, so the first value greater than or equal to ${target} must be to the right. The low pointer moves to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se chhota hai, isliye first value greater than or equal to ${target} right side mein hona chahiye. Low pointer ab index ${next} par jayega.`,
      speech: `${value}, ${target} से छोटा है, इसलिए फर्स्ट वैल्यू ग्रेटर थन या इक्वल टू ${target} राइट साइड में होनी चाहिए। लो पॉइंटर अब इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  lowerMoveLeft: ({ value, target, next }) => ({
    en: `${value} is not less than ${target}, so this index may be the lower bound. We shrink the right edge to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se kam nahi hai, isliye yeh index lower bound ho sakta hai. Hum right edge ko index ${next} tak chhota karte hain.`,
      speech: `${value}, ${target} से कम नहीं है, इसलिए यह इंडेक्स लोअर बाउंड हो सकता है। हम राइट एज को इंडेक्स ${next} तक छोटा करते हैं।`,
    },
  }),
  upperMoveRight: ({ value, target, next }) => ({
    en: `${value} is less than or equal to ${target}, so all elements up to this index are not part of the answer. The low pointer moves to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se chhota ya barabar hai, isliye is index tak ke sabhi elements answer ka hissa nahi hain. Low pointer ab index ${next} par jayega.`,
      speech: `${value}, ${target} से छोटा या बराबर है, इसलिए इस इंडेक्स तक के सभी एलिमेंट्स आंसर का हिस्सा नहीं हैं। लो पॉइंटर अब इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  upperMoveLeft: ({ value, target, next }) => ({
    en: `${value} is greater than ${target}, so the first value strictly greater than ${target} must be at or before this index. We shrink the right edge to index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se bada hai, isliye first value strictly greater than ${target} is index ke baad ya is index par hi hona chahiye. Hum right edge ko ${next} tak chhota karte hain.`,
      speech: `${value}, ${target} से बड़ा है, इसलिए फर्स्ट वैल्यू स्ट्रिक्टली ग्रेटर थन ${target} इस इंडेक्स या उसके पीछे होनी चाहिए। हम राइट एज को ${next} तक छोटा करते हैं।`,
    },
  }),
  complete: ({ mode, result, target }) => ({
    en: mode === "lower"
      ? `The lower bound is index ${result}: it is the first position where the value is at least ${target}.`
      : `The upper bound is index ${result}: it is the first position where the value is greater than ${target}.`,
    hinglish: {
      text: mode === "lower"
        ? `Lower bound index ${result} hai: yahi first position hai jahan value ${target} se bada ya barabar hai.`
        : `Upper bound index ${result} hai: yahi first position hai jahan value ${target} se bada hai.`,
      speech: mode === "lower"
        ? `लोअर बाउंड इंडेक्स ${result} है: यही फर्स्ट पोज़िशन है जहाँ वैल्यू ${target} से बड़ी या बराबर है।`
        : `अपर बाउंड इंडेक्स ${result} है: यही फर्स्ट पोज़िशन है जहाँ वैल्यू ${target} से बड़ी है।`,
    },
  }),
};

function getStartText(target, hi) {
  return `We are searching for the ${target === null ? "bound" : "bound for " + target + ""}. We start with the whole array, from index 0 to index ${hi - 1}.`;
}

export function lowerUpperBoundSteps(array, target, mode = "lower") {
  const steps = [];
  let lo = 0;
  let hi = array.length;
  const isLower = mode === "lower";

  const push = (line, message, authored, extra = {}) => {
    steps.push({
      lo,
      hi,
      mid: null,
      found: null,
      line,
      message,
      narration: authored.en,
      authored,
      ...extra,
    });
  };

  push(1, `lo = 0, hi = ${hi}`, SAY.start({ target, hi }));

  while (lo < hi) {
    push(2, `lo (${lo}) < hi (${hi})`, SAY.keepSearching({ lo, hi }));

    const mid = lo + Math.floor((hi - lo) / 2);
    const value = array[mid];
    push(3, `mid = ${lo} + (${hi} - ${lo}) / 2 = ${mid}`, SAY.middle({ mid, value }), { mid });

    if (isLower) {
      if (value < target) {
        push(4, `a[${mid}] < ${target}  =>  lo = ${mid + 1}`, SAY.lowerMoveRight({ value, target, next: mid + 1 }), { mid });
        lo = mid + 1;
      } else {
        push(5, `a[${mid}] >= ${target}  =>  hi = ${mid}`, SAY.lowerMoveLeft({ value, target, next: mid }), { mid });
        hi = mid;
      }
    } else {
      if (value <= target) {
        push(4, `a[${mid}] <= ${target}  =>  lo = ${mid + 1}`, SAY.upperMoveRight({ value, target, next: mid + 1 }), { mid });
        lo = mid + 1;
      } else {
        push(5, `a[${mid}] > ${target}  =>  hi = ${mid}`, SAY.upperMoveLeft({ value, target, next: mid }), { mid });
        hi = mid;
      }
    }
  }

  const result = lo;
  push(7, `return ${result}`, SAY.complete({ mode, result, target }), { found: result, mid: null });
  return steps;
}

export function parseArrayInput(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums.sort((a, b) => a - b);
}
