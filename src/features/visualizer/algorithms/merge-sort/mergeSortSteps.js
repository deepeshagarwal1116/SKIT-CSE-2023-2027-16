// Step generator for the Merge Sort visualizer. Pure: no React.

export const CODE = {
  1: "void mergeSort(int a[], int lo, int hi) {",
  2: "  if (lo >= hi) return;",
  3: "  int mid = lo + (hi - lo) / 2;",
  4: "  mergeSort(a, lo, mid);",
  5: "  mergeSort(a, mid + 1, hi);",
  6: "  merge(a, lo, mid, hi);",
  7: "}",
  8: "void merge(int a[], int lo, int mid, int hi) {",
  9: "  copy a[lo..mid] and a[mid+1..hi] into temp arrays;",
  10: "  while (left and right both have values) {",
  11: "    if (left[x] <= right[y]) {",
  12: "      a[k++] = left[x++];",
  13: "    } else {",
  14: "      a[k++] = right[y++];",
  15: "    }",
  16: "  }",
  17: "  copy any remaining left values;",
  18: "  copy any remaining right values;",
  19: "}",
  20: "// The array is sorted.",
};

const SAY = {
  start: ({ n }) => ({
    en: `We will sort ${n} numbers. Merge Sort recursively divides the array into halves, then merges sorted halves by repeatedly taking the smaller front value.`,
    hinglish: {
      text: `Hum ${n} numbers ko sort karenge. Merge Sort array ko recursively halves mein divide karta hai, phir sorted halves ke front se chhoti value lekar merge karta hai.`,
      speech: `हम ${n} नंबर्स को सॉर्ट करेंगे। मर्ज सॉर्ट ऐरे को रिकर्सिवली हाफ़्स में डिवाइड करता है, फिर सॉर्टेड हाफ़्स के फ्रंट से छोटी वैल्यू लेकर मर्ज करता है।`,
    },
  }),
  call: ({ lo, hi }) => ({
    en: `Sort the range from index ${lo} through ${hi}.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak ke range ko sort karo.`,
      speech: `इंडेक्स ${lo} से ${hi} तक के रेंज को सॉर्ट करो।`,
    },
  }),
  base: ({ lo, hi }) => ({
    en: `The range from index ${lo} to ${hi} has at most one value, so it is already sorted.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak ke range mein zyada se zyada ek value hai, isliye yeh pehle se sorted hai.`,
      speech: `इंडेक्स ${lo} से ${hi} तक के रेंज में ज़्यादा से ज़्यादा एक वैल्यू है, इसलिए यह पहले से सॉर्टेड है।`,
    },
  }),
  recurseLeft: ({ lo, mid }) => ({
    en: `Recursively sort the left half from index ${lo} through ${mid}.`,
    hinglish: {
      text: `Index ${lo} se ${mid} tak ke left half ko recursively sort karo.`,
      speech: `इंडेक्स ${lo} से ${mid} तक के लेफ्ट हाफ़ को रिकर्सिवली सॉर्ट करो।`,
    },
  }),
  recurseRight: ({ mid, hi }) => ({
    en: `Recursively sort the right half from index ${mid + 1} through ${hi}.`,
    hinglish: {
      text: `Index ${mid + 1} se ${hi} tak ke right half ko recursively sort karo.`,
      speech: `इंडेक्स ${mid + 1} से ${hi} तक के राइट हाफ़ को रिकर्सिवली सॉर्ट करो।`,
    },
  }),
  whileReady: ({ lo, hi }) => ({
    en: `Both temporary halves still have values in the range ${lo} through ${hi}, so compare their next values.`,
    hinglish: {
      text: `Range ${lo} se ${hi} mein dono temporary halves mein values baaki hain, isliye unki agli values compare karo.`,
      speech: `रेंज ${lo} से ${hi} में दोनों टेम्पररी हाफ़्स में वैल्यूज़ बाकी हैं, इसलिए उनकी अगली वैल्यूज़ कम्पेयर करो।`,
    },
  }),
  divide: ({ lo, mid, hi }) => ({
    en: `Split the range ${lo} through ${hi} at index ${mid}. Sort the left and right halves separately.`,
    hinglish: {
      text: `Range ${lo} se ${hi} ko index ${mid} par split karo. Left aur right halves ko alag sort karo.`,
      speech: `रेंज ${lo} से ${hi} को इंडेक्स ${mid} पर स्प्लिट करो। लेफ्ट और राइट हाफ़्स को अलग सॉर्ट करो।`,
    },
  }),
  mergeStart: ({ lo, mid, hi }) => ({
    en: `Both halves are sorted. Merge index ranges ${lo} to ${mid} and ${mid + 1} to ${hi} into this range.`,
    hinglish: {
      text: `Dono halves sorted hain. Index ranges ${lo} se ${mid} aur ${mid + 1} se ${hi} ko is range mein merge karo.`,
      speech: `दोनों हाफ़्स सॉर्टेड हैं। इंडेक्स रेंजेस ${lo} से ${mid} और ${mid + 1} से ${hi} को इस रेंज में मर्ज करो।`,
    },
  }),
  compare: ({ left, right, leftIndex, rightIndex }) => ({
    en: `Compare ${left} at index ${leftIndex} with ${right} at index ${rightIndex}. Take the smaller value next.`,
    hinglish: {
      text: `Index ${leftIndex} par ${left} ko index ${rightIndex} par ${right} se compare karo. Agli baar chhoti value lo.`,
      speech: `इंडेक्स ${leftIndex} पर ${left} को इंडेक्स ${rightIndex} पर ${right} से कम्पेयर करो। अगली बार छोटी वैल्यू लो।`,
    },
  }),
  takeLeft: ({ value, writeIndex }) => ({
    en: `${value} is no greater than the right value, so write it from the left half into index ${writeIndex}.`,
    hinglish: {
      text: `${value} right value se bada nahi hai, isliye left half se ise index ${writeIndex} par likho.`,
      speech: `${value} राइट वैल्यू से बड़ा नहीं है, इसलिए लेफ्ट हाफ़ से इसे इंडेक्स ${writeIndex} पर लिखो।`,
    },
  }),
  takeRight: ({ value, writeIndex }) => ({
    en: `${value} is smaller, so write it from the right half into index ${writeIndex}.`,
    hinglish: {
      text: `${value} chhota hai, isliye right half se ise index ${writeIndex} par likho.`,
      speech: `${value} छोटा है, इसलिए राइट हाफ़ से इसे इंडेक्स ${writeIndex} पर लिखो।`,
    },
  }),
  remainder: ({ side, value, writeIndex }) => ({
    en: `The other half is exhausted. Copy remaining ${side} value ${value} into index ${writeIndex}.`,
    hinglish: {
      text: `Doosra half khatam ho gaya. Bachi hui ${side} value ${value} ko index ${writeIndex} par copy karo.`,
      speech: `दूसरा हाफ़ खत्म हो गया। बची हुई ${side} वैल्यू ${value} को इंडेक्स ${writeIndex} पर कॉपी करो।`,
    },
  }),
  merged: ({ lo, hi }) => ({
    en: `The range from index ${lo} to ${hi} is now merged in sorted order.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak ka range ab sorted order mein merge ho gaya.`,
      speech: `इंडेक्स ${lo} से ${hi} तक का रेंज अब सॉर्टेड ऑर्डर में मर्ज हो गया।`,
    },
  }),
  done: () => ({
    en: "The entire array is sorted. Each merge chose the left value first when values were equal, preserving stability.",
    hinglish: {
      text: "Poora array sort ho gaya. Equal values par har merge ne left value pehle li, isliye stability bani rahi.",
      speech: "पूरा ऐरे सॉर्ट हो गया। इक्वल वैल्यूज़ पर हर मर्ज ने लेफ्ट वैल्यू पहले ली, इसलिए स्टेबिलिटी बनी रही।",
    },
  }),
};

