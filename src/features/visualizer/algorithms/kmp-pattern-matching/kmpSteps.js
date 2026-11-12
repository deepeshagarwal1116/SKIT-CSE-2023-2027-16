export const CODE = {
  1: "const textChars = Array.from(text);",
  2: "const patternChars = Array.from(pattern);",
  3: "if (m === 0) return [0, 1, ..., n];",
  4: "const lps = Array(m).fill(0);",
  5: "for (let i = 1, len = 0; i < m;) {",
  6: "  if (pattern[i] === pattern[len]) {",
  7: "    lps[i++] = ++len;",
  8: "  } else if (len > 0) {",
  9: "    lps[i++] = 0;",
  10: "let i = 0, j = 0;",
  11: "while (i < n) {",
  12: "  if (text[i] === pattern[j]) {",
  13: "    i++; j++;",
  14: "    if (j === m) { matches.push(i - j); j = lps[j - 1]; }",
  15: "  } else if (j > 0) {",
  16: "    j = lps[j - 1];",
  17: "  } else { i++; }",
  18: "return matches;",
};

export const INITIAL_STATE = {
  phase: "setup",
  action: "setup",
  lps: [],
  matches: [],
  result: null,
  i: null,
  j: null,
  len: null,
  comparedTextIndex: null,
  comparedPatternIndex: null,
  comparedPrefixIndex: null,
  prefixIndex: null,
  suffixIndex: null,
  fallbackFrom: null,
  fallbackTo: null,
  matchStart: null,
};

