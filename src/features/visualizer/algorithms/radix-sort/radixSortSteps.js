export const CODE = {
  1: "#include <algorithm>",
  2: "#include <vector>",
  3: "using namespace std;",
  4: "void radixSort(vector<int>& a) {",
  5: "  if (a.empty()) return;",
  6: "  int maxValue = *max_element(a.begin(), a.end());",
  7: "  vector<int> output(a.size());",
  8: "  for (long long exp = 1; maxValue / exp > 0; exp *= 10) {",
  9: "    vector<int> count(10, 0);",
  10: "    for (int value : a)",
  11: "      count[(value / exp) % 10]++;",
  12: "    for (int digit = 1; digit < 10; ++digit)",
  13: "      count[digit] += count[digit - 1];",
  14: "    for (int i = static_cast<int>(a.size()) - 1; i >= 0; --i) {",
  15: "      int digit = (a[i] / exp) % 10;",
  16: "      output[--count[digit]] = a[i];",
  17: "    }",
  18: "    a = output;",
  19: "  }",
  20: "}",
};

const SAY = {
  start: ({ n }) => ({
    en: `Sort ${n} non-negative integers by processing digits from right to left, starting with the ones place. Each digit pass is stable.`,
    hinglish: {
      text: `${n} non-negative integers ko right se left digits dekh kar sort karenge, ones place se shuru karke. Har digit pass stable hoga.`,
      speech: `${n} नॉन-नेगेटिव इंटीजर्स को राइट से लेफ्ट डिजिट देखकर सॉर्ट करेंगे, वन्स प्लेस से शुरू करके। हर डिजिट पास स्टेबल होगा।`,
    },
  }),
  empty: () => ({
    en: "The input is empty, so there is nothing to sort.",
    hinglish: {
      text: "Input khaali hai, isliye sort karne ke liye kuch nahi hai.",
      speech: "इनपुट खाली है, इसलिए सॉर्ट करने के लिए कुछ नहीं है।",
    },
  }),
  maximum: ({ value }) => ({
    en: `The largest value is ${value}. Its number of digits determines how many passes are needed.`,
    hinglish: {
      text: `Sabse badi value ${value} hai. Uske digits se passes ki sankhya tay hoti hai.`,
      speech: `सबसे बड़ी वैल्यू ${value} है। उसके डिजिट्स से पासेस की संख्या तय होती है।`,
    },
  }),
  passStart: ({ exponent, place }) => ({
    en: `Start the ${place} pass. Sort by the digit at place value ${exponent}.`,
    hinglish: {
      text: `${place} ka pass shuru karo. ${exponent} place value ke digit ke hisaab se sort karo.`,
      speech: `${place} का पास शुरू करो। ${exponent} प्लेस वैल्यू के डिजिट के हिसाब से सॉर्ट करो।`,
    },
  }),
  tableReady: ({ place }) => ({
    en: `Create ten zero counts for digits 0 through 9 in the ${place} place.`,
    hinglish: {
      text: `${place} place ke digits 0 se 9 ke liye das zero counts banao.`,
      speech: `${place} प्लेस के डिजिट्स ज़ीरो से नाइन के लिए दस ज़ीरो काउंट्स बनाओ।`,
    },
  }),
  frequency: ({ value, index, digit, place, count }) => ({
    en: `At input index ${index}, value ${value} has digit ${digit} in the ${place} place. Its frequency is now ${count}.`,
    hinglish: {
      text: `Input index ${index} par ${value} ke ${place} place ka digit ${digit} hai. Iski frequency ab ${count} hai.`,
      speech: `इनपुट इंडेक्स ${index} पर ${value} के ${place} प्लेस का डिजिट ${digit} है। इसकी फ्रीक्वेंसी अब ${count} है।`,
    },
  }),
  frequenciesReady: ({ place }) => ({
    en: `All digits in the ${place} place have been counted. Convert the frequencies to cumulative positions.`,
    hinglish: {
      text: `${place} place ke sabhi digits count ho gaye. Ab frequencies ko cumulative positions mein badlo.`,
      speech: `${place} प्लेस के सभी डिजिट्स काउंट हो गए। अब फ्रीक्वेंसीज़ को क्यूम्युलेटिव पोज़िशन्स में बदलो।`,
    },
  }),
  prefix: ({ digit, count, place }) => ({
    en: `Add the previous total. Digit ${digit} now ends at output position ${count - 1} for the ${place} pass.`,
    hinglish: {
      text: `Pichhla total jodo. ${place} pass mein digit ${digit} ka output position ${count - 1} par khatam hota hai.`,
      speech: `पिछला टोटल जोड़ो। ${place} पास में डिजिट ${digit} का आउटपुट पोज़िशन ${count - 1} पर खत्म होता है।`,
    },
  }),
  positionsReady: ({ place }) => ({
    en: `Cumulative positions are ready for the ${place} pass. Scan the input from right to left to keep equal digits stable.`,
    hinglish: {
      text: `${place} pass ki cumulative positions ready hain. Equal digits ka order banaye rakhne ke liye input ko right se left scan karo.`,
      speech: `${place} पास की क्यूम्युलेटिव पोज़िशन्स तैयार हैं। इक्वल डिजिट्स का ऑर्डर बनाए रखने के लिए इनपुट को राइट से लेफ्ट स्कैन करो।`,
    },
  }),
  place: ({ value, index, digit, target, place }) => ({
    en: `Place ${value} from input index ${index} at output index ${target}, using digit ${digit} in the ${place} place.`,
    hinglish: {
      text: `Input index ${index} ke ${value} ko output index ${target} par rakho; ${place} place ka digit ${digit} use ho raha hai.`,
      speech: `इनपुट इंडेक्स ${index} के ${value} को आउटपुट इंडेक्स ${target} पर रखो; ${place} प्लेस का डिजिट ${digit} यूज़ हो रहा है।`,
    },
  }),
  passDone: ({ place }) => ({
    en: `The ${place} pass is complete. The array is sorted by all digits processed so far.`,
    hinglish: {
      text: `${place} pass complete hai. Array ab tak process hue sabhi digits ke hisaab se sorted hai.`,
      speech: `${place} पास कम्प्लीट है। ऐरे अब तक प्रोसेस हुए सभी डिजिट्स के हिसाब से सॉर्टेड है।`,
    },
  }),
  done: ({ array, passCount }) => ({
    en: `Radix Sort is complete: ${array.join(", ")}. It used ${passCount} stable digit pass${passCount === 1 ? "" : "es"}.`,
    hinglish: {
      text: `Radix Sort complete hai: ${array.join(", ")}. Isne ${passCount} stable digit pass${passCount === 1 ? "" : "es"} use kiye.`,
      speech: `रेडिक्स सॉर्ट कम्प्लीट है: ${array.join(", ")}। इसने ${passCount} स्टेबल डिजिट पास यूज़ किए।`,
    },
  }),
};

