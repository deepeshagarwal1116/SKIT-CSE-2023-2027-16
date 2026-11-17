// Pure step generator for the Search in Rotated Array visualizer. Kept free of React so it can be
// unit-tested; the component only renders the step it is given.

export const CODE = {
  1: "int lo = 0, hi = n - 1;",
  2: "while (lo <= hi) {",
  3: "  int mid = lo + (hi - lo) / 2;",
  4: "  if (a[mid] == target) return mid;",
  5: "  if (a[lo] <= a[mid]) {",
  6: "    if (target >= a[lo] && target < a[mid]) hi = mid - 1;",
  7: "    else lo = mid + 1;",
  8: "  } else {",
  9: "    if (target > a[mid] && target <= a[hi]) lo = mid + 1;",
  10: "    else hi = mid - 1;",
  11: "  }",
  12: "}",
  13: "return -1;",
};

const SAY = {
  start: ({ target, hi }) => ({
    en: `We are searching for ${target}. The array was rotated, so we start with the whole range, from index 0 to index ${hi}.`,
    hinglish: {
      text: `Hum ${target} ko search kar rahe hain. Array rotate ho chuka hai, isliye hum poore range se shuru karte hain, index 0 se index ${hi} tak.`,
      speech: `हम ${target} को सर्च कर रहे हैं। ऐरे रोटेट हो चुका है, इसलिए हम पूरे रेंज से शुरू करते हैं, इंडेक्स 0 से इंडेक्स ${hi} तक।`,
    },
  }),
  keepSearching: ({ lo, hi }) => ({
    en: `The range from index ${lo} to index ${hi} is still active, so we keep searching.`,
    hinglish: {
      text: `Index ${lo} se index ${hi} tak ki range abhi active hai, isliye search continue rakhein.`,
      speech: `इंडेक्स ${lo} से इंडेक्स ${hi} तक की रेंज अभी एक्टिव है, इसलिए सर्च जारी रखें।`,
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
    en: `${value} equals the target. We found it at index ${mid}.`,
    hinglish: {
      text: `${value} target ke barabar hai. Humein target index ${mid} par mil gaya!`,
      speech: `${value} टारगेट के बराबर है। हमें टारगेट इंडेक्स ${mid} पर मिल गया!`,
    },
  }),
  leftSorted: ({ loValue, midValue, target, next }) => ({
    en: `The left half is sorted because ${loValue} <= ${midValue}. The target is not in the left sorted half, so the search moves to the right: low becomes ${next}.`,
    hinglish: {
      text: `Left half sorted hai kyunki ${loValue} <= ${midValue}. Target left sorted half mein nahi hai, isliye search right side mein shift hoti hai: low ${next} par jayega.`,
      speech: `लेफ्ट हाफ सॉर्टेड है क्योंकि ${loValue} <= ${midValue}। टारगेट लेफ्ट सॉर्टेड हाफ में नहीं है, इसलिए सर्च राइट साइड में शिफ्ट होती है: लो ${next} पर जाएगा।`,
    },
  }),
  leftSortedTargetLeft: ({ loValue, midValue, target, next }) => ({
    en: `The left half is sorted because ${loValue} <= ${midValue}. Since ${target} is between ${loValue} and ${midValue}, the target must be on the left. We move high to ${next}.`,
    hinglish: {
      text: `Left half sorted hai kyunki ${loValue} <= ${midValue}. Kyunki ${target}, ${loValue} aur ${midValue} ke beech hai, target left side mein hona chahiye. Hum high ko ${next} par le jaate hain.`,
      speech: `लेफ्ट हाफ सॉर्टेड है क्योंकि ${loValue} <= ${midValue}। क्योंकि ${target}, ${loValue} और ${midValue} के बीच है, टारगेट लेफ्ट साइड में होना चाहिए। हम हाई को ${next} पर ले जाते हैं।`,
    },
  }),
  rightSorted: ({ midValue, hiValue, target, next }) => ({
    en: `The right half is sorted because ${midValue} > ${hiValue}. The target is not in the right sorted half, so we move left: high becomes ${next}.`,
    hinglish: {
      text: `Right half sorted hai kyunki ${midValue} > ${hiValue}. Target right sorted half mein nahi hai, isliye hum left side mein move karte hain: high ${next} par jayega.`,
      speech: `राइट हाफ सॉर्टेड है क्योंकि ${midValue} > ${hiValue}। टारगेट राइट सॉर्टेड हाफ में नहीं है, इसलिए हम लेफ्ट साइड में मूव करते हैं: हाई ${next} पर जाएगा।`,
    },
  }),
  rightSortedTargetRight: ({ midValue, hiValue, target, next }) => ({
    en: `The right half is sorted because ${midValue} > ${hiValue}. Since ${target} is between ${midValue} and ${hiValue}, the target must be on the right. We move low to ${next}.`,
    hinglish: {
      text: `Right half sorted hai kyunki ${midValue} > ${hiValue}. Kyunki ${target}, ${midValue} aur ${hiValue} ke beech hai, target right side mein hona chahiye. Hum low ko ${next} par le jaate hain.`,
      speech: `राइट हाफ सॉर्टेड है क्योंकि ${midValue} > ${hiValue}। क्योंकि ${target}, ${midValue} और ${hiValue} के बीच है, टारगेट राइट साइड में होना चाहिए। हम लो को ${next} पर ले जाते हैं।`,
    },
  }),
  empty: () => ({
    en: `The search range is empty, so the target is not present in the rotated array.`,
    hinglish: {
      text: `Search range khatam ho gaya hai, isliye target rotated array mein present nahi hai.`,
      speech: `सर्च रेंज खत्म हो गया है, इसलिए टारगेट रोटेटेड ऐरे में मौजूद नहीं है।`,
    },
  }),
  notFound: ({ target, lo }) => ({
    en: `${target} is not in the array. It would be inserted at index ${lo}.`,
    hinglish: {
      text: `${target} array mein nahi hai. Agar insert karna ho to yeh index ${lo} par aayega.`,
      speech: `${target} ऐरे में नहीं है। अगर इन्सर्ट करना हो तो यह इंडेक्स ${lo} पर आएगा।`,
    },
  }),
};

export function rotatedArraySearchSteps(array, target) {
  const steps = [];
  let lo = 0;
  let hi = array.length - 1;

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

  while (lo <= hi) {
    push(2, `lo (${lo}) <= hi (${hi})`, SAY.keepSearching({ lo, hi }));

    const mid = lo + Math.floor((hi - lo) / 2);
    const value = array[mid];
    push(3, `mid = ${lo} + (${hi} - ${lo}) / 2 = ${mid}`, SAY.middle({ mid, value }), { mid });

    if (value === target) {
      push(4, `a[${mid}] == ${target}`, SAY.found({ mid, value }), { mid, found: mid });
      return steps;
    }

    const leftValue = array[lo];
    const rightValue = array[hi];
    if (leftValue <= value) {
      const inLeft = target >= leftValue && target < value;
      if (inLeft) {
        push(6, `a[${lo}] <= a[${mid}] and target in left sorted half  =>  hi = ${mid - 1}`, SAY.leftSortedTargetLeft({ loValue: leftValue, midValue: value, target, next: mid - 1 }), { mid });
        hi = mid - 1;
      } else {
        push(7, `a[${lo}] <= a[${mid}] but target not in left half  =>  lo = ${mid + 1}`, SAY.leftSorted({ loValue: leftValue, midValue: value, target, next: mid + 1 }), { mid });
        lo = mid + 1;
      }
    } else {
      const inRight = target > value && target <= rightValue;
      if (inRight) {
        push(9, `a[${mid}] > a[${hi}] and target in right sorted half  =>  lo = ${mid + 1}`, SAY.rightSortedTargetRight({ midValue: value, hiValue: rightValue, target, next: mid + 1 }), { mid });
        lo = mid + 1;
      } else {
        push(10, `a[${mid}] > a[${hi}] and target not in right half  =>  hi = ${mid - 1}`, SAY.rightSorted({ midValue: value, hiValue: rightValue, target, next: mid - 1 }), { mid });
        hi = mid - 1;
      }
    }
  }

  push(12, `loop ends`, SAY.empty());
  push(13, `return -1`, SAY.notFound({ target, lo }));
  return steps;
}

export function parseArrayInput(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums;
}
