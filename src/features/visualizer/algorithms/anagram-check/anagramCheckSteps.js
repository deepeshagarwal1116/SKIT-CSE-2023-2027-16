// Pure step generator for the Anagram Check visualizer.

export const CODE = {
  1: "const aChars = Array.from(first);",
  2: "const bChars = Array.from(second);",
  3: "if (aChars.length !== bChars.length) return false;",
  4: "const counts = new Map();",
  5: "for (const char of aChars) {",
  6: "  counts.set(char, (counts.get(char) ?? 0) + 1);",
  7: "}",
  8: "for (const char of bChars) {",
  9: "  if ((counts.get(char) ?? 0) === 0) return false;",
  10: "  counts.set(char, counts.get(char) - 1);",
  11: "}",
  12: "return true;",
};

export const INITIAL_STATE = {
  phase: "start",
  index: null,
  currentChar: null,
  action: "none",
  frequencies: [],
  result: null,
};

const SAY = {
  readFirst: ({ length }) => ({
    en: `Read the first string as ${length} Unicode code points, preserving case, spaces and punctuation exactly.`,
    hinglish: {
      text: `Pehli string ko ${length} Unicode code points ke roop mein padhein. Case, spaces aur punctuation bilkul waise hi rakhein.`,
      speech: `पहली स्ट्रिंग को ${length} यूनिकोड कोड पॉइंट्स के रूप में पढ़ें। केस, स्पेसेज़ और पंक्चुएशन बिल्कुल वैसे ही रखें।`,
    },
  }),
  readSecond: ({ length }) => ({
    en: `Read the second string as ${length} Unicode code points using the same exact character rules.`,
    hinglish: {
      text: `Doosri string ko bhi wahi exact character rules ke saath ${length} Unicode code points ke roop mein padhein.`,
      speech: `दूसरी स्ट्रिंग को भी वही एग्ज़ैक्ट कैरेक्टर रूल्स के साथ ${length} यूनिकोड कोड पॉइंट्स के रूप में पढ़ें।`,
    },
  }),
  unequal: ({ firstLength, secondLength }) => ({
    en: `The strings have different lengths (${firstLength} and ${secondLength}), so they cannot have the same character frequencies. Return false immediately.`,
    hinglish: {
      text: `Strings ki lengths alag hain (${firstLength} aur ${secondLength}), isliye unki character frequencies same nahi ho sakti. Turant false return karein.`,
      speech: `स्ट्रिंग्स की लेंथ्स अलग हैं (${firstLength} और ${secondLength}), इसलिए उनकी कैरेक्टर फ़्रीक्वेंसीज़ सेम नहीं हो सकती। तुरंत फॉल्स रिटर्न करें।`,
    },
  }),
  equal: ({ length }) => ({
    en: `Both strings have ${length} code points. Equal length is necessary, so we can compare their frequencies next.`,
    hinglish: {
      text: `Dono strings mein ${length} code points hain. Equal length zaroori hai, ab frequencies compare kar sakte hain.`,
      speech: `दोनों स्ट्रिंग्स में ${length} कोड पॉइंट्स हैं। इक्वल लेंथ ज़रूरी है, अब फ़्रीक्वेंसीज़ कम्पेयर कर सकते हैं।`,
    },
  }),
  createMap: () => ({
    en: "Create an empty frequency map for characters from the first string.",
    hinglish: {
      text: "Pehli string ke characters ke liye ek khaali frequency map banayein.",
      speech: "पहली स्ट्रिंग के कैरेक्टर्स के लिए एक खाली फ़्रीक्वेंसी मैप बनाएँ।",
    },
  }),
  visitFirst: ({ index, char }) => ({
    en: `Process first-string character ${JSON.stringify(char)} at index ${index}; add one to its frequency.`,
    hinglish: {
      text: `Pehli string ke index ${index} par character ${JSON.stringify(char)} process karein; uski frequency mein ek jodein.`,
      speech: `पहली स्ट्रिंग के इंडेक्स ${index} पर कैरेक्टर ${JSON.stringify(char)} प्रोसेस करें; उसकी फ़्रीक्वेंसी में एक जोड़ें।`,
    },
  }),
  increment: ({ char, count }) => ({
    en: `Increase the count for ${JSON.stringify(char)} to ${count}.`,
    hinglish: {
      text: `${JSON.stringify(char)} ka count badhakar ${count} karein.`,
      speech: `${JSON.stringify(char)} का काउंट बढ़ाकर ${count} करें।`,
    },
  }),
  finishFirst: () => ({
    en: "Every character in the first string has been counted. Now use the second string to subtract those frequencies.",
    hinglish: {
      text: `Pehli string ke sabhi characters count ho gaye. Ab doosri string se un frequencies ko ghataayein.`,
      speech: `पहली स्ट्रिंग के सभी कैरेक्टर्स काउंट हो गए। अब दूसरी स्ट्रिंग से उन फ़्रीक्वेंसीज़ को घटाएँ।`,
    },
  }),
  finishSecond: () => ({
    en: "Every character in the second string consumed an available count from the first string, so the frequencies match.",
    hinglish: {
      text: `Doosri string ke har character ne pehli string ka available count consume kiya, isliye frequencies match karti hain.`,
      speech: `दूसरी स्ट्रिंग के हर कैरेक्टर ने पहली स्ट्रिंग का अवेलेबल काउंट कंज़्यूम किया, इसलिए फ़्रीक्वेंसीज़ मैच करती हैं।`,
    },
  }),
  visitSecond: ({ index, char }) => ({
    en: `Process second-string character ${JSON.stringify(char)} at index ${index}; its remaining count must be positive.`,
    hinglish: {
      text: `Doosri string ke index ${index} par character ${JSON.stringify(char)} process karein; uska remaining count positive hona chahiye.`,
      speech: `दूसरी स्ट्रिंग के इंडेक्स ${index} पर कैरेक्टर ${JSON.stringify(char)} प्रोसेस करें; उसका रिमेनिंग काउंट पॉज़िटिव होना चाहिए।`,
    },
  }),
  available: ({ char, count }) => ({
    en: `${JSON.stringify(char)} has ${count} remaining occurrence${count === 1 ? "" : "s"}, so it can be consumed.`,
    hinglish: {
      text: `${JSON.stringify(char)} ke ${count} remaining occurrence${count === 1 ? "" : "s"} hain, isliye ise consume kar sakte hain.`,
      speech: `${JSON.stringify(char)} के ${count} रिमेनिंग ऑकरेंसेज़ हैं, इसलिए इसे कंज़्यूम कर सकते हैं।`,
    },
  }),
  missing: ({ char }) => ({
    en: `There is no remaining occurrence of ${JSON.stringify(char)} in the first string's frequency map. Return false; the frequencies do not match.`,
    hinglish: {
      text: `Pehli string ke frequency map mein ${JSON.stringify(char)} ka koi remaining occurrence nahi hai. False return karein; frequencies match nahi karti.`,
      speech: `पहली स्ट्रिंग के फ़्रीक्वेंसी मैप में ${JSON.stringify(char)} का कोई रिमेनिंग ऑकरेंस नहीं है। फॉल्स रिटर्न करें; फ़्रीक्वेंसीज़ मैच नहीं करतीं।`,
    },
  }),
  decrement: ({ char, count }) => ({
    en: `Decrease the count for ${JSON.stringify(char)} to ${count}.`,
    hinglish: {
      text: `${JSON.stringify(char)} ka count ghatakar ${count} karein.`,
      speech: `${JSON.stringify(char)} का काउंट घटाकर ${count} करें।`,
    },
  }),
  result: () => ({
    en: "All second-string characters used exactly the available counts. The strings are anagrams.",
    hinglish: {
      text: "Doosri string ke sabhi characters ne available counts ko exactly use kiya. Strings anagrams hain.",
      speech: "दूसरी स्ट्रिंग के सभी कैरेक्टर्स ने अवेलेबल काउंट्स को एग्ज़ैक्टली यूज़ किया। स्ट्रिंग्स एनाग्राम्स हैं।",
    },
  }),
};

