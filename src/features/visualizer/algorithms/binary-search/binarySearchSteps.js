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
 * @param {number[]} array  sorted ascending
 * @param {number} target
 * @returns {{ lo:number, hi:number, mid:number|null, line:number, message:string, found:number|null }[]}
 */
export function binarySearchSteps(array, target) {
  const steps = [];
  let lo = 0;
  let hi = array.length - 1;
  const push = (line, message, extra = {}) => steps.push({ lo, hi, mid: null, found: null, line, message, ...extra });

  push(1, `Search the whole array: lo = 0, hi = ${hi}.`);

  while (true) {
    if (lo > hi) {
      push(2, `lo (${lo}) > hi (${hi}): the range is empty.`);
      push(8, `${target} is not in the array. It would be inserted at index ${lo}.`);
      return steps;
    }
    push(2, `lo (${lo}) ≤ hi (${hi}), so keep searching.`);

    const mid = lo + Math.floor((hi - lo) / 2);
    push(3, `mid = ${lo} + (${hi} - ${lo}) / 2 = ${mid}. a[mid] = ${array[mid]}.`, { mid });

    if (array[mid] === target) {
      push(4, `a[${mid}] = ${array[mid]} equals the target. Found at index ${mid}!`, { mid, found: mid });
      return steps;
    }

    if (array[mid] < target) {
      push(5, `${array[mid]} < ${target}: the target can only be to the right. lo = ${mid + 1}.`, { mid });
      lo = mid + 1;
    } else {
      push(6, `${array[mid]} > ${target}: the target can only be to the left. hi = ${mid - 1}.`, { mid });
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
