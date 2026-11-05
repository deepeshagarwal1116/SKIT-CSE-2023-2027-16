export const CODE = {
  1: "const patternChars = Array.from(pattern), textChars = Array.from(text);",
  2: "const separator = a token absent from both inputs;",
  3: "const combined = [...patternChars, separator, ...textChars];",
  4: "if (pattern.length === 0) return every text boundary;",
  5: "const z = Array(combined.length).fill(0); z[0] = 0;",
  6: "let L = 0, R = 0;",
  7: "for (let i = 1; i < combined.length; i++) {",
  8: "  if (i <= R) z[i] = Math.min(R - i + 1, z[i - L]);",
  9: "  while (i + z[i] < combined.length && combined[z[i]] === combined[i + z[i]]) {",
  10: "    z[i]++;",
  11: "  if (i + z[i] - 1 > R) { L = i; R = i + z[i] - 1; }",
  12: "  if (i >= pattern.length + separator.length && z[i] >= pattern.length) matches.push(i - pattern.length - separator.length);",
  13: "return matches;",
};

export const INITIAL_STATE = {
  phase: "setup",
  action: "setup",
  combined: [],
  separator: [],
  z: [],
  matches: [],
  result: null,
  index: null,
  left: 0,
  right: 0,
  comparedPrefixIndex: null,
  comparedCombinedIndex: null,
  reuseIndex: null,
  previousL: null,
  previousR: null,
};

const label = (value) => {
  if (typeof value !== "string") return "separator";
  const point = value.codePointAt(0);
  return point >= 0x20 && point <= 0x7e
    ? JSON.stringify(value)
    : `U+${point.toString(16).toUpperCase().padStart(4, "0")}`;
};

const speech = (en, hi, hindi) => ({
  en,
  hinglish: { text: hi, speech: hindi },
});

