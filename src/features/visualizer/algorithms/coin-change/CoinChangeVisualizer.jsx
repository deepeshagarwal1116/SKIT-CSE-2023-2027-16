import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, Stat, parseInteger, parseNumbers } from "../../kits";
import { CODE, coinChangeSteps } from "./coinChangeSteps";

const displayValue = (value) => (value === Infinity ? "∞" : value);
const INITIAL_STATE = {
  dp: [[null]],
  coins: [],
  amount: 0,
  line: 1,
  phase: "idle",
  currentCell: null,
  currentCoin: null,
  sources: [],
  result: null,
  message: "Enter coin denominations and an amount, then press Run.",
  narration: "Enter coin denominations and an amount, then press Run.",
};

export default function CoinChangeVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [coinsInput, setCoinsInput] = useState("1, 3, 4");
  const [amountInput, setAmountInput] = useState("6");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const coins = parseNumbers(coinsInput, { min: 1, max: 20, maxCount: 5 });
      const amount = parseInteger(amountInput, { min: 0, max: 20, name: "amount" });
      const steps = await narration.prepare(coinChangeSteps(coins, amount));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Coin Change steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (row, column) => {
    if (step.currentCell?.row === row && step.currentCell?.column === column) return "active";
    const source = step.sources?.find((cell) => cell.row === row && cell.column === column);
    if (source) return source.selected ? "done" : "compare";
    if (step.phase === "initialize" && step.dp[row]?.[column] !== null) return "visited";
    return "default";
  };
  const phaseLabel = {
    start: "Setup",
    initialize: "Initialize",
    coin: "Choose coin",
    fill: "Fill table",
    done: "Complete",
  }[step.phase] ?? "Ready";
  const rows = step.dp.map((cells, row) => ({
    label: row === 0 ? "No coins" : `≤ ${step.coins[row - 1]}`,
    cells: cells.map(displayValue),
  }));
  const columns = Array.from({ length: step.amount + 1 }, (_, index) => String(index));

  return (
    <VisualizerLayout
      title="Coin Change: Minimum Coins"
      description="Build a table of the fewest coins needed for each amount. Each denomination can be reused any number of times."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Coin denominations (up to 5)" value={coinsInput} onChange={setCoinsInput} width="w-40" />
          <Field label="Target amount (0–20)" value={amountInput} onChange={setAmountInput} width="w-32" inputMode="numeric" />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.phase === "fill" ? `dp[row][amount] = min(skip: previous row, use: same row at amount − ${step.currentCoin})` : ""}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter coin denominations and an amount, then press Run."
      statsSection={
        <>
          <Stat label="Phase" value={phaseLabel} />
          <Stat label="Coin in focus" value={step.currentCoin ?? "—"} />
          <Stat label="Minimum coins" value={step.result === -1 ? "Impossible" : step.result ?? "—"} />
        </>
      }
    >
      <div className="w-full space-y-3">
        <p className="text-center text-xs text-gray-400">
          Rows add coin types; columns are target amounts. ∞ means the amount is not yet possible.
        </p>
        <GridTable columns={columns} rows={rows} stateOf={stateOf} cellSize={40} />
        {step.phase === "done" && (
          <div className="rounded-xl border border-cyan-800 bg-cyan-950/30 p-3 text-center" aria-live="polite">
            <p className="text-xs font-semibold text-cyan-300">Minimum coins for amount {step.amount}</p>
            <p className="mt-1 font-mono text-lg font-bold text-white">
              {step.result === -1 ? "Not possible" : step.result}
            </p>
          </div>
        )}
        <p className="text-center text-xs text-gray-500">
          Time: O(number of coins × amount). The displayed table uses O(number of coins × amount) space.
        </p>
      </div>
    </VisualizerLayout>
  );
}
