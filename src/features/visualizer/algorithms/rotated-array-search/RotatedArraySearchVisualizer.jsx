import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, parseArrayInput, rotatedArraySearchSteps } from "./rotatedArraySearchSteps";

export default function RotatedArraySearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 800 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("4, 5, 6, 7, 0, 1, 2");
  const [targetText, setTargetText] = useState("0");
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

    const steps = await narration.prepare(rotatedArraySearchSteps(nums, target));
    setArray(nums);
    visualizer.load(steps);
  };

  const step = visualizer.currentState ?? { lo: 0, hi: 0, mid: null, found: null, line: 1 };
  const inRange = (i) => i >= step.lo && i <= step.hi;
  const stateOf = (i) => {
    if (i === step.found) return "done";
    if (i === step.mid) return "active";
    return inRange(i) ? "default" : "dim";
  };

  return (
    <VisualizerLayout
      title="Search in Rotated Array"
      description="Binary search on a sorted array that has been rotated at a pivot."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Rotated array" value={arrayText} onChange={setArrayText} />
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
      placeholderText="Enter a rotated sorted array and a target, then press Run."
      statsSection={
        <>
          <Stat label="lo" value={step.lo} />
          <Stat label="mid" value={step.mid} />
          <Stat label="hi" value={step.hi} />
        </>
      }
    >
      <ArrayBoxes
        id="rotated-array-search"
        values={array}
        stateOf={stateOf}
        pointers={[
          { index: step.mid ?? null, label: "mid", color: "cyan", position: "above" },
          { index: step.lo >= 0 ? step.lo : null, label: "lo", color: "amber", position: "below" },
          { index: step.hi >= 0 ? step.hi : null, label: "hi", color: "purple", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
