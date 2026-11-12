// Pure step generator for sorting an array of 0s, 1s, and 2s in one pass.

import { parseNumbers } from "../../kits/parse.js";

const MAX_ITEMS = 12;

export const CODE = {
  1: "void dutchNationalFlag(int[] a) {",
  2: "  int low = 0, mid = 0, high = a.length - 1;",
  3: "  while (mid <= high) {",
  4: "    if (a[mid] == 0) {",
  5: "      if (low != mid) swap(a[low], a[mid]);",
  6: "      low++; mid++;",
  7: "    } else if (a[mid] == 1) {",
  8: "      mid++;",
  9: "    } else { // a[mid] == 2",
  10: "      if (mid != high) swap(a[mid], a[high]);",
  11: "      high--; // recheck a[mid]",
  12: "    }",
  13: "  }",
  14: "  return a;",
  15: "}",
};

const SAY = {
  start: ({ high }) => ({
    en: `Start with low and mid at index 0 and high at index ${high}. The regions before low, between low and mid, and after high hold 0s, 1s, and 2s.`,
    hinglish: {
      text: `Low aur mid index 0 se, aur high index ${high} se shuru hote hain. Low se pehle 0s, low aur mid ke beech 1s, aur high ke baad 2s rehte hain.`,
      speech: `लो और मिड इंडेक्स 0 से, और हाई इंडेक्स ${high} से शुरू होते हैं। लो से पहले ज़ीरो, लो और मिड के बीच वन, और हाई के बाद टू रहते हैं।`,
    },
  }),
  loop: ({ mid, high, continues }) => ({
    en: continues
      ? `The scan index ${mid} is at or before high index ${high}, so this value still needs classification.`
      : `The scan index ${mid} has passed high index ${high}. Every value is now in its correct region.`,
    hinglish: {
      text: continues
        ? `Scan index ${mid}, high index ${high} tak pahunch gaya hai, isliye is value ko classify karna baaki hai.`
        : `Scan index ${mid}, high index ${high} se aage nikal gaya hai. Ab har value apne sahi region mein hai.`,
      speech: continues
        ? `स्कैन इंडेक्स ${mid}, हाई इंडेक्स ${high} तक पहुँच गया है, इसलिए इस वैल्यू को क्लासिफ़ाई करना बाक़ी है।`
        : `स्कैन इंडेक्स ${mid}, हाई इंडेक्स ${high} से आगे निकल गया है। अब हर वैल्यू अपने सही रीजन में है।`,
    },
  }),
  zero: ({ mid, value }) => ({
    en: `The value at index ${mid} is ${value}, so it belongs in the 0 region before low.`,
    hinglish: {
      text: `Index ${mid} par value ${value} hai, isliye yeh low se pehle wale 0 region mein aayegi.`,
      speech: `इंडेक्स ${mid} पर वैल्यू ${value} है, इसलिए यह लो से पहले वाले ज़ीरो रीजन में आएगी।`,
    },
  }),
  placeZero: ({ low, mid, exchanged }) => ({
    en: exchanged
      ? `Exchange the values at low index ${low} and scan index ${mid} to place the 0.`
      : `Low and scan are both at index ${mid}; the 0 is already in place, so no exchange is needed.`,
    hinglish: {
      text: exchanged
        ? `Zero ko sahi jagah rakhne ke liye low index ${low} aur scan index ${mid} ki values exchange karein.`
        : `Low aur scan dono index ${mid} par hain. Zero pehle se sahi jagah hai, isliye exchange ki zaroorat nahi.`,
      speech: exchanged
        ? `ज़ीरो को सही जगह रखने के लिए लो इंडेक्स ${low} और स्कैन इंडेक्स ${mid} की वैल्यूज़ एक्सचेंज करें।`
        : `लो और स्कैन दोनों इंडेक्स ${mid} पर हैं। ज़ीरो पहले से सही जगह है, इसलिए एक्सचेंज की ज़रूरत नहीं।`,
    },
  }),
  advanceZero: ({ low, mid }) => ({
    en: `Advance low to ${low} and mid to ${mid}. The placed 0 is now in the first region.`,
    hinglish: {
      text: `Low ko ${low} aur mid ko ${mid} par le jaayein. Rakha hua zero ab pehle region mein hai.`,
      speech: `लो को ${low} और मिड को ${mid} पर ले जाएँ। रखा हुआ ज़ीरो अब पहले रीजन में है।`,
    },
  }),
  one: ({ mid, value }) => ({
    en: `The value at index ${mid} is ${value}. It already belongs between the 0 and 2 regions.`,
    hinglish: {
      text: `Index ${mid} par value ${value} hai. Yeh pehle se 0 aur 2 regions ke beech sahi jagah par hai.`,
      speech: `इंडेक्स ${mid} पर वैल्यू ${value} है। यह पहले से ज़ीरो और टू रीजन के बीच सही जगह पर है।`,
    },
  }),
  advanceOne: ({ mid }) => ({
    en: `Advance mid to ${mid}; this 1 is now part of the classified middle region.`,
    hinglish: {
      text: `Mid ko ${mid} par le jaayein. Yeh 1 ab classified middle region ka hissa hai.`,
      speech: `मिड को ${mid} पर ले जाएँ। यह वन अब क्लासिफ़ाइड मिडिल रीजन का हिस्सा है।`,
    },
  }),
  two: ({ mid, high, value }) => ({
    en: `The value at scan index ${mid} is ${value}, so it belongs after high. Exchange it with the value at index ${high}.`,
    hinglish: {
      text: `Scan index ${mid} par value ${value} hai, isliye yeh high ke baad jaayegi. Ise index ${high} ki value se exchange karein.`,
      speech: `स्कैन इंडेक्स ${mid} पर वैल्यू ${value} है, इसलिए यह हाई के बाद जाएगी। इसे इंडेक्स ${high} की वैल्यू से एक्सचेंज करें।`,
    },
  }),
  placeTwo: ({ mid, high, exchanged }) => ({
    en: exchanged
      ? `Exchange the values at scan index ${mid} and high index ${high}.`
      : `Scan and high are both at index ${mid}; the 2 is already in place, so no exchange is needed.`,
    hinglish: {
      text: exchanged
        ? `Scan index ${mid} aur high index ${high} ki values exchange karein.`
        : `Scan aur high dono index ${mid} par hain. Two pehle se sahi jagah hai, isliye exchange ki zaroorat nahi.`,
      speech: exchanged
        ? `स्कैन इंडेक्स ${mid} और हाई इंडेक्स ${high} की वैल्यूज़ एक्सचेंज करें।`
        : `स्कैन और हाई दोनों इंडेक्स ${mid} पर हैं। टू पहले से सही जगह है, इसलिए एक्सचेंज की ज़रूरत नहीं।`,
    },
  }),
  shrinkHigh: ({ high, mid }) => ({
    en: `Move high to ${high}. Keep mid at ${mid} because the value moved into the scan position has not been classified yet.`,
    hinglish: {
      text: `High ko ${high} par le jaayein. Mid ko ${mid} par hi rakhein, kyunki scan position par aayi value abhi classify nahi hui.`,
      speech: `हाई को ${high} पर ले जाएँ। मिड को ${mid} पर ही रखें, क्योंकि स्कैन पोज़िशन पर आई वैल्यू अभी क्लासिफ़ाई नहीं हुई।`,
    },
  }),
  complete: ({ result, exchanges }) => ({
    en: `The array is sorted as [${result.join(", ")}]. One scan classified every value using ${exchanges} exchanges.`,
    hinglish: {
      text: `Array sort hokar [${result.join(", ")}] ban gaya. Ek scan mein har value classify hui aur ${exchanges} exchanges hue.`,
      speech: `ऐरे सॉर्ट होकर [${result.join(", ")}] बन गया। एक स्कैन में हर वैल्यू क्लासिफ़ाई हुई और ${exchanges} एक्सचेंज हुए।`,
    },
  }),
};

