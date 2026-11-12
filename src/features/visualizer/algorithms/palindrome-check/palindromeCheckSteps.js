// Pure step generator for the Palindrome Check visualizer.

export const CODE = {
  1: "char[] chars = input.toCodePoints();",
  2: "int left = 0, right = chars.length - 1;",
  3: "while (left < right) {",
  4: "  if (chars[left] != chars[right]) return false;",
  5: "  // The pair matches",
  6: "  left++; right--;",
  7: "}",
  8: "return true;",
};

export const INITIAL_STATE = {
  left: 0,
  right: -1,
  comparedLeft: null,
  comparedRight: null,
  comparison: "none",
  matchedIndices: [],
  result: null,
};

const SAY = {
  initialize: ({ length, right }) => ({
    en: `We keep the input exactly as typed and compare Unicode characters case-sensitively. There are ${length} characters; the left pointer starts at 0 and the right pointer starts at ${right}.`,
    hinglish: {
      text: `Input ko bilkul waise hi rakhte hain jaise type kiya gaya hai, aur Unicode characters ko case-sensitive compare karte hain. Total ${length} characters hain; left pointer 0 aur right pointer ${right} se shuru hota hai.`,
      speech: `इनपुट को बिल्कुल वैसे ही रखते हैं जैसे टाइप किया गया है, और यूनिकोड कैरेक्टर्स को केस-सेंसिटिव कम्पेयर करते हैं। कुल ${length} कैरेक्टर्स हैं; लेफ्ट पॉइंटर 0 और राइट पॉइंटर ${right} से शुरू होता है।`,
    },
  }),
  pointers: ({ right }) => ({
    en: `Initialize the left pointer at index 0 and the right pointer at index ${right}.`,
    hinglish: {
      text: `Left pointer ko index 0 aur right pointer ko index ${right} par initialize karein.`,
      speech: `लेफ्ट पॉइंटर को इंडेक्स 0 और राइट पॉइंटर को इंडेक्स ${right} पर इनिशियलाइज़ करें।`,
    },
  }),
  check: ({ left, right }) => ({
    en: `Check the loop condition: left index ${left} is ${left < right ? "before" : "not before"} right index ${right}.`,
    hinglish: {
      text: `Loop condition check karein: left index ${left}, right index ${right} se ${left < right ? "pehle" : "pehle nahi"} hai.`,
      speech: `लूप कंडीशन चेक करें: लेफ्ट इंडेक्स ${left}, राइट इंडेक्स ${right} से ${left < right ? "पहले" : "पहले नहीं"} है।`,
    },
  }),
  compare: ({ left, right, leftChar, rightChar, matches }) => ({
    en: `Compare index ${left} (${JSON.stringify(leftChar)}) with index ${right} (${JSON.stringify(rightChar)}). They ${matches ? "match" : "do not match"}.`,
    hinglish: {
      text: `Index ${left} par ${JSON.stringify(leftChar)} ko index ${right} par ${JSON.stringify(rightChar)} se compare karein. Dono ${matches ? "match karte hain" : "match nahi karte"}.`,
      speech: `इंडेक्स ${left} पर ${JSON.stringify(leftChar)} को इंडेक्स ${right} पर ${JSON.stringify(rightChar)} से कम्पेयर करें। दोनों ${matches ? "मैच करते हैं" : "मैच नहीं करते"}।`,
    },
  }),
  mismatch: ({ leftChar, rightChar }) => ({
    en: `${JSON.stringify(leftChar)} and ${JSON.stringify(rightChar)} differ, so the input is not a palindrome. Stop and return false.`,
    hinglish: {
      text: `${JSON.stringify(leftChar)} aur ${JSON.stringify(rightChar)} alag hain, isliye input palindrome nahi hai. Ruk kar false return karein.`,
      speech: `${JSON.stringify(leftChar)} और ${JSON.stringify(rightChar)} अलग हैं, इसलिए इनपुट पैलिंड्रोम नहीं है। रुककर फॉल्स रिटर्न करें।`,
    },
  }),
  match: ({ leftChar, rightChar }) => ({
    en: `${JSON.stringify(leftChar)} matches ${JSON.stringify(rightChar)}. Record this pair as matched.`,
    hinglish: {
      text: `${JSON.stringify(leftChar)}, ${JSON.stringify(rightChar)} se match karta hai. Is pair ko matched record karein.`,
      speech: `${JSON.stringify(leftChar)}, ${JSON.stringify(rightChar)} से मैच करता है। इस पेयर को मैच्ड रिकॉर्ड करें।`,
    },
  }),
  move: ({ left, right }) => ({
    en: `Move both pointers inward: left becomes ${left} and right becomes ${right}.`,
    hinglish: {
      text: `Dono pointers ko andar le jaayein: left ab ${left} aur right ab ${right} hai.`,
      speech: `दोनों पॉइंटर्स को अंदर ले जाएँ: लेफ्ट अब ${left} और राइट अब ${right} है।`,
    },
  }),
  result: ({ result }) => ({
    en: result
      ? "The pointers met or crossed without finding a mismatch. Every required pair matches, so the input is a palindrome."
      : "A mismatching pair was found, so the input is not a palindrome.",
    hinglish: {
      text: result
        ? "Pointers mismatch ke bina mil gaye ya cross ho gaye. Har zaroori pair match hua, isliye input palindrome hai."
        : "Ek mismatching pair mila, isliye input palindrome nahi hai.",
      speech: result
        ? "पॉइंटर्स बिना मिसमैच के मिल गए या क्रॉस हो गए। हर ज़रूरी पेयर मैच हुआ, इसलिए इनपुट पैलिंड्रोम है।"
        : "एक मिसमैचिंग पेयर मिला, इसलिए इनपुट पैलिंड्रोम नहीं है।",
    },
  }),
};

