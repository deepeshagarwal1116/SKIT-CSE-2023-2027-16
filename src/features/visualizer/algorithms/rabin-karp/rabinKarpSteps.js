// Rabin-Karp uses code-point values, base 257 and modulus 1,000,000,007.
// Intermediate products stay below Number.MAX_SAFE_INTEGER for Unicode code points.
export const HASH_BASE = 257;
export const HASH_MODULUS = 1_000_000_007;

export const INITIAL_STATE = {
  windowStart: null,
  windowHash: 0,
  patternHash: 0,
  high: null,
  phase: "setup",
  currentTextIndex: null,
  currentPatternIndex: null,
  verifyIndex: null,
  collision: false,
  matches: [],
  result: null,
};

export const CODE = {
  1: "const textChars = Array.from(text);",
  2: "const patternChars = Array.from(pattern);",
  3: "if (patternChars.length === 0) return every boundary;",
  4: "if (patternChars.length > textChars.length) return [];",
  5: `const base = ${HASH_BASE}, modulus = ${HASH_MODULUS};`,
  6: "const high = base multiplied modulo modulus m - 1 times;",
  7: "patternHash = (patternHash * base + codePoint + 1) % modulus;",
  8: "windowHash = (windowHash * base + codePoint + 1) % modulus;",
  9: "for (let start = 0; start <= n - m; start++) {",
  10: "  if (windowHash === patternHash) {",
  11: "    if (text[start + j] !== pattern[j]) collision = true;",
  12: "    if (all characters match) matches.push(start);",
  13: "  }",
  14: "  const shifted = ((windowHash - outgoing * high) % modulus + modulus) % modulus; windowHash = (shifted * base + incoming) % modulus;",
  15: "}",
  16: "return matches;",
};

