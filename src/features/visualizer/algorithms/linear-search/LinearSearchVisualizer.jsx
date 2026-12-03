import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, linearSearchSteps, parseLinearArray } from "./linearSearchSteps";

export default function LinearSearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("6, 10, 2, 8, 4, 12");
  const [targetText, setTargetText] = useState("8");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseLinearArray(arrayText);
      if (targetText.trim() === "") throw new Error("Enter a number to search for.");
      const target = Number(targetText);
      if (!Number.isFinite(target)) throw new Error("The target must be a number.");
      const steps = await narration.prepare(linearSearchSteps(values, target));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Linear Search steps.");
    }
  };

  const step = visualizer.currentState;
  const displayedArray = step.array ?? array;
  const stateOf = (index) => {
    if (step.found === index) return "done";
    if (index === step.index) return "active";
    if (step.checkedIndices.includes(index)) return "visited";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Linear Search"
      description="Check each element from left to right until the target is found or the array ends."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Array" value={arrayText} onChange={setArrayText} />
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
      placeholderText="Enter up to 12 numbers and a target, then press Run."
      statsSection={
        <>
          <Stat label="Index" value={step.index ?? "—"} />
          <Stat label="Value" value={step.value ?? "—"} />
          <Stat label="Comparisons" value={step.comparisons} />
          <Stat label="Result" value={step.result === null ? "—" : step.result} />
        </>
      }
    >
      <ArrayBoxes
        id="linear-search-array"
        values={displayedArray}
        stateOf={stateOf}
        pointers={[
          { index: step.index, label: "i", color: "cyan", position: "above" },
        ]}
      />
    </VisualizerLayout>
  );
}
