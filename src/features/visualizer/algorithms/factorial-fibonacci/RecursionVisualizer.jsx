import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseInteger } from "../../kits";
import { CODE, recursionSteps } from "./recursionSteps";

export default function RecursionVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [mode, setMode] = useState("factorial");
  const [input, setInput] = useState("5");
  const [runData, setRunData] = useState({ nodes: {}, root: null, result: null, calls: 0, code: CODE.factorial });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let n;
    try {
      n = parseInteger(input, { min: 0, max: mode === "factorial" ? 8 : 6, name: "n" });
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.stopPlayback();
    const result = recursionSteps(mode, n);
    const prepared = await narration.prepare(result.steps);
    setRunData(result);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const path = new Set((step.path ?? []).map(String));

  return (
    <VisualizerLayout
      title="Factorial & Fibonacci Recursion"
      description="Follow recursive calls into the call tree, then watch return values unwind back to the first call."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField
            label="Recurrence"
            value={mode}
            onChange={setMode}
            options={[
              { value: "factorial", label: "Factorial" },
              { value: "fibonacci", label: "Fibonacci" },
            ]}
          />
          <Field label={`n (0–${mode === "factorial" ? 8 : 6})`} value={input} onChange={setInput} width="w-24" inputMode="numeric" />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={runData.code}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Choose a recurrence, enter n, then press Run."
      statsSection={
        <>
          <Stat label="call depth" value={step.path?.length ?? 0} />
          <Stat label="recursive calls" value={Object.keys(step.nodes ?? {}).length} />
          <Stat label="return value" value={step.current !== null && step.current !== undefined ? step.results?.[step.current] ?? "–" : step.results?.[0] ?? "–"} />
        </>
      }
    >
      <TreeView
        nodes={step.nodes ?? {}}
        root={runData.root}
        stateOf={(id) => {
          if (step.current !== null && step.current !== undefined && String(step.current) === id) {
            return step.event === "return" || step.event === "combine" || step.event === "done" ? "done" : "active";
          }
          if (step.results?.[id] !== undefined) return "done";
          if (path.has(id)) return "queued";
          return "default";
        }}
        edgeStateOf={(parent, child) => (path.has(String(parent)) && path.has(String(child)) ? "active" : "default")}
        badgeOf={(id) => step.results?.[id] ?? null}
      />
    </VisualizerLayout>
  );
}
