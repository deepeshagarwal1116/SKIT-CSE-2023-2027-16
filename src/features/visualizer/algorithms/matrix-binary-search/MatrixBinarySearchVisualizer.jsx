import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, Stat } from "../../kits";
import { CODE, matrixBinarySearchSteps, parseMatrixInput } from "./matrixBinarySearchSteps";

export default function MatrixBinarySearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [matrixText, setMatrixText] = useState("1, 3, 5, 7 | 10, 11, 16, 20 | 23, 30, 34, 60");
  const [targetText, setTargetText] = useState("13");
  const [matrix, setMatrix] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const nums = parseMatrixInput(matrixText);
      const target = Number(targetText);
      if (targetText.trim() === "" || !Number.isFinite(target)) throw new Error("Enter a number to search for.");
      const steps = await narration.prepare(matrixBinarySearchSteps(nums, target));
      setMatrix(nums);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message);
    }
  };

  const step = visualizer.currentState ?? { lo: 0, hi: 0, mid: null, row: null, col: null, found: null, line: 1 };
  const inRange = (r, c) => {
    if (!matrix[0]) return false;
    const index = r * matrix[0].length + c;
    return index >= step.lo && index <= step.hi;
  };
  const stateOf = (r, c) => {
    if (step.found?.row === r && step.found?.col === c) return "done";
    if (step.row === r && step.col === c) return "active";
    return inRange(r, c) ? "default" : "dim";
  };

  return (
    <VisualizerLayout
      title="Matrix Binary Search"
      description="Flatten a row-major sorted matrix logically, then binary search with row and column mapping."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Rows separated by |" value={matrixText} onChange={setMatrixText} />
          <Field label="Target" value={targetText} onChange={setTargetText} width="w-24" inputMode="numeric" />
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
      placeholderText="Enter a sorted matrix and target, then press Run."
      statsSection={
        <>
          <Stat label="low" value={step.lo} />
          <Stat label="flat mid" value={step.mid} />
          <Stat label="high" value={step.hi} />
          <Stat label="position" value={step.row !== null ? `[${step.row}, ${step.col}]` : "–"} />
        </>
      }
    >
      <GridTable
        columns={matrix[0]?.map((_, c) => String(c)) ?? []}
        rows={matrix.map((row, r) => ({ label: String(r), cells: row }))}
        stateOf={stateOf}
      />
    </VisualizerLayout>
  );
}
