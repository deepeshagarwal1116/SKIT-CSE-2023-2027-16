import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, jumpSearchSteps, parseJumpArray } from "./jumpSearchSteps";

export default function JumpSearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("1, 3, 5, 7, 9, 11, 13, 15, 17");
  const [targetText, setTargetText] = useState("13");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseJumpArray(arrayText);
      if (targetText.trim() === "") throw new Error("Enter a number to search for.");
      const target = Number(targetText);
      if (!Number.isFinite(target)) throw new Error("The target must be a number.");
      const steps = await narration.prepare(jumpSearchSteps(values, target));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Jump Search steps.");
    }
  };

  const step = visualizer.currentState;
  const displayedArray = step.array ?? array;
  const stateOf = (index) => {
    if (index === step.found) return "done";
    if (index === step.index) return "active";
    if (step.checkedIndices.includes(index)) return "visited";
    if (step.jumpedEndpoints.includes(index)) return "dim";
    if (step.prev !== null && step.blockEnd !== null && index >= step.prev && index <= step.blockEnd) return "compare";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Jump Search"
      description="Jump across fixed-size blocks in a sorted array, then linearly scan the block that may contain the target."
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
          <Stat label="Block size" value={step.block ?? "—"} />
          <Stat label="Prev" value={step.prev ?? "—"} />
          <Stat label="Comparisons" value={step.comparisons} />
          <Stat label="Result" value={step.result === null ? "—" : step.result} />
        </>
      }
    >
      <ArrayBoxes
        id="jump-search-array"
        values={displayedArray}
        stateOf={stateOf}
        pointers={[
          { index: step.prev, label: "prev", color: "amber", position: "below" },
          { index: step.blockEnd, label: "end", color: "cyan", position: "above" },
          { index: step.index, label: "i", color: "purple", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
