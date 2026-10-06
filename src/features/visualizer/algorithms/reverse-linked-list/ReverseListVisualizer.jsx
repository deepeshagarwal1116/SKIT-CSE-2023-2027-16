import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, LinkedListView, RunButton, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODE, reverseListSteps } from "./reverseListSteps";

// Example of the LinkedListView kit: nodes stay in place, only the arrows change.
export default function ReverseListVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("1, 2, 3, 4, 5");
  const [values, setValues] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let nums;
    try {
      nums = parseNumbers(input, { min: 0, max: 99, minCount: 2, maxCount: 6 });
    } catch (e) {
      setError(e.message);
      return;
    }
    const steps = await narration.prepare(reverseListSteps(nums));
    setValues(nums);
    visualizer.load(steps);
  };

  const step = visualizer.currentState;
  const n = values.length;
  const show = (i) => (i === undefined || i === null || i === -1 || i === n ? "null" : values[i]);
  const stateOf = (i) => {
    if (step.head === i) return "done";
    if (i === step.curr) return "active";
    if (step.curr !== undefined && i < step.curr) return "visited"; // already reversed
    return "default";
  };

  return (
    <VisualizerLayout
      title="Reverse a Linked List"
      description="Walk the list once and turn every next pointer around, keeping track of three pointers."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="List values, head first (up to 6)" value={input} onChange={setInput} />
          <RunButton onRun={run} busy={narration.preparing} onRandom={() => setInput(randomNumbers(5, 1, 99))} />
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
      placeholderText="Enter the list values, then press Run."
      statsSection={
        <>
          <Stat label="prev" value={show(step.prev)} />
          <Stat label="curr" value={show(step.curr)} />
          <Stat label="next" value={step.nextPtr === undefined ? "–" : show(step.nextPtr)} />
        </>
      }
    >
      <LinkedListView
        values={values}
        next={step.next ?? []}
        stateOf={stateOf}
        edgeStateOf={(i) => (i === step.curr && step.line === 4 ? "swap" : step.curr !== undefined && i < step.curr ? "visited" : "default")}
        pointers={[
          { index: step.prev, label: "prev", color: "purple" },
          { index: step.curr, label: "curr", color: "cyan" },
          ...(step.nextPtr !== undefined ? [{ index: step.nextPtr, label: "next", color: "amber" }] : []),
          ...(step.head !== undefined ? [{ index: step.head, label: "head", color: "emerald" }] : []),
        ]}
      />
    </VisualizerLayout>
  );
}
