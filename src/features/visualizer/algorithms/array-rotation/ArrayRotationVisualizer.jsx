import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, parseInteger, RunButton, Stat } from "../../kits";
import { arrayRotationSteps, CODE, parseArrayRotationArray } from "./arrayRotationSteps";

export default function ArrayRotationVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("1, 2, 3, 4, 5, 6, 7");
  const [rotationText, setRotationText] = useState("3");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseArrayRotationArray(arrayText);
      const rotation = parseInteger(rotationText, {
        min: -999999,
        max: 999999,
        name: "a rotation count",
      });
      const steps = await narration.prepare(arrayRotationSteps(values, rotation));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Array Rotation steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (index) => {
    if (step.event === "swap" && (index === step.left || index === step.right)) return "swap";
    if (index === step.left || index === step.right) return "active";
    return "default";
  };
  const phaseLabel = step.phase && step.phase !== "setup" ? step.phase : "—";

  return (
    <VisualizerLayout
      title="Array Rotation"
      description="Rotate an array right by k positions in O(n) time and O(1) extra space using three reversals."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Array" value={arrayText} onChange={setArrayText} />
          <Field label="Right rotations (k)" value={rotationText} onChange={setRotationText} width="w-36" inputMode="numeric" />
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
      placeholderText="Enter up to 12 whole numbers and a rotation count. Negative counts rotate left."
      statsSection={
        <>
          <Stat label="Requested k" value={step.requested ?? "—"} />
          <Stat label="Effective right rotation" value={step.effective ?? "—"} />
          <Stat label="Reversal" value={phaseLabel} />
          <Stat label="Swaps" value={step.swaps ?? 0} />
          <Stat label="Result" value={step.result ? `[${step.result.join(", ")}]` : "—"} />
        </>
      }
    >
      <ArrayBoxes
        id="array-rotation-values"
        values={step.array ? step.array : array}
        stateOf={stateOf}
        pointers={[
          { index: step.left, label: "left", color: "amber", position: "above" },
          { index: step.right, label: "right", color: "purple", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