/**
 * Compare exact Unicode code points; case, whitespace and punctuation are significant.
 * @param {string} input
 */
export function palindromeCheckSteps(input) {
  if (typeof input !== "string") throw new TypeError("Enter text to check.");

  const chars = Array.from(input);
  const steps = [];
  let left = 0;
  let right = chars.length - 1;
  const matchedIndices = [];

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      left,
      right,
      comparedLeft: null,
      comparedRight: null,
      comparison: "none",
      matchedIndices: [...matchedIndices],
      result: null,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(
    1,
    `chars = ${JSON.stringify(chars)}`,
    SAY.initialize({ length: chars.length, right })
  );
  push(2, `left = 0, right = ${right}`, SAY.pointers({ right }));

  while (left < right) {
    push(3, `left (${left}) < right (${right})`, SAY.check({ left, right }));

    const leftChar = chars[left];
    const rightChar = chars[right];
    const matches = leftChar === rightChar;
    const comparisonMessage = matches
      ? `${JSON.stringify(leftChar)} == ${JSON.stringify(rightChar)}`
      : `${JSON.stringify(leftChar)} != ${JSON.stringify(rightChar)}; return false`;
    push(
      4,
      comparisonMessage,
      matches
        ? SAY.compare({ left, right, leftChar, rightChar, matches })
        : SAY.mismatch({ leftChar, rightChar }),
      {
        comparedLeft: left,
        comparedRight: right,
        comparison: matches ? "match" : "mismatch",
        result: matches ? null : false,
      }
    );

    if (!matches) return steps;

    matchedIndices.push(left, right);
    push(
      5,
      `${JSON.stringify(leftChar)} == ${JSON.stringify(rightChar)}; pair matches`,
      SAY.match({ leftChar, rightChar }),
      {
        comparedLeft: left,
        comparedRight: right,
        comparison: "match",
      }
    );

    left++;
    right--;
    push(
      6,
      `left = ${left}, right = ${right}`,
      SAY.move({ left, right }),
      {
        comparedLeft: left - 1,
        comparedRight: right + 1,
        comparison: "match",
      }
    );
  }

  push(
    3,
    `left (${left}) >= right (${right})`,
    SAY.check({ left, right })
  );
  push(8, "return true", SAY.result({ result: true }), { result: true });
  return steps;
}
