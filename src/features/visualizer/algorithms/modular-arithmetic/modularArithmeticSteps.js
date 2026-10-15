export const CODE = {
  1: "a = ((a % m) + m) % m;",
  2: "b = ((b % m) + m) % m;",
  3: "raw = a + b;",
  4: "raw = a - b;",
  5: "raw = a * b;",
  6: "result = ((raw % m) + m) % m;",
  7: "base = a; result = 1 % m; exponent = b;",
  8: "if (exponent % 2 === 1) result = (result * base) % m;",
  9: "base = (base * base) % m;",
  10: "exponent = floor(exponent / 2);",
  11: "return result;",
};

const SAY = {
  start: ({ operation, a, b, modulus }) => ({
    en: `Compute ${operation} of ${a} and ${b} modulo ${modulus}.`,
    hinglish: {
      text: `${a} aur ${b} ka ${operation} modulo ${modulus} calculate karenge.`,
      speech: `${a} और ${b} का ${operation} मॉड्यूलो ${modulus} कैलकुलेट करेंगे।`,
    },
  }),
  normalize: ({ value, normalized, modulus, name }) => ({
    en: `Normalize ${name}: ${value} becomes ${normalized}, its residue from 0 to ${modulus - 1}.`,
    hinglish: {
      text: `${name} ko normalize karne par ${value} ka residue ${normalized} milta hai.`,
      speech: `${name} को नॉर्मलाइज़ करने पर ${value} का रेज़िड्यू ${normalized} मिलता है।`,
    },
  }),
  compute: ({ operation, left, right, raw }) => ({
    en: `Apply ${operation}: ${left} ${operation === "add" ? "+" : operation === "subtract" ? "−" : "×"} ${right} = ${raw}.`,
    hinglish: {
      text: `${operation} apply karne par ${left} aur ${right} se ${raw} milta hai.`,
      speech: `${operation} अप्लाई करने पर ${left} और ${right} से ${raw} मिलता है।`,
    },
  }),
  reduce: ({ raw, result, modulus }) => ({
    en: `Reduce ${raw} modulo ${modulus} to get the canonical residue ${result}.`,
    hinglish: {
      text: `${raw} ko ${modulus} se reduce karne par canonical residue ${result} milta hai.`,
      speech: `${raw} को ${modulus} से रिड्यूस करने पर कैनॉनिकल रेज़िड्यू ${result} मिलता है।`,
    },
  }),
  initialize: ({ base, result, exponent, modulus }) => ({
    en: `Start repeated squaring with base ${base}, result ${result}, and exponent ${exponent} modulo ${modulus}.`,
    hinglish: {
      text: `Repeated squaring ko base ${base}, result ${result}, aur exponent ${exponent} se shuru karte hain.`,
      speech: `रिपीटेड स्क्वेरिंग को बेस ${base}, रिज़ल्ट ${result}, और एक्सपोनेंट ${exponent} से शुरू करते हैं।`,
    },
  }),
  bit: ({ exponent, result, base, multiplied }) => ({
    en: multiplied
      ? `Exponent ${exponent} is odd, so include base ${base}: the result becomes ${result} modulo m.`
      : `Exponent ${exponent} is even, so keep the result at ${result} for this round.`,
    hinglish: {
      text: multiplied
        ? `Exponent ${exponent} odd hai, isliye base ${base} ko result mein include karenge.`
        : `Exponent ${exponent} even hai, isliye is round mein result ${result} rahega.`,
      speech: multiplied
        ? `एक्सपोनेंट ${exponent} ऑड है, इसलिए बेस ${base} को रिज़ल्ट में शामिल करेंगे।`
        : `एक्सपोनेंट ${exponent} ईवन है, इसलिए इस राउंड में रिज़ल्ट ${result} रहेगा।`,
    },
  }),
  square: ({ base, squared, modulus }) => ({
    en: `Square ${base} and reduce modulo ${modulus}: ${base} squared gives the next base ${squared}.`,
    hinglish: {
      text: `Base ko square karke ${modulus} se reduce karenge; agla base ${squared} hai.`,
      speech: `बेस को स्क्वेयर करके ${modulus} से रिड्यूस करेंगे; अगला बेस ${squared} है।`,
    },
  }),
  halve: ({ exponent, nextExponent }) => ({
    en: `Halve the exponent: floor(${exponent} / 2) = ${nextExponent}.`,
    hinglish: {
      text: `Exponent ko half karne par ${nextExponent} milta hai.`,
      speech: `एक्सपोनेंट को हाफ करने पर ${nextExponent} मिलता है।`,
    },
  }),
  done: ({ a, b, modulus, operation, result }) => ({
    en: `${operation === "power"
      ? `${a} raised to ${b}`
      : `${a} ${operation === "add" ? "plus" : operation === "subtract" ? "minus" : "times"} ${b}`} modulo ${modulus} is ${result}.`,
    hinglish: {
      text: `Final modular ${operation} ka result ${result} hai.`,
      speech: `फाइनल मॉड्यूलर ${operation} का रिज़ल्ट ${result} है।`,
    },
  }),
};

