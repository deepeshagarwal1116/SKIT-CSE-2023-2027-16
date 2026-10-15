// Step generator for the Selection Sort visualizer. Pure: no React.

export const CODE = {
  1: "for (int i = 0; i < n - 1; i++) {",
  2: "  int minIndex = i;",
  3: "  for (int j = i + 1; j < n; j++) {",
  4: "    if (a[j] < a[minIndex]) {",
  5: "      minIndex = j;",
  6: "    }",
  7: "  }",
  8: "  if (minIndex != i) {",
  9: "    swap(a[i], a[minIndex]);",
  10: "  }",
  11: "}",
  12: "// The array is sorted.",
};

const SAY = {
  start: ({ n }) => ({
    en: `We will sort ${n} numbers. For each position, scan the remaining values, find the smallest, and move it into place.`,
    hinglish: {
      text: `Hum ${n} numbers ko sort karenge. Har position ke liye baaki values scan karenge, sabse chhoti value dhoondhenge, aur use sahi jagah rakhenge.`,
      speech: `हम ${n} नंबर्स को सॉर्ट करेंगे। हर पोज़िशन के लिए बाकी वैल्यूज़ स्कैन करेंगे, सबसे छोटी वैल्यू ढूँढेंगे, और उसे सही जगह रखेंगे।`,
    },
  }),
  pass: ({ pass, value, index }) => ({
    en: `Pass ${pass}: start by treating ${value} at index ${index} as the smallest value seen so far.`,
    hinglish: {
      text: `Pass ${pass}: index ${index} par ${value} ko abhi tak ki sabse chhoti value maano.`,
      speech: `पास ${pass}: इंडेक्स ${index} पर ${value} को अभी तक की सबसे छोटी वैल्यू मानो।`,
    },
  }),
  compare: ({ candidate, smallest, j, minIndex }) => ({
    en: `Compare ${candidate} at index ${j} with the current smallest value ${smallest} at index ${minIndex}.`,
    hinglish: {
      text: `Index ${j} par ${candidate} ko index ${minIndex} ki current smallest value ${smallest} se compare karo.`,
      speech: `इंडेक्स ${j} पर ${candidate} को इंडेक्स ${minIndex} की करंट स्मॉलेस्ट वैल्यू ${smallest} से कम्पेयर करो।`,
    },
  }),
  newMinimum: ({ candidate, j }) => ({
    en: `${candidate} is smaller, so it becomes the new smallest value at index ${j}.`,
    hinglish: {
      text: `${candidate} chhota hai, isliye index ${j} par yeh nayi smallest value ban jaata hai.`,
      speech: `${candidate} छोटा है, इसलिए इंडेक्स ${j} पर यह नई स्मॉलेस्ट वैल्यू बन जाता है।`,
    },
  }),
  keepMinimum: ({ candidate, smallest }) => ({
    en: `${candidate} is not smaller than ${smallest}, so keep the current minimum.`,
    hinglish: {
      text: `${candidate}, ${smallest} se chhota nahi hai, isliye current minimum ko rakho.`,
      speech: `${candidate}, ${smallest} से छोटा नहीं है, इसलिए करंट मिनिमम को रखो।`,
    },
  }),
  swap: ({ value, minimum, index, minIndex }) => ({
    en: `${minimum} is the smallest value. Swap it from index ${minIndex} into position ${index}, replacing ${value}.`,
    hinglish: {
      text: `${minimum} sabse chhoti value hai. Ise index ${minIndex} se index ${index} par laane ke liye ${value} ke saath swap karo.`,
      speech: `${minimum} सबसे छोटी वैल्यू है। इसे इंडेक्स ${minIndex} से इंडेक्स ${index} पर लाने के लिए ${value} के साथ स्वैप करो।`,
    },
  }),
  inPlace: ({ value, index }) => ({
    en: `${value} is already the smallest value at index ${index}, so no swap is needed.`,
    hinglish: {
      text: `${value} pehle se index ${index} par sabse chhoti value hai, isliye swap ki zaroorat nahi.`,
      speech: `${value} पहले से इंडेक्स ${index} पर सबसे छोटी वैल्यू है, इसलिए स्वैप की ज़रूरत नहीं।`,
    },
  }),
  placed: ({ value, index }) => ({
    en: `${value} is now in its final position at index ${index}.`,
    hinglish: {
      text: `${value} ab apni final position index ${index} par hai.`,
      speech: `${value} अब अपनी फाइनल पोज़िशन इंडेक्स ${index} पर है।`,
    },
  }),
  done: () => ({
    en: "The array is sorted.",
    hinglish: { text: "Array sort ho gaya.", speech: "ऐरे सॉर्ट हो गया।" },
  }),
};

/**
 * @param {number[]} input
 * @returns steps with array state, current indices, comparison/swap counts, code line, and narration
 */
export function selectionSortSteps(input) {
  const array = input.slice();
  const n = array.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let sortedThrough = -1;
  let pass = 0;

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({
      array: array.slice(),
      i: null,
      j: null,
      minIndex: null,
      compare: null,
      swapped: null,
      sortedThrough,
      pass,
      comparisons,
      swaps,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });

  push(1, `n = ${n}`, SAY.start({ n }));

  for (let i = 0; i < n - 1; i++) {
    pass = i + 1;
    let minIndex = i;
    push(2, `minIndex = ${i}`, SAY.pass({ pass, value: array[i], index: i }), { i, minIndex });

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      push(
        4,
        `a[${j}] = ${array[j]} < a[${minIndex}] = ${array[minIndex]} ?`,
        SAY.compare({ candidate: array[j], smallest: array[minIndex], j, minIndex }),
        { i, j, minIndex, compare: [j, minIndex] },
      );

      if (array[j] < array[minIndex]) {
        minIndex = j;
        push(5, `minIndex = ${j}`, SAY.newMinimum({ candidate: array[j], j }), { i, j, minIndex });
      } else {
        push(4, `${array[j]} >= ${array[minIndex]}: keep minIndex`, SAY.keepMinimum({ candidate: array[j], smallest: array[minIndex] }), {
          i,
          j,
          minIndex,
          compare: [j, minIndex],
        });
      }
    }

    if (minIndex !== i) {
      const value = array[i];
      const minimum = array[minIndex];
      [array[i], array[minIndex]] = [array[minIndex], array[i]];
      swaps++;
      push(9, `swap(a[${i}], a[${minIndex}])`, SAY.swap({ value, minimum, index: i, minIndex }), {
        i,
        minIndex,
        swapped: [i, minIndex],
      });
    } else {
      push(8, `minIndex == ${i}: no swap`, SAY.inPlace({ value: array[i], index: i }), { i, minIndex });
    }

    sortedThrough = i;
    push(11, `a[${i}] = ${array[i]} is in place`, SAY.placed({ value: array[i], index: i }), { i, minIndex });
  }

  sortedThrough = n - 1;
  push(12, "sorted", SAY.done());
  return steps;
}
