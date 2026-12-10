import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, Stat, parseInteger, parseNumbers } from "../../kits";
import { CODE, knapsackSteps } from "./knapsackSteps";

const INITIAL_STATE = {
  dp: [[0]],
  weights: [],
  values: [],
  capacity: 0,
  line: 1,
  phase: "idle",
  currentCell: null,
  currentItem: null,
  sources: [],
  selectedItems: [],
  totalWeight: null,
  result: null,
  message: "Enter item weights, values, and capacity, then press Run.",
  narration: "Enter item weights, values, and capacity, then press Run.",
};

export default function KnapsackVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [weightsInput, setWeightsInput] = useState("2, 3, 4, 5");
  const [valuesInput, setValuesInput] = useState("3, 4, 5, 6");
  const [capacityInput, setCapacityInput] = useState("8");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const weights = parseNumbers(weightsInput, { min: 1, max: 20, maxCount: 6 });
      const values = parseNumbers(valuesInput, { min: 0, max: 99, maxCount: 6 });
      if (weights.length !== values.length) {
        throw new Error("Enter exactly one value for each item weight.");
      }
      const capacity = parseInteger(capacityInput, { min: 0, max: 20, name: "capacity" });
      const steps = await narration.prepare(knapsackSteps(weights, values, capacity));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate 0/1 Knapsack steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (row, column) => {
    if (step.currentCell?.row === row && step.currentCell?.column === column) return "active";
    const source = step.sources?.find((cell) => cell.row === row && cell.column === column);
    if (source) return source.selected ? "done" : "compare";
    if (step.phase === "initialize" && step.dp[row]?.[column] !== null) return "visited";
    if (step.backtrackPath?.some((cell) => cell.row === row && cell.column === column)) return "visited";
    return "default";
  };
  const phaseLabel = {
    start: "Setup",
    initialize: "Initialize",
    item: "Choose item",
    fill: "Fill table",
    backtrack: "Reconstruct",
    done: "Complete",
  }[step.phase] ?? "Ready";
  const rows = step.dp.map((cells, row) => ({
    label: row === 0 ? "No items" : `Item ${row} (w=${step.weights[row - 1]}, v=${step.values[row - 1]})`,
    cells,
  }));
  const selected = step.selectedItems.map((index) => `Item ${index + 1}`);

  return (
    <VisualizerLayout
      title="0/1 Knapsack"
      description="For each item and capacity, compare skipping it with taking it once. The item-prefix table finds the maximum value without exceeding the weight limit."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Item weights (up to 6)" value={weightsInput} onChange={setWeightsInput} width="w-40" />
          <Field label="Item values (same count)" value={valuesInput} onChange={setValuesInput} width="w-40" />
          <Field label="Capacity (0–20)" value={capacityInput} onChange={setCapacityInput} width="w-32" inputMode="numeric" />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.phase === "fill" ? "dp[i][c] = max(skip this item, take its value + best value at the remaining capacity)" : step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter weights, values, and a capacity, then press Run."
      statsSection={
        <>
          <Stat label="Phase" value={phaseLabel} />
          <Stat label="Item in focus" value={step.currentItem ?? "—"} />
          <Stat label="Maximum value" value={step.result ?? "—"} />
        </>
      }
    >
      <div className="w-full space-y-3">
        <p className="text-center text-xs text-gray-400">
          Rows are item prefixes; columns are capacities. Each item can be taken at most once.
        </p>
        <GridTable
          columns={Array.from({ length: step.capacity + 1 }, (_, index) => String(index))}
          rows={rows}
          stateOf={stateOf}
          cellSize={40}
        />
        {step.phase === "done" && (
          <div className="rounded-xl border border-cyan-800 bg-cyan-950/30 p-3 text-center" aria-live="polite">
            <p className="text-xs font-semibold text-cyan-300">Optimal selection</p>
            <p className="mt-1 font-mono text-lg font-bold text-white">{selected.length ? selected.join(", ") : "No items"}</p>
            <p className="text-xs text-gray-400">Total weight: {step.totalWeight} · Value: {step.result}</p>
          </div>
        )}
        <p className="text-center text-xs text-gray-500">
          Time and space: O(number of items × capacity) for the displayed 2D table.
        </p>
      </div>
    </VisualizerLayout>
  );
}