const OPERATIONS = new Set(["add", "subtract", "multiply", "power"]);

function residue(value, modulus) {
  return ((value % modulus) + modulus) % modulus;
}

export function modularArithmeticSteps(operation, a, b, modulus) {
  if (!OPERATIONS.has(operation)) {
    throw new RangeError("Choose add, subtract, multiply, or power.");
  }
  if (!Number.isSafeInteger(a) || a < -100 || a > 100) {
    throw new RangeError("Enter integer a from -100 to 100.");
  }
  if (!Number.isSafeInteger(b) || b < -100 || b > 100) {
    throw new RangeError("Enter integer b from -100 to 100.");
  }
  if (operation === "power" && b < 0) {
    throw new RangeError("The exponent must be from 0 to 100 for modular exponentiation.");
  }
  if (!Number.isSafeInteger(modulus) || modulus < 1 || modulus > 100) {
    throw new RangeError("The modulus must be a positive integer from 1 to 100; zero and negative moduli are not supported.");
  }

  let left = a;
  let right = b;
  let base = null;
  let exponent = null;
  let result = null;
  let raw = null;
  let iteration = 0;
  const steps = [];
  const history = [];

  const push = (line, message, authored, extra = {}) => {
    const column = history.length;
    history.push({ left, right, base, exponent, result, raw, iteration });
    steps.push({
      operation,
      a,
      b,
      modulus,
      left,
      right,
      base,
      exponent,
      result,
      raw,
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

  push(1, `Start ${operation}: a = ${a}, b = ${b}, modulus = ${modulus}`, SAY.start({
    operation,
    a,
    b,
    modulus,
  }));

  left = residue(a, modulus);
  push(1, `Normalize a: ${a} -> ${left}`, SAY.normalize({
    value: a,
    normalized: left,
    modulus,
    name: "a",
  }));

  if (operation === "power") {
    base = left;
    exponent = b;
    result = 1 % modulus;
    push(7, `Initialize base = ${base}, result = ${result}, exponent = ${exponent}`, SAY.initialize({
      base,
      result,
      exponent,
      modulus,
    }));

    while (exponent > 0) {
      iteration += 1;
      const currentExponent = exponent;
      const multiplied = currentExponent % 2 === 1;
      if (multiplied) result = (result * base) % modulus;
      push(8, multiplied
        ? `Odd exponent: result = ${result}`
        : `Even exponent: keep result = ${result}`, SAY.bit({
        exponent: currentExponent,
        result,
        base,
        multiplied,
      }));

      const previousBase = base;
      base = (base * base) % modulus;
      push(9, `Square base: ${previousBase}² mod ${modulus} = ${base}`, SAY.square({
        base: previousBase,
        squared: base,
        modulus,
      }));

      exponent = Math.floor(currentExponent / 2);
      push(10, `Halve exponent: ${currentExponent} -> ${exponent}`, SAY.halve({
        exponent: currentExponent,
        nextExponent: exponent,
      }));
    }
  } else {
    right = residue(b, modulus);
    push(2, `Normalize b: ${b} -> ${right}`, SAY.normalize({
      value: b,
      normalized: right,
      modulus,
      name: "b",
    }));

    if (operation === "add") raw = left + right;
    if (operation === "subtract") raw = left - right;
    if (operation === "multiply") raw = left * right;
    const line = operation === "add" ? 3 : operation === "subtract" ? 4 : 5;
    push(line, `Compute ${operation}: ${raw}`, SAY.compute({
      operation,
      left,
      right,
      raw,
    }));

    result = residue(raw, modulus);
    push(6, `Reduce ${raw} modulo ${modulus}: ${result}`, SAY.reduce({
      raw,
      result,
      modulus,
    }));
  }

  push(11, `Return ${result}`, SAY.done({
    a,
    b,
    modulus,
    operation,
    result,
  }), { result, finished: true });
  return steps;
}
