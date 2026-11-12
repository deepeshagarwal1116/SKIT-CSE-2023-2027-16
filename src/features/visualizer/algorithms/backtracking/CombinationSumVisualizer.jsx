import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat, parseInteger, parseNumbers } from "../../kits";
import { CODE, combinationSumSteps } from "./combinationSumSteps";

export default function CombinationSumVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [valuesInput, setValuesInput] = useState("2, 3, 6, 7");
  const [targetInput, setTargetInput] = useState("7");
  const [runData, setRunData] = useState({ candidates: [], target: 0, outputs: [] });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const candidates = parseNumbers(valuesInput, { min: 1, max: 9, maxCount: 4 });
      const target = parseInteger(targetInput, { min: 1, max: 12, name: "target" });
      const result = combinationSumSteps(candidates, target);
      visualizer.stopPlayback();
      const prepared = await narration.prepare(result.steps);
      setRunData(result);
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate combination-sum steps.");
    }
  };

  const step = visualizer.currentState;
  const frames = (step.stack ?? []).map(({ index, remaining, chosen }) => ({
    label: `search(${index}, ${remaining})`,
    parts: [{ name: chosen.length ? chosen.join("+") : "empty", state: "active" }],
  }));

  return (
    <VisualizerLayout
      title="Combination Sum"
      description="Choose a candidate repeatedly or skip it, recursively exploring each branch until the target is reached."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Candidates (1–4 distinct numbers, 1–9)" value={valuesInput} onChange={setValuesInput} />
          <Field label="Target (1–12)" value={targetInput} onChange={setTargetInput} width="w-24" inputMode="numeric" />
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
      placeholderText="Enter candidates and a target, then press Run."
      statsSection={
        <>
          <Stat label="remaining target" value={step.stack?.at(-1)?.remaining ?? "–"} />
          <Stat label="call depth" value={step.stack?.length ?? 0} />
          <Stat label="combinations found" value={`${step.outputs?.length ?? 0}/${runData.outputs.length}`} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <div className="flex flex-wrap justify-center gap-2">
          <span className="self-center text-xs font-semibold uppercase tracking-wider text-gray-500">Candidates</span>
          {(step.candidates ?? runData.candidates).map((value) => (
            <span key={value} className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-sm text-cyan-200">{value}</span>
          ))}
          <span className="self-center text-sm text-gray-400">Target: {step.target ?? runData.target}</span>
        </div>
        <CallStack frames={frames} title="Recursive choices" />
        <div className="flex max-w-full flex-wrap items-center justify-center gap-2" aria-label="Found combinations">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Output</span>
          {(step.outputs ?? []).map((combo, index) => (
            <span key={index} className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 font-mono text-xs text-indigo-200">
              [{combo.join(", ")}]
            </span>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
