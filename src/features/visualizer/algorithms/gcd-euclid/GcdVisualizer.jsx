import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import {
  ErrorText,
  Field,
  GridTable,
  RunButton,
  Stat,
  parseInteger,
} from "../../kits";
import { CODE, gcdSteps } from "./gcdSteps";

export default function GcdVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);

  const [inputA, setInputA] = useState("48");
  const [inputB, setInputB] = useState("18");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");

    let a;
    let b;

    try {
      a = parseInteger(inputA, { min: -Number.MAX_SAFE_INTEGER, max: Number.MAX_SAFE_INTEGER, name: "a" });
      b = parseInteger(inputB, { min: -Number.MAX_SAFE_INTEGER, max: Number.MAX_SAFE_INTEGER, name: "b" });
    } catch (e) {
      setError(e.message);
      return;
    }

    try {
      const steps = await narration.prepare(gcdSteps(a, b));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate GCD steps.");
    }
  };

  const step = visualizer.currentState;
  const columns = step.columns ?? [];

  const stateOf = (_row, index) => {
    const column = columns[index];

    if (!column) return "default";

    if (step.remainder === column.remainder &&
        step.a === column.a &&
        step.b === column.b) {
      return "active";
    }

    return "default";
  };

  return (
    <VisualizerLayout
      title="GCD — Euclidean Algorithm"
      description="Repeatedly replace the pair (a, b) with (b, a % b) until b becomes zero."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field
            label="a"
            value={inputA}
            onChange={setInputA}
            width="w-28"
            inputMode="numeric"
          />
          <Field
            label="b"
            value={inputB}
            onChange={setInputB}
            width="w-28"
            inputMode="numeric"
          />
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
      placeholderText="Enter two integers, then press Run."
      statsSection={
        <>
          <Stat label="a" value={step.a ?? "—"} />
          <Stat label="b" value={step.b ?? "—"} />
          <Stat label="remainder" value={step.remainder ?? "—"} />
          <Stat label="GCD" value={step.result ?? "—"} />
        </>
      }
    >
      <GridTable
        columns={columns.map((column) => `Step ${column.iteration}`)}
        rows={[
          { label: "a", cells: columns.map((column) => column.a) },
          { label: "b", cells: columns.map((column) => column.b) },
          { label: "a % b", cells: columns.map((column) => column.remainder) },
        ]}
        stateOf={stateOf}
      />
    </VisualizerLayout>
  );
}