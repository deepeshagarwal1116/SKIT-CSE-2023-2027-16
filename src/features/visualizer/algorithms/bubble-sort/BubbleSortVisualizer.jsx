import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, bubbleSortSteps } from "./bubbleSortSteps";

// Example of the Bars kit. Other sorting algorithms can reuse this file almost as is:
// write their own *Steps.js and change how stateOf colours the bars.
export default function BubbleSortVisualizer() {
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
    visualizer.load(await narration.prepare(bubbleSortSteps(nums)));
  };

  const step = visualizer.currentState;
  const stateOf = (i) => {
    if (i >= step.sortedFrom) return "done";
    if (step.swapped?.includes(i)) return "swap";
    if (step.compare?.includes(i)) return "compare";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Bubble Sort"
      description="Compare neighbours and swap them when they are out of order; the largest value bubbles to the end in each pass."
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
      <Bars
        values={step.array ?? []}
        stateOf={stateOf}
        labels={step.j !== null && step.j !== undefined ? [{ index: step.j, label: "j", color: "amber" }, { index: step.j + 1, label: "j+1", color: "amber" }] : []}
      />
    </VisualizerLayout>
  );
}
