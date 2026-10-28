import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, parseInteger, RunButton, Stat } from "../../kits";
import { CODE, parseTwoPointersArray, twoPointersSteps } from "./twoPointersSteps";

export default function TwoPointersVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("1, 2, 4, 6, 8, 9, 11, 15");
  const [targetText, setTargetText] = useState("17");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseTwoPointersArray(arrayText);
      const target = parseInteger(targetText, { min: -1998, max: 1998, name: "a target sum" });
      const steps = await narration.prepare(twoPointersSteps(values, target));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Two Pointers steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (index) => {
    if (step.pair?.indices.includes(index)) return "done";
    if (index === step.comparedLeft || index === step.comparedRight) return step.comparison === "match" ? "done" : "compare";
    if (index === step.left || index === step.right) return "active";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Two Pointers"
      description="Find a pair in a sorted array in O(n) time and O(1) extra space by moving pointers according to the current sum."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Sorted array" value={arrayText} onChange={setArrayText} />
          <Field label="Target sum" value={targetText} onChange={setTargetText} width="w-28" inputMode="numeric" />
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
      placeholderText="Enter 2–12 sorted whole numbers from -999 to 999 and a target sum, then press Run."
      statsSection={
        <>
          <Stat label="Left pointer" value={step.left} />
          <Stat label="Right pointer" value={step.right} />
          <Stat label="Current sum" value={step.sum ?? "—"} />
          <Stat label="Pair checks" value={step.comparisons ?? 0} />
          <Stat
            label="Result"
            value={step.result === null ? "—" : step.result ? `[${step.pair.values.join(", ")}]` : "No pair"}
          />
        </>
      }
    >
      <ArrayBoxes
        id="two-pointers-array"
        values={array}
        stateOf={stateOf}
        pointers={[
          { index: step.left, label: "left", color: "amber", position: "above" },
          { index: step.right, label: "right", color: "purple", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
