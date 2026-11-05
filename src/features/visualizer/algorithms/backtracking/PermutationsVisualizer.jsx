import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, CallStack, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, permutationsSteps } from "./permutationsSteps";

export default function PermutationsVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("A, B, C");
  const [runData, setRunData] = useState({ items: [], outputs: [] });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    const items = input.split(",").map((item) => item.trim());
    let result;
    try {
      result = permutationsSteps(items);
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.stopPlayback();
    const prepared = await narration.prepare(result.steps);
    setRunData(result);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const frames = (step.stack ?? []).map(({ index, candidateIndex }) => ({
    label: `permute(${index})`,
    parts: [
      { name: `fixed ${index}`, state: "done" },
      { name: candidateIndex === null ? "choose" : `try ${step.items?.[candidateIndex]}`, state: "active" },
    ],
  }));
  const fixedThrough = ["output", "done"].includes(step.event) ? step.items?.length : step.currentIndex;

  return (
    <VisualizerLayout
      title="Permutations"
      description="Fix one position at a time by swapping in each remaining item, recursively explore, then undo the swap to try the next choice."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Distinct items, comma-separated (1–4; labels up to 3 characters)" value={input} onChange={setInput} />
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
      placeholderText="Enter distinct items, then press Run."
      statsSection={
        <>
          <Stat label="fixed positions" value={`${Math.min(fixedThrough ?? 0, runData.items.length)}/${runData.items.length}`} />
          <Stat label="call depth" value={step.stack?.length ?? 0} />
          <Stat label="permutations found" value={`${step.outputs?.length ?? 0}/${runData.outputs.length}`} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <div className="w-full">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-gray-500">Current arrangement</p>
          <ArrayBoxes
            id="permutation-items"
            values={step.items ?? []}
            showIndex
            stateOf={(index) => {
              if (index < (fixedThrough ?? 0)) return "done";
              if (index === step.candidateIndex && step.event === "choose") return "compare";
              if (index === step.currentIndex) return step.event === "swap" ? "swap" : "active";
              return "default";
            }}
          />
        </div>
        {step.choices?.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Candidates for current position">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Candidates</span>
            {step.choices.map(({ value, index, state }) => (
              <span
                key={`${value}-${index}`}
                data-kit-state={state}
                className={`rounded-lg border px-2.5 py-1 font-mono text-xs ${
                  state === "active"
                    ? "border-amber-400 bg-amber-500/20 text-amber-200"
                    : "border-gray-700 bg-gray-950 text-gray-400"
                }`}
              >
                {value}
              </span>
            ))}
          </div>
        )}
        <CallStack frames={frames} title="Recursive calls" />
        <div className="flex max-w-full flex-wrap items-center justify-center gap-2" aria-label="Generated permutations">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Output</span>
          {(step.outputs ?? []).map((permutation, index) => (
            <span key={index} className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 font-mono text-xs text-indigo-200">
              [{permutation.join(", ")}]
            </span>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
