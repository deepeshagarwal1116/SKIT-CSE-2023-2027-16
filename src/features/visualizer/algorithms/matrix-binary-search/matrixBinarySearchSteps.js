// Pure step generator for Matrix Binary Search.

export const CODE = {
  1: "int lo = 0, hi = rows * cols - 1;",
  2: "while (lo <= hi) {",
  3: "  int mid = lo + (hi - lo) / 2;",
  4: "  int row = mid / cols, col = mid % cols;",
  5: "  if (matrix[row][col] == target) return mid;",
  6: "  if (matrix[row][col] < target) lo = mid + 1;",
  7: "  else hi = mid - 1;",
  8: "}",
  9: "return false;",
};

const SAY = {
  start: ({ target, rows, cols }) => ({
    en: `We search for ${target} in a ${rows} by ${cols} sorted matrix. The matrix is treated as one flat, sorted range.`,
    hinglish: {
      text: `Hum ${target} ko ${rows} by ${cols} sorted matrix mein search kar rahe hain. Matrix ko ek flat, sorted range ki tarah dekhte hain.`,
      speech: `हम ${target} को ${rows} बाय ${cols} सॉर्टेड मैट्रिक्स में सर्च कर रहे हैं। मैट्रिक्स को एक फ्लैट, सॉर्टेड रेंज की तरह देखते हैं।`,
    },
  }),
  middle: ({ mid, row, col, value }) => ({
    en: `Flat index ${mid} maps to row ${row}, column ${col}, whose value is ${value}.`,
    hinglish: {
      text: `Flat index ${mid}, row ${row}, column ${col} par jata hai, jahan value ${value} hai.`,
      speech: `फ्लैट इंडेक्स ${mid}, रो ${row}, कॉलम ${col} पर जाता है, जहाँ वैल्यू ${value} है।`,
    },
  }),
  keepSearching: ({ lo, hi }) => ({
    en: `The flat search range is still active from index ${lo} to index ${hi}.`,
    hinglish: {
      text: `Flat search range abhi index ${lo} se index ${hi} tak active hai.`,
      speech: `फ्लैट सर्च रेंज अभी इंडेक्स ${lo} से इंडेक्स ${hi} तक एक्टिव है।`,
    },
  }),
  found: ({ row, col, value }) => ({
    en: `We found ${value} at row ${row}, column ${col}.`,
    hinglish: {
      text: `Humein ${value}, row ${row}, column ${col} par mil gaya.`,
      speech: `हमें ${value}, रो ${row}, कॉलम ${col} पर मिल गया।`,
    },
  }),
  goRight: ({ value, target, next }) => ({
    en: `${value} is smaller than ${target}, so low moves to flat index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se chhota hai, isliye low flat index ${next} par jayega.`,
      speech: `${value}, ${target} से छोटा है, इसलिए लो फ्लैट इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  goLeft: ({ value, target, next }) => ({
    en: `${value} is greater than ${target}, so high moves to flat index ${next}.`,
    hinglish: {
      text: `${value}, ${target} se bada hai, isliye high flat index ${next} par jayega.`,
      speech: `${value}, ${target} से बड़ा है, इसलिए हाई फ्लैट इंडेक्स ${next} पर जाएगा।`,
    },
  }),
  notFound: ({ target }) => ({
    en: `${target} is not present in the matrix.`,
    hinglish: {
      text: `${target} matrix mein present nahi hai.`,
      speech: `${target} मैट्रिक्स में प्रेजेंट नहीं है।`,
    },
  }),
};

export function matrixBinarySearchSteps(matrix, target) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let lo = 0;
  let hi = rows * cols - 1;
  const steps = [];
  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ lo, hi, mid: null, row: null, col: null, found: null, line, message, narration: en, authored, ...extra });

  push(1, `lo = 0, hi = ${hi}`, SAY.start({ target, rows, cols }));

  while (lo <= hi) {
    push(2, `lo (${lo}) <= hi (${hi})`, SAY.keepSearching({ lo, hi }));
    const mid = lo + Math.floor((hi - lo) / 2);
    const row = Math.floor(mid / cols);
    const col = mid % cols;
    const value = matrix[row][col];
    push(3, `mid = ${mid}; matrix[${row}][${col}] = ${value}`, SAY.middle({ mid, row, col, value }), { mid, row, col });

    if (value === target) {
      push(5, `matrix[${row}][${col}] == ${target}`, SAY.found({ row, col, value }), { mid, row, col, found: { row, col } });
      return steps;
    }
    if (value < target) {
      push(6, `matrix[${row}][${col}] < ${target}  =>  lo = ${mid + 1}`, SAY.goRight({ value, target, next: mid + 1 }), { mid, row, col });
      lo = mid + 1;
    } else {
      push(7, `matrix[${row}][${col}] > ${target}  =>  hi = ${mid - 1}`, SAY.goLeft({ value, target, next: mid - 1 }), { mid, row, col });
      hi = mid - 1;
    }
  }

  push(9, "return false", SAY.notFound({ target }));
  return steps;
}

export function parseMatrixInput(text) {
  const rowTexts = text.split("|").map((row) => row.trim()).filter(Boolean);
  if (!rowTexts.length) throw new Error("Enter at least one matrix row.");
  if (rowTexts.length > 6) throw new Error("Use 6 rows or fewer.");

  const matrix = rowTexts.map((rowText) => {
    const values = rowText.split(/[\s,]+/).filter(Boolean).map(Number);
    if (!values.length || values.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by spaces or commas.");
    if (values.length > 6) throw new Error("Use 6 columns or fewer.");
    return values;
  });

  const cols = matrix[0].length;
  if (matrix.some((row) => row.length !== cols)) throw new Error("Every row must contain the same number of columns.");
  const flat = matrix.flat();
  for (let i = 1; i < flat.length; i++) {
    if (flat[i] < flat[i - 1]) throw new Error("Enter a row-major sorted matrix.");
  }
  return matrix;
}
