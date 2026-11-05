export const CODE = {
  1: "const chars = Array.from(input);",
  2: "const transformed = [START, SEP, char0, SEP, ..., charN, SEP, END];",
  3: "const radius = Array(transformed.length).fill(0);",
  4: "let center = 0, right = 0;",
  5: "for (let i = 1; i < transformed.length - 1; i++) {",
  6: "  if (i < right) radius[i] = min(right - i, radius[2 * center - i]);",
  7: "  while (transformed[i + radius[i] + 1] === transformed[i - radius[i] - 1]) {",
  8: "    radius[i]++;",
  9: "  if (i + radius[i] > right) { center = i; right = i + radius[i]; }",
  10: "  start = floor((i - radius[i]) / 2);",
  11: "  if (radius[i] > maxRadius || (tie && start < bestStart)) update best;",
  12: "return { substring, startIndex, endIndex, radius };",
};

export const INITIAL_STATE = {
  phase: "scan",
  action: "setup",
  transformed: [],
  radii: [],
  center: 0,
  right: 0,
  bestCenter: 0,
  bestRadius: 0,
  bestStart: 0,
  bestEnd: -1,
  index: null,
  mirror: null,
  comparedLeft: null,
  comparedRight: null,
  result: null,
};

const label = (value) => {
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
  read: ({ length }) => speech(
    `Read ${length} Unicode code points without changing the input. Characters are compared exactly and case-sensitively.`,
    `${length} Unicode code points ko bina input badle read karein. Characters exact aur case-sensitive compare hote hain.`,
    `${length} यूनिकोड कोड पॉइंट्स को बिना इनपुट बदले पढ़ें। कैरेक्टर्स एग्ज़ैक्ट और केस-सेंसिटिव कम्पेयर होते हैं।`,
  ),
  transform: () => speech(
    `Build a transformed sequence with a unique left guard, separators between characters, and a unique right guard. This lets one radius handle odd and even palindromes.`,
    `Unique left guard, har character ke beech separator aur unique right guard wali transformed sequence banayein. Ek radius odd aur even dono palindromes handle karta hai.`,
    `यूनिक लेफ्ट गार्ड, हर कैरेक्टर के बीच सेपरेटर और यूनिक राइट गार्ड वाली ट्रांसफ़ॉर्म्ड सीक्वेंस बनाएँ। एक रेडियस ऑड और ईवन दोनों पैलिंड्रोम हैंडल करता है।`,
  ),
  initialize: ({ length }) => speech(
    `Initialize ${length} radii to zero. The current center and right boundary both start at zero.`,
    `${length} radii ko zero initialize karein. Current center aur right boundary dono zero se shuru hote hain.`,
    `${length} रेडियस को ज़ीरो इनिशियलाइज़ करें। करंट सेंटर और राइट बाउंडरी दोनों ज़ीरो से शुरू होते हैं।`,
  ),
  candidate: ({ i, center, right }) => speech(
    `Inspect transformed index ${i}. The known palindrome has center ${center} and exclusive right boundary ${right}.`,
    `Transformed index ${i} dekhein. Known palindrome ka center ${center} aur exclusive right boundary ${right} hai.`,
    `ट्रांसफ़ॉर्म्ड इंडेक्स ${i} देखें। ज्ञात पैलिंड्रोम का सेंटर ${center} और एक्सक्लूसिव राइट बाउंडरी ${right} है।`,
  ),
  reuse: ({ i, mirror, value, bound, copied }) => speech(
    `Index ${i} is inside the known right boundary. Reuse the mirrored radius at ${mirror}: min(${value}, ${bound}) = ${copied}.`,
    `Index ${i} known right boundary ke andar hai. Mirror index ${mirror} ka radius reuse karein: min(${value}, ${bound}) = ${copied}.`,
    `इंडेक्स ${i} ज्ञात राइट बाउंडरी के अंदर है। मिरर इंडेक्स ${mirror} का रेडियस यूज़ करें: min(${value}, ${bound}) = ${copied}।`,
  ),
  outside: ({ i }) => speech(
    `Index ${i} is not inside a known palindrome, so start its radius at zero.`,
    `Index ${i} kisi known palindrome ke andar nahi hai, isliye radius zero se shuru karein.`,
    `इंडेक्स ${i} किसी ज्ञात पैलिंड्रोम के अंदर नहीं है, इसलिए रेडियस ज़ीरो से शुरू करें।`,
  ),
  compare: ({ i, left, right, leftValue, rightValue, equal }) => speech(
    `Expand around ${i}: compare transformed positions ${left} (${leftValue}) and ${right} (${rightValue}); they ${equal ? "match" : "differ"}.`,
    `${i} ke around expand karein: transformed positions ${left} (${leftValue}) aur ${right} (${rightValue}) compare karein; yeh ${equal ? "match" : "alag"} hain.`,
    `${i} के आसपास एक्सपैंड करें: ट्रांसफ़ॉर्म्ड पोज़िशन्स ${left} (${leftValue}) और ${right} (${rightValue}) कम्पेयर करें; ये ${equal ? "मैच" : "अलग"} हैं।`,
  ),
  expand: ({ i, radius }) => speech(
    `The pair matches. Increase the palindrome radius at ${i} to ${radius}.`,
    `Pair match hua. Index ${i} par palindrome radius ${radius} karein.`,
    `पेयर मैच हुआ। इंडेक्स ${i} पर पैलिंड्रोम रेडियस ${radius} करें।`,
  ),
  stop: ({ i, radius }) => speech(
    `The next pair differs, so expansion stops at radius ${radius} for center ${i}.`,
    `Agla pair alag hai, isliye center ${i} par expansion radius ${radius} par rukta hai.`,
    `अगला पेयर अलग है, इसलिए सेंटर ${i} पर एक्सपैंशन रेडियस ${radius} पर रुकता है।`,
  ),
  rightUpdate: ({ oldCenter, oldRight, center, right }) => speech(
    `This palindrome reaches farther right. Update center from ${oldCenter} to ${center} and right boundary from ${oldRight} to ${right}.`,
    `Yeh palindrome zyada right tak pahunchta hai. Center ${oldCenter} se ${center} aur right boundary ${oldRight} se ${right} karein.`,
    `यह पैलिंड्रोम और दाईं ओर तक पहुँचता है। सेंटर ${oldCenter} से ${center} और राइट बाउंडरी ${oldRight} से ${right} करें।`,
  ),
  noRightUpdate: ({ center, right }) => speech(
    `This palindrome does not extend the right boundary, which remains ${right} for center ${center}.`,
    `Yeh palindrome right boundary extend nahi karta; center ${center} ke liye boundary ${right} rahegi.`,
    `यह पैलिंड्रोम राइट बाउंडरी को एक्सटेंड नहीं करता; सेंटर ${center} के लिए बाउंडरी ${right} रहेगी।`,
  ),
  bestUpdate: ({ start, end, substring, radius }) => speech(
    `A longer palindrome is found: ${JSON.stringify(substring)}, original indices ${start} through ${end}, with transformed radius ${radius}.`,
    `Lamba palindrome mila: ${JSON.stringify(substring)}, original indices ${start} se ${end} tak, transformed radius ${radius}.`,
    `लंबा पैलिंड्रोम मिला: ${JSON.stringify(substring)}, ओरिजिनल इंडेक्स ${start} से ${end} तक, ट्रांसफ़ॉर्म्ड रेडियस ${radius}।`,
  ),
  tie: ({ start, bestStart }) => speech(
    `This palindrome ties the maximum length, but starts at ${start}, later than ${bestStart}. Keep the earliest occurrence.`,
    `Is palindrome ki maximum length tie hai, lekin start ${start}, ${bestStart} se baad mein hai. Earliest occurrence rakhein.`,
    `इस पैलिंड्रोम की मैक्सिमम लेंथ बराबर है, लेकिन स्टार्ट ${start}, ${bestStart} से बाद में है। सबसे पहले वाला रखें।`,
  ),
  tieEarlier: ({ start, end, substring }) => speech(
    `This palindrome ties the maximum length but starts earlier. Choose ${JSON.stringify(substring)} at indices ${start} through ${end}.`,
    `Is palindrome ki maximum length tie hai, lekin yeh pehle shuru hota hai. Indices ${start} se ${end} tak ${JSON.stringify(substring)} chunein.`,
    `इस पैलिंड्रोम की मैक्सिमम लेंथ बराबर है, लेकिन यह पहले शुरू होता है। इंडेक्स ${start} से ${end} तक ${JSON.stringify(substring)} चुनें।`,
  ),
  keep: ({ bestStart }) => speech(
    `The current palindrome does not beat the best length. Keep the best start at ${bestStart}.`,
    `Current palindrome best length se bada nahi hai. Best start ${bestStart} rakhein.`,
    `करंट पैलिंड्रोम बेस्ट लेंथ से बड़ा नहीं है। बेस्ट स्टार्ट ${bestStart} रखें।`,
  ),
  result: ({ substring, start, end }) => speech(
    `The longest palindromic substring is ${JSON.stringify(substring)}, from original index ${start} through ${end}. Equal-length ties choose the earliest start.`,
    `Longest palindromic substring ${JSON.stringify(substring)} hai, original index ${start} se ${end} tak. Equal-length tie mein earliest start chunta hai.`,
    `लॉन्गेस्ट पैलिंड्रोमिक सबस्ट्रिंग ${JSON.stringify(substring)} है, ओरिजिनल इंडेक्स ${start} से ${end} तक। बराबर लेंथ में सबसे पहले वाला चुना जाता है।`,
  ),
};

