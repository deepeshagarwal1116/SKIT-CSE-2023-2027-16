// Step generator for the Quick Sort visualizer using Lomuto partitioning. Pure: no React.

export const CODE = {
  1: "void quickSort(int a[], int lo, int hi) {",
  2: "  if (lo >= hi) return;",
  3: "  int pivotIndex = partition(a, lo, hi);",
  4: "  quickSort(a, lo, pivotIndex - 1);",
  5: "  quickSort(a, pivotIndex + 1, hi);",
  6: "}",
  7: "int partition(int a[], int lo, int hi) {",
  8: "  int pivot = a[hi];",
  9: "  int boundary = lo - 1;",
  10: "  for (int j = lo; j < hi; j++) {",
  11: "    if (a[j] <= pivot) {",
  12: "      boundary++;",
  13: "      swap(a[boundary], a[j]);",
  14: "    }",
  15: "  }",
  16: "  swap(a[boundary + 1], a[hi]);",
  17: "  return boundary + 1;",
  18: "}",
  19: "// The array is sorted.",
};

const SAY = {
  start: ({ n }) => ({
    en: `We will sort ${n} numbers using Quick Sort with Lomuto partitioning. Each partition chooses the last value as pivot, moves values no greater than it to the left, then recursively sorts both sides.`,
    hinglish: {
      text: `Hum ${n} numbers ko Lomuto partitioning ke saath Quick Sort karenge. Har partition last value ko pivot chunta hai, usse chhoti ya equal values ko left mein rakhta hai, phir dono sides ko recursively sort karta hai.`,
      speech: `हम ${n} नंबर्स को लोमूटो पार्टिशनिंग के साथ क्विक सॉर्ट करेंगे। हर पार्टिशन लास्ट वैल्यू को पिवट चुनता है, उससे छोटी या इक्वल वैल्यूज़ को लेफ्ट में रखता है, फिर दोनों साइड्स को रिकर्सिवली सॉर्ट करता है।`,
    },
  }),
  call: ({ lo, hi }) => ({
    en: `Quick Sort is called for the range from index ${lo} through ${hi}.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak ke range ke liye Quick Sort call hua hai.`,
      speech: `इंडेक्स ${lo} से ${hi} तक के रेंज के लिए क्विक सॉर्ट कॉल हुआ है।`,
    },
  }),
  base: ({ lo, hi }) => ({
    en: `The range from index ${lo} through ${hi} has at most one value, so it is already sorted.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak ke range mein zyada se zyada ek value hai, isliye yeh pehle se sorted hai.`,
      speech: `इंडेक्स ${lo} से ${hi} तक के रेंज में ज़्यादा से ज़्यादा एक वैल्यू है, इसलिए यह पहले से सॉर्टेड है।`,
    },
  }),
  partition: ({ lo, hi, pivot }) => ({
    en: `Partition indices ${lo} through ${hi}. The last value, ${pivot}, is the pivot for this range.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak partition karo. Is range ki last value ${pivot} pivot hai.`,
      speech: `इंडेक्स ${lo} से ${hi} तक पार्टिशन करो। इस रेंज की लास्ट वैल्यू ${pivot} पिवट है।`,
    },
  }),
  boundary: ({ lo, boundary }) => ({
    en: `Start the boundary at index ${boundary}, just before the range begins at ${lo}.`,
    hinglish: {
      text: `Boundary ko index ${boundary} par shuru karo, jo range ke start ${lo} se ek pehle hai.`,
      speech: `बाउंड्री को इंडेक्स ${boundary} पर शुरू करो, जो रेंज के स्टार्ट ${lo} से एक पहले है।`,
    },
  }),
  compare: ({ value, index, pivot }) => ({
    en: `Compare ${value} at index ${index} with the pivot ${pivot}.`,
    hinglish: {
      text: `Index ${index} par ${value} ko pivot ${pivot} se compare karo.`,
      speech: `इंडेक्स ${index} पर ${value} को पिवट ${pivot} से कम्पेयर करो।`,
    },
  }),
  belongsLeft: ({ value, pivot }) => ({
    en: `${value} is no greater than ${pivot}, so it belongs on the pivot's left side. Advance the boundary.`,
    hinglish: {
      text: `${value}, ${pivot} se bada nahi hai, isliye yeh pivot ke left side mein aayega. Boundary aage badhao.`,
      speech: `${value}, ${pivot} से बड़ा नहीं है, इसलिए यह पिवट के लेफ्ट साइड में आएगा। बाउंड्री आगे बढ़ाओ।`,
    },
  }),
  swapWithin: ({ left, right, leftIndex, rightIndex }) => ({
    en: `Swap ${left} at index ${leftIndex} with ${right} at index ${rightIndex} to keep the smaller partition together.`,
    hinglish: {
      text: `Smaller partition ko saath rakhne ke liye index ${leftIndex} ke ${left} ko index ${rightIndex} ke ${right} se swap karo.`,
      speech: `स्मॉलर पार्टिशन को साथ रखने के लिए इंडेक्स ${leftIndex} के ${left} को इंडेक्स ${rightIndex} के ${right} से स्वैप करो।`,
    },
  }),
  staysRight: ({ value, pivot }) => ({
    en: `${value} is greater than ${pivot}, so leave it in the unprocessed right region for now.`,
    hinglish: {
      text: `${value}, ${pivot} se bada hai, isliye ise abhi unprocessed right region mein rehne do.`,
      speech: `${value}, ${pivot} से बड़ा है, इसलिए इसे अभी अनप्रोसेस्ड राइट रीजन में रहने दो।`,
    },
  }),
  noSwap: ({ index }) => ({
    en: `The value is already at boundary index ${index}; no physical swap is needed.`,
    hinglish: {
      text: `Value pehle se boundary index ${index} par hai, isliye actual swap ki zaroorat nahi.`,
      speech: `वैल्यू पहले से बाउंड्री इंडेक्स ${index} पर है, इसलिए एक्चुअल स्वैप की ज़रूरत नहीं।`,
    },
  }),
  pivotPlaced: ({ pivot, from, to }) => ({
    en: `Place pivot ${pivot} at index ${to} by swapping it with the first value in the right region at index ${from}.`,
    hinglish: {
      text: `Pivot ${pivot} ko right region ke pehle value index ${from} ke saath swap karke index ${to} par rakho.`,
      speech: `पिवट ${pivot} को राइट रीजन के पहले वैल्यू इंडेक्स ${from} के साथ स्वैप करके इंडेक्स ${to} पर रखो।`,
    },
  }),
  pivotAlreadyPlaced: ({ pivot, index }) => ({
    en: `Pivot ${pivot} is already at its partition index ${index}, so no swap is needed.`,
    hinglish: {
      text: `Pivot ${pivot} pehle se apne partition index ${index} par hai, isliye swap ki zaroorat nahi.`,
      speech: `पिवट ${pivot} पहले से अपने पार्टिशन इंडेक्स ${index} पर है, इसलिए स्वैप की ज़रूरत नहीं।`,
    },
  }),
  partitioned: ({ pivot, index }) => ({
    en: `Pivot ${pivot} is now fixed at index ${index}. Values on its left are no greater; values on its right are greater.`,
    hinglish: {
      text: `Pivot ${pivot} ab index ${index} par fix hai. Left ki values isse badi nahi hain, right ki values badi hain.`,
      speech: `पिवट ${pivot} अब इंडेक्स ${index} पर फिक्स है। लेफ्ट की वैल्यूज़ इससे बड़ी नहीं हैं, राइट की वैल्यूज़ बड़ी हैं।`,
    },
  }),
  leftRange: ({ lo, hi }) => ({
    en: `Recursively sort the left range from index ${lo} through ${hi}.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak ke left range ko recursively sort karo.`,
      speech: `इंडेक्स ${lo} से ${hi} तक के लेफ्ट रेंज को रिकर्सिवली सॉर्ट करो।`,
    },
  }),
  rightRange: ({ lo, hi }) => ({
    en: `Recursively sort the right range from index ${lo} through ${hi}.`,
    hinglish: {
      text: `Index ${lo} se ${hi} tak ke right range ko recursively sort karo.`,
      speech: `इंडेक्स ${lo} से ${hi} तक के राइट रेंज को रिकर्सिवली सॉर्ट करो।`,
    },
  }),
  done: () => ({
    en: "The array is sorted. Every pivot is in its final position, with smaller-or-equal values on its left and larger values on its right.",
    hinglish: {
      text: "Array sort ho gaya. Har pivot apni final position par hai, left mein chhoti ya equal aur right mein badi values hain.",
      speech: "ऐरे सॉर्ट हो गया। हर पिवट अपनी फाइनल पोज़िशन पर है, लेफ्ट में छोटी या इक्वल और राइट में बड़ी वैल्यूज़ हैं।",
    },
  }),
};

