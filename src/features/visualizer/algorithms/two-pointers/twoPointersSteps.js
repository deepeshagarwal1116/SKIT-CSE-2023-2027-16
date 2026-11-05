// Pure step generator for the sorted two-sum Two Pointers visualizer.

import { parseNumbers } from "../../kits/parse.js";

const MIN_VALUE = -999;
const MAX_VALUE = 999;
const MIN_TARGET = MIN_VALUE * 2;
const MAX_TARGET = MAX_VALUE * 2;

export const CODE = {
  1: "int left = 0, right = a.length - 1;",
  2: "while (left < right) {",
  3: "  int sum = a[left] + a[right];",
  4: "  if (sum == target) {",
  5: "    return [left, right];",
  6: "  }",
  7: "  if (sum < target) {",
  8: "    left++;",
  9: "  } else {",
  10: "    right--;",
  11: "  }",
  12: "}",
  13: "return no pair;",
};

const SAY = {
  initialize: ({ right, target }) => ({
    en: `The array is sorted in ascending order. Start the left pointer at index 0 and the right pointer at index ${right}; look for two values that add to ${target}.`,
    hinglish: {
      text: `Array ascending order mein sorted hai. Left pointer index 0 aur right pointer index ${right} se shuru karein; aise do values dhoondhein jinka sum ${target} ho.`,
      speech: `ऐरे असेंडिंग ऑर्डर में सॉर्टेड है। लेफ्ट पॉइंटर इंडेक्स 0 और राइट पॉइंटर इंडेक्स ${right} से शुरू करें; ऐसी दो वैल्यूज़ ढूँढें जिनका सम ${target} हो।`,
    },
  }),
  loop: ({ left, right, continues }) => ({
    en: continues
      ? `The left index ${left} is before the right index ${right}, so a pair can still be checked.`
      : `The pointers have met or crossed, so no unchecked pair remains.`,
    hinglish: {
      text: continues
        ? `Left index ${left}, right index ${right} se pehle hai, isliye ek pair abhi check ho sakta hai.`
        : `Pointers mil gaye ya cross ho gaye, isliye ab koi unchecked pair nahi bacha.`,
      speech: continues
        ? `लेफ्ट इंडेक्स ${left}, राइट इंडेक्स ${right} से पहले है, इसलिए एक पेयर अभी चेक हो सकता है।`
        : `पॉइंटर्स मिल गए या क्रॉस हो गए, इसलिए अब कोई अनचेक्ड पेयर नहीं बचा।`,
    },
  }),
  sum: ({ left, right, leftValue, rightValue, sum }) => ({
    en: `Compare the values at index ${left} (${leftValue}) and index ${right} (${rightValue}). Their sum is ${sum}.`,
    hinglish: {
      text: `Index ${left} ki value ${leftValue} aur index ${right} ki value ${rightValue} compare karein. Dono ka sum ${sum} hai.`,
      speech: `इंडेक्स ${left} की वैल्यू ${leftValue} और इंडेक्स ${right} की वैल्यू ${rightValue} कम्पेयर करें। दोनों का सम ${sum} है।`,
    },
  }),
  found: ({ left, right, sum, target }) => ({
    en: `The sum ${sum} equals the target ${target}. The pair is at indices ${left} and ${right}.`,
    hinglish: {
      text: `Sum ${sum}, target ${target} ke barabar hai. Pair indices ${left} aur ${right} par hai.`,
      speech: `सम ${sum}, टारगेट ${target} के बराबर है। पेयर इंडेक्स ${left} और ${right} पर है।`,
    },
  }),
  tooSmall: ({ sum, target, leftValue, next }) => ({
    en: `The sum ${sum} is below ${target}. The array is sorted, so moving the right pointer left cannot increase the sum; move the left pointer past ${leftValue} to index ${next}.`,
    hinglish: {
      text: `Sum ${sum}, ${target} se chhota hai. Sorted array mein right pointer ko left karne se sum nahi badhega; left pointer ko ${leftValue} ke aage index ${next} par le jaayein.`,
      speech: `सम ${sum}, ${target} से छोटा है। सॉर्टेड ऐरे में राइट पॉइंटर को लेफ्ट करने से सम नहीं बढ़ेगा; लेफ्ट पॉइंटर को ${leftValue} के आगे इंडेक्स ${next} पर ले जाएँ।`,
    },
  }),
  tooLarge: ({ sum, target, rightValue, next }) => ({
    en: `The sum ${sum} is above ${target}. The array is sorted, so moving the left pointer right cannot decrease the sum; move the right pointer before ${rightValue} to index ${next}.`,
    hinglish: {
      text: `Sum ${sum}, ${target} se bada hai. Sorted array mein left pointer ko right karne se sum kam nahi hoga; right pointer ko ${rightValue} se pehle index ${next} par le jaayein.`,
      speech: `सम ${sum}, ${target} से बड़ा है। सॉर्टेड ऐरे में लेफ्ट पॉइंटर को राइट करने से सम कम नहीं होगा; राइट पॉइंटर को ${rightValue} से पहले इंडेक्स ${next} पर ले जाएँ।`,
    },
  }),
  moveLeft: ({ left }) => ({
    en: `Move the left pointer one position right to index ${left}.`,
    hinglish: {
      text: `Left pointer ko ek position right, index ${left} par le jaayein.`,
      speech: `लेफ्ट पॉइंटर को एक पोज़िशन राइट, इंडेक्स ${left} पर ले जाएँ।`,
    },
  }),
  moveRight: ({ right }) => ({
    en: `Move the right pointer one position left to index ${right}.`,
    hinglish: {
      text: `Right pointer ko ek position left, index ${right} par le jaayein.`,
      speech: `राइट पॉइंटर को एक पोज़िशन लेफ्ट, इंडेक्स ${right} पर ले जाएँ।`,
    },
  }),
  noPair: ({ target }) => ({
    en: `Every possible pair has been ruled out. No two values add up to ${target}.`,
    hinglish: {
      text: `Har possible pair check ho gaya. Kisi bhi do values ka sum ${target} nahi hai.`,
      speech: `हर पॉसिबल पेयर चेक हो गया। किसी भी दो वैल्यूज़ का सम ${target} नहीं है।`,
    },
  }),
};