const SAY = {
  input: ({ n, m }) => speech(
    `Read ${n} text and ${m} pattern Unicode code points. Matching is exact and case-sensitive.`,
    `Text mein ${n} aur pattern mein ${m} Unicode code points hain. Matching exact aur case-sensitive hai.`,
    `टेक्स्ट में ${n} और पैटर्न में ${m} यूनिकोड कोड पॉइंट्स हैं। मैचिंग एग्ज़ैक्ट और केस-सेंसिटिव है।`,
  ),
  delimiter: ({ separator, separatorLength, fallback }) => speech(
    fallback
      ? `No single unused Unicode character is available, so use a separator sequence of ${separatorLength} repeated code points. It is longer than either input and cannot occur in them.`
      : `Choose separator ${label(separator)}; it does not occur in either input, so it cannot create a false pattern boundary match.`,
    fallback
      ? `Koi single unused Unicode character nahi mila, isliye ${separatorLength} repeated code points ka separator use karein. Yeh dono inputs se lamba hai aur unmein nahi aa sakta.`
      : `Separator ${label(separator)} choose karein; yeh kisi input mein nahi hai aur false boundary match nahi banayega.`,
    fallback
      ? `कोई सिंगल अनयूज़्ड यूनिकोड कैरेक्टर नहीं मिला, इसलिए ${separatorLength} रिपीटेड कोड पॉइंट्स का सेपरेटर यूज़ करें। यह दोनों इनपुट से लंबा है और उनमें नहीं आ सकता।`
      : `सेपरेटर ${label(separator)} चुनें; यह किसी इनपुट में नहीं है और फ़ॉल्स बाउंडरी मैच नहीं बनाएगा।`,
  ),
  combine: ({ m, separatorLength, n }) => speech(
    `Construct combined sequence S from ${m} pattern characters, ${separatorLength} safe separator character(s), and ${n} text characters.`,
    `${m} pattern characters, ${separatorLength} safe separator characters aur ${n} text characters se combined sequence S banayein.`,
    `${m} पैटर्न कैरेक्टर्स, ${separatorLength} सेफ़ सेपरेटर कैरेक्टर्स और ${n} टेक्स्ट कैरेक्टर्स से कंबाइंड सीक्वेंस S बनाएँ।`,
  ),
  emptyPattern: ({ count }) => speech(
    `The empty pattern matches each text boundary. Return ${count} zero-based positions from 0 through the text length.`,
    `Empty pattern har text boundary par match karta hai. 0 se text length tak ${count} zero-based positions return karein.`,
    `एम्प्टी पैटर्न हर टेक्स्ट बाउंडरी पर मैच करता है। 0 से टेक्स्ट लेंथ तक ${count} ज़ीरो-बेस्ड पोज़िशन्स रिटर्न करें।`,
  ),
  initialize: ({ length }) => speech(
    `Initialize ${length} Z values to zero and use Z[0] = 0. Start the first Z-box with L = 0 and R = 0.`,
    `${length} Z values ko zero karein aur Z[0] = 0 rakhein. Pehla Z-box L = 0 aur R = 0 se shuru hota hai.`,
    `${length} ज़ेड वैल्यूज़ को ज़ीरो करें और Z[0] = 0 रखें। पहला ज़ेड-बॉक्स L = 0 और R = 0 से शुरू होता है।`,
  ),
  outside: ({ i, R }) => speech(
    `Index i = ${i} is outside the current Z-box [L, R] ending at ${R}. Start extending from Z[i] = 0.`,
    `Index i = ${i}, current Z-box [L, R] ke bahar hai, jiska R ${R} hai. Z[i] = 0 se extend karein.`,
    `इंडेक्स i = ${i}, करंट ज़ेड-बॉक्स [L, R] के बाहर है, जिसका R ${R} है। Z[i] = 0 से एक्सटेंड करें।`,
  ),
  reuse: ({ i, source, copied, bound }) => speech(
    `Index ${i} lies inside [L, R]. Reuse Z[${source}] = ${copied}, capped at R - i + 1 = ${bound}; no earlier characters need rechecking.`,
    `Index ${i}, [L, R] ke andar hai. Z[${source}] = ${copied} reuse karein, R - i + 1 = ${bound} par cap karke; pehle ke characters dobara check nahi hote.`,
    `इंडेक्स ${i}, [L, R] के अंदर है। Z[${source}] = ${copied} को R - i + 1 = ${bound} पर कैप करके यूज़ करें; पहले के कैरेक्टर्स दोबारा चेक नहीं होते।`,
  ),
  compare: ({ i, offset, prefix, currentIndex, currentChar }) => speech(
    `Extend at index ${i}, offset ${offset}: compare S[${offset}] ${label(prefix)} with S[${currentIndex}] ${label(currentChar)}.`,
    `Index ${i}, offset ${offset} par S[${offset}] ${label(prefix)} ko S[${currentIndex}] ${label(currentChar)} se compare karein.`,
    `इंडेक्स ${i}, ऑफ़सेट ${offset} पर S[${offset}] ${label(prefix)} को S[${currentIndex}] ${label(currentChar)} से कम्पेयर करें।`,
  ),
  extended: ({ i, value }) => speech(
    `The characters match, so increase Z[${i}] to ${value} and continue the extension.`,
    `Characters match hue, isliye Z[${i}] ko ${value} karein aur extension jaari rakhein.`,
    `कैरेक्टर्स मैच हुए, इसलिए Z[${i}] को ${value} करें और एक्सटेंशन जारी रखें।`,
  ),
  stop: ({ i, value, reason }) => speech(
    reason === "end"
      ? `The combined sequence ends at the extension boundary. Finalize Z[${i}] = ${value}.`
      : `The characters differ, so extension stops. Finalize Z[${i}] = ${value}.`,
    reason === "end"
      ? `Combined sequence extension boundary par khatam hui. Z[${i}] = ${value} finalize karein.`
      : `Characters alag hain, isliye extension rukta hai. Z[${i}] = ${value} finalize karein.`,
    reason === "end"
      ? `कंबाइंड सीक्वेंस एक्सटेंशन बाउंडरी पर ख़त्म हुई। Z[${i}] = ${value} फ़ाइनलाइज़ करें।`
      : `कैरेक्टर्स अलग हैं, इसलिए एक्सटेंशन रुकता है। Z[${i}] = ${value} फ़ाइनलाइज़ करें।`,
  ),
  box: ({ oldL, oldR, L, R }) => speech(
    `This match extends the Z-box from [${oldL}, ${oldR}] to [${L}, ${R}].`,
    `Yeh match Z-box ko [${oldL}, ${oldR}] se [${L}, ${R}] tak extend karta hai.`,
    `यह मैच ज़ेड-बॉक्स को [${oldL}, ${oldR}] से [${L}, ${R}] तक एक्सटेंड करता है।`,
  ),
  noBox: ({ L, R }) => speech(
    `The current match does not extend the right boundary R = ${R}, so the Z-box stays [${L}, ${R}].`,
    `Current match right boundary R = ${R} ko extend nahi karta, isliye Z-box [${L}, ${R}] hi rahega.`,
    `करंट मैच राइट बाउंडरी R = ${R} को एक्सटेंड नहीं करता, इसलिए ज़ेड-बॉक्स [${L}, ${R}] ही रहेगा।`,
  ),
  match: ({ position, z, m }) => speech(
    `This is a text position. Z value ${z} is at least pattern length ${m}, so record zero-based match position ${position}.`,
    `Yeh text position hai. Z value ${z}, pattern length ${m} se kam nahi hai, isliye zero-based match position ${position} record karein.`,
    `यह टेक्स्ट पोज़िशन है। ज़ेड वैल्यू ${z}, पैटर्न लेंथ ${m} से कम नहीं है, इसलिए ज़ीरो-बेस्ड मैच पोज़िशन ${position} रिकॉर्ड करें।`,
  ),
  noMatch: ({ position, z, m }) => speech(
    `Text position ${position} has Z value ${z}, below pattern length ${m}; it is not a match.`,
    `Text position ${position} par Z value ${z}, pattern length ${m} se chhoti hai; yeh match nahi hai.`,
    `टेक्स्ट पोज़िशन ${position} पर ज़ेड वैल्यू ${z}, पैटर्न लेंथ ${m} से छोटी है; यह मैच नहीं है।`,
  ),
  finish: ({ matches }) => speech(
    `The Z scan is complete. All zero-based match positions are [${matches.join(", ")}].`,
    `Z scan poora hua. Sabhi zero-based match positions [${matches.join(", ")}] hain.`,
    `ज़ेड स्कैन पूरा हुआ। सभी ज़ीरो-बेस्ड मैच पोज़िशन्स [${matches.join(", ")}] हैं।`,
  ),
};

