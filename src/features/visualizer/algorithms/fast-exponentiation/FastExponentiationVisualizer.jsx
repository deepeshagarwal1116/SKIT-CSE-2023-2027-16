import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, Stat, parseInteger } from "../../kits";
import { CODE, fastExponentiationSteps } from "./fastExponentiationSteps";

export default function FastExponentiationVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [baseInput, setBaseInput] = useState("2");
  const [exponentInput, setExponentInput] = useState("10");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");

    try {
      const base = parseInteger(baseInput, { min: -100, max: 100, name: "base" });
      const exponent = parseInteger(exponentInput, { min: -100, max: 100, name: "exponent" });
      const steps = await narration.prepare(fastExponentiationSteps(base, exponent));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate exponentiation steps.");
    }
  };

  const step = visualizer.currentState;
  const history = step.history ?? [];
  const stateOf = (_row, column) =>
    column === step.column ? "active" : column === history.length - 1 ? "done" : "default";

  return (
    <VisualizerLayout
      title="Fast Exponentiation"
      description="Compute powers in logarithmic time by multiplying for odd bits, squaring the base, and halving the exponent."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Base (-100–100)" value={baseInput} onChange={setBaseInput} width="w-36" inputMode="numeric" />
          <Field label="Exponent (-100–100)" value={exponentInput} onChange={setExponentInput} width="w-40" inputMode="numeric" />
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
      placeholderText="Enter an integer base and exponent from -100 to 100, then press Run."
      statsSection={
        <>
          <Stat label="Current result" value={step.result ?? "—"} />
          <Stat label="Current base" value={step.base ?? "—"} />
          <Stat label="Exponent remaining" value={step.exponent ?? "—"} />
        </>
      }
    >
      <GridTable
        columns={history.map((entry, index) => index === 0 ? "Start" : `Step ${entry.iteration || index}`)}
        rows={[
          { label: "result", cells: history.map((entry) => entry.result) },
          { label: "base", cells: history.map((entry) => entry.base) },
          { label: "exponent", cells: history.map((entry) => entry.exponent) },
        ]}
        stateOf={stateOf}
      />
    </VisualizerLayout>
  );
}
