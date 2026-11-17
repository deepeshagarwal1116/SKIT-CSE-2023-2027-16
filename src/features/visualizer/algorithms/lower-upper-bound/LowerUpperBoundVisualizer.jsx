import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, SelectField, Stat } from "../../kits";
import { CODE, lowerUpperBoundSteps, parseArrayInput } from "./lowerUpperBoundSteps";

export default function LowerUpperBoundVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 850 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("1, 3, 5, 5, 7, 9, 11");
  const [targetText, setTargetText] = useState("5");
  const [boundMode, setBoundMode] = useState("lower");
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

    const steps = await narration.prepare(lowerUpperBoundSteps(nums, target, boundMode));
    setArray(nums);
    visualizer.load(steps);
  };

  const step = visualizer.currentState ?? { lo: 0, hi: 0, mid: null, found: null, line: 1 };
  const inRange = (i) => i >= step.lo && i < step.hi;
  const stateOf = (i) => {
    if (i === step.found) return "done";
    if (i === step.mid) return "active";
    return inRange(i) ? "default" : "dim";
  };

  const title = boundMode === "lower" ? "Lower Bound" : "Upper Bound";
  const description = boundMode === "lower"
    ? "Find the first index whose value is greater than or equal to the target."
    : "Find the first index whose value is strictly greater than the target.";

  return (
    <VisualizerLayout
      title={title}
      description={description}
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Sorted array" value={arrayText} onChange={setArrayText} />
          <Field label="Target" value={targetText} onChange={setTargetText} width="w-24" inputMode="numeric" />
          <SelectField
            label="Bound"
            value={boundMode}
            onChange={setBoundMode}
            options={[
              { value: "lower", label: "Lower bound" },
              { value: "upper", label: "Upper bound" },
            ]}
          />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE[boundMode]}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter a sorted array, choose a bound, and press Run."
      statsSection={
        <>
          <Stat label="lo" value={step.lo} />
          <Stat label="mid" value={step.mid} />
          <Stat label="hi" value={step.hi} />
        </>
      }
    >
      <ArrayBoxes
        id="lower-upper-bound-array"
        values={array}
        stateOf={stateOf}
        pointers={[
          { index: step.mid ?? null, label: "mid", color: "cyan", position: "above" },
          { index: step.lo < array.length ? step.lo : null, label: "lo", color: "amber", position: "below" },
          { index: step.hi > 0 && step.hi <= array.length ? step.hi - 1 : null, label: "hi", color: "purple", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
