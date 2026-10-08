import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, Stat, parseInteger } from "../../kits";
import { CODE, fibonacciSteps, naiveCalls } from "./fibonacciSteps";

// Example of the GridTable kit. Other 1-D DP problems (climbing stairs, house robber) can
// reuse this file; 2-D problems (LCS, knapsack) pass several rows to GridTable.
export default function FibonacciVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("8");
  const [n, setN] = useState(0);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let value;
    try {
      value = parseInteger(input, { min: 2, max: 15, name: "n" });
    } catch (e) {
      setError(e.message);
      return;
    }
    const steps = await narration.prepare(fibonacciSteps(value));
    setN(value);
    visualizer.load(steps);
  };

  const step = visualizer.currentState;
  const stateOf = (_row, c) => {
    if (step.line === 5 && c === n) return "done";
    if (c === step.i && step.sources?.length) return "active";
    if (step.sources?.includes(c)) return "compare";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Fibonacci with Tabulation"
      description="Fill a table from the base cases upwards so every value is computed exactly once."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="n (2–15)" value={input} onChange={setInput} width="w-24" inputMode="numeric" />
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
      placeholderText="Enter n, then press Run."
      statsSection={
        <>
          <Stat label="i" value={step.i ?? "–"} />
          <Stat label="table entries" value={n + 1} />
          <Stat label="naive recursive calls" value={n ? naiveCalls(n) : "–"} />
        </>
      }
    >
      <GridTable columns={Array.from({ length: n + 1 }, (_, i) => String(i))} rows={[{ label: "dp", cells: step.dp ?? [] }]} stateOf={stateOf} />
    </VisualizerLayout>
  );
}