function chooseSeparator(patternChars, textChars) {
  const used = new Set([...patternChars, ...textChars]);
  for (let point = 0; point <= 0x10ffff; point += 1) {
    if (point >= 0xd800 && point <= 0xdfff) continue;
    const candidate = String.fromCodePoint(point);
    if (!used.has(candidate)) return { chars: [candidate], fallback: false };
  }

  const codePoint = patternChars[0] ?? textChars[0] ?? "\0";
  return {
    chars: Array.from({ length: Math.max(patternChars.length, textChars.length) + 1 }, () => codePoint),
    fallback: true,
  };
}

/**
 * Build Z values for a Unicode-code-point string using Z[0] = 0.
 * @param {string} value
 * @returns {number[]}
 */
export function computeZArray(value) {
  if (typeof value !== "string") throw new TypeError("Z input must be a string.");
  const chars = Array.from(value);
  const z = Array(chars.length).fill(0);
  let left = 0;
  let right = 0;
  for (let index = 1; index < chars.length; index += 1) {
    if (index <= right) z[index] = Math.min(right - index + 1, z[index - left]);
    while (index + z[index] < chars.length && chars[z[index]] === chars[index + z[index]]) {
      z[index] += 1;
    }
    if (index + z[index] - 1 > right) {
      left = index;
      right = index + z[index] - 1;
    }
  }
  return z;
}

/**
 * Find exact pattern occurrences with the Z-function.
 * An empty pattern matches every boundary, returning positions 0 through text.length.
 * @param {string} text
 * @param {string} pattern
 */
