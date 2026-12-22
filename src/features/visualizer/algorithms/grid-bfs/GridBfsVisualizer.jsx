import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, SelectField, Stat } from "../../kits";
import { CELL, pick } from "../../kits/theme";
import { CODE, MAZES, cellName, gridBfsSteps, parseMaze } from "./gridBfsSteps";

// The maze as a GridTable. Each reached cell shows its BFS distance from the start, so the
// search spreads out as a wave of equal numbers. Same colours as the A* visualizer.
const EXAMPLES = {
  ...Object.fromEntries(Object.entries(MAZES).map(([id, m]) => [id, { label: m.label }])),
  custom: { label: "My own maze" },
};
const DEFAULT_CUSTOM = "S...#.../.##.#.#./...#..#./#.....#G";
// Swatches use the same cell colours as the grid, so they follow the light and dark themes.
const LEGEND = [
  ["active", "taken from the queue"],
  ["compare", "just added"],
  ["queued", "waiting in the queue"],
  ["visited", "done"],
  ["done", "shortest path"],
];

export default function GridBfsVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 800 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("detour");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);
  const [maze, setMaze] = useState(MAZES.detour.rows);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let rows = MAZES[example]?.rows;
    if (example === "custom") {
      try {
        rows = parseMaze(custom);
      } catch (e) {
        setError(e.message);
        return;
      }
    }
    const prepared = await narration.prepare(gridBfsSteps(rows));
    setMaze(rows);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const rows = visualizer.isLoaded ? maze : MAZES[example]?.rows ?? null;
  const key = ([r, c]) => `${r},${c}`;
  const queue = step.queue ?? [];
  const inQueue = new Set(queue.map(key));
  const added = new Set((step.added ?? []).map(key));
  const onPath = new Set((step.path ?? []).map(key));
  const current = step.current ? key(step.current) : null;

  const stateOf = (r, c) => {
    const k = `${r},${c}`;
    if (rows[r][c] === "#") return "dim";
    if (onPath.has(k)) return "done";
    if (k === current) return "active";
    if (added.has(k)) return "compare";
    if (inQueue.has(k)) return "queued";
    if (step.dist?.[r][c] !== null && step.dist?.[r][c] !== undefined) return "visited";
    return "default";
  };
  const label = (ch, r, c) => {
    if (ch === "#") return "■";
    if (ch === "S" || ch === "G") return ch;
    const d = step.dist?.[r][c];
    return d === null || d === undefined ? "·" : String(d);
  };
  const shownQueue = queue.slice(0, 5).map(cellName).join(" ") + (queue.length > 5 ? ` +${queue.length - 5}` : "");
  const goalDist = step.path?.length ? step.path.length - 1 : null;

  return (
    <VisualizerLayout
      title="Grid Shortest Path (BFS)"
      description="On a grid where every move costs 1, breadth-first search reaches cells in order of distance, so the first time it takes the goal from the queue it has a shortest path. O(rows × columns) time and space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Maze" value={example} onChange={setExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          {example === "custom" && <Field label="Rows split by / (S start, G goal, # wall, . open; up to 8 × 10)" value={custom} onChange={setCustom} width="w-96" />}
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
      placeholderText="Pick a maze or draw your own, then press Run."
      statsSection={
        <>
          <Stat label="queue (front first)" value={queue.length ? shownQueue : step.dist ? "empty" : "–"} />
          <Stat label="shortest path" value={goalDist !== null ? `${goalDist} moves` : step.line === 11 ? "none" : "–"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-2">
        {rows && (
          <GridTable
            columns={[...rows[0]].map((_, c) => String(c))}
            rows={rows.map((row, r) => ({ label: String(r), cells: [...row].map((ch, c) => label(ch, r, c)) }))}
            stateOf={stateOf}
            cellSize={rows[0].length > 8 ? 38 : 44}
          />
        )}
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-gray-400" aria-label="Legend">
          {LEGEND.map(([state, text]) => (
            <span key={state} className="flex items-center gap-1.5">
              <span className={`inline-block h-3 w-3 rounded border-2 ${pick(CELL, state)}`} />
              {text}
            </span>
          ))}
          <span>Number: distance from S</span>
        </div>
      </div>
    </VisualizerLayout>
  );
}
