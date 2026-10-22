import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, GridTable, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, radixSortSteps } from "./radixSortSteps";

export default function RadixSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("170, 45, 75, 90, 802, 24, 2, 66");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let numbers;
    try {
      numbers = parseNumbers(input, { min: 0, max: 999, minCount: 1, maxCount: 10 });
    } catch (parseError) {
      setError(parseError.message);
      return;
    }
    visualizer.load(await narration.prepare(radixSortSteps(numbers)));
  };

  const step = visualizer.currentState;
  const rows = [
    { label: "frequency", cells: step.frequencies ?? [] },
    { label: "positions", cells: step.positions ?? [] },
  ];
  const tableStateOf = (row, column) => {
    if (column !== step.digitIndex) return "default";
    if (row === 0 && step.event === "frequency") return "active";
    if (row === 1 && ["prefix", "place"].includes(step.event)) return "active";
    return "compare";
  };
  const inputStateOf = (index) => index === step.sourceIndex ? "active" : "default";
  const outputStateOf = (index) => {
    if (index === step.outputIndex) return "swap";
    return step.output?.[index] !== null && step.output?.[index] !== undefined ? "done" : "dim";
  };

  return (
    <VisualizerLayout
      title="Radix Sort"
      description="Sort non-negative integers stably, one decimal digit at a time (0–999; up to 10 values)."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Whole numbers (0–999, up to 10)" value={input} onChange={setInput} />
          <RunButton onRun={run} busy={narration.preparing} onRandom={() => setInput(randomNumbers(8, 0, 999))} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter non-negative whole numbers from 0 to 999, then press Run."
      statsSection={
        <>
          <Stat label="digit place" value={step.place ?? "–"} />
          <Stat label="passes" value={step.passCount ?? 0} />
          <Stat label="writes" value={step.writes ?? 0} />
        </>
      }
    >
      <div className="flex w-full flex-col gap-5">
        <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
          <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Digit frequencies and cumulative positions</h3>
          <GridTable columns={Array.from({ length: 10 }, (_, digit) => String(digit))} rows={rows} stateOf={tableStateOf} cellSize={36} />
        </section>
        <div className="grid w-full grid-cols-1 gap-5 xl:grid-cols-2">
          <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
            <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Input array</h3>
            <Bars values={step.array ?? []} stateOf={inputStateOf} height={160} />
          </section>
          <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
            <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Output array</h3>
            <Bars values={step.output ?? []} stateOf={outputStateOf} height={160} />
          </section>
        </div>
      </div>
    </VisualizerLayout>
  );
}
