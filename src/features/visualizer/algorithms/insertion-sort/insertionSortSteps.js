// Step generator for the Insertion Sort visualizer. Pure: no React.

export const CODE = {
  1: "for (int i = 1; i < n; i++) {",
  2: "  int key = a[i];",
  3: "  int j = i - 1;",
  4: "  while (j >= 0 && a[j] > key) {",
  5: "    a[j + 1] = a[j];",
  6: "    j--;",
  7: "  }",
  8: "  a[j + 1] = key;",
  9: "}",
  10: "// The array is sorted.",
};

const SAY = {
  start: ({ n }) => ({
    en: `We will sort ${n} numbers. The first value is already a sorted prefix. Take each next value as a key, shift larger prefix values right, and insert the key into the open position.`,
    hinglish: {
      text: `Hum ${n} numbers ko sort karenge. Pehli value sorted prefix hai. Agli value ko key banakar bade prefix values ko right shift karo, phir key ko khaali jagah par daalo.`,
      speech: `हम ${n} नंबर्स को सॉर्ट करेंगे। पहली वैल्यू सॉर्टेड प्रीफिक्स है। अगली वैल्यू को की बनाकर बड़े प्रीफिक्स वैल्यूज़ को राइट शिफ्ट करो, फिर की को खाली जगह पर डालो।`,
    },
  }),
  takeKey: ({ pass, key, index }) => ({
    en: `Pass ${pass}: hold ${key} from index ${index} as the key. The sorted prefix ends just before it.`,
    hinglish: {
      text: `Pass ${pass}: index ${index} se ${key} ko key ke roop mein hold karo. Sorted prefix isse ek position pehle khatam hota hai.`,
      speech: `पास ${pass}: इंडेक्स ${index} से ${key} को की के रूप में होल्ड करो। सॉर्टेड प्रीफिक्स इससे एक पोज़िशन पहले खत्म होता है।`,
    },
  }),
  compare: ({ value, key, index }) => ({
    en: `Compare ${value} at index ${index} with the held key ${key}.`,
    hinglish: {
      text: `Index ${index} par ${value} ko hold ki hui key ${key} se compare karo.`,
      speech: `इंडेक्स ${index} पर ${value} को होल्ड की हुई की ${key} से कम्पेयर करो।`,
    },
  }),
  shift: ({ value, key, from, to }) => ({
    en: `${value} is greater than ${key}, so shift it one position right from index ${from} to index ${to}.`,
    hinglish: {
      text: `${value}, ${key} se bada hai, isliye ise index ${from} se index ${to} tak ek position right shift karo.`,
      speech: `${value}, ${key} से बड़ा है, इसलिए इसे इंडेक्स ${from} से इंडेक्स ${to} तक एक पोज़िशन राइट शिफ्ट करो।`,
    },
  }),
  continue: ({ index }) => ({
    en: `Move one position left to index ${index} and check the next value in the sorted prefix.`,
    hinglish: {
      text: `Ek position left index ${index} par jao aur sorted prefix ki agli value check karo.`,
      speech: `एक पोज़िशन लेफ्ट इंडेक्स ${index} पर जाओ और सॉर्टेड प्रीफिक्स की अगली वैल्यू चेक करो।`,
    },
  }),
  stop: ({ value, key }) => ({
    en: `${value} is not greater than ${key}, so the key belongs after it. Stop shifting.`,
    hinglish: {
      text: `${value}, ${key} se bada nahi hai, isliye key iske baad aayegi. Shifting roko.`,
      speech: `${value}, ${key} से बड़ा नहीं है, इसलिए की इसके बाद आएगी। शिफ्टिंग रोको।`,
    },
  }),
  reachedStart: ({ key }) => ({
    en: `The scan reached the start of the array. Insert ${key} at index 0.`,
    hinglish: {
      text: `Scan array ke start tak pahunch gaya. ${key} ko index 0 par daalo.`,
      speech: `स्कैन ऐरे के स्टार्ट तक पहुँच गया। ${key} को इंडेक्स 0 पर डालो।`,
    },
  }),
  insert: ({ key, index }) => ({
    en: `Insert the held key ${key} into the open position at index ${index}.`,
    hinglish: {
      text: `Hold ki hui key ${key} ko index ${index} ki khaali jagah par daalo.`,
      speech: `होल्ड की हुई की ${key} को इंडेक्स ${index} की खाली जगह पर डालो।`,
    },
  }),
  placed: ({ key, index }) => ({
    en: `${key} is in its correct position at index ${index}. The prefix through this position is sorted.`,
    hinglish: {
      text: `${key} index ${index} par apni sahi position mein hai. Is position tak ka prefix sorted hai.`,
      speech: `${key} इंडेक्स ${index} पर अपनी सही पोज़िशन में है। इस पोज़िशन तक का प्रीफिक्स सॉर्टेड है।`,
    },
  }),
  done: () => ({
    en: "The array is sorted. Insertion Sort kept equal values in their original relative order by shifting only strictly larger values.",
    hinglish: {
      text: "Array sort ho gaya. Insertion Sort ne sirf strictly bade values shift karke equal values ka original order banaye rakha.",
      speech: "ऐरे सॉर्ट हो गया। इंसर्शन सॉर्ट ने सिर्फ सख्ती से बड़ी वैल्यूज़ शिफ्ट करके इक्वल वैल्यूज़ का ओरिजिनल ऑर्डर बनाए रखा।",
    },
  }),
};

