import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, SelectField, Stat, parseInteger } from "../../kits";
import { CODE, modularArithmeticSteps } from "./modularArithmeticSteps";

const OPERATIONS = [
  { value: "add", label: "Addition (a + b) mod m" },
  { value: "subtract", label: "Subtraction (a - b) mod m" },
  { value: "multiply", label: "Multiplication (a × b) mod m" },
  { value: "power", label: "Exponentiation (a^b) mod m" },
];

export default function ModularArithmeticVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [operation, setOperation] = useState("add");
  const [aInput, setAInput] = useState("17");
  const [bInput, setBInput] = useState("9");
  const [modulusInput, setModulusInput] = useState("7");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");

    try {
      const a = parseInteger(aInput, { min: -100, max: 100, name: "a" });
      const b = parseInteger(bInput, {
        min: operation === "power" ? 0 : -100,
        max: 100,
        name: operation === "power" ? "exponent" : "b",
      });
      const modulus = parseInteger(modulusInput, { min: 1, max: 100, name: "positive modulus" });
      const steps = await narration.prepare(modularArithmeticSteps(operation, a, b, modulus));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate modular arithmetic steps.");
    }
  };

  const step = visualizer.currentState;
  const history = step.history ?? [];
  const stateOf = (_row, column) =>
    column === step.column ? "active" : column < step.column ? "done" : "default";

  return (
    <VisualizerLayout
      title="Modular Arithmetic"
      description="Add, subtract, multiply, and exponentiate with remainders under a positive modulus."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Operation" value={operation} onChange={setOperation} options={OPERATIONS} />
          <Field label="a (-100–100)" value={aInput} onChange={setAInput} width="w-28" inputMode="numeric" />
          <Field
            label={operation === "power" ? "Exponent (0–100)" : "b (-100–100)"}
            value={bInput}
            onChange={setBInput}
            width="w-32"
            inputMode="numeric"
          />
          <Field label="Modulus (1–100)" value={modulusInput} onChange={setModulusInput} width="w-32" inputMode="numeric" />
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
      placeholderText="Choose an operation, enter integer operands and a positive modulus from 1 to 100, then press Run."
      statsSection={
        <>
          <Stat label="Operation" value={step.operation ?? "—"} />
          <Stat label="Current result" value={step.result ?? "—"} />
          <Stat label="Exponent remaining" value={step.exponent ?? "—"} />
        </>
      }
    >
      <GridTable
        columns={history.map((entry, index) => index === 0 ? "Start" : `Step ${index}`)}
        rows={[
          { label: "left / base", cells: history.map((entry) => entry.left ?? entry.base) },
          { label: "right", cells: history.map((entry) => entry.right) },
          { label: "exponent", cells: history.map((entry) => entry.exponent) },
          { label: "raw", cells: history.map((entry) => entry.raw) },
          { label: "result", cells: history.map((entry) => entry.result) },
        ]}
        stateOf={stateOf}
      />
    </VisualizerLayout>
  );
}
