// Step generator for stable Counting Sort with a bounded integer range. Pure: no React.

export const CODE = {
  1: "#include <algorithm>",
  2: "#include <vector>",
  3: "using namespace std;",
  4: "void countingSort(vector<int>& a) {",
  5: "  if (a.empty()) return;",
  6: "  int n = static_cast<int>(a.size());",
  7: "  int minValue = a[0], maxValue = a[0];",
  8: "  for (int i = 1; i < n; ++i) {",
  9: "    minValue = min(minValue, a[i]);",
  10: "    maxValue = max(maxValue, a[i]);",
  11: "  }",
  12: "  int k = maxValue - minValue + 1;",
  13: "  vector<int> count(k, 0);",
  14: "  for (int value : a) count[value - minValue]++;",
  15: "  for (int key = 1; key < k; ++key)",
  16: "    count[key] += count[key - 1];",
  17: "  vector<int> output(n);",
  18: "  for (int i = n - 1; i >= 0; --i) {",
  19: "    int key = a[i] - minValue;",
  20: "    output[--count[key]] = a[i];",
  21: "  }",
  22: "  a = output;",
  23: "}",
};

const SAY = {
  start: ({ n }) => ({
    en: `We will stably sort ${n} integers. First find the minimum and maximum, count each value, build cumulative positions, then place values into output. Counting Sort's work depends on both input size and key range.`,
    hinglish: {
      text: `Hum ${n} integers ko stable tareeke se sort karenge. Pehle minimum aur maximum dhoondhenge, har value count karenge, cumulative positions banayenge, phir output mein values rakhenge. Counting Sort ka kaam input size aur key range dono par depend karta hai.`,
      speech: `हम ${n} इंटीजर्स को स्टेबल तरीके से सॉर्ट करेंगे। पहले मिनिमम और मैक्सिमम ढूँढेंगे, हर वैल्यू काउंट करेंगे, क्यूम्युलेटिव पोज़िशन्स बनाएँगे, फिर आउटपुट में वैल्यूज़ रखेंगे। काउंटिंग सॉर्ट का काम इनपुट साइज़ और की रेंज दोनों पर डिपेंड करता है।`,
    },
  }),
  inputSize: ({ n }) => ({
    en: `The input contains ${n} values.`,
    hinglish: {
      text: `Input mein ${n} values hain.`,
      speech: `इनपुट में ${n} वैल्यूज़ हैं।`,
    },
  }),
  initialRange: ({ value }) => ({
    en: `Initialize both the minimum and maximum to the first value, ${value}.`,
    hinglish: {
      text: `Minimum aur maximum dono ko pehli value ${value} se shuru karo.`,
      speech: `मिनिमम और मैक्सिमम दोनों को पहली वैल्यू ${value} से शुरू करो।`,
    },
  }),
  scanRange: ({ index, value, min, max, minIndex, maxIndex }) => ({
    en: `Scan input index ${index}, which contains ${value}. The minimum so far is ${min} at index ${minIndex}, and the maximum is ${max} at index ${maxIndex}.`,
    hinglish: {
      text: `Input index ${index} par ${value} dekho. Abhi minimum ${min}, index ${minIndex} par hai aur maximum ${max}, index ${maxIndex} par.`,
      speech: `इनपुट इंडेक्स ${index} पर ${value} देखो। अभी मिनिमम ${min}, इंडेक्स ${minIndex} पर है और मैक्सिमम ${max}, इंडेक्स ${maxIndex} पर।`,
    },
  }),
  rangeMinimum: ({ value, index }) => ({
    en: `Update the minimum to ${value} from input index ${index}.`,
    hinglish: {
      text: `Input index ${index} se minimum ${value} set karo.`,
      speech: `इनपुट इंडेक्स ${index} से मिनिमम ${value} सेट करो।`,
    },
  }),
  rangeMaximum: ({ value, index }) => ({
    en: `Update the maximum to ${value} from input index ${index}.`,
    hinglish: {
      text: `Input index ${index} se maximum ${value} set karo.`,
      speech: `इनपुट इंडेक्स ${index} से मैक्सिमम ${value} सेट करो।`,
    },
  }),
  rangeReady: ({ min, max, range }) => ({
    en: `The key range runs from ${min} through ${max}, inclusive, so the count table needs ${range} entries.`,
    hinglish: {
      text: `Key range ${min} se ${max} tak hai, dono included. Isliye count table mein ${range} entries chahiye.`,
      speech: `की रेंज ${min} से ${max} तक है, दोनों शामिल हैं। इसलिए काउंट टेबल में ${range} एंट्रीज़ चाहिए।`,
    },
  }),
  allocateTable: ({ range }) => ({
    en: `Allocate a frequency table with ${range} entries, one for every integer key from the minimum to the maximum.`,
    hinglish: {
      text: `Minimum se maximum tak har integer key ke liye ${range} entries wali frequency table banao.`,
      speech: `मिनिमम से मैक्सिमम तक हर इंटीज़र की के लिए ${range} एंट्रीज़ वाली फ्रीक्वेंसी टेबल बनाओ।`,
    },
  }),
  tableReady: ({ range }) => ({
    en: `All ${range} frequency entries are initialized to zero. Now scan the input once to count its values.`,
    hinglish: {
      text: `Frequency ki sabhi ${range} entries zero hain. Ab values count karne ke liye input ko ek baar scan karo.`,
      speech: `फ्रीक्वेंसी की सभी ${range} एंट्रीज़ ज़ीरो हैं। अब वैल्यूज़ काउंट करने के लिए इनपुट को एक बार स्कैन करो।`,
    },
  }),
  outputReady: ({ n, range }) => ({
    en: `Cumulative positions are ready across ${range} keys. Create an output array with ${n} positions for the sorted values.`,
    hinglish: {
      text: `${range} keys ke cumulative positions ready hain. Sorted values ke liye ${n} positions wala output array banao.`,
      speech: `${range} कीज़ की क्यूम्युलेटिव पोज़िशन्स तैयार हैं। सॉर्टेड वैल्यूज़ के लिए ${n} पोज़िशन्स वाला आउटपुट ऐरे बनाओ।`,
    },
  }),
  placeLoop: ({ index, value }) => ({
    en: `Read the value ${value} at input index ${index}, moving from right to left to preserve stability.`,
    hinglish: {
      text: `Input index ${index} par value ${value} read karo. Stability ke liye right se left chalo.`,
      speech: `इनपुट इंडेक्स ${index} पर वैल्यू ${value} रीड करो। स्टेबिलिटी के लिए राइट से लेफ्ट चलो।`,
    },
  }),
  placeKey: ({ value, key, keyIndex }) => ({
    en: `The value ${value} maps to count-table index ${keyIndex}, which represents key ${key}.`,
    hinglish: {
      text: `Value ${value}, count table ke index ${keyIndex} par map hoti hai, jo key ${key} ko dikhata hai.`,
      speech: `वैल्यू ${value}, काउंट टेबल के इंडेक्स ${keyIndex} पर मैप होती है, जो की ${key} को दिखाता है।`,
    },
  }),
  placementDone: () => ({
    en: "Every input value is now placed in the output. Scanning right to left preserved the original order of equal values.",
    hinglish: {
      text: `Sabhi input values output mein aa gayi hain. Right se left scan karne par equal values ka original order bana raha.`,
      speech: `सभी इनपुट वैल्यूज़ आउटपुट में आ गई हैं। राइट से लेफ्ट स्कैन करने पर इक्वल वैल्यूज़ का ओरिजिनल ऑर्डर बना रहा।`,
    },
  }),
  frequency: ({ value, index, key, count }) => ({
    en: `Read ${value} at input index ${index}. Its key is ${key}, and that value has now appeared ${count} time${count === 1 ? "" : "s"}.`,
    hinglish: {
      text: `Input index ${index} par ${value} read karo. Iski key ${key} hai aur yeh value ab ${count} baar aayi hai.`,
      speech: `इनपुट इंडेक्स ${index} पर ${value} रीड करो। इसकी की ${key} है और यह वैल्यू अब ${count} बार आई है।`,
    },
  }),
  counted: ({ distinct, n }) => ({
    en: `The frequency scan is complete. All ${n} values are counted; ${distinct} of the ${n} possible keys appear in the input.`,
    hinglish: {
      text: `Frequency scan complete hai. Table ${distinct} alag keys mein sabhi ${n} values count karti hai.`,
      speech: `फ्रीक्वेंसी स्कैन कम्प्लीट है। टेबल ${distinct} अलग कीज़ में सभी ${n} वैल्यूज़ काउंट करती है।`,
    },
  }),
  prefix: ({ key, frequency, previous, total }) => ({
    en: `Add this key's frequency ${frequency} to the preceding cumulative total ${previous}. Keys up to ${key} now occupy ${total} output positions.`,
    hinglish: {
      text: `Key ${key} ki frequency ${frequency} ko pichhle cumulative total ${previous} mein jodo. Ab ${key} tak ki keys output ki ${total} positions leti hain.`,
      speech: `की ${key} की फ्रीक्वेंसी ${frequency} को पिछले क्यूम्युलेटिव टोटल ${previous} में जोड़ो। अब ${key} तक की कीज़ आउटपुट की ${total} पोज़िशन्स लेती हैं।`,
    },
  }),
  prefixDone: ({ range }) => ({
    en: `Cumulative positions are ready. Each count gives the ending boundary of a key's output block across ${range} keys.`,
    hinglish: {
      text: `Cumulative positions ready hain. Har count ${range} keys mein se ek key ke output block ki ending position batata hai.`,
      speech: `क्यूम्युलेटिव पोज़िशन्स तैयार हैं। हर काउंट ${range} कीज़ में से एक की के आउटपुट ब्लॉक की एंडिंग पोज़िशन बताता है।`,
    },
  }),
  stable: ({ value, source, target }) => ({
    en: `Place ${value} from input index ${source} at output index ${target}. Scanning from right to left preserves the order of equal values.`,
    hinglish: {
      text: `Input index ${source} ke ${value} ko output index ${target} par rakho. Right se left scan karne par equal values ka order bana rehta hai.`,
      speech: `इनपुट इंडेक्स ${source} के ${value} को आउटपुट इंडेक्स ${target} पर रखो। राइट से लेफ्ट स्कैन करने पर इक्वल वैल्यूज़ का ऑर्डर बना रहता है।`,
    },
  }),
  done: ({ array, n, range }) => ({
    en: `Counting Sort is complete: ${array.join(", ")}. It is stable and runs in O(n + k) time with O(n + k) auxiliary space, where n is ${n} and k is ${range}.`,
    hinglish: {
      text: `Counting Sort complete hai: ${array.join(", ")}. Yeh stable hai, O(n + k) time aur O(n + k) extra space leta hai; n ${n} aur k ${range} hai.`,
      speech: `काउंटिंग सॉर्ट कम्प्लीट है: ${array.join(", ")}। यह स्टेबल है, ओ ऑफ एन प्लस के टाइम और ओ ऑफ एन प्लस के एक्स्ट्रा स्पेस लेता है; एन ${n} और के ${range} है।`,
    },
  }),
  copyBack: ({ index, value }) => ({
    en: `Copy the sorted value ${value} from the output into the input at index ${index}.`,
    hinglish: {
      text: `Sorted output se value ${value} ko input ke index ${index} par copy karo.`,
      speech: `सॉर्टेड आउटपुट से वैल्यू ${value} को इनपुट के इंडेक्स ${index} पर कॉपी करो।`,
    },
  }),
};

