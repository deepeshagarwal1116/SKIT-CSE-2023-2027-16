import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, dutchNationalFlagSteps, parseDutchNationalFlagArray } from "./dutchNationalFlagSteps";

export default function DutchNationalFlagVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("2, 0, 2, 1, 1, 0");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseDutchNationalFlagArray(input);
      const steps = await narration.prepare(dutchNationalFlagSteps(values));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Dutch National Flag steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (index) => {
    if (step.swapIndices?.includes(index)) return "swap";
    if (step.event === "classify" && index === step.mid) return "compare";
    if (index < step.low) return "done";
    if (index < step.mid) return "visited";
    if (index > step.high) return "done";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Dutch National Flag"
      description="Sort an array of 0s, 1s, and 2s in one pass with low, mid, and high pointers."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Values (0, 1, or 2; up to 12)" value={input} onChange={setInput} />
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
      placeholderText="Enter up to 12 values, each 0, 1, or 2, then press Run."
      statsSection={
        <>
          <Stat label="Low boundary" value={step.low ?? "—"} />
          <Stat label="Scan index (mid)" value={step.mid ?? "—"} />
          <Stat label="High boundary" value={step.high ?? "—"} />
          <Stat label="Values classified" value={step.classifications ?? 0} />
          <Stat label="Exchanges" value={step.exchanges ?? 0} />
          <Stat label="Sorted result" value={Array.isArray(step.result) ? `[${step.result.join(", ")}]` : "—"} />
        </>
      }
    >
      <ArrayBoxes
        id="dutch-national-flag-array"
        values={step.array ?? array}
        stateOf={stateOf}
        pointers={[
          { index: step.low, label: "low", color: "amber", position: "above" },
          { index: step.mid, label: "mid", color: "cyan", position: "below" },
          { index: step.high, label: "high", color: "purple", position: "above" },
        ]}
      />
    </VisualizerLayout>
  );
}
