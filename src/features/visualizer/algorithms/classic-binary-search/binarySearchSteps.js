// Pure step generator for the Binary Search visualizer. Kept free of React so it can be
// unit-tested; the component only renders the step it is given.

/** Shown in the code panel; the keys are line numbers referenced by `line` below. */
export const CODE = {
  1: "int lo = 0, hi = n - 1;",
  2: "while (lo <= hi) {",
  3: "  int mid = lo + (hi - lo) / 2;",
  4: "  if (a[mid] == target) return mid;",
  5: "  if (a[mid] < target) lo = mid + 1;",
  6: "  else hi = mid - 1;",
  7: "}",
  8: "return -1;",
};

/**
 * Each step has `message` (short technical line, shown under the explanation) and
 * `narration` (a plain English sentence written to be read aloud and translated).
 * Say "the low pointer", not just "Low": bare variable names get translated as ordinary
 * words ("Low moves" became "moves less" in Marathi).
 *
 * @param {number[]} array  sorted ascending
 * @param {number} target
 * @returns {{ lo:number, hi:number, mid:number|null, line:number, message:string, narration:string, found:number|null }[]}
 */
export function binarySearchSteps(array, target) {
  const steps = [];
  let lo = 0;
  let hi = array.length - 1;
  const push = (line, message, narration, extra = {}) =>
    steps.push({ lo, hi, mid: null, found: null, line, message, narration, ...extra });

  push(1, `lo = 0, hi = ${hi}`, `We are searching for ${target}. We start with the whole array, from index 0 to index ${hi}.`);

  while (true) {
    if (lo > hi) {
      push(2, `lo (${lo}) > hi (${hi})`, `The low pointer is now past the high pointer, so there is nothing left to search.`);
      push(8, `return -1`, `${target} is not in the array. It would be inserted at index ${lo}.`);
      return steps;
    }
    push(2, `lo (${lo}) <= hi (${hi})`, `The range from index ${lo} to index ${hi} is not empty, so we keep searching.`);

    const mid = lo + Math.floor((hi - lo) / 2);
    push(3, `mid = ${lo} + (${hi} - ${lo}) / 2 = ${mid}`, `The middle index is ${mid}, and the value there is ${array[mid]}.`, { mid });

    if (array[mid] === target) {
      push(4, `a[${mid}] == ${target}`, `${array[mid]} is equal to the target. We found it at index ${mid}.`, { mid, found: mid });
      return steps;
    }

    if (array[mid] < target) {
      push(5, `a[${mid}] < ${target}  =>  lo = ${mid + 1}`, `${array[mid]} is smaller than ${target}, so the target can only be on the right side. The low pointer moves to index ${mid + 1}.`, { mid });
      lo = mid + 1;
    } else {
      push(6, `a[${mid}] > ${target}  =>  hi = ${mid - 1}`, `${array[mid]} is greater than ${target}, so the target can only be on the left side. The high pointer moves to index ${mid - 1}.`, { mid });
      hi = mid - 1;
    }
  }
}

/** Parse "1, 3, 5" into sorted numbers. Throws a readable error for bad input. */
export function parseArrayInput(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one number.");
  // Keep the array on one row: pointers are positioned against a single line of cells.
  if (parts.length > 12) throw new Error("Use 12 numbers or fewer.");
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  return nums.sort((a, b) => a - b);
}
