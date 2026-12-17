export const CODE = {
  1: "Create dp[0..n][0..m];",
  2: "dp[i][0] = i; dp[0][j] = j;",
  3: "for i = 1..n:",
  4: "  for j = 1..m:",
  5: "    if chars match:",
  6: "      dp[i][j] = dp[i-1][j-1];",
  7: "    else:",
  8: "      dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);",
  9: "return dp[n][m];",
};

const cloneTable = (table) => table.map((row) => row.slice());
const charsOf = (text) => Array.from(text);

export function editDistanceSteps(firstInput, secondInput) {
  if (typeof firstInput !== "string" || typeof secondInput !== "string") {
    throw new TypeError("Both strings must be text.");
  }
  const a = charsOf(firstInput);
  const b = charsOf(secondInput);
  if (a.length > 10 || b.length > 10) throw new RangeError("Each string can contain at most 10 characters.");

  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(null));
  const steps = [];
  const push = (line, phase, message, extra = {}) => {
    steps.push({
      first: a, second: b, dp: cloneTable(dp), line, phase, message, narration: message,
      currentCell: null, sources: [], result: null, operation: null, ...extra,
    });
  };

  push(1, "start", `Convert "${firstInput}" into "${secondInput}" using insert, delete, and replace operations.`);
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  push(2, "initialize", "The first row and column count insertions or deletions from the empty prefix.");

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cell = { row: i, column: j };
      const sources = [
        { row: i - 1, column: j, selected: false },
        { row: i, column: j - 1, selected: false },
        { row: i - 1, column: j - 1, selected: false },
      ];
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
        sources[2].selected = true;
        push(6, "fill", `Characters "${a[i - 1]}" match, so dp[${i}][${j}] = dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`, {
          currentCell: cell, sources, operation: "match",
        });
      } else {
        const candidates = [dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]];
        dp[i][j] = 1 + Math.min(...candidates);
        const minimum = dp[i][j] - 1;
        for (let k = 0; k < candidates.length; k++) {
          if (candidates[k] === minimum) sources[k].selected = true;
        }
        push(8, "fill", `Replace "${a[i - 1]}" with "${b[j - 1]}" and compare delete, insert, and replace prefixes; dp[${i}][${j}] = ${dp[i][j]}.`, {
          currentCell: cell, sources, operation: "replace",
        });
      }
    }
  }

  const result = dp[a.length][b.length];
  push(9, "done", `The minimum edit distance is ${result}.`, { result, currentCell: { row: a.length, column: b.length } });
  return steps;
}