/**
 * Count exact Unicode code points; case, spaces, punctuation and combining marks matter.
 * @param {string} first
 * @param {string} second
 */
export function anagramCheckSteps(first, second) {
  if (typeof first !== "string" || typeof second !== "string") {
    throw new TypeError("Enter both strings to check.");
  }

  const aChars = Array.from(first);
  const bChars = Array.from(second);
  const counts = new Map();
  const steps = [];
  let result = null;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      phase: "start",
      index: null,
      currentChar: null,
      action: "none",
      frequencies: [...counts.entries()],
      result,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, `first code points = ${JSON.stringify(aChars)}`, SAY.readFirst({ length: aChars.length }));
  push(2, `second code points = ${JSON.stringify(bChars)}`, SAY.readSecond({ length: bChars.length }));

  if (aChars.length !== bChars.length) {
    result = false;
    push(
      3,
      `${aChars.length} !== ${bChars.length}; return false`,
      SAY.unequal({ firstLength: aChars.length, secondLength: bChars.length }),
      { action: "mismatch", result }
    );
    return steps;
  }

  push(
    3,
    `${aChars.length} === ${bChars.length}`,
    SAY.equal({ length: aChars.length })
  );
  push(4, "counts = new Map()", SAY.createMap());

  for (const [index, char] of aChars.entries()) {
    push(
      5,
      `first[${index}] = ${JSON.stringify(char)}`,
      SAY.visitFirst({ index, char }),
      { phase: "first", index, currentChar: char, action: "current" }
    );
    const count = (counts.get(char) ?? 0) + 1;
    counts.set(char, count);
    push(
      6,
      `counts[${JSON.stringify(char)}] = ${count}`,
      SAY.increment({ char, count }),
      { phase: "first", index, currentChar: char, action: "increment" }
    );
  }

  push(7, "finish counting first string", SAY.finishFirst(), { phase: "second" });

  for (const [index, char] of bChars.entries()) {
    const count = counts.get(char) ?? 0;
    push(
      8,
      `second[${index}] = ${JSON.stringify(char)}`,
      SAY.visitSecond({ index, char }),
      { phase: "second", index, currentChar: char, action: "current" }
    );
    if (count === 0) {
      result = false;
      push(
        9,
        `counts[${JSON.stringify(char)}] === 0; return false`,
        SAY.missing({ char }),
        { phase: "second", index, currentChar: char, action: "mismatch", result }
      );
      return steps;
    }

    push(
      9,
      `counts[${JSON.stringify(char)}] = ${count} > 0`,
      SAY.available({ char, count }),
      { phase: "second", index, currentChar: char, action: "check" }
    );
    counts.set(char, count - 1);
    push(
      10,
      `counts[${JSON.stringify(char)}] = ${count - 1}`,
      SAY.decrement({ char, count: count - 1 }),
      { phase: "second", index, currentChar: char, action: "decrement" }
    );
  }

  push(11, "finish checking second string", SAY.finishSecond(), { phase: "second" });
  result = true;
  push(12, "return true", SAY.result(), { phase: "done", action: "result", result });
  return steps;
}
