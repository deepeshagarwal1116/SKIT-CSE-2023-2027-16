import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, quickSortSteps } from "./quickSortSteps";

export default function QuickSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("8, 3, 1, 7, 0, 10, 2");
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
    visualizer.load(await narration.prepare(quickSortSteps(nums)));
  };

  const step = visualizer.currentState;
  const inRange = (index) => step.lo !== null && index >= step.lo && index <= step.hi;
  const stateOf = (index) => {
    if (step.swapped?.includes(index)) return "swap";
    if (step.compare?.includes(index)) return "compare";
    if (step.sortedPivots?.includes(index)) return "done";
    if (!inRange(index)) return "dim";
    if (index === step.pivotIndex) return "active";
    if (index === step.boundaryIndex) return "visited";
    return "default";
  };
  const labels = [
    { index: step.scanIndex, label: "j", color: "amber" },
    { index: step.boundaryIndex, label: "boundary", color: "purple" },
    { index: step.pivotIndex, label: "pivot", color: "rose" },
  ].filter((label) => label.index !== null && label.index !== undefined);

  return (
    <VisualizerLayout
      title="Quick Sort"
      description="Choose the last value as a pivot, partition smaller-or-equal values to its left, then recursively sort both sides."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Numbers (1–99, up to 10)" value={input} onChange={setInput} />
          <RunButton onRun={run} busy={narration.preparing} onRandom={() => setInput(randomNumbers(7, 1, 99))} />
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
          <Stat label="partition" value={step.partitions} />
          <Stat label="comparisons" value={step.comparisons} />
          <Stat label="swaps" value={step.swaps} />
        </>
      }
    >
      <div className="w-full">
        <div className="mb-2 flex flex-wrap justify-center gap-4 text-xs text-gray-400">
          <span><span className="text-amber-300">●</span> scan index</span>
          <span><span className="text-purple-300">●</span> boundary</span>
          <span><span className="text-rose-300">●</span> pivot</span>
          <span><span className="text-emerald-300">●</span> fixed pivot</span>
        </div>
        <Bars values={step.array ?? []} stateOf={stateOf} labels={labels} />
      </div>
    </VisualizerLayout>
  );
}
