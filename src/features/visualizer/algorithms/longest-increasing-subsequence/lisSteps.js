export const CODE = {
  1: "Create dp[0..n - 1], all dp[i] = 1;",
  2: "for i = 1..n - 1:",
  3: "  for j = 0..i - 1:",
  4: "    if nums[j] < nums[i]:",
  5: "      dp[i] = max(dp[i], dp[j] + 1);",
  6: "return max(dp);",
};

const cloneArray = (array) => array.slice();

export function lisSteps(inputNumbers) {
  if (!Array.isArray(inputNumbers) || inputNumbers.length === 0) {
    throw new TypeError("Enter at least one number.");
  }
  if (inputNumbers.some((value) => !Number.isInteger(value))) {
    throw new TypeError("All LIS values must be integers.");
  }

  const nums = inputNumbers.slice();
  const dp = Array(nums.length).fill(1);
  const predecessors = Array(nums.length).fill(-1);
  const steps = [];
  const push = (line, phase, message, extra = {}) => {
    steps.push({
      nums: cloneArray(nums),
      dp: cloneArray(dp),
      predecessors: cloneArray(predecessors),
      line,
      phase,
      message,
      narration: message,
      currentIndex: null,
      compareIndex: null,
      sources: [],
      result: null,
      ...extra,
    });
  };

  push(1, "start", `Find the longest strictly increasing subsequence of [${nums.join(", ")}].`);

  for (let i = 0; i < nums.length; i++) {
    push(2, "choose", `Start position ${i} with value ${nums[i]}; every element is an LIS of length 1.`);
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) {
        const candidate = dp[j] + 1;
        if (candidate > dp[i]) {
          dp[i] = candidate;
          predecessors[i] = j;
          push(5, "fill", `${nums[j]} < ${nums[i]}, so dp[${i}] can grow from dp[${j}] to ${candidate}.`, {
            currentIndex: i,
            compareIndex: j,
            sources: [j],
          });
        } else {
          push(4, "compare", `${nums[j]} < ${nums[i]}, but dp[${j}] + 1 = ${candidate} does not improve dp[${i}] = ${dp[i]}.`, {
            currentIndex: i,
            compareIndex: j,
            sources: [j],
          });
        }
      } else {
        push(4, "compare", `${nums[j]} is not smaller than ${nums[i]}, so it cannot precede this element.`, {
          currentIndex: i,
          compareIndex: j,
        });
      }
    }
  }

  let end = dp.reduce((best, value, index) => value >= dp[best] ? index : best, 0);
  const result = dp[end];
  const reconstructed = [];
  while (end !== -1) {
    reconstructed.push(nums[end]);
    end = predecessors[end];
  }
  reconstructed.reverse();

  push(6, "done", `The longest strictly increasing subsequence has length ${result}: [${reconstructed.join(", ")}].`, {
    currentIndex: dp.findIndex((value) => value === result),
    result,
    subsequence: reconstructed,
  });
  return steps;
}
