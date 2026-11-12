import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat, parseInteger } from "../../kits";
import { CODE, nQueensSteps } from "./nQueensSteps";

export default function NQueensVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("4");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const n = parseInteger(input, { min: 1, max: 8, name: "board size" });
      const result = nQueensSteps(n);
      visualizer.stopPlayback();
      visualizer.load(await narration.prepare(result.steps));
    } catch (e) {
      setError(e.message || "Unable to generate N-Queens steps.");
    }
  };

  const step = visualizer.currentState;
  const frames = (step.stack ?? []).map(({ row }) => ({ label: `placeQueen(${row + 1})` }));
  const current = step.current;

  return (
    <VisualizerLayout
      title="N-Queens"
      description="Place one queen in each row. Reject attacking positions and backtrack until a safe arrangement is found."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Board size (1–8)" value={input} onChange={setInput} width="w-24" inputMode="numeric" />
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
      placeholderText="Enter a board size from 1 to 8, then press Run."
      statsSection={
        <>
          <Stat label="current row" value={current ? current.row + 1 : "–"} />
          <Stat label="recursive calls" value={step.calls ?? 0} />
          <Stat label="solution" value={step.solved ? "found" : step.event === "done" ? "none" : "searching"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        {step.queens?.length > 0 && (
          <div
            className="grid w-full max-w-md gap-1"
            style={{ gridTemplateColumns: `repeat(${step.n}, minmax(0, 1fr))` }}
            aria-label={`${step.n} by ${step.n} chessboard`}
          >
            {step.queens.flatMap((queenCol, row) => Array.from({ length: step.n }, (_, col) => {
              const isCurrent = current?.row === row && current?.col === col;
              return (
                <div
                  key={`${row}-${col}`}
                  aria-label={`Row ${row + 1}, column ${col + 1}${queenCol === col ? ", queen" : ""}`}
                  className={`flex aspect-square items-center justify-center rounded border text-2xl ${
                    isCurrent ? "border-amber-300 bg-amber-500/30"
                      : (row + col) % 2 ? "border-gray-700 bg-gray-800"
                        : "border-gray-700 bg-gray-950"
                  } ${queenCol === col ? "text-cyan-200" : "text-gray-700"}`}
                >
                  {queenCol === col ? "♛" : "·"}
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
