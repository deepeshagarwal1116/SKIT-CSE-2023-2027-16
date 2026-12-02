export const CODE = {
  1: "Create dp[0..coinCount][0..amount];",
  2: "dp[i][0] = 0; dp[0][a > 0] = ∞;",
  3: "for each coin c at row i:",
  4: "  for amount a = 1..target:",
  5: "    skip = dp[i - 1][a];",
  6: "    use = 1 + dp[i][a - c], when reachable;",
  7: "    dp[i][a] = min(skip, use);",
  8: "return dp[coinCount][target], or -1 if unreachable;",
};

const cloneTable = (table) => table.map((row) => row.slice());

export function coinChangeSteps(inputCoins, amount) {
  if (!Array.isArray(inputCoins) || inputCoins.length === 0) {
    throw new TypeError("Enter at least one coin denomination.");
  }
  if (inputCoins.some((coin) => !Number.isInteger(coin) || coin <= 0)) {
    throw new RangeError("Coin denominations must be positive whole numbers.");
  }
  if (!Number.isInteger(amount) || amount < 0) {
    throw new RangeError("Amount must be a non-negative whole number.");
  }

  const coins = [...new Set(inputCoins)].sort((a, b) => a - b);
  const dp = Array.from({ length: coins.length + 1 }, () => Array(amount + 1).fill(null));
  const steps = [];
  const push = (line, phase, message, extra = {}) => {
    steps.push({
      dp: cloneTable(dp),
      coins,
      amount,
      line,
      phase,
      message,
      narration: message,
      currentCell: null,
      currentCoin: null,
      sources: [],
      ...extra,
    });
  };

  push(1, "start", `Find the minimum number of coins needed to make amount ${amount}.`);

  dp[0][0] = 0;
  for (let a = 1; a <= amount; a++) dp[0][a] = Infinity;
  for (let row = 1; row <= coins.length; row++) dp[row][0] = 0;
  push(2, "initialize", "Making amount 0 takes 0 coins; positive amounts cannot be made with no denominations.");

  for (let row = 1; row <= coins.length; row++) {
    const coin = coins[row - 1];
    push(3, "coin", `Consider coin ${coin}. This row can reuse this coin or skip it.`);

    for (let currentAmount = 1; currentAmount <= amount; currentAmount++) {
      const skip = dp[row - 1][currentAmount];
      const useAmount = currentAmount - coin;
      const use = useAmount >= 0 && dp[row][useAmount] !== Infinity
        ? dp[row][useAmount] + 1
        : Infinity;
      dp[row][currentAmount] = Math.min(skip, use);
      const sources = [
        {
          row: row - 1,
          column: currentAmount,
          selected: dp[row][currentAmount] !== Infinity && skip === dp[row][currentAmount],
        },
      ];
      if (useAmount >= 0) {
        sources.push({
          row,
          column: useAmount,
          selected: use === dp[row][currentAmount] && use !== Infinity,
        });
      }

      const skipText = skip === Infinity ? "unreachable" : `${skip} coins`;
      const useText = use === Infinity ? "unavailable" : `${use} coins`;
      const choice = dp[row][currentAmount] === Infinity
        ? "neither choice can make this amount"
        : skip === use
          ? `both choices tie at ${dp[row][currentAmount]}`
          : skip < use
            ? `skip is better: ${skip}`
            : `use is better: ${use}`;
      push(
        7,
        "fill",
        `For amount ${currentAmount} with coin ${coin}, skip gives ${skipText}; use gives ${useText}. ${choice}.`,
        {
          currentCell: { row, column: currentAmount },
          currentCoin: coin,
          sources,
        }
      );
    }
  }

  const minimum = dp[coins.length][amount];
  const result = minimum === Infinity ? -1 : minimum;
  push(
    8,
    "done",
    result === -1
      ? `Amount ${amount} cannot be made with these coins, so the answer is -1.`
      : `The minimum is ${result} coin${result === 1 ? "" : "s"}.`,
    { result }
  );
  return steps;
}
