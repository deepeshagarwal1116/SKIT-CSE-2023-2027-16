import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, binarySearchSteps, parseArrayInput } from "./binarySearchSteps";

// Example of the ArrayBoxes kit: inputs + Run, a pure step generator (binarySearchSteps.js),
// the shared VisualizerLayout and narration.
export default function BinarySearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("1, 3, 5, 7, 9, 11, 13, 15, 17");
  const [targetText, setTargetText] = useState("13");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let nums, target;
    try {
      nums = parseArrayInput(arrayText);
      target = Number(targetText);
      if (targetText.trim() === "" || !Number.isFinite(target)) throw new Error("Enter a number to search for.");
    } catch (e) {
      setError(e.message);
      return;
    }
    const steps = await narration.prepare(binarySearchSteps(nums, target));
    setArray(nums);
    visualizer.load(steps);
  };

  const step = visualizer.currentState;
  const inRange = (i) => i >= step.lo && i <= step.hi;
  const stateOf = (i) => (i === step.found ? "done" : i === step.mid ? "active" : inRange(i) ? "default" : "dim");

  return (
    <VisualizerLayout
      title="Binary Search"
      description="Repeatedly halve a sorted range until the target is found or the range is empty."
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
      placeholderText="Enter a sorted array and a target, then press Run."
      statsSection={
        <>
          <Stat label="lo" value={step.lo} />
          <Stat label="mid" value={step.mid} />
          <Stat label="hi" value={step.hi} />
        </>
      }
    >
      <ArrayBoxes
        id="bs-array"
        values={array}
        stateOf={stateOf}
        pointers={[
          { index: step.mid ?? null, label: "mid", color: "cyan", position: "above" },
          { index: inRange(step.lo) || step.lo < array.length ? step.lo : null, label: "lo", color: "amber", position: "below" },
          { index: step.hi >= 0 ? step.hi : null, label: "hi", color: "purple", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