/**
 * Each snapshot includes a null slot where the key is being held outside the array.
 * `key` contains that value until it is inserted into the slot.
 *
 * @param {number[]} input
 * @returns steps with array state, insertion pointers, comparisons, shifts, code line, and narration
 */
export function insertionSortSteps(input) {
  const array = input.slice();
  const n = array.length;
  const steps = [];
  let comparisons = 0;
  let shifts = 0;
  let sortedThrough = n === 0 ? -1 : 0;
  let pass = 0;

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({
      array: array.slice(),
      i: null,
      j: null,
      key: null,
      compare: null,
      shifted: null,
      sortedThrough,
      pass,
      comparisons,
      shifts,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });

  push(1, `n = ${n}`, SAY.start({ n }));

  for (let i = 1; i < n; i++) {
    pass = i;
    const key = array[i];
    array[i] = null;
    let j = i - 1;

    push(2, `key = ${key}`, SAY.takeKey({ pass, key, index: i }), { i, j, key });
    push(3, `j = ${j}`, SAY.continue({ index: j }), { i, j, key });

    while (j >= 0) {
      comparisons++;
      push(
        4,
        `a[${j}] = ${array[j]} > key = ${key} ?`,
        SAY.compare({ value: array[j], key, index: j }),
        { i, j, key, compare: [j] },
      );

      if (array[j] > key) {
        const value = array[j];
        array[j + 1] = value;
        array[j] = null;
        shifts++;
        push(5, `a[${j + 1}] = a[${j}] = ${value}`, SAY.shift({ value, key, from: j, to: j + 1 }), {
          i,
          j,
          key,
          shifted: [j, j + 1],
        });
        j--;
        if (j >= 0) {
          push(6, `j = ${j}`, SAY.continue({ index: j }), { i, j, key });
        }
      } else {
        push(7, `${array[j]} <= ${key}: stop shifting`, SAY.stop({ value: array[j], key }), { i, j, key, compare: [j] });
        break;
      }
    }

    if (j < 0) {
      push(7, "j < 0: reached the start", SAY.reachedStart({ key }), { i, j, key });
    }

    const insertionIndex = j + 1;
    array[insertionIndex] = key;
    push(8, `a[${insertionIndex}] = key = ${key}`, SAY.insert({ key, index: insertionIndex }), {
      i,
      j,
      key,
      insertedAt: insertionIndex,
    });

    sortedThrough = i;
    push(9, `a[0..${i}] is sorted`, SAY.placed({ key, index: insertionIndex }), { i, j, key, insertedAt: insertionIndex });
  }

  sortedThrough = n - 1;
  push(10, "sorted", SAY.done());
  return steps;
}