/**
 * @param {number[]} input
 * @returns steps with array snapshots, active merge range/pointers, counts, code line, and narration
 */
export function mergeSortSteps(input) {
  const array = input.slice();
  const steps = [];
  const visibleRanges = new Set();
  const sortedRanges = new Set();
  const rangeValues = new Map();
  let comparisons = 0;
  let writes = 0;

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({
      array: array.slice(),
      visibleRanges: [...visibleRanges],
      sortedRanges: [...sortedRanges],
      rangeValues: Object.fromEntries([...rangeValues].map(([range, values]) => [range, values.slice()])),
      lo: null,
      mid: null,
      hi: null,
      leftIndex: null,
      rightIndex: null,
      writeIndex: null,
      compare: null,
      written: null,
      comparisons,
      writes,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });

  push(1, `n = ${array.length}`, SAY.start({ n: array.length }));

  const sort = (lo, hi) => {
    const range = `${lo}-${hi}`;
    visibleRanges.add(range);
    if (!rangeValues.has(range)) rangeValues.set(range, array.slice(lo, hi + 1));
    push(1, `mergeSort(${lo}, ${hi})`, SAY.call({ lo, hi }), { lo, hi });
    if (lo >= hi) {
      sortedRanges.add(`${lo}-${hi}`);
      push(2, `range [${lo}, ${hi}] is a base case`, SAY.base({ lo, hi }), { lo, hi });
      return;
    }

    const mid = lo + Math.floor((hi - lo) / 2);
    push(3, `mid = ${mid}`, SAY.divide({ lo, mid, hi }), { lo, mid, hi });
    const leftRange = `${lo}-${mid}`;
    visibleRanges.add(leftRange);
    if (!rangeValues.has(leftRange)) rangeValues.set(leftRange, array.slice(lo, mid + 1));
    push(4, `sort left range [${lo}, ${mid}]`, SAY.recurseLeft({ lo, mid }), { lo, mid, hi });
    sort(lo, mid);
    const rightRange = `${mid + 1}-${hi}`;
    visibleRanges.add(rightRange);
    if (!rangeValues.has(rightRange)) rangeValues.set(rightRange, array.slice(mid + 1, hi + 1));
    push(5, `sort right range [${mid + 1}, ${hi}]`, SAY.recurseRight({ mid, hi }), { lo, mid, hi });
    sort(mid + 1, hi);
    push(6, `merge(${lo}, ${mid}, ${hi})`, SAY.mergeStart({ lo, mid, hi }), { lo, mid, hi });
    merge(lo, mid, hi);
  };

  const merge = (lo, mid, hi) => {
    push(8, `merge ranges [${lo}, ${mid}] and [${mid + 1}, ${hi}]`, SAY.mergeStart({ lo, mid, hi }), { lo, mid, hi });
    const left = array.slice(lo, mid + 1);
    const right = array.slice(mid + 1, hi + 1);
    push(9, `copy ${left.length} left and ${right.length} right values`, SAY.mergeStart({ lo, mid, hi }), { lo, mid, hi });

    let leftCursor = 0;
    let rightCursor = 0;
    let writeIndex = lo;

    while (leftCursor < left.length && rightCursor < right.length) {
      const leftIndex = lo + leftCursor;
      const rightIndex = mid + 1 + rightCursor;
      push(10, `both halves have values in [${lo}, ${hi}]`, SAY.whileReady({ lo, hi }), {
        lo,
        mid,
        hi,
        leftIndex,
        rightIndex,
        writeIndex,
      });
      comparisons++;
      push(
        11,
        `compare ${left[leftCursor]} at ${leftIndex} with ${right[rightCursor]} at ${rightIndex}`,
        SAY.compare({ left: left[leftCursor], right: right[rightCursor], leftIndex, rightIndex }),
        { lo, mid, hi, leftIndex, rightIndex, writeIndex, compare: [leftIndex, rightIndex] },
      );

      if (left[leftCursor] <= right[rightCursor]) {
        const value = left[leftCursor];
        array[writeIndex] = value;
        push(12, `a[${writeIndex}] = ${value} from left`, SAY.takeLeft({ value, index: leftIndex, writeIndex }), {
          lo,
          mid,
          hi,
          leftIndex,
          rightIndex,
          writeIndex,
          written: [writeIndex],
        });
        leftCursor++;
      } else {
        const value = right[rightCursor];
        array[writeIndex] = value;
        push(14, `a[${writeIndex}] = ${value} from right`, SAY.takeRight({ value, index: rightIndex, writeIndex }), {
          lo,
          mid,
          hi,
          leftIndex,
          rightIndex,
          writeIndex,
          written: [writeIndex],
        });
        rightCursor++;
      }
      writes++;
      writeIndex++;
    }

    while (leftCursor < left.length) {
      const value = left[leftCursor];
      array[writeIndex] = value;
      writes++;
      push(17, `copy left[${leftCursor}] = ${value} to a[${writeIndex}]`, SAY.remainder({ side: "left", value, writeIndex }), {
        lo,
        mid,
        hi,
        leftIndex: lo + leftCursor,
        writeIndex,
        written: [writeIndex],
      });
      leftCursor++;
      writeIndex++;
    }

    while (rightCursor < right.length) {
      const value = right[rightCursor];
      array[writeIndex] = value;
      writes++;
      push(18, `copy right[${rightCursor}] = ${value} to a[${writeIndex}]`, SAY.remainder({ side: "right", value, writeIndex }), {
        lo,
        mid,
        hi,
        rightIndex: mid + 1 + rightCursor,
        writeIndex,
        written: [writeIndex],
      });
      rightCursor++;
      writeIndex++;
    }

    const range = `${lo}-${hi}`;
    sortedRanges.add(range);
    rangeValues.set(range, array.slice(lo, hi + 1));
    push(19, `range [${lo}, ${hi}] merged`, SAY.merged({ lo, hi }), { lo, mid, hi });
  };

  if (array.length > 0) sort(0, array.length - 1);
  push(20, "sorted", SAY.done(), { lo: 0, hi: array.length - 1 });
  return steps;
}
