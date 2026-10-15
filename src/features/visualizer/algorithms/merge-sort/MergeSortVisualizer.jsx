import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, mergeSortSteps } from "./mergeSortSteps";
import MergeSortTree from "./MergeSortTree";

export default function MergeSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("8, 3, 5, 4, 7, 6, 1, 2");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let nums;
    try {
      nums = parseNumbers(input, { min: 1, max: 99, minCount: 2, maxCount: 10 });
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.load(await narration.prepare(mergeSortSteps(nums)));
  };

  const step = visualizer.currentState;
  const inRange = (index) => step.lo !== null && index >= step.lo && index <= step.hi;
  const stateOf = (index) => {
    if (step.written?.includes(index)) return "swap";
    if (step.compare?.includes(index)) return "compare";
    if (!inRange(index)) return "dim";
    if (index === step.writeIndex) return "active";
    return "default";
  };
  const activeRange = step.lo !== null && step.lo !== undefined ? `${step.lo}-${step.hi}` : null;
  const labels = [
    { index: step.leftIndex, label: "L", color: "cyan" },
    { index: step.rightIndex, label: "R", color: "purple" },
    { index: step.writeIndex, label: "out", color: "emerald" },
  ].filter((label) => label.index !== null && label.index !== undefined);

  return (
    <VisualizerLayout
      title="Merge Sort"
      description="Recursively divide the array into halves, then merge each pair of sorted halves by choosing the smaller front value."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Numbers (1–99, up to 10)" value={input} onChange={setInput} />
          <RunButton onRun={run} busy={narration.preparing} onRandom={() => setInput(randomNumbers(8, 1, 99))} />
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
      placeholderText="Enter some numbers, then press Run."
      statsSection={
        <>
          <Stat label="range" value={step.lo !== null ? `${step.lo}–${step.hi}` : "–"} />
          <Stat label="comparisons" value={step.comparisons} />
          <Stat label="writes" value={step.writes} />
        </>
      }
    >
      <div className="flex w-full flex-col gap-6">
        <MergeSortTree
          values={step.array ?? []}
          rangeValues={step.rangeValues}
          visibleRanges={step.visibleRanges}
          sortedRanges={step.sortedRanges}
          activeRange={activeRange}
          activeLine={step.line}
        />
        <div>
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Array values</p>
          <Bars values={step.array ?? []} stateOf={stateOf} labels={labels} />
        </div>
      </div>
    </VisualizerLayout>
  );
}
