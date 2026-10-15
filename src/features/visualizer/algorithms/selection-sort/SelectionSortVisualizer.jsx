import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, selectionSortSteps } from "./selectionSortSteps";

export default function SelectionSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("5, 1, 4, 2, 8, 3");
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
    visualizer.load(await narration.prepare(selectionSortSteps(nums)));
  };

  const step = visualizer.currentState;
  const stateOf = (index) => {
    if (step.swapped?.includes(index)) return "swap";
    if (step.compare?.includes(index)) return "compare";
    if (index <= step.sortedThrough) return "done";
    if (index === step.minIndex || index === step.i) return "active";
    return "default";
  };
  const labels = [
    { index: step.i, label: "i", color: "cyan" },
    { index: step.minIndex, label: "min", color: "purple" },
    { index: step.j, label: "j", color: "amber" },
  ].filter((label) => label.index !== null && label.index !== undefined);

  return (
    <VisualizerLayout
      title="Selection Sort"
      description="Scan the unsorted portion to find its smallest value, then swap it into the next position."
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
          <Stat label="pass" value={step.pass || "–"} />
          <Stat label="comparisons" value={step.comparisons} />
          <Stat label="swaps" value={step.swaps} />
        </>
      }
    >
      <Bars values={step.array ?? []} stateOf={stateOf} labels={labels} />
    </VisualizerLayout>
  );
}