/**
 * Sort an array containing only 0, 1, and 2 using the three-pointer algorithm.
 * @param {number[]} input
 */
export function dutchNationalFlagSteps(input) {
  if (!Array.isArray(input) || input.length < 1) throw new Error("Enter at least one number.");
  if (input.length > MAX_ITEMS) throw new Error(`Use ${MAX_ITEMS} numbers or fewer.`);
  if (input.some((value) => !Number.isSafeInteger(value) || value < 0 || value > 2)) {
    throw new Error("Use whole numbers that are only 0, 1, or 2.");
  }

  const array = [...input];
  const steps = [];
  let low = 0;
  let mid = 0;
  let high = array.length - 1;
  let classifications = 0;
  let exchanges = 0;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      array: [...array],
      low,
      mid,
      high,
      classifications,
      exchanges,
      event: "start",
      result: null,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(2, `low = 0, mid = 0, high = ${high}`, SAY.start({ high }));

  while (mid <= high) {
    push(3, `mid (${mid}) <= high (${high})`, SAY.loop({ mid, high, continues: true }), { event: "loop" });
    const value = array[mid];
    classifications++;

    if (value === 0) {
      push(4, `a[${mid}] = ${value}`, SAY.zero({ mid, value }), { event: "classify", category: "zero" });
      const exchanged = low !== mid;
      if (exchanged) {
        [array[low], array[mid]] = [array[mid], array[low]];
        exchanges++;
      }
      push(5, exchanged ? `swap(a[${low}], a[${mid}])` : `a[${mid}] is already at low`,
        SAY.placeZero({ low, mid, exchanged }), {
          event: "place-zero",
          swapIndices: exchanged ? [low, mid] : [],
        });
      low++;
      mid++;
      push(6, `low = ${low}, mid = ${mid}`, SAY.advanceZero({ low, mid }), { event: "advance-zero" });
    } else if (value === 1) {
      push(7, `a[${mid}] = ${value}`, SAY.one({ mid, value }), { event: "classify", category: "one" });
      mid++;
      push(8, `mid = ${mid}`, SAY.advanceOne({ mid }), { event: "advance-one" });
    } else {
      push(9, `a[${mid}] = ${value}`, SAY.two({ mid, high, value }), { event: "classify", category: "two" });
      const exchanged = mid !== high;
      if (exchanged) {
        [array[mid], array[high]] = [array[high], array[mid]];
        exchanges++;
      }
      push(10, exchanged ? `swap(a[${mid}], a[${high}])` : `a[${mid}] is already at high`,
        SAY.placeTwo({ mid, high, exchanged }), {
          event: "place-two",
          swapIndices: exchanged ? [mid, high] : [],
        });
      high--;
      push(11, `high = ${high}`, SAY.shrinkHigh({ high, mid }), { event: "shrink-high" });
    }
  }

  push(3, `mid (${mid}) > high (${high})`, SAY.loop({ mid, high, continues: false }), { event: "loop" });
  const result = [...array];
  push(14, `return [${result.join(", ")}]`, SAY.complete({ result, exchanges }), {
    event: "complete",
    result,
  });
  return steps;
}

/** Parse and validate input for the visualizer. */
export function parseDutchNationalFlagArray(text) {
  return parseNumbers(text, { min: 0, max: 2, maxCount: MAX_ITEMS });
}
