import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, insertionSortSteps } from "./insertionSortSteps";

export default function InsertionSortVisualizer() {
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
    visualizer.load(await narration.prepare(insertionSortSteps(nums)));
  };

  const step = visualizer.currentState;
  const stateOf = (index) => {
    if (step.shifted?.includes(index)) return "swap";
    if (step.compare?.includes(index)) return "compare";
    if (index <= step.sortedThrough) return "done";
    if (index === step.insertedAt) return "active";
    if (index === step.i || index === step.j) return "active";
    return "default";
  };
  const labels = [
    { index: step.i, label: "i", color: "cyan" },
    { index: step.j, label: "j", color: "amber" },
    { index: step.insertedAt, label: "insert", color: "emerald" },
  ].filter((label) => label.index !== null && label.index !== undefined);

  return (
    <VisualizerLayout
      title="Insertion Sort"
      description="Grow a sorted prefix by holding each next value as a key, shifting larger values right, and inserting the key into the open position."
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
          <Stat label="key" value={step.key ?? "–"} />
          <Stat label="comparisons" value={step.comparisons} />
          <Stat label="shifts" value={step.shifts} />
        </>
      }
    >
      <Bars values={step.array ?? []} stateOf={stateOf} labels={labels} />
    </VisualizerLayout>
  );
}
