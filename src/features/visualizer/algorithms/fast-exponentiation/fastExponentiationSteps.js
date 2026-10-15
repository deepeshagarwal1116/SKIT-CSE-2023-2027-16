export const CODE = {
  1: "if (n < 0) { x = 1 / x; n = -n; }",
  2: "result = 1;",
  3: "while (n > 0) {",
  4: "  if (n % 2 === 1) result *= x;",
  5: "  x *= x;",
  6: "  n = floor(n / 2);",
  7: "return result;",
};

const SAY = {
  start: ({ base, exponent }) => ({
    en: `Compute ${base} to the power ${exponent} by squaring the base and halving the exponent.`,
    hinglish: {
      text: `${base} ki power ${exponent} ko base square aur exponent half karke calculate karenge.`,
      speech: `${base} की पावर ${exponent} को बेस स्क्वेयर और एक्सपोनेंट हाफ करके कैलकुलेट करेंगे।`,
    },
  }),
  normalize: ({ base }) => ({
    en: `The exponent is negative, so replace the base with its reciprocal, ${base}.`,
    hinglish: {
      text: `Exponent negative hai, isliye base ko uske reciprocal ${base} se replace karenge.`,
      speech: `एक्सपोनेंट नेगेटिव है, इसलिए बेस को उसके रिसिप्रोकल ${base} से रिप्लेस करेंगे।`,
    },
  }),
  initialize: () => ({
    en: "Start the result at one, the multiplicative identity.",
    hinglish: {
      text: "Result ko one se shuru karte hain, jo multiplication ka identity hai.",
      speech: "रिज़ल्ट को वन से शुरू करते हैं, जो मल्टिप्लिकेशन का आइडेंटिटी है।",
    },
  }),
  odd: ({ exponent, result, base }) => ({
    en: `The exponent ${exponent} is odd, so multiply the result by the current base ${base} to get ${result}.`,
    hinglish: {
      text: `Exponent ${exponent} odd hai, isliye result ko current base ${base} se multiply karke ${result} milega.`,
      speech: `एक्सपोनेंट ${exponent} ऑड है, इसलिए रिज़ल्ट को करंट बेस ${base} से मल्टिप्लाई करके ${result} मिलेगा।`,
    },
  }),
  even: ({ exponent }) => ({
    en: `The exponent ${exponent} is even, so the result does not change this round.`,
    hinglish: {
      text: `Exponent ${exponent} even hai, isliye is round mein result change nahi hoga.`,
      speech: `एक्सपोनेंट ${exponent} ईवन है, इसलिए इस राउंड में रिज़ल्ट चेंज नहीं होगा।`,
    },
  }),
  square: ({ base, squared }) => ({
    en: `Square the base: ${base} times ${base} is ${squared}.`,
    hinglish: {
      text: `Base ko square karenge: ${base} times ${base} barabar ${squared}.`,
      speech: `बेस को स्क्वेयर करेंगे: ${base} टाइम्स ${base} बराबर ${squared}।`,
    },
  }),
  halve: ({ exponent, nextExponent }) => ({
    en: `Halve the exponent by flooring ${exponent} divided by 2, giving ${nextExponent}.`,
    hinglish: {
      text: `${exponent} ko 2 se divide karke floor lenge, naya exponent ${nextExponent} hai.`,
      speech: `${exponent} को 2 से डिवाइड करके फ्लोर लेंगे, नया एक्सपोनेंट ${nextExponent} है।`,
    },
  }),
  done: ({ base, exponent, result }) => ({
    en: `${base} to the power ${exponent} is ${result}.`,
    hinglish: {
      text: `${base} ki power ${exponent} barabar ${result} hai.`,
      speech: `${base} की पावर ${exponent} बराबर ${result} है।`,
    },
  }),
};

export function fastExponentiationSteps(inputBase, inputExponent) {
  if (!Number.isSafeInteger(inputBase) || Math.abs(inputBase) > 100) {
    throw new RangeError("Enter an integer base from -100 to 100.");
  }
  if (!Number.isSafeInteger(inputExponent) || Math.abs(inputExponent) > 100) {
    throw new RangeError("Enter an integer exponent from -100 to 100.");
  }
  if (inputBase === 0 && inputExponent < 0) {
    throw new RangeError("Zero cannot have a negative exponent.");
  }

  const originalBase = inputBase;
  const originalExponent = inputExponent;
  let base = inputBase;
  let exponent = inputExponent;
  const steps = [];
  const history = [];
  let result = 1;
  let iteration = 0;

  const push = (line, message, authored, extra = {}) => {
    const column = history.length;
    history.push({ result, base, exponent, iteration });
    steps.push({
      base,
      exponent,
      result,
      iteration,
      history: history.map((entry) => ({ ...entry })),
      column,
      line,
      message,
      narration: authored.en,
      authored,
      ...extra,
    });
  };

  push(1, `Compute ${originalBase} ^ ${originalExponent}`, SAY.start({
    base: originalBase,
    exponent: originalExponent,
  }));

  if (exponent < 0) {
    base = 1 / base;
    exponent = -exponent;
    push(
      1,
      `Use reciprocal base ${base} and positive exponent ${exponent}`,
      SAY.normalize({ base }),
    );
  }

  push(2, "Initialize result = 1", SAY.initialize());

  while (exponent > 0) {
    iteration += 1;

    if (exponent % 2 === 1) {
      result *= base;
      if (!Number.isFinite(result)) {
        throw new RangeError("The result is too large to represent. Use a smaller base or exponent.");
      }
      push(
        4,
        `Odd exponent: result = ${result}`,
        SAY.odd({ exponent, result, base }),
      );
    } else {
      push(4, `Even exponent: keep result = ${result}`, SAY.even({ exponent }));
    }

    base *= base;
    if (!Number.isFinite(base)) {
      throw new RangeError("The intermediate base is too large to represent. Use a smaller base or exponent.");
    }
    push(5, `Square the base: ${base}`, SAY.square({ base: Math.sqrt(base), squared: base }));

    const previousExponent = exponent;
    exponent = Math.floor(exponent / 2);
    push(6, `Halve exponent: ${previousExponent} -> ${exponent}`, SAY.halve({
      exponent: previousExponent,
      nextExponent: exponent,
    }));
  }

  push(7, `return ${result}`, SAY.done({
    base: originalBase,
    exponent: originalExponent,
    result,
  }), { result, finished: true });
  return steps;
}
