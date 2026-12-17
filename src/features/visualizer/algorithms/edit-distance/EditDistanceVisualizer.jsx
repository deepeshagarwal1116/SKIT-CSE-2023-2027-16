import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, Stat } from "../../kits";
import { CODE, editDistanceSteps } from "./editDistanceSteps";

const INITIAL_STATE = {
  first: [], second: [], dp: [[null]], line: 1, phase: "idle",
  currentCell: null, sources: [], result: null, operation: null,
  message: "Enter two strings, then press Run.",
  narration: "Enter two strings, then press Run.",
};

export default function EditDistanceVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [firstInput, setFirstInput] = useState("horse");
  const [secondInput, setSecondInput] = useState("ros");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      if (Array.from(firstInput).length > 10 || Array.from(secondInput).length > 10) {
        throw new Error("Use at most 10 characters in each string.");
      }
      const steps = await narration.prepare(editDistanceSteps(firstInput, secondInput));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Edit Distance steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (row, column) => {
    if (step.currentCell?.row === row && step.currentCell?.column === column) return "active";
    const source = step.sources?.find((cell) => cell.row === row && cell.column === column);
    if (source) return source.selected ? "done" : "compare";
    if (step.phase === "initialize") return "visited";
    return "default";
  };
  const rows = step.dp.map((cells, row) => ({
    label: row === 0 ? "∅" : step.first[row - 1],
    cells,
  }));
  const columns = ["∅", ...step.second];
  const phaseLabel = {
    start: "Setup", initialize: "Initialize", fill: "Fill table", done: "Complete",
  }[step.phase] ?? "Ready";

  return (
    <VisualizerLayout
      title="Edit Distance"
      description="Build a table of minimum insertions, deletions, and replacements needed to transform one prefix into another."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Source string (up to 10)" value={firstInput} onChange={setFirstInput} width="w-40" />
          <Field label="Target string (up to 10)" value={secondInput} onChange={setSecondInput} width="w-40" />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.phase === "fill" ? (step.operation === "match" ? "Matching characters reuse the diagonal value." : "Mismatch = 1 + min(delete, insert, replace).") : step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter two strings, then press Run."
      statsSection={
        <>
          <Stat label="Phase" value={phaseLabel} />
          <Stat label="Operation" value={step.operation ?? "—"} />
          <Stat label="Edit distance" value={step.result ?? "—"} />
        </>
      }
    >
      <div className="w-full space-y-3">
        <GridTable columns={columns} rows={rows} stateOf={stateOf} cellSize={42} />
        {step.phase === "done" && (
          <div className="rounded-xl border border-cyan-800 bg-cyan-950/30 p-3 text-center">
            <p className="text-xs font-semibold text-cyan-300">Minimum edit distance</p>
            <p className="mt-1 font-mono text-lg font-bold text-white">{step.result}</p>
          </div>
        )}
        <p className="text-center text-xs text-gray-500">Time and space: O(n × m) for the displayed table.</p>
      </div>
    </VisualizerLayout>
  );
}