/**
 * @param {number[]} input
 * @returns steps with array snapshots, partition pointers, counts, code line, and narration
 */
export function quickSortSteps(input) {
  const array = input.slice();
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let partitions = 0;

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({
      array: array.slice(),
      lo: null,
      hi: null,
      pivotIndex: null,
      scanIndex: null,
      boundaryIndex: null,
      compare: null,
      swapped: null,
      sortedPivots: [],
      comparisons,
      swaps,
      partitions,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });

  const sortedPivots = new Set();
  const pushStep = (line, message, narration, extra = {}) =>
    push(line, message, narration, { sortedPivots: [...sortedPivots], ...extra });

  pushStep(1, `n = ${array.length}`, SAY.start({ n: array.length }), { lo: 0, hi: array.length - 1 });

  const sort = (lo, hi) => {
    pushStep(1, `quickSort(${lo}, ${hi})`, SAY.call({ lo, hi }), { lo, hi });
    if (lo >= hi) {
      pushStep(2, `range [${lo}, ${hi}] is a base case`, SAY.base({ lo, hi }), { lo, hi });
      if (lo === hi) sortedPivots.add(lo);
      return;
    }

    const pivotIndex = partition(lo, hi);
    sortedPivots.add(pivotIndex);
    pushStep(17, `pivotIndex = ${pivotIndex}`, SAY.partitioned({ pivot: array[pivotIndex], index: pivotIndex }), {
      lo,
      hi,
      pivotIndex,
    });

    pushStep(4, `quickSort(${lo}, ${pivotIndex - 1})`, SAY.leftRange({ lo, hi: pivotIndex - 1 }), {
      lo,
      hi,
      pivotIndex,
    });
    sort(lo, pivotIndex - 1);

    pushStep(5, `quickSort(${pivotIndex + 1}, ${hi})`, SAY.rightRange({ lo: pivotIndex + 1, hi }), {
      lo,
      hi,
      pivotIndex,
    });
    sort(pivotIndex + 1, hi);
  };

  const partition = (lo, hi) => {
    partitions++;
    const pivot = array[hi];
    let boundaryIndex = lo - 1;

    pushStep(7, `partition(${lo}, ${hi})`, SAY.partition({ lo, hi, pivot }), { lo, hi, pivotIndex: hi });
    pushStep(8, `pivot = a[${hi}] = ${pivot}`, SAY.partition({ lo, hi, pivot }), { lo, hi, pivotIndex: hi });
    pushStep(9, `boundary = ${boundaryIndex}`, SAY.boundary({ lo, boundary: boundaryIndex }), {
      lo,
      hi,
      pivotIndex: hi,
      boundaryIndex,
    });

    for (let scanIndex = lo; scanIndex < hi; scanIndex++) {
      comparisons++;
      pushStep(
        11,
        `a[${scanIndex}] = ${array[scanIndex]} <= pivot = ${pivot} ?`,
        SAY.compare({ value: array[scanIndex], index: scanIndex, pivot }),
        { lo, hi, pivotIndex: hi, scanIndex, boundaryIndex, compare: [scanIndex, hi] },
      );

      if (array[scanIndex] <= pivot) {
        pushStep(
          12,
          `boundary moves from ${boundaryIndex} to ${boundaryIndex + 1}`,
          SAY.belongsLeft({ value: array[scanIndex], pivot }),
          { lo, hi, pivotIndex: hi, scanIndex, boundaryIndex },
        );
        boundaryIndex++;

        if (boundaryIndex !== scanIndex) {
          const left = array[boundaryIndex];
          const right = array[scanIndex];
          [array[boundaryIndex], array[scanIndex]] = [array[scanIndex], array[boundaryIndex]];
          swaps++;
          pushStep(13, `swap(a[${boundaryIndex}], a[${scanIndex}])`, SAY.swapWithin({
            left,
            right,
            leftIndex: boundaryIndex,
            rightIndex: scanIndex,
          }), {
            lo,
            hi,
            pivotIndex: hi,
            scanIndex,
            boundaryIndex,
            swapped: [boundaryIndex, scanIndex],
          });
        } else {
          pushStep(13, `a[${scanIndex}] is already at the boundary`, SAY.noSwap({ index: scanIndex }), {
            lo,
            hi,
            pivotIndex: hi,
            scanIndex,
            boundaryIndex,
          });
        }
      } else {
        pushStep(11, `${array[scanIndex]} > ${pivot}: keep it to the right`, SAY.staysRight({
          value: array[scanIndex],
          pivot,
        }), {
          lo,
          hi,
          pivotIndex: hi,
          scanIndex,
          boundaryIndex,
          compare: [scanIndex, hi],
        });
      }
    }

    const finalPivotIndex = boundaryIndex + 1;
    if (finalPivotIndex !== hi) {
      const displaced = array[finalPivotIndex];
      [array[finalPivotIndex], array[hi]] = [array[hi], array[finalPivotIndex]];
      swaps++;
      pushStep(16, `swap(a[${finalPivotIndex}], a[${hi}])`, SAY.pivotPlaced({
        pivot,
        from: hi,
        to: finalPivotIndex,
      }), {
        lo,
        hi,
        pivotIndex: finalPivotIndex,
        boundaryIndex,
        swapped: [finalPivotIndex, hi],
        displaced,
      });
    } else {
      pushStep(16, `pivot remains at index ${hi}`, SAY.pivotAlreadyPlaced({ pivot, index: hi }), {
        lo,
        hi,
        pivotIndex: hi,
        boundaryIndex,
      });
    }

    return finalPivotIndex;
  };

  if (array.length > 0) sort(0, array.length - 1);
  pushStep(19, "sorted", SAY.done(), { lo: 0, hi: array.length - 1 });
  return steps;
}