const SAY = {
  read: ({ textLength, patternLength }) => ({
    en: `Read the text as ${textLength} Unicode code points and the pattern as ${patternLength}. Matching is exact and case-sensitive; spaces and punctuation are included.`,
    hinglish: {
      text: `Text mein ${textLength} aur pattern mein ${patternLength} Unicode code points hain. Matching exact aur case-sensitive hai; spaces aur punctuation bhi include hote hain.`,
      speech: `टेक्स्ट में ${textLength} और पैटर्न में ${patternLength} यूनिकोड कोड पॉइंट्स हैं। मैचिंग एग्ज़ैक्ट और केस-सेंसिटिव है; स्पेसेज़ और पंक्चुएशन भी शामिल हैं।`,
    },
  }),
  emptyPattern: ({ count }) => ({
    en: `An empty pattern matches at every boundary, including before the first and after the last text character. Record ${count} zero-based positions.`,
    hinglish: {
      text: `Empty pattern har boundary par match karta hai, pehle aur aakhri character ke baahar bhi. ${count} zero-based positions record karein.`,
      speech: `एम्प्टी पैटर्न हर बाउंडरी पर मैच करता है, पहले और आख़िरी कैरेक्टर के बाहर भी। ${count} ज़ीरो-बेस्ड पोज़िशन्स रिकॉर्ड करें।`,
    },
  }),
  tooLong: ({ patternLength, textLength }) => ({
    en: `The pattern length ${patternLength} exceeds the text length ${textLength}, so there are no possible windows.`,
    hinglish: {
      text: `Pattern ki length ${patternLength}, text ki length ${textLength} se zyada hai, isliye koi possible window nahi hai.`,
      speech: `पैटर्न की लेंथ ${patternLength}, टेक्स्ट की लेंथ ${textLength} से ज़्यादा है, इसलिए कोई पॉसिबल विंडो नहीं है।`,
    },
  }),
  params: ({ base, modulus }) => ({
    en: `Use polynomial rolling hash base ${base} and modulus ${modulus}. Each code point contributes its value plus one.`,
    hinglish: {
      text: `Polynomial rolling hash ke liye base ${base} aur modulus ${modulus} use karein. Har code point apni value plus one contribute karta hai.`,
      speech: `पॉलिनॉमियल रोलिंग हैश के लिए बेस ${base} और मॉड्यूलस ${modulus} यूज़ करें। हर कोड पॉइंट अपनी वैल्यू प्लस वन कॉन्ट्रिब्यूट करता है।`,
    },
  }),
  initialHash: ({ kind, char, index, hash }) => ({
    en: `${kind} character ${characterLabel(char)} at index ${index} contributes to the hash, now ${hash}.`,
    hinglish: {
      text: `${kind} ka index ${index} par character ${characterLabel(char)} hash mein contribute karta hai; ab hash ${hash} hai.`,
      speech: `${kind} का इंडेक्स ${index} पर कैरेक्टर ${characterLabel(char)} हैश में कॉन्ट्रिब्यूट करता है; अब हैश ${hash} है।`,
    },
  }),
  high: ({ value }) => ({
    en: `The outgoing-character multiplier is base to the power m minus one modulo the modulus: ${value}.`,
    hinglish: {
      text: `Outgoing character ka multiplier base ki power m minus one modulo modulus hai: ${value}.`,
      speech: `आउटगोइंग कैरेक्टर का मल्टिप्लायर बेस की पावर एम माइनस वन मॉड्यूलो मॉड्यूलस है: ${value}।`,
    },
  }),
  compareHash: ({ start, windowHash, patternHash }) => ({
    en: `At zero-based start ${start}, compare window hash ${windowHash} with pattern hash ${patternHash}.`,
    hinglish: {
      text: `Zero-based start ${start} par window hash ${windowHash} ko pattern hash ${patternHash} se compare karein.`,
      speech: `ज़ीरो-बेस्ड स्टार्ट ${start} पर विंडो हैश ${windowHash} को पैटर्न हैश ${patternHash} से कम्पेयर करें।`,
    },
  }),
  noHash: () => ({
    en: "The hashes differ, so this window cannot match. Move the window one position right.",
    hinglish: {
      text: "Hashes alag hain, isliye yeh window match nahi ho sakti. Window ko ek position right le jaayein.",
      speech: "हैशेज़ अलग हैं, इसलिए यह विंडो मैच नहीं हो सकती। विंडो को एक पोज़िशन राइट ले जाएँ।",
    },
  }),
  verify: ({ start, index, textChar, patternChar, matches }) => ({
    en: `Verify offset ${index} at window ${start}: text character ${characterLabel(textChar)} ${matches ? "matches" : "does not match"} pattern character ${characterLabel(patternChar)}.`,
    hinglish: {
      text: `Window ${start} ke offset ${index} par text character ${characterLabel(textChar)}, pattern character ${characterLabel(patternChar)} se ${matches ? "match karta hai" : "match nahi karta"}.`,
      speech: `विंडो ${start} के ऑफ़सेट ${index} पर टेक्स्ट कैरेक्टर ${characterLabel(textChar)}, पैटर्न कैरेक्टर ${characterLabel(patternChar)} से ${matches ? "मैच करता है" : "मैच नहीं करता"}।`,
    },
  }),
  collision: ({ start }) => ({
    en: `The hashes matched at start ${start}, but character verification found a difference. This is a hash collision, not a match.`,
    hinglish: {
      text: `Start ${start} par hashes match hue, lekin character verification mein difference mila. Yeh hash collision hai, match nahi.`,
      speech: `स्टार्ट ${start} पर हैशेज़ मैच हुए, लेकिन कैरेक्टर वेरिफ़िकेशन में डिफ़रेंस मिला। यह हैश कोलिज़न है, मैच नहीं।`,
    },
  }),
  match: ({ start }) => ({
    en: `Every pattern character matches the window. Record zero-based match position ${start}.`,
    hinglish: {
      text: `Pattern ke sabhi characters window se match karte hain. Zero-based match position ${start} record karein.`,
      speech: `पैटर्न के सभी कैरेक्टर्स विंडो से मैच करते हैं। ज़ीरो-बेस्ड मैच पोज़िशन ${start} रिकॉर्ड करें।`,
    },
  }),
  roll: ({ start, outgoing, incoming, hash }) => ({
    en: `Slide to start ${start}: remove outgoing character ${characterLabel(outgoing)}, add incoming character ${characterLabel(incoming)}, and compute the new hash ${hash}.`,
    hinglish: {
      text: `Start ${start} par slide karein: outgoing character ${characterLabel(outgoing)} hataayein, incoming ${characterLabel(incoming)} jodein, aur naya hash ${hash} calculate karein.`,
      speech: `स्टार्ट ${start} पर स्लाइड करें: आउटगोइंग कैरेक्टर ${characterLabel(outgoing)} हटाएँ, इनकमिंग ${characterLabel(incoming)} जोड़ें, और नया हैश ${hash} कैलकुलेट करें।`,
    },
  }),
  finish: ({ matches }) => ({
    en: matches.length
      ? `Search complete. All verified zero-based match positions are ${matches.join(", ")}.`
      : "Search complete. No verified pattern occurrence was found.",
    hinglish: {
      text: matches.length
        ? `Search poori hui. Verified zero-based match positions hain: ${matches.join(", ")}.`
        : "Search poori hui. Pattern ka koi verified occurrence nahi mila.",
      speech: matches.length
        ? `सर्च पूरी हुई। वेरिफ़ाइड ज़ीरो-बेस्ड मैच पोज़िशन्स हैं: ${matches.join(", ")}।`
        : "सर्च पूरी हुई। पैटर्न का कोई वेरिफ़ाइड ऑकरेंस नहीं मिला।",
    },
  }),
};