/**
 * Trace the two-pointer solution to Two Sum II on a sorted array.
 * @param {number[]} array Sorted ascending integers.
 * @param {number} target Desired pair sum.
 */
export function twoPointersSteps(array, target) {
  if (!Array.isArray(array) || array.length < 2) throw new Error("Enter at least two numbers.");
  if (array.length > 12) throw new Error("Use 12 numbers or fewer.");
  if (array.some((value) => !Number.isSafeInteger(value) || value < MIN_VALUE || value > MAX_VALUE)) {
    throw new Error(`Use whole numbers from ${MIN_VALUE} to ${MAX_VALUE} in the array.`);
  }
  if (array.some((value, index) => index > 0 && value < array[index - 1])) {
    throw new Error("Enter the array in ascending order.");
  }
  if (!Number.isSafeInteger(target) || target < MIN_TARGET || target > MAX_TARGET) {
    throw new Error(`Enter a whole-number target from ${MIN_TARGET} to ${MAX_TARGET}.`);
  }

  const steps = [];
  let left = 0;
  let right = array.length - 1;
  let comparisons = 0;
  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      left,
      right,
      sum: null,
      comparedLeft: null,
      comparedRight: null,
      comparison: "none",
      comparisons,
      pair: null,
      result: null,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, `left = 0, right = ${right}`, SAY.initialize({ right, target }));

  while (left < right) {
    push(2, `left (${left}) < right (${right})`, SAY.loop({ left, right, continues: true }));

    const leftValue = array[left];
    const rightValue = array[right];
    const sum = leftValue + rightValue;
    comparisons++;
    push(
      3,
      `a[${left}] + a[${right}] = ${leftValue} + ${rightValue} = ${sum}`,
      SAY.sum({ left, right, leftValue, rightValue, sum }),
      { sum, comparedLeft: left, comparedRight: right, comparison: "checked" }
    );

    if (sum === target) {
      const pair = { indices: [left, right], values: [leftValue, rightValue] };
      push(4, `${sum} == ${target}`, SAY.found({ left, right, sum, target }), {
        sum,
        comparedLeft: left,
        comparedRight: right,
        comparison: "match",
        pair,
        result: true,
      });
      push(5, `return [${left}, ${right}]`, SAY.found({ left, right, sum, target }), {
        sum,
        comparedLeft: left,
        comparedRight: right,
        comparison: "match",
        pair,
        result: true,
      });
      return steps;
    }

    if (sum < target) {
      push(7, `${sum} < ${target}`, SAY.tooSmall({ sum, target, leftValue, next: left + 1 }), {
        sum,
        comparedLeft: left,
        comparedRight: right,
        comparison: "too-small",
      });
      left++;
      push(8, `left = ${left}`, SAY.moveLeft({ left }));
    } else {
      push(9, `${sum} > ${target}`, SAY.tooLarge({ sum, target, rightValue, next: right - 1 }), {
        sum,
        comparedLeft: left,
        comparedRight: right,
        comparison: "too-large",
      });
      right--;
      push(10, `right = ${right}`, SAY.moveRight({ right }));
    }
  }

  push(2, `left (${left}) >= right (${right})`, SAY.loop({ left, right, continues: false }));
  push(13, `no pair sums to ${target}`, SAY.noPair({ target }), { result: false });
  return steps;
}

/** Parse and validate a sorted integer array for the visualizer. */
export function parseTwoPointersArray(text) {
  const array = parseNumbers(text, { min: MIN_VALUE, max: MAX_VALUE, maxCount: 12, minCount: 2 });
  if (array.some((value, index) => index > 0 && value < array[index - 1])) {
    throw new Error("Enter the array in ascending order.");
  }
  return array;
}