const placeName = (exponent) => {
  if (exponent === 1) return "ones";
  if (exponent === 10) return "tens";
  if (exponent === 100) return "hundreds";
  return `${exponent}s`;
};

/**
 * @param {number[]} input
 * @returns {Array<object>} Snapshots for stable least-significant-digit passes.
 */
export function radixSortSteps(input) {
  if (!Array.isArray(input) || !input.every((value) => Number.isSafeInteger(value) && value >= 0)) {
    throw new RangeError("Radix Sort requires non-negative integers.");
  }

  let array = input.slice();
  const n = array.length;
  let output = Array(n).fill(null);
  let frequencies = Array(10).fill(0);
  let positions = Array(10).fill(0);
  let exponent = null;
  let sourceIndex = null;
  let digitIndex = null;
  let currentValue = null;
  let outputIndex = null;
  let passCount = 0;
  let writes = 0;
  const steps = [];

  const push = (line, event, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      array: array.slice(),
      output: output.slice(),
      frequencies: frequencies.slice(),
      positions: positions.slice(),
      exponent,
      place: exponent === null ? null : placeName(exponent),
      sourceIndex,
      digitIndex,
      value: currentValue,
      outputIndex,
      passCount,
      writes,
      line,
      event,
      message: en,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(4, "start", SAY.start({ n }));
  if (n === 0) {
    push(5, "empty", SAY.empty());
    push(20, "done", SAY.done({ array, passCount }));
    return steps;
  }

  const maxValue = array.reduce((largest, value) => Math.max(largest, value), 0);
  push(6, "maximum", SAY.maximum({ value: maxValue }), { maxValue });

  for (exponent = 1; Math.floor(maxValue / exponent) > 0; exponent *= 10) {
    const place = placeName(exponent);
    passCount++;
    output = Array(n).fill(null);
    frequencies = Array(10).fill(0);
    positions = Array(10).fill(0);
    push(8, "pass-start", SAY.passStart({ exponent, place }));
    push(9, "table-ready", SAY.tableReady({ place }));

    for (let index = 0; index < n; index++) {
      sourceIndex = index;
      currentValue = array[index];
      digitIndex = Math.floor(array[index] / exponent) % 10;
      frequencies[digitIndex]++;
      writes++;
      push(11, "frequency", SAY.frequency({
        value: array[index], index, digit: digitIndex, place, count: frequencies[digitIndex],
      }));
    }
    sourceIndex = null;
    digitIndex = null;
    currentValue = null;
    push(10, "frequencies-ready", SAY.frequenciesReady({ place }));

    positions = frequencies.slice();
    for (let digit = 1; digit < 10; digit++) {
      digitIndex = digit;
      positions[digit] += positions[digit - 1];
      writes++;
      push(13, "prefix", SAY.prefix({ digit, count: positions[digit], place }));
    }
    digitIndex = null;
    push(12, "positions-ready", SAY.positionsReady({ place }));

    for (let index = n - 1; index >= 0; index--) {
      sourceIndex = index;
      currentValue = array[index];
      digitIndex = Math.floor(array[index] / exponent) % 10;
      outputIndex = --positions[digitIndex];
      output[outputIndex] = array[index];
      writes += 2;
      push(16, "place", SAY.place({
        value: array[index], index, digit: digitIndex, target: outputIndex, place,
      }));
    }
    sourceIndex = null;
    digitIndex = null;
    currentValue = null;
    outputIndex = null;
    array = output.slice();
    writes += n;
    push(18, "pass-done", SAY.passDone({ place }));
  }

  exponent = null;
  push(20, "done", SAY.done({ array, passCount }));
  return steps;
}
