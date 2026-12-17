import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, interpolationSearchSteps, parseInterpolationArray } from "./interpolationSearchSteps";

export default function InterpolationSearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("10, 20, 30, 40, 50, 60, 70, 80, 90, 100");
  const [targetText, setTargetText] = useState("90");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseInterpolationArray(arrayText);
      if (targetText.trim() === "") throw new Error("Enter a number to search for.");
      const target = Number(targetText);
      if (!Number.isFinite(target)) throw new Error("The target must be a number.");
      const steps = await narration.prepare(interpolationSearchSteps(values, target));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Interpolation Search steps.");
    }
  };

  const step = visualizer.currentState;
  const displayedArray = step.array ?? array;
  const stateOf = (index) => {
    if (index === step.found) return "done";
    if (index === step.pos) return "active";
    if (step.lo !== null && step.hi !== null && index >= step.lo && index <= step.hi) return "compare";
    return "dim";
  };

  return (
    <VisualizerLayout
      title="Interpolation Search"
      description="Estimate the target's position from endpoint values, then narrow the sorted range around that position."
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
          <Stat label="lo" value={step.lo ?? "—"} />
          <Stat label="pos" value={step.pos ?? "—"} />
          <Stat label="hi" value={step.hi ?? "—"} />
          <Stat label="Result" value={step.result === null ? "—" : step.result} />
        </>
      }
    >
      <ArrayBoxes
        id="interpolation-search-array"
        values={displayedArray}
        stateOf={stateOf}
        pointers={[
          { index: step.pos, label: "pos", color: "cyan", position: "above" },
          { index: step.lo, label: "lo", color: "amber", position: "below" },
          { index: step.hi, label: "hi", color: "purple", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
