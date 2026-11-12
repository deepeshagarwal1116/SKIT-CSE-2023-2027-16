import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, parseMazeInput, ratInMazeSteps } from "./ratInMazeSteps";

const DEFAULT_MAZE = "1,1,1,1,1;1,0,1,0,1;1,1,1,0,1;0,0,1,1,1;1,1,1,0,1";

export default function RatInMazeVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState(DEFAULT_MAZE);
  const [runData, setRunData] = useState({ grid: [], outputs: [] });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const result = ratInMazeSteps(parseMazeInput(input));
      visualizer.stopPlayback();
      const prepared = await narration.prepare(result.steps);
      setRunData(result);
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate maze steps.");
    }
  };

  const step = visualizer.currentState;
  const grid = step.grid ?? runData.grid;
  const path = new Set((step.path ?? []).map(([row, col]) => `${row},${col}`));
  const frames = (step.stack ?? []).map(({ row, col }) => ({ label: `findPaths(${row}, ${col})` }));

  return (
    <VisualizerLayout
      title="Rat in a Maze"
      description="Search for every path from the top-left to the bottom-right, moving only right or down and backtracking at dead ends."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Square maze: 0 = blocked, 1 = open; rows separated by semicolons" value={input} onChange={setInput} width="w-[min(80vw,44rem)]" />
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
      placeholderText="Enter a square maze, then press Run."
      statsSection={
        <>
          <Stat label="call depth" value={step.stack?.length ?? 0} />
          <Stat label="cells in current path" value={step.path?.length ?? 0} />
          <Stat label="paths found" value={`${step.outputs?.length ?? 0}/${runData.outputs.length}`} />
        </>
      }
    >
      <div className="flex w-full flex-wrap items-start justify-center gap-6">
        {grid.length > 0 && (
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${grid.length}, minmax(2.5rem, 3.5rem))` }}
            aria-label="Maze grid"
          >
            {grid.flatMap((row, r) => row.map((cell, c) => {
              const isPath = path.has(`${r},${c}`);
              const isStart = r === 0 && c === 0;
              const isEnd = r === grid.length - 1 && c === grid.length - 1;
              return (
                <div
                  key={`${r}-${c}`}
                  aria-label={`Row ${r + 1}, column ${c + 1}, ${cell ? "open" : "blocked"}`}
                  className={`flex aspect-square items-center justify-center rounded border font-mono text-sm font-bold ${
                    !cell ? "border-gray-800 bg-gray-950 text-gray-700"
                      : isPath ? "border-cyan-300 bg-cyan-500/30 text-cyan-100"
                        : "border-gray-700 bg-gray-800 text-gray-400"
                  }`}
                >
                  {isStart ? "S" : isEnd ? "T" : cell ? "·" : "×"}
                </div>
              );
            }))}
          </div>
        )}
        <div className="flex flex-col items-center gap-4">
          <CallStack frames={frames} title="Recursive calls" />
          {(step.outputs ?? []).map((solution, index) => (
            <p key={index} className="text-center font-mono text-xs text-indigo-200">
              Path {index + 1}: {solution.map(([row, col]) => `(${row + 1},${col + 1})`).join(" → ")}
            </p>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