export function zAlgorithmSteps(text, pattern) {
  if (typeof text !== "string" || typeof pattern !== "string") {
    throw new TypeError("Enter both the text and pattern.");
  }

  const textChars = Array.from(text);
  const patternChars = Array.from(pattern);
  const n = textChars.length;
  const m = patternChars.length;
  const { chars: separatorChars, fallback } = chooseSeparator(patternChars, textChars);
  const combined = [...patternChars, ...separatorChars, ...textChars];
  const z = Array(combined.length).fill(0);
  const matches = [];
  const steps = [];
  let result = null;
  let phase = "setup";
  let action = "setup";
  let index = null;
  let left = 0;
  let right = 0;
  let comparedPrefixIndex = null;
  let comparedCombinedIndex = null;
  let reuseIndex = null;
  let previousL = null;
  let previousR = null;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      message,
      narration: en,
      authored,
      phase,
      action,
      combined: [...combined],
      separator: [...separatorChars],
      z: [...z],
      matches: [...matches],
      result: result === null ? null : [...result],
      index,
      left,
      right,
      comparedPrefixIndex,
      comparedCombinedIndex,
      reuseIndex,
      previousL,
      previousR,
      ...extra,
    });
  };

  push(1, `pattern = ${JSON.stringify(patternChars)}, text = ${JSON.stringify(textChars)}`, SAY.input({ n, m }));
  push(2, `separator = ${fallback ? `a safe sequence of ${separatorChars.length} code points` : JSON.stringify(separatorChars)}`,
    SAY.delimiter({ separator: separatorChars[0], separatorLength: separatorChars.length, fallback }));
  push(3, `S = pattern + separator + text (${combined.length} code points)`,
    SAY.combine({ m, separatorLength: separatorChars.length, n }));

  if (m === 0) {
    result = Array.from({ length: n + 1 }, (_, position) => position);
    phase = "done";
    action = "empty-pattern";
    push(4, `return [${result.join(", ")}]`, SAY.emptyPattern({ count: result.length }), {
      matches: [...result],
      result: [...result],
    });
    return steps;
  }

  phase = "z-compute";
  action = "initialize";
  push(5, `z = [${z.join(", ")}], z[0] = 0`, SAY.initialize({ length: z.length }));
  left = 0;
  right = 0;
  push(6, "L = 0, R = 0", SAY.initialize({ length: z.length }));

  for (index = 1; index < combined.length; index += 1) {
    phase = "z-compute";
    comparedPrefixIndex = null;
    comparedCombinedIndex = null;
    reuseIndex = null;
    previousL = null;
    previousR = null;

    if (index <= right) {
      reuseIndex = index - left;
      const reusedValue = z[reuseIndex];
      const bound = right - index + 1;
      z[index] = Math.min(bound, reusedValue);
      action = "reuse";
      push(8, `z[${index}] = min(${reusedValue}, ${bound}) = ${z[index]}`,
        SAY.reuse({ i: index, source: reuseIndex, copied: reusedValue, bound }));
    } else {
      action = "outside-box";
      push(7, `i = ${index} is outside [${left}, ${right}]`, SAY.outside({ i: index, R: right }));
    }

    let reachedEnd = false;
    while (index + z[index] < combined.length) {
      const prefixIndex = z[index];
      const currentIndex = index + z[index];
      comparedPrefixIndex = prefixIndex;
      comparedCombinedIndex = currentIndex;
      const same = combined[prefixIndex] === combined[currentIndex];
      action = same ? "extend-compare" : "stop-mismatch";
      push(9, `S[${prefixIndex}] ${same ? "===" : "!=="} S[${currentIndex}]`,
        same
          ? SAY.compare({
            i: index,
            offset: prefixIndex,
            prefix: combined[prefixIndex],
            currentIndex,
            currentChar: combined[currentIndex],
          })
          : SAY.stop({ i: index, value: z[index], reason: "mismatch" }), {
          comparedPrefixIndex: prefixIndex,
          comparedCombinedIndex: currentIndex,
          comparisonMatched: same,
        });
      if (!same) break;
      z[index] += 1;
      action = "extend";
      push(10, `z[${index}] = ${z[index]}`, SAY.extended({ i: index, value: z[index] }));
    }
    if (index + z[index] >= combined.length) {
      reachedEnd = true;
      action = "stop-end";
      push(9, `extension reached end at ${combined.length}`, SAY.stop({
        i: index,
        value: z[index],
        reason: "end",
      }));
    }

    previousL = left;
    previousR = right;
    if (index + z[index] - 1 > right) {
      left = index;
      right = index + z[index] - 1;
      action = "box-update";
      push(11, `[L, R] = [${left}, ${right}]`, SAY.box({
        oldL: previousL,
        oldR: previousR,
        L: left,
        R: right,
      }));
    } else if (z[index] > 0 || reuseIndex !== null) {
      action = "box-unchanged";
      push(11, `[L, R] remains [${left}, ${right}]`, SAY.noBox({ L: left, R: right }));
    }

    const textStart = m + separatorChars.length;
    if (index >= textStart) {
      const position = index - textStart;
      phase = "matches";
      if (z[index] >= m) {
        matches.push(position);
        action = "match";
        push(12, `z[${index}] = ${z[index]} >= ${m}; matches.push(${position})`,
          SAY.match({ position, z: z[index], m }));
      } else {
        action = "not-match";
        push(12, `z[${index}] = ${z[index]} < ${m}`,
          SAY.noMatch({ position, z: z[index], m }));
      }
    }

    if (reachedEnd) {
      comparedPrefixIndex = null;
      comparedCombinedIndex = null;
    }
  }

  result = [...matches];
  phase = "done";
  action = "result";
  push(13, `return [${matches.join(", ")}]`, SAY.finish({ matches }), { result });
  return steps;
}