/**
 * @param {number[]} input
 * @returns {Array<object>} State snapshots for frequencies, cumulative positions, input and output.
 */
export function countingSortSteps(input) {
  const array = input.slice();
  const n = array.length;
  const steps = [];
  let min = n ? array[0] : 0;
  let max = n ? array[0] : 0;
  let minIndex = 0;
  let maxIndex = 0;
  let range = 0;
  let keys = [];
  let frequencies = [];
  let positions = [];
  const output = Array(n).fill(null);
  let writes = 0;
  let sourceIndex = null;
  let keyIndex = null;
  let outputIndex = null;
  let completedSources = [];

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      array: array.slice(),
      output: output.slice(),
      keys: keys.slice(),
      frequencies: frequencies.slice(),
      positions: positions.slice(),
      min,
      max,
      range,
      sourceIndex,
      keyIndex,
      outputIndex,
      completedSources: completedSources.slice(),
      writes,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(4, `countingSort(a)`, SAY.start({ n }), {
    event: "start",
  });
  if (n === 0) {
    push(5, "a.empty(): return", SAY.done({ array, n, range }), { event: "done" });
    return steps;
  }

  push(6, `n = ${n}`, SAY.inputSize({ n }), { event: "input-size" });
  push(7, `minValue = maxValue = ${array[0]}`, SAY.initialRange({ value: array[0] }), {
    event: "range-start",
    minIndex,
    maxIndex,
  });

  for (let index = 1; index < n; index++) {
    sourceIndex = index;
    push(8, `i = ${index}`, SAY.scanRange({
      index,
      value: array[index],
      min,
      max,
      minIndex,
      maxIndex,
    }), { event: "range-scan", minIndex, maxIndex });
    if (array[index] < min) {
      min = array[index];
      minIndex = index;
      writes++;
      push(9, `minValue = ${min}`, SAY.rangeMinimum({ value: min, index }), { event: "range-min", minIndex, maxIndex });
    }
    if (array[index] > max) {
      max = array[index];
      maxIndex = index;
      writes++;
      push(10, `maxValue = ${max}`, SAY.rangeMaximum({ value: max, index }), { event: "range-max", minIndex, maxIndex });
    }
  }

  sourceIndex = null;
  range = n ? max - min + 1 : 0;
  push(12, `k = ${max} - (${min}) + 1 = ${range}`, SAY.rangeReady({ min, max, range }), { event: "range-ready" });
  keys = Array.from({ length: range }, (_, index) => min + index);
  frequencies = Array(range).fill(0);
  positions = Array(range).fill(null);
  writes += range;
  push(13, `count = [${frequencies.join(", ")}]`, SAY.allocateTable({ range }), { event: "table-allocated" });

  keyIndex = null;
  push(14, `Count ${n} input values`, SAY.tableReady({ range }), { event: "frequency-scan-start" });
  for (let index = 0; index < n; index++) {
    sourceIndex = index;
    keyIndex = array[index] - min;
    frequencies[keyIndex]++;
    writes++;
    push(14, `count[${array[index]} - (${min})] = ${frequencies[keyIndex]}`, SAY.frequency({
      value: array[index],
      index,
      key: array[index],
      count: frequencies[keyIndex],
    }), { event: "frequency", frequencyIndex: keyIndex });
  }

  sourceIndex = null;
  keyIndex = null;
  const distinct = frequencies.filter((count) => count > 0).length;
  push(14, `Counted ${n} input values across ${distinct} distinct keys`, SAY.counted({ distinct, n }), { event: "counted" });

  let total = frequencies[0] ?? 0;
  if (range > 0) {
    positions[0] = total;
    writes++;
  }
  for (let key = 1; key < range; key++) {
    const previous = total;
    total += frequencies[key];
    positions[key] = total;
    writes++;
    keyIndex = key;
    push(16, `count[${keys[key]}] += count[${keys[key - 1]}] = ${total}`, SAY.prefix({
      key: keys[key],
      frequency: frequencies[key],
      previous,
      total,
    }), { event: "prefix", frequencyIndex: key });
  }

  keyIndex = null;
  push(16, `Cumulative positions ready`, SAY.prefixDone({ range }), { event: "positions-ready" });
  push(17, `output = vector<int>(${n})`, SAY.outputReady({ n, range }), { event: "output-ready" });

  for (let index = n - 1; index >= 0; index--) {
    sourceIndex = index;
    keyIndex = array[index] - min;
    outputIndex = positions[keyIndex] - 1;
    push(18, `i = ${index}`, SAY.placeLoop({ index, value: array[index] }), {
      event: "place-loop",
      frequencyIndex: keyIndex,
    });
    push(19, `key = ${array[index]} - (${min}) = ${keyIndex}`, SAY.placeKey({
      value: array[index],
      key: array[index],
      keyIndex,
    }), { event: "place-key", frequencyIndex: keyIndex });
    output[outputIndex] = array[index];
    positions[keyIndex]--;
    writes += 2;
    completedSources.push(index);
    push(20, `output[${outputIndex}] = a[${index}] = ${array[index]}; count[${array[index]}]--`, SAY.stable({
      value: array[index],
      source: index,
      target: outputIndex,
    }), {
      event: "place",
      frequencyIndex: keyIndex,
      stablePlacement: true,
    });
  }

  sourceIndex = null;
  keyIndex = null;
  outputIndex = null;
  push(21, "Stable placement is complete", SAY.placementDone(), { event: "placement-complete" });

  for (let index = 0; index < n; index++) {
    array[index] = output[index];
    writes++;
    sourceIndex = index;
    outputIndex = index;
    push(22, `a[${index}] = output[${index}] = ${array[index]}`, SAY.copyBack({
      value: array[index],
      index,
    }), { event: "copy-back", frequencyIndex: array[index] - min });
  }

  sourceIndex = null;
  outputIndex = null;
  keyIndex = null;
  push(23, `Sorted: [${array.join(", ")}]`, SAY.done({ array, n, range }), { event: "done" });
  return steps;
}
