import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat, parseNumbers } from "../../kits";
import { CODE, lisSteps } from "./lisSteps";

const INITIAL_STATE = {
  nums: [], dp: [], line: 1, phase: "idle",
  currentIndex: null, compareIndex: null, sources: [],
  result: null, subsequence: [],
  message: "Enter a number array, then press Run.",
  narration: "Enter a number array, then press Run.",
};

export default function LisVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("10, 9, 2, 5, 3, 7, 101, 18");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const nums = parseNumbers(input, { min: -99, max: 99, maxCount: 12 });
      const steps = await narration.prepare(lisSteps(nums));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate LIS steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (index) => {
    if (index === step.currentIndex) return "active";
    if (index === step.compareIndex) return "compare";
    if (step.sources?.includes(index)) return "done";
    return "default";
  };
  const phaseLabel = {
    start: "Setup", choose: "Choose i", compare: "Compare j", fill: "Update dp", done: "Complete",
  }[step.phase] ?? "Ready";

  return (
    <VisualizerLayout
      title="Longest Increasing Subsequence"
      description="For every position i, use earlier smaller values to extend the best subsequence ending at i."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Numbers (up to 12)" value={input} onChange={setInput} width="w-72" />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.phase === "fill" ? "dp[i] = max(dp[i], dp[j] + 1) when nums[j] < nums[i]" : step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter a number array, then press Run."
      statsSection={
        <>
          <Stat label="Phase" value={phaseLabel} />
          <Stat label="i" value={step.currentIndex ?? "—"} />
          <Stat label="LIS length" value={step.result ?? "—"} />
        </>
      }
    >
      <div className="w-full space-y-5">
        <div>
          <p className="mb-2 text-center text-xs text-gray-400">Input array</p>
          <ArrayBoxes values={step.nums} stateOf={stateOf} />
        </div>
        <div>
          <p className="mb-2 text-center text-xs text-gray-400">dp[i]: LIS length ending at i</p>
          <ArrayBoxes values={step.dp} stateOf={stateOf} />
        </div>
        {step.phase === "done" && (
          <div className="rounded-xl border border-cyan-800 bg-cyan-950/30 p-3 text-center">
            <p className="text-xs font-semibold text-cyan-300">Longest increasing subsequence</p>
            <p className="mt-1 font-mono text-lg font-bold text-white">[{step.subsequence.join(", ")}]</p>
          </div>
        )}
        <p className="text-center text-xs text-gray-500">Time: O(n²). Displayed space: O(n).</p>
      </div>
    </VisualizerLayout>
  );
}