const label = (character) => {
  const point = character.codePointAt(0);
  return point >= 0x20 && point <= 0x7e
    ? JSON.stringify(character)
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
  emptyPattern: ({ count }) => speech(
    `The empty pattern matches every boundary, including both ends. Record ${count} zero-based positions.`,
    `Empty pattern har boundary par match karta hai. ${count} zero-based positions record karein.`,
    `एम्प्टी पैटर्न हर बाउंडरी पर मैच करता है। ${count} ज़ीरो-बेस्ड पोज़िशन्स रिकॉर्ड करें।`,
  ),
  lpsStart: ({ m }) => speech(
    `Start phase A. Initialize ${m} LPS entries to zero; LPS stores the longest proper prefix that is also a suffix.`,
    `Phase A shuru. ${m} LPS entries ko zero karein; LPS longest proper prefix aur suffix ki length store karta hai.`,
    `फेज़ ए शुरू। ${m} एलपीएस एंट्रीज़ को ज़ीरो करें; एलपीएस सबसे लंबे प्रॉपर प्रीफिक्स और सफ़िक्स की लंबाई रखता है।`,
  ),
  firstZero: () => speech(
    "The first LPS value is zero because a one-character prefix has no non-empty proper prefix.",
    "Pehli LPS value zero hai, kyunki ek character ka non-empty proper prefix nahi hota.",
    "पहली एलपीएस वैल्यू ज़ीरो है, क्योंकि एक कैरेक्टर का नॉन-एम्प्टी प्रॉपर प्रीफिक्स नहीं होता।",
  ),
  lpsCompare: ({ i, len, suffix, prefix }) => speech(
    `Compare pattern[${i}] ${label(suffix)} with pattern[${len}] ${label(prefix)} to extend the prefix-suffix match.`,
    `Pattern index ${i} par ${label(suffix)} ko index ${len} par ${label(prefix)} se compare karein.`,
    `पैटर्न इंडेक्स ${i} पर ${label(suffix)} को इंडेक्स ${len} पर ${label(prefix)} से कम्पेयर करें।`,
  ),
  lpsAssign: ({ i, len }) => speech(
    `The characters match. Set lps[${i}] to ${len}; both the matched prefix and suffix now have length ${len}.`,
    `Characters match hue. lps[${i}] ko ${len} set karein; matched prefix aur suffix ki length ab ${len} hai.`,
    `कैरेक्टर्स मैच हुए। lps[${i}] को ${len} सेट करें; मैच्ड प्रीफिक्स और सफ़िक्स की लंबाई अब ${len} है।`,
  ),
  lpsFallback: ({ i, from, to }) => speech(
    `The characters differ. Keep suffix index ${i} and fall back from prefix length ${from} to lps[${from - 1}] = ${to}; do not advance i.`,
    `Characters alag hain. Suffix index ${i} rakhein aur prefix length ${from} se lps[${from - 1}] yani ${to} par fallback karein; i ko advance na karein.`,
    `कैरेक्टर्स अलग हैं। सफ़िक्स इंडेक्स ${i} रखें और प्रीफिक्स लेंथ ${from} से lps[${from - 1}] यानी ${to} पर फॉलबैक करें; i को आगे न बढ़ाएँ।`,
  ),
  lpsZero: ({ i }) => speech(
    `No proper prefix can match at pattern index ${i}, so lps[${i}] remains zero and i advances.`,
    `Pattern index ${i} par proper prefix match nahi hai, isliye lps[${i}] zero rahega aur i aage badhega.`,
    `पैटर्न इंडेक्स ${i} पर प्रॉपर प्रीफिक्स मैच नहीं है, इसलिए lps[${i}] ज़ीरो रहेगा और i आगे बढ़ेगा।`,
  ),
  lpsDone: ({ lps }) => speech(
    `Phase A is complete. The pattern LPS array is [${lps.join(", ")}].`,
    `Phase A poora hua. Pattern ka LPS array [${lps.join(", ")}] hai.`,
    `फेज़ ए पूरा हुआ। पैटर्न का एलपीएस ऐरे [${lps.join(", ")}] है।`,
  ),
  tooLong: ({ m, n }) => speech(
    `The pattern length ${m} exceeds the text length ${n}; no match is possible.`,
    `Pattern length ${m}, text length ${n} se zyada hai; match possible nahi hai.`,
    `पैटर्न लेंथ ${m}, टेक्स्ट लेंथ ${n} से ज़्यादा है; मैच संभव नहीं है।`,
  ),
  searchStart: () => speech(
    "Start phase B with text index i = 0 and pattern index j = 0.",
    "Phase B shuru karein: text index i = 0 aur pattern index j = 0.",
    `फेज़ बी शुरू करें: टेक्स्ट इंडेक्स i = 0 और पैटर्न इंडेक्स j = 0।`,
  ),
  searchCompare: ({ i, j, textChar, patternChar }) => speech(
    `Compare text[${i}] ${label(textChar)} with pattern[${j}] ${label(patternChar)}.`,
    `Text index ${i} par ${label(textChar)} ko pattern index ${j} par ${label(patternChar)} se compare karein.`,
    `टेक्स्ट इंडेक्स ${i} पर ${label(textChar)} को पैटर्न इंडेक्स ${j} पर ${label(patternChar)} से कम्पेयर करें।`,
  ),
  searchMatch: ({ i, j }) => speech(
    `The characters match. Advance both indices from text ${i} and pattern ${j}.`,
    `Characters match hue. Text index ${i} aur pattern index ${j} dono aage badhein.`,
    `कैरेक्टर्स मैच हुए। टेक्स्ट इंडेक्स ${i} और पैटर्न इंडेक्स ${j} दोनों आगे बढ़ेंगे।`,
  ),
  mismatchFallback: ({ i, j, to }) => speech(
    `Mismatch at text index ${i}. Fall back pattern index ${j} to lps[${j - 1}] = ${to}; keep i unchanged to avoid rechecking text.`,
    `Text index ${i} par mismatch. Pattern index ${j} ko lps[${j - 1}] yani ${to} par fallback karein; text ko dobara check na karein.`,
    `टेक्स्ट इंडेक्स ${i} पर मिसमैच। पैटर्न इंडेक्स ${j} को lps[${j - 1}] यानी ${to} पर फॉलबैक करें; टेक्स्ट को दोबारा चेक न करें।`,
  ),
  mismatchAdvance: ({ i }) => speech(
    `Mismatch at pattern index zero. There is no prefix to reuse, so advance text index ${i} by one.`,
    `Pattern index zero par mismatch hai. Reuse karne ke liye prefix nahi hai, isliye text index ${i} ko ek aage badhayein.`,
    `पैटर्न इंडेक्स ज़ीरो पर मिसमैच है। दोबारा उपयोग के लिए प्रीफिक्स नहीं है, इसलिए टेक्स्ट इंडेक्स ${i} को एक आगे बढ़ाएँ।`,
  ),
  found: ({ start }) => speech(
    `All pattern characters matched. Record the zero-based start position ${start}.`,
    `Pattern ke sabhi characters match hue. Zero-based start position ${start} record karein.`,
    `पैटर्न के सभी कैरेक्टर्स मैच हुए। ज़ीरो-बेस्ड स्टार्ट पोज़िशन ${start} रिकॉर्ड करें।`,
  ),
  matchFallback: ({ start, from, to }) => speech(
    `Continue after the match at ${start}. Set j to lps[${from - 1}] = ${to}, preserving any overlapping match.`,
    `Position ${start} ke match ke baad continue karein. j ko lps[${from - 1}] yani ${to} karein, taaki overlapping match mil sake.`,
    `पोज़िशन ${start} के मैच के बाद जारी रखें। j को lps[${from - 1}] यानी ${to} करें, ताकि ओवरलैपिंग मैच मिल सके।`,
  ),
  finish: ({ matches }) => speech(
    `Phase B is complete. All zero-based match positions are [${matches.join(", ")}].`,
    `Phase B poora hua. Sabhi zero-based match positions [${matches.join(", ")}] hain.`,
    `फेज़ बी पूरा हुआ। सभी ज़ीरो-बेस्ड मैच पोज़िशन्स [${matches.join(", ")}] हैं।`,
  ),
};