const normalizeHash = (value, modulus) => ((value % modulus) + modulus) % modulus;
const codeValue = (char) => char.codePointAt(0) + 1;
const characterLabel = (char) => {
  const codePoint = char.codePointAt(0);
  return codePoint >= 0x20 && codePoint <= 0x7e
    ? JSON.stringify(char)
    : `U+${codePoint.toString(16).toUpperCase().padStart(4, "0")}`;
};

function polynomialHash(chars, base, modulus) {
  let hash = 0;
  for (const char of chars) hash = (hash * base + codeValue(char)) % modulus;
  return hash;
}

/**
 * Find exact pattern occurrences with Rabin-Karp. Optional hash parameters are useful
 * for demonstrating collisions; defaults are fixed for the visualizer.
 * @param {string} text
 * @param {string} pattern
 * @param {{base?: number, modulus?: number}} [options]
 */
export function rabinKarpSteps(text, pattern, options = {}) {
  if (typeof text !== "string" || typeof pattern !== "string") {
    throw new TypeError("Enter both the text and pattern.");
  }

  const base = options.base ?? HASH_BASE;
  const modulus = options.modulus ?? HASH_MODULUS;
  if (!Number.isSafeInteger(base) || base < 1 || base > HASH_BASE ||
      !Number.isSafeInteger(modulus) || modulus < 2 || modulus > HASH_MODULUS) {
    throw new RangeError(`Hash base must be between 1 and ${HASH_BASE}, and modulus between 2 and ${HASH_MODULUS}.`);
  }

  const textChars = Array.from(text);
  const patternChars = Array.from(pattern);
  const n = textChars.length;
  const m = patternChars.length;
  const steps = [];
  const matches = [];
  let windowHash = 0;
  let patternHash = 0;
  let result = null;
  let windowStart = null;
  let verifyIndex = null;
  let collision = false;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      message,
      narration: en,
      authored,
      windowStart,
      windowHash,
      patternHash,
      high: null,
      phase: "setup",
      currentTextIndex: null,
      currentPatternIndex: null,
      verifyIndex,
      collision,
      matches: [...matches],
      result,
      ...extra,
    });
  };

  push(1, `text = ${JSON.stringify(textChars)}`, SAY.read({ textLength: n, patternLength: m }));
  push(2, `pattern = ${JSON.stringify(patternChars)}`, SAY.read({ textLength: n, patternLength: m }));
  if (m === 0) {
    result = Array.from({ length: n + 1 }, (_, index) => index);
    push(3, `empty pattern matches boundaries 0 through ${n}`, SAY.emptyPattern({ count: n + 1 }), {
      phase: "done",
      action: "result",
      matches: [...result],
      result: [...result],
    });
    return steps;
  }

  push(5, `base = ${base}, modulus = ${modulus}`, SAY.params({ base, modulus }));

  if (m > n) {
    result = [];
    push(4, `${m} > ${n}; return []`, SAY.tooLong({ patternLength: m, textLength: n }), {
      phase: "done",
      action: "result",
      result: [],
    });
    return steps;
  }

  let high = 1;
  for (let index = 1; index < m; index++) high = (high * base) % modulus;
  push(6, `high = ${high}`, SAY.high({ value: high }), { high });

  for (const [index, char] of patternChars.entries()) {
    patternHash = (patternHash * base + codeValue(char)) % modulus;
    push(
      7,
      `patternHash = ${patternHash}`,
      SAY.initialHash({ kind: "Pattern", char, index, hash: patternHash }),
      { phase: "hash-pattern", currentPatternIndex: index }
    );
  }

  for (let index = 0; index < m; index++) {
    const char = textChars[index];
    windowHash = (windowHash * base + codeValue(char)) % modulus;
    push(
      8,
      `windowHash = ${windowHash}`,
      SAY.initialHash({ kind: "Text window", char, index, hash: windowHash }),
      { phase: "hash-window", currentTextIndex: index }
    );
  }

  const lastStart = n - m;
  for (let start = 0; start <= lastStart; start++) {
    windowStart = start;
    collision = false;
    push(
      9,
      `window starts at ${start}`,
      SAY.compareHash({ start, windowHash, patternHash }),
      { phase: "window" }
    );
    push(
      10,
      `${windowHash} ${windowHash === patternHash ? "===" : "!=="} ${patternHash}`,
      windowHash === patternHash
        ? SAY.compareHash({ start, windowHash, patternHash })
        : SAY.noHash(),
      { phase: "hash-check", action: windowHash === patternHash ? "hash-match" : "hash-miss" }
    );

    if (windowHash === patternHash) {
      let verified = true;
      for (let offset = 0; offset < m; offset++) {
        verifyIndex = offset;
        const textChar = textChars[start + offset];
        const patternChar = patternChars[offset];
        const same = textChar === patternChar;
        push(
          11,
          `text[${start + offset}] ${same ? "===" : "!=="} pattern[${offset}]`,
          SAY.verify({ start, index: offset, textChar, patternChar, matches: same }),
          {
            phase: "verify",
            currentTextIndex: start + offset,
            currentPatternIndex: offset,
            action: same ? "verify-match" : "verify-mismatch",
          }
        );
        if (!same) {
          verified = false;
          collision = true;
          push(11, `collision at start ${start}`, SAY.collision({ start }), {
            phase: "collision",
            action: "collision",
            currentTextIndex: start + offset,
            currentPatternIndex: offset,
          });
          break;
        }
      }

      if (verified) {
        matches.push(start);
        push(12, `matches.push(${start})`, SAY.match({ start }), { phase: "match", action: "match" });
      }
    }

    if (start < lastStart) {
      const outgoing = textChars[start];
      const incoming = textChars[start + m];
      const shiftedHash = normalizeHash(windowHash - codeValue(outgoing) * high, modulus);
      windowHash = (shiftedHash * base + codeValue(incoming)) % modulus;
      verifyIndex = null;
      push(
        14,
        `windowHash = ${windowHash}`,
        SAY.roll({ start: start + 1, outgoing, incoming, hash: windowHash }),
        {
          phase: "roll",
          action: "roll",
          windowStart: start + 1,
          currentTextIndex: start + m,
          currentPatternIndex: null,
        }
      );
    }
  }

  result = [...matches];
  push(16, `return [${matches.join(", ")}]`, SAY.finish({ matches }), {
    phase: "done",
    action: "result",
    windowStart: null,
    currentTextIndex: null,
    currentPatternIndex: null,
    verifyIndex: null,
    collision: false,
    result,
  });
  return steps;
}

/** Direct hash helper for tests and explanations. */
export function hashCodePoints(value, base = HASH_BASE, modulus = HASH_MODULUS) {
  if (typeof value !== "string") throw new TypeError("Hash input must be a string.");
  if (!Number.isSafeInteger(base) || base < 1 || base > HASH_BASE ||
      !Number.isSafeInteger(modulus) || modulus < 2 || modulus > HASH_MODULUS) {
    throw new RangeError(`Hash base must be between 1 and ${HASH_BASE}, and modulus between 2 and ${HASH_MODULUS}.`);
  }
  return polynomialHash(Array.from(value), base, modulus);
}
