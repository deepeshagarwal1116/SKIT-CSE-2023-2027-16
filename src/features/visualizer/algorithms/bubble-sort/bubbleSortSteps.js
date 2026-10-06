// Step generator for the Bubble Sort visualizer (example of the Bars kit). Pure: no React.

export const CODE = {
  1: "for (int i = 0; i < n - 1; i++) {",
  2: "  bool swapped = false;",
  3: "  for (int j = 0; j < n - 1 - i; j++) {",
  4: "    if (a[j] > a[j + 1]) {",
  5: "      swap(a[j], a[j + 1]); swapped = true;",
  6: "    }",
  7: "  }",
  8: "  if (!swapped) break;",
  9: "}",
};

/**
 * What each step says. `en` is spoken and machine-translated; Hinglish has `text` (Roman,
 * shown) and `speech` (Devanagari, read by a Hindi voice). Name things ("the left value")
 * rather than using bare variable names.
 */
const SAY = {
  start: ({ n }) => ({
    en: `We will sort ${n} numbers. In every pass, neighbours that are in the wrong order are swapped, so the largest remaining value bubbles to the end.`,
    hinglish: {
      text: `Hum ${n} numbers ko sort karenge. Har pass mein galat order wale neighbours swap hote hain, isliye sabse bada bacha hua number end tak bubble ho jaata hai.`,
      speech: `हम ${n} नंबर्स को सॉर्ट करेंगे। हर पास में गलत ऑर्डर वाले नेबर्स स्वैप होते हैं, इसलिए सबसे बड़ा बचा हुआ नंबर एंड तक बबल हो जाता है।`,
    },
  }),
  pass: ({ pass }) => ({
    en: `Pass ${pass} begins. Nothing has been swapped in this pass yet.`,
    hinglish: {
      text: `Pass ${pass} shuru hota hai. Is pass mein abhi tak kuch swap nahi hua.`,
      speech: `पास ${pass} शुरू होता है। इस पास में अभी तक कुछ स्वैप नहीं हुआ।`,
    },
  }),
  compare: ({ left, right, j }) => ({
    en: `Compare the values at index ${j} and index ${j + 1}: ${left} and ${right}.`,
    hinglish: {
      text: `Index ${j} aur index ${j + 1} ki values compare karo: ${left} aur ${right}.`,
      speech: `इंडेक्स ${j} और इंडेक्स ${j + 1} की वैल्यूज़ कम्पेयर करो: ${left} और ${right}।`,
    },
  }),
  swap: ({ left, right }) => ({
    en: `${left} is greater than ${right}, so they are in the wrong order. Swap them.`,
    hinglish: {
      text: `${left}, ${right} se bada hai, matlab order galat hai. Dono ko swap karo.`,
      speech: `${left}, ${right} से बड़ा है, मतलब ऑर्डर गलत है। दोनों को स्वैप करो।`,
    },
  }),
  keep: ({ left, right }) => ({
    en: `${left} is not greater than ${right}, so they are already in order. No swap.`,
    hinglish: {
      text: `${left}, ${right} se bada nahi hai, to order sahi hai. Swap ki zaroorat nahi.`,
      speech: `${left}, ${right} से बड़ा नहीं है, तो ऑर्डर सही है। स्वैप की ज़रूरत नहीं।`,
    },
  }),
  placed: ({ value, index }) => ({
    en: `End of the pass. ${value} has reached its final place at index ${index}.`,
    hinglish: {
      text: `Pass khatam. ${value} apni final jagah index ${index} par pahunch gaya.`,
      speech: `पास खत्म। ${value} अपनी फाइनल जगह इंडेक्स ${index} पर पहुँच गया।`,
    },
  }),
  early: () => ({
    en: `No swaps happened in this pass, so the array is already sorted. We can stop early.`,
    hinglish: {
      text: `Is pass mein ek bhi swap nahi hua, matlab array pehle se sorted hai. Hum yahin ruk sakte hain.`,
      speech: `इस पास में एक भी स्वैप नहीं हुआ, मतलब ऐरे पहले से सॉर्टेड है। हम यहीं रुक सकते हैं।`,
    },
  }),
  done: () => ({
    en: `The array is sorted.`,
    hinglish: { text: `Array sort ho gaya.`, speech: `ऐरे सॉर्ट हो गया।` },
  }),
};

/**
 * @param {number[]} input
 * @returns steps: { array, j, compare: [a, b] | null, swapped: [a, b] | null, sortedFrom, pass,
 *                   comparisons, swaps, line, message, narration, authored }
 */
export function bubbleSortSteps(input) {
  const a = input.slice();
  const n = a.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let sortedFrom = n; // a[sortedFrom..] is in its final place
  let pass = 0;

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ array: a.slice(), j: null, compare: null, swapped: null, sortedFrom, pass, comparisons, swaps, line, message, narration: en, authored, ...extra });

  push(1, `n = ${n}`, SAY.start({ n }));

  for (let i = 0; i < n - 1; i++) {
    pass = i + 1;
    let swappedInPass = false;
    push(2, `pass ${pass}: swapped = false`, SAY.pass({ pass }));

    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      push(4, `a[${j}] = ${a[j]} > a[${j + 1}] = ${a[j + 1]} ?`, SAY.compare({ left: a[j], right: a[j + 1], j }), { j, compare: [j, j + 1] });
      if (a[j] > a[j + 1]) {
        const [left, right] = [a[j], a[j + 1]];
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
        swappedInPass = true;
        push(5, `swap(a[${j}], a[${j + 1}])`, SAY.swap({ left, right }), { j, swapped: [j, j + 1] });
      } else {
        push(4, `${a[j]} <= ${a[j + 1]}: no swap`, SAY.keep({ left: a[j], right: a[j + 1] }), { j, compare: [j, j + 1] });
      }
    }

    sortedFrom = n - 1 - i;
    push(7, `a[${sortedFrom}] = ${a[sortedFrom]} is in place`, SAY.placed({ value: a[sortedFrom], index: sortedFrom }));

    if (!swappedInPass) {
      sortedFrom = 0;
      push(8, "swapped == false: break", SAY.early());
      return steps;
    }
  }

  sortedFrom = 0;
  push(9, "sorted", SAY.done());
  return steps;
}
