import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, exponentialSearchSteps, parseExponentialArray } from "./exponentialSearchSteps";

export default function ExponentialSearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("1, 3, 5, 7, 9, 11, 13, 15, 17");
  const [targetText, setTargetText] = useState("13");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseExponentialArray(arrayText);
      if (targetText.trim() === "") throw new Error("Enter a number to search for.");
      const target = Number(targetText);
      if (!Number.isFinite(target)) throw new Error("The target must be a number.");
      const steps = await narration.prepare(exponentialSearchSteps(values, target));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Exponential Search steps.");
    }
  };

  const step = visualizer.currentState;
  const displayedArray = step.array ?? array;
  const stateOf = (index) => {
    if (index === step.found) return "done";
    if (index === step.mid) return "active";
    if (index === step.bound) return "compare";
    if (step.lo !== null && step.hi !== null && index >= step.lo && index <= step.hi) return "default";
    if (step.checkedIndices.includes(index)) return "visited";
    return "dim";
  };

  return (
    <VisualizerLayout
      title="Exponential Search"
      description="Double a sorted-array bound until it passes the target, then binary search inside that bounded range."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Sorted array" value={arrayText} onChange={setArrayText} />
          <Field label="Target" value={targetText} onChange={setTargetText} width="w-24" inputMode="numeric" />
          <RunButton onRun={run} busy={narration.preparing} />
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
      placeholderText="Enter up to 12 sorted numbers and a target, then press Run."
      statsSection={
        <>
          <Stat label="bound" value={step.bound ?? "—"} />
          <Stat label="lo" value={step.lo ?? "—"} />
          <Stat label="mid" value={step.mid ?? "—"} />
          <Stat label="hi" value={step.hi ?? "—"} />
          <Stat label="Result" value={step.result === null ? "—" : step.result} />
        </>
      }
    >
      <ArrayBoxes
        id="exponential-search-array"
        values={displayedArray}
        stateOf={stateOf}
        pointers={[
          { index: step.bound, label: "bound", color: "cyan", position: "above" },
          { index: step.lo, label: "lo", color: "amber", position: "below" },
          { index: step.mid, label: "mid", color: "purple", position: "above" },
          { index: step.hi, label: "hi", color: "green", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
