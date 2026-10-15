export const CODE = {
  1: "isPrime = [true] * (n + 1);",
  2: "isPrime[0] = false; if (n >= 1) isPrime[1] = false;",
  3: "for (p = 2; p * p <= n; p++) {",
  4: "  if (isPrime[p]) {",
  5: "    for (multiple = p * p; multiple <= n; multiple += p) {",
  6: "      isPrime[multiple] = false;",
  7: "return all i where isPrime[i];",
};

const SAY = {
  start: ({ n }) => ({
    en: `Find every prime number from 2 through ${n}.`,
    hinglish: {
      text: `2 se ${n} tak har prime number dhoondhenge.`,
      speech: `2 से ${n} तक हर प्राइम नंबर ढूँढेंगे।`,
    },
  }),
  initialize: () => ({
    en: "Start by treating every number as a possible prime.",
    hinglish: {
      text: "Shuru mein har number ko possible prime maanenge.",
      speech: "शुरू में हर नंबर को पॉसिबल प्राइम मानेंगे।",
    },
  }),
  excludeSmall: ({ n }) => ({
    en: n < 1
      ? "There are no numbers below 2 in this range."
      : "Zero and one are not prime, so mark them as composite.",
    hinglish: {
      text: n < 1
        ? "Is range mein 2 se chhota koi number nahi hai."
        : "Zero aur one prime nahi hain, isliye inhe composite mark karenge.",
      speech: n < 1
        ? "इस रेंज में 2 से छोटा कोई नंबर नहीं है।"
        : "ज़ीरो और वन प्राइम नहीं हैं, इसलिए इन्हें कंपोज़िट मार्क करेंगे।",
    },
  }),
  check: ({ p }) => ({
    en: `${p} has not been crossed out, so it is prime. We will cross out its multiples.`,
    hinglish: {
      text: `${p} cross out nahi hua, isliye yeh prime hai. Ab iske multiples cross out karenge.`,
      speech: `${p} क्रॉस आउट नहीं हुआ, इसलिए यह प्राइम है। अब इसके मल्टीपल्स क्रॉस आउट करेंगे।`,
    },
  }),
  skip: ({ p }) => ({
    en: `${p} was already crossed out as a multiple, so it is not prime.`,
    hinglish: {
      text: `${p} pehle hi multiple hone ki wajah se cross out hai, isliye prime nahi hai.`,
      speech: `${p} पहले ही मल्टीपल होने की वजह से क्रॉस आउट है, इसलिए प्राइम नहीं है।`,
    },
  }),
  mark: ({ multiple, p }) => ({
    en: `Cross out ${multiple}, a multiple of ${p}.`,
    hinglish: {
      text: `${multiple} ko cross out karenge, kyunki yeh ${p} ka multiple hai.`,
      speech: `${multiple} को क्रॉस आउट करेंगे, क्योंकि यह ${p} का मल्टीपल है।`,
    },
  }),
  done: ({ primes }) => ({
    en: primes.length
      ? `The primes in this range are ${primes.join(", ")}.`
      : "There are no prime numbers in this range.",
    hinglish: {
      text: primes.length
        ? `Is range ke prime numbers hain: ${primes.join(", ")}.`
        : "Is range mein koi prime number nahi hai.",
      speech: primes.length
        ? `इस रेंज के प्राइम नंबर हैं: ${primes.join(", ")}।`
        : "इस रेंज में कोई प्राइम नंबर नहीं है।",
    },
  }),
};

export function sieveSteps(n) {
  if (!Number.isInteger(n) || n < 0 || n > 100) {
    throw new RangeError("Enter an integer n from 0 to 100.");
  }

  const isPrime = Array(n + 1).fill(true);
  const steps = [];
  let currentPrime = null;
  let currentMultiple = null;

  const push = (line, message, authored, extra = {}) => {
    steps.push({
      n,
      isPrime: isPrime.slice(),
      currentPrime,
      currentMultiple,
      line,
      message,
      narration: authored.en,
      authored,
      ...extra,
    });
  };

  push(1, `Initialize candidates from 0 to ${n}`, SAY.start({ n }));
  if (n >= 0) isPrime[0] = false;
  if (n >= 1) isPrime[1] = false;
  push(2, "Mark 0 and 1 as not prime", SAY.excludeSmall({ n }));

  for (let p = 2; p * p <= n; p += 1) {
    currentPrime = p;

    if (!isPrime[p]) {
      push(4, `Skip ${p}; it has already been crossed out`, SAY.skip({ p }));
      continue;
    }

    push(4, `Keep ${p}; it is prime`, SAY.check({ p }));

    for (let multiple = p * p; multiple <= n; multiple += p) {
      currentMultiple = multiple;
      isPrime[multiple] = false;
      push(
        6,
        `Mark ${multiple} as composite`,
        SAY.mark({ multiple, p }),
      );
    }

    currentMultiple = null;
  }

  currentPrime = null;
  const primes = isPrime.flatMap((prime, value) => prime ? [value] : []);
  push(7, `Primes up to ${n}: ${primes.join(", ") || "none"}`, SAY.done({ primes }), { primes });
  return steps;
}