/**
 * Build the LPS table and search the text in linear time.
 * An empty pattern matches every boundary, returning positions 0 through text.length.
 * @param {string} text
 * @param {string} pattern
 */
export function kmpSteps(text, pattern) {
  if (typeof text !== "string" || typeof pattern !== "string") {
    throw new TypeError("Enter both the text and pattern.");
  }

  const textChars = Array.from(text);
  const patternChars = Array.from(pattern);
  const n = textChars.length;
  const m = patternChars.length;
  const steps = [];
  const lps = Array(m).fill(0);
  const matches = [];
  let result = null;
  let phase = "setup";
  let action = "setup";
  let i = null;
  let j = null;
  let len = null;
  let comparedTextIndex = null;
  let comparedPatternIndex = null;
  let comparedPrefixIndex = null;
  let prefixIndex = null;
  let suffixIndex = null;
  let fallbackFrom = null;
  let fallbackTo = null;
  let matchStart = null;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      message,
      narration: en,
      authored,
      phase,
      action,
      lps: [...lps],
      matches: [...matches],
      result: result === null ? null : [...result],
      i,
      j,
      len,
      comparedTextIndex,
      comparedPatternIndex,
      comparedPrefixIndex,
      prefixIndex,
      suffixIndex,
      fallbackFrom,
      fallbackTo,
      matchStart,
      ...extra,
    });
  };

  push(1, `text = ${JSON.stringify(textChars)}`, SAY.input({ n, m }));
  push(2, `pattern = ${JSON.stringify(patternChars)}`, SAY.input({ n, m }));

  if (m === 0) {
    result = Array.from({ length: n + 1 }, (_, index) => index);
    phase = "done";
    action = "empty-pattern";
    push(3, `return [${result.join(", ")}]`, SAY.emptyPattern({ count: result.length }), {
      matches: [...result],
      result: [...result],
    });
    return steps;
  }

  phase = "lps";
  action = "initialize";
  push(4, `lps = [${lps.join(", ")}]`, SAY.lpsStart({ m }), {
    prefixIndex: 0,
    suffixIndex: 0,
  });
  action = "assign-zero";
  push(4, "lps[0] = 0", SAY.firstZero(), { lpsIndex: 0 });

  len = 0;
  i = 1;
  while (i < m) {
    phase = "lps";
    action = "compare";
    comparedPatternIndex = i;
    comparedPrefixIndex = len;
    prefixIndex = len;
    suffixIndex = i;
    fallbackFrom = null;
    fallbackTo = null;
    push(6, `pattern[${i}] === pattern[${len}]`, SAY.lpsCompare({
      i,
      len,
      suffix: patternChars[i],
      prefix: patternChars[len],
    }));

    if (patternChars[i] === patternChars[len]) {
      len += 1;
      lps[i] = len;
      action = "assign";
      push(7, `lps[${i}] = ${len}`, SAY.lpsAssign({ i, len }), {
        lpsIndex: i,
        prefixIndex: len,
      });
      i += 1;
    } else if (len > 0) {
      const previousLen = len;
      len = lps[len - 1];
      action = "fallback";
      fallbackFrom = previousLen;
      fallbackTo = len;
      comparedPrefixIndex = previousLen - 1;
      push(8, `len = lps[${previousLen - 1}] = ${len}`, SAY.lpsFallback({
        i,
        from: previousLen,
        to: len,
      }), {
        comparedPatternIndex: i,
        prefixIndex: len,
        suffixIndex: i,
      });
    } else {
      lps[i] = 0;
      action = "assign-zero";
      push(9, `lps[${i}] = 0`, SAY.lpsZero({ i }), { lpsIndex: i });
      i += 1;
    }
  }

  phase = "lps";
  action = "complete";
  push(5, `lps = [${lps.join(", ")}]`, SAY.lpsDone({ lps }));

  if (m > n) {
    result = [];
    phase = "done";
    action = "no-match";
    push(18, "return []", SAY.tooLong({ m, n }), { result: [] });
    return steps;
  }

  phase = "search";
  action = "initialize";
  i = 0;
  j = 0;
  push(10, "i = 0, j = 0", SAY.searchStart());

  while (i < n) {
    phase = "search";
    action = "compare";
    comparedTextIndex = i;
    comparedPatternIndex = j;
    fallbackFrom = null;
    fallbackTo = null;
    matchStart = null;
    push(12, `text[${i}] === pattern[${j}]`, SAY.searchCompare({
      i,
      j,
      textChar: textChars[i],
      patternChar: patternChars[j],
    }));

    if (textChars[i] === patternChars[j]) {
      const matchedTextIndex = i;
      const matchedPatternIndex = j;
      i += 1;
      j += 1;
      action = "match-character";
      push(13, `i = ${i}, j = ${j}`, SAY.searchMatch({
        i: matchedTextIndex,
        j: matchedPatternIndex,
      }), {
        comparedTextIndex: matchedTextIndex,
        comparedPatternIndex: matchedPatternIndex,
      });

      if (j === m) {
        matchStart = i - j;
        matches.push(matchStart);
        phase = "search";
        action = "match";
        push(14, `matches.push(${matchStart})`, SAY.found({ start: matchStart }), {
          comparedTextIndex: i - 1,
          comparedPatternIndex: m - 1,
        });

        const previousJ = j;
        j = lps[j - 1];
        action = "match-fallback";
        fallbackFrom = previousJ;
        fallbackTo = j;
        push(14, `j = lps[${previousJ - 1}] = ${j}`, SAY.matchFallback({
          start: matchStart,
          from: previousJ,
          to: j,
        }), {
          comparedTextIndex: i - 1,
          comparedPatternIndex: m - 1,
        });
      }
    } else if (j > 0) {
      const previousJ = j;
      j = lps[j - 1];
      action = "fallback";
      fallbackFrom = previousJ;
      fallbackTo = j;
      push(16, `j = lps[${previousJ - 1}] = ${j}`, SAY.mismatchFallback({
        i,
        j: previousJ,
        to: j,
      }));
    } else {
      action = "advance-text";
      push(17, `i = ${i + 1}`, SAY.mismatchAdvance({ i }));
      i += 1;
    }
  }

  result = [...matches];
  phase = "done";
  action = "result";
  push(18, `return [${matches.join(", ")}]`, SAY.finish({ matches }), { result });
  return steps;
}
