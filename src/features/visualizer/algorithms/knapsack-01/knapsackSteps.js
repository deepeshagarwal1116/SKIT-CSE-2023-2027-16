export const CODE = {
  1: "Create dp[0..n][0..capacity];",
  2: "dp[0][c] = 0 for every capacity c;",
  3: "for each item i:",
  4: "  for capacity c = 0..W:",
  5: "    skip = dp[i - 1][c];",
  6: "    take = value[i] + dp[i - 1][c - weight[i]], if it fits;",
  7: "    dp[i][c] = max(skip, take);",
  8: "trace backward to find selected items;",
  9: "return dp[n][W];",
};

const cloneTable = (table) => table.map((row) => row.slice());
const authored = {
  hinglish: {
    text: "Har item ko le ya chhod kar DP table fill karte hain.",
    speech: "हर आइटम को लेकर या छोड़कर डी पी टेबल भरते हैं।",
  },
};

export function knapsackSteps(inputWeights, inputValues, capacity) {
  if (!Array.isArray(inputWeights) || inputWeights.length === 0) {
    throw new TypeError("Enter at least one item weight.");
  }
  if (!Array.isArray(inputValues) || inputValues.length !== inputWeights.length) {
    throw new TypeError("Enter one value for every item weight.");
  }
  if (inputWeights.some((weight) => !Number.isInteger(weight) || weight <= 0)) {
    throw new RangeError("Item weights must be positive whole numbers.");
  }
  if (inputValues.some((value) => !Number.isInteger(value) || value < 0)) {
    throw new RangeError("Item values must be non-negative whole numbers.");
  }
  if (!Number.isInteger(capacity) || capacity < 0) {
    throw new RangeError("Capacity must be a non-negative whole number.");
  }

  const weights = inputWeights.slice();
  const values = inputValues.slice();
  const dp = Array.from({ length: weights.length + 1 }, () => Array(capacity + 1).fill(null));
  const steps = [];
  const push = (line, phase, message, extra = {}) => {
    steps.push({
      dp: cloneTable(dp),
      weights,
      values,
      capacity,
      line,
      phase,
      message,
      narration: message,
      authored,
      currentCell: null,
      currentItem: null,
      sources: [],
      selectedItems: [],
      result: null,
      totalWeight: null,
      ...extra,
    });
  };

  push(1, "start", `Choose items with total weight at most ${capacity} and maximum value.`);

  for (let c = 0; c <= capacity; c++) dp[0][c] = 0;
  push(2, "initialize", "With no available items, every capacity has value zero.");

  for (let row = 1; row <= weights.length; row++) {
    const weight = weights[row - 1];
    const value = values[row - 1];
    push(3, "item", `Consider item ${row}: weight ${weight}, value ${value}.`);

    for (let currentCapacity = 0; currentCapacity <= capacity; currentCapacity++) {
      const skip = dp[row - 1][currentCapacity];
      const fits = weight <= currentCapacity;
      const take = fits ? value + dp[row - 1][currentCapacity - weight] : null;
      dp[row][currentCapacity] = fits ? Math.max(skip, take) : skip;
      const sources = [{ row: row - 1, column: currentCapacity, selected: !fits || skip >= take }];
      if (fits) {
        sources.push({
          row: row - 1,
          column: currentCapacity - weight,
          selected: take > skip,
        });
      }

      const choice = !fits
        ? `item ${row} does not fit, so skip with value ${skip}`
        : take > skip
          ? `take gives ${take}, better than skip at ${skip}`
          : take < skip
            ? `skip gives ${skip}, better than take at ${take}`
            : `take and skip tie at ${skip}; keep the skip choice`;
      push(7, "fill", `At capacity ${currentCapacity}, ${choice}.`, {
        currentCell: { row, column: currentCapacity },
        currentItem: row,
        sources,
      });
    }
  }

  let row = weights.length;
  let remaining = capacity;
  const selectedItems = [];
  const backtrackPath = [];
  while (row > 0) {
    const cell = { row, column: remaining };
    backtrackPath.push(cell);
    if (dp[row][remaining] > dp[row - 1][remaining]) {
      selectedItems.push(row - 1);
      remaining -= weights[row - 1];
    }
    row--;
    push(8, "backtrack", `Trace item ${cell.row}; ${selectedItems.includes(cell.row - 1) ? "take it" : "skip it"}.`, {
      currentCell: cell,
      currentItem: cell.row,
      sources: [{ row, column: remaining, selected: true }],
      selectedItems: selectedItems.slice(),
      totalWeight: selectedItems.reduce((sum, index) => sum + weights[index], 0),
      backtrackPath: backtrackPath.map((item) => ({ ...item })),
    });
  }

  selectedItems.reverse();
  const result = dp[weights.length][capacity];
  const totalWeight = selectedItems.reduce((sum, index) => sum + weights[index], 0);
  push(9, "done", `Maximum value is ${result} with total weight ${totalWeight}.`, {
    currentCell: { row: weights.length, column: capacity },
    selectedItems,
    totalWeight,
    result,
    backtrackPath,
  });
  return steps;
}