const displayToken = (token) => token.type === "character" ? token.value : token.label;
const tokenLabel = (token) => token.type === "character" ? label(token.value) : token.label;

/**
 * Find the longest exact, case-sensitive palindromic substring in Unicode code points.
 * Equal-length palindromes are resolved in favor of the earliest start index.
 * For empty input, returns substring "", startIndex 0 and endIndex -1.
 * @param {string} input
 */
export function manacherSteps(input) {
  if (typeof input !== "string") throw new TypeError("Enter text to analyze.");

  const chars = Array.from(input);
  const startGuard = { type: "guard", label: "START" };
  const endGuard = { type: "guard", label: "END" };
  const separator = { type: "separator", label: "SEP" };
  const transformed = [startGuard, separator];
  for (const value of chars) transformed.push({ type: "character", value }, separator);
  transformed.push(endGuard);
  const display = transformed.map(displayToken);
  const n = chars.length;
  const radii = Array(transformed.length).fill(0);
  const steps = [];
  let center = 0;
  let right = 0;
  let bestCenter = 0;
  let bestRadius = 0;
  let bestStart = 0;
  let bestEnd = -1;
  let index = null;
  let mirror = null;
  let comparedLeft = null;
  let comparedRight = null;
  let action = "setup";
  let result = null;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      line,
      message,
      narration: en,
      authored,
      phase: result === null ? "scan" : "done",
      action,
      transformed: [...display],
      radii: [...radii],
      center,
      right,
      bestCenter,
      bestRadius,
      bestStart,
      bestEnd,
      index,
      mirror,
      comparedLeft,
      comparedRight,
      result: result === null ? null : { ...result },
      ...extra,
    });
  };

  push(1, `chars = ${JSON.stringify(chars)}`, SAY.read({ length: n }));
  push(2, `transformed = START SEP ${chars.map((char) => `${char} SEP`).join(" ")} END`, SAY.transform({ length: n }));
  push(3, `radius = [${radii.join(", ")}]`, SAY.initialize({ length: radii.length }));
  push(4, "center = 0, right = 0", SAY.initialize({ length: radii.length }));

  for (index = 1; index < transformed.length - 1; index += 1) {
    mirror = 2 * center - index;
    comparedLeft = null;
    comparedRight = null;
    action = "candidate";
    push(5, `i = ${index}; center = ${center}, right = ${right}`, SAY.candidate({ i: index, center, right }));

    if (index < right) {
      const mirrorRadius = radii[mirror];
      const bound = right - index;
      radii[index] = Math.min(bound, mirrorRadius);
      action = "reuse";
      push(6, `radius[${index}] = min(${bound}, radius[${mirror}] = ${mirrorRadius}) = ${radii[index]}`,
        SAY.reuse({ i: index, mirror, value: mirrorRadius, bound, copied: radii[index] }));
    } else {
      radii[index] = 0;
      action = "outside";
      push(5, `radius[${index}] = 0`, SAY.outside({ i: index }));
    }

    while (true) {
      const leftIndex = index - radii[index] - 1;
      const rightIndex = index + radii[index] + 1;
      const leftToken = transformed[leftIndex];
      const rightToken = transformed[rightIndex];
      const equal = leftToken === rightToken ||
        (leftToken.type === "character" && rightToken.type === "character" &&
          leftToken.value === rightToken.value);
      comparedLeft = leftIndex;
      comparedRight = rightIndex;
      action = equal ? "compare-match" : "compare-mismatch";
      push(7, `transformed[${leftIndex}] ${equal ? "===" : "!=="} transformed[${rightIndex}]`,
        SAY.compare({
          i: index,
          left: leftIndex,
          right: rightIndex,
          leftValue: tokenLabel(leftToken),
          rightValue: tokenLabel(rightToken),
          equal,
        }));
      if (!equal) break;

      radii[index] += 1;
      action = "expand";
      push(8, `radius[${index}] = ${radii[index]}`,
        SAY.expand({ i: index, radius: radii[index] }));
    }

    action = "stop";
    push(7, `expansion stops at radius[${index}] = ${radii[index]}`,
      SAY.stop({ i: index, radius: radii[index] }));

    const oldCenter = center;
    const oldRight = right;
    if (index + radii[index] > right) {
      center = index;
      right = index + radii[index];
      action = "right-update";
      push(9, `center = ${center}, right = ${right}`,
        SAY.rightUpdate({ oldCenter, oldRight, center, right }));
    } else {
      action = "right-unchanged";
      push(9, `center = ${center}, right = ${right}`,
        SAY.noRightUpdate({ center, right }));
    }

    const start = Math.floor((index - radii[index]) / 2);
    const end = start + radii[index] - 1;
    if (radii[index] > bestRadius) {
      bestCenter = index;
      bestRadius = radii[index];
      bestStart = start;
      bestEnd = end;
      action = "best-update";
      push(11, `bestRadius = ${bestRadius}, bestCenter = ${bestCenter}, start = ${bestStart}`,
        SAY.bestUpdate({
          start,
          end,
          substring: chars.slice(start, end + 1).join(""),
          radius: radii[index],
        }));
    } else if (radii[index] === bestRadius && start < bestStart) {
      bestCenter = index;
      bestStart = start;
      bestEnd = end;
      action = "tie-earlier";
      push(11, `equal length; earlier start = ${bestStart}`,
        SAY.tieEarlier({
          substring: chars.slice(start, end + 1).join(""),
          start,
          end,
        }));
    } else {
      action = radii[index] === bestRadius ? "tie-later" : "keep-best";
      push(11, `best remains [${bestStart}, ${bestEnd}]`,
        radii[index] === bestRadius
          ? SAY.tie({ start, bestStart })
          : SAY.keep({ start, bestStart }));
    }
  }

  result = {
    substring: chars.slice(bestStart, bestEnd + 1).join(""),
    startIndex: bestStart,
    endIndex: bestEnd,
  };
  index = null;
  mirror = null;
  action = "result";
  push(12, `return ${JSON.stringify(result)}`,
    SAY.result({ substring: result.substring, start: result.startIndex, end: result.endIndex }), {
      result,
      bestCenter,
      bestRadius,
    });
  return steps;
}
