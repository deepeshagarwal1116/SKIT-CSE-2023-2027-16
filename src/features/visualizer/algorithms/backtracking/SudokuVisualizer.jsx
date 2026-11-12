import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, parseSudokuInput, sudokuSteps } from "./sudokuSteps";

const DEFAULT_PUZZLE = "530070000;600195000;098000060;800060003;400803001;700020006;060000280;000419005;000080079";

export default function SudokuVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState(DEFAULT_PUZZLE);
  const [startingGrid, setStartingGrid] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const grid = parseSudokuInput(input);
      const result = sudokuSteps(grid);
      visualizer.stopPlayback();
      const prepared = await narration.prepare(result.steps);
      setStartingGrid(grid);
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to solve this Sudoku.");
    }
  };

  const step = visualizer.currentState;
  const frames = (step.stack ?? []).map(({ row, col }) => ({ label: `cell(${row + 1}, ${col + 1})` }));

  return (
    <VisualizerLayout
      title="Sudoku Solver"
      description="Find the most constrained empty cell, try each valid digit recursively, and undo a digit when it leads to a contradiction."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="9 rows of 9 digits separated by semicolons (0 or . = empty)" value={input} onChange={setInput} width="w-[min(80vw,44rem)]" />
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
      placeholderText="Enter a Sudoku puzzle, then press Run."
      statsSection={
        <>
          <Stat label="call depth" value={step.stack?.length ?? 0} />
          <Stat label="recursive calls" value={step.calls ?? 0} />
          <Stat label="status" value={step.solved ? "solved" : step.event === "done" ? "no solution" : "searching"} />
        </>
      }
    >
      <div className="flex w-full flex-wrap items-start justify-center gap-6">
        {step.grid && (
          <div className="grid grid-cols-9 border-2 border-gray-500" aria-label="Sudoku board">
            {step.grid.flatMap((row, r) => row.map((value, c) => {
              const isGiven = startingGrid[r]?.[c] !== 0;
              const isCurrent = step.current?.row === r && step.current?.col === c;
              const borders = `${c % 3 === 2 && c < 8 ? "border-r-2 border-r-gray-500" : "border-r border-r-gray-800"} ${r % 3 === 2 && r < 8 ? "border-b-2 border-b-gray-500" : "border-b border-b-gray-800"}`;
              return (
                <div
                  key={`${r}-${c}`}
                  aria-label={`Row ${r + 1}, column ${c + 1}, ${value || "empty"}`}
                  className={`flex aspect-square w-8 items-center justify-center font-mono text-sm sm:w-10 ${borders} ${
                    isCurrent ? "bg-amber-500/30 text-amber-100"
                      : isGiven ? "bg-gray-800 text-gray-300"
                        : value ? "bg-cyan-500/10 text-cyan-200" : "bg-gray-950 text-gray-700"
                  }`}
                >
                  {value || "·"}
                </div>
              );
            }))}
          </div>
        )}
        <CallStack frames={frames} title="Recursive calls" />
      </div>
    </VisualizerLayout>
  );
}
