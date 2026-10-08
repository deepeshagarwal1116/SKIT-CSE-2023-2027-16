// Input helpers shared by visualizers. Pure functions, unit-tested in parse.test.js.

/**
 * Parse "5, 1 3" into numbers. Throws an Error with a message fit to show the student.
 * @param {string} text
 * @param {{ min?: number, max?: number, maxCount?: number, minCount?: number, integers?: boolean }} rules
 */
export function parseNumbers(text, { min = -999, max = 999, maxCount = 12, minCount = 1, integers = true } = {}) {
  const parts = String(text).split(/[\s,]+/).filter(Boolean);
  if (parts.length < minCount) throw new Error(minCount === 1 ? "Enter at least one number." : `Enter at least ${minCount} numbers.`);
  if (parts.length > maxCount) throw new Error(`Use ${maxCount} numbers or fewer.`);
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("Use numbers only, separated by commas.");
  if (integers && nums.some((n) => !Number.isInteger(n))) throw new Error("Use whole numbers.");
  if (nums.some((n) => n < min || n > max)) throw new Error(`Use numbers from ${min} to ${max}.`);
  return nums;
}

/** Parse one whole number in [min, max]. */
export function parseInteger(text, { min, max, name = "a number" }) {
  const n = Number(String(text).trim());
  if (String(text).trim() === "" || !Number.isInteger(n) || n < min || n > max) {
    throw new Error(`Enter ${name} from ${min} to ${max}.`);
  }
  return n;
}

/** `count` random whole numbers in [min, max], as "a, b, c" for an input box. */
export function randomNumbers(count, min, max, random = Math.random) {
  return Array.from({ length: count }, () => min + Math.floor(random() * (max - min + 1))).join(", ");
}
