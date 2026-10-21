import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, GridTable, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, countingSortSteps } from "./countingSortSteps";

export default function CountingSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("4, -2, 2, 8, 3, 3, -2, 0");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let numbers;
    try {
      numbers = parseNumbers(input, { min: -9, max: 9, minCount: 1, maxCount: 10 });
    } catch (parseError) {
      setError(parseError.message);
      return;
    }
    visualizer.load(await narration.prepare(countingSortSteps(numbers)));
  };

  const step = visualizer.currentState;
  const columns = (step.keys ?? []).map(String);
  const rows = [
    { label: "frequency", cells: step.frequencies ?? [] },
    { label: "positions", cells: step.positions ?? [] },
  ];
  const tableStateOf = (row, column) => {
    if (column !== step.frequencyIndex) return "default";
    if (row === 0 && step.event === "initialize-key") return "active";
    return row === 0 && step.event === "frequency" ? "active" : "compare";
  };
  const inputStateOf = (index) => {
    if (index === step.sourceIndex) return step.event === "place" ? "compare" : "active";
    if (step.completedSources?.includes(index)) return "visited";
    return "default";
  };
  const outputStateOf = (index) => {
    if (index === step.outputIndex) return "swap";
    return step.output?.[index] !== null && step.output?.[index] !== undefined ? "done" : "dim";
  };

  return (
    <VisualizerLayout
      title="Counting Sort"
      description="Count integer frequencies and place values stably in ascending order (−9 to 9; up to 10 values)."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Whole numbers (−9 to 9, up to 10)" value={input} onChange={setInput} />
          <RunButton onRun={run} busy={narration.preparing} onRandom={() => setInput(randomNumbers(8, -9, 9))} />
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
      placeholderText="Enter whole numbers from −9 to 9, then press Run."
      statsSection={
        <>
          <Stat label="key range (k)" value={step.range ?? "–"} />
          <Stat label="writes" value={step.writes ?? 0} />
          <Stat label="input values (n)" value={step.array?.length ?? "–"} />
        </>
      }
    >
      <div className="flex w-full flex-col gap-5">
        <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
          <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Key frequency and cumulative positions</h3>
          <p className="mt-1 text-center text-xs text-gray-500">The first row counts each key; the second tracks the next output position.</p>
          <GridTable columns={columns} rows={rows} stateOf={tableStateOf} cellSize={36} />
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
