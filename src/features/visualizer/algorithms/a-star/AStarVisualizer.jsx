import React from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { GridTable, RunButton, Stat } from "../../kits";
import { A_STAR_GRID, CODE, aStarSteps } from "./aStarSteps";

const keyOf = (row, col) => `${row},${col}`;

export default function AStarVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);

  const run = async () => {
    visualizer.load(await narration.prepare(aStarSteps(A_STAR_GRID)));
  };

  const step = visualizer.currentState;
  const open = new Set((step.open ?? []).map(({ row, col }) => keyOf(row, col)));
  const closed = new Set((step.closed ?? []).map(keyOf));
  const path = new Set((step.path ?? []).map(keyOf));
  const start = keyOf(A_STAR_GRID.start.row, A_STAR_GRID.start.col);
  const goal = keyOf(A_STAR_GRID.goal.row, A_STAR_GRID.goal.col);

  const stateOf = (row, col) => {
    const key = keyOf(row, col);
    if (key === step.current) return "active";
    if (key === step.neighbor) return "compare";
    if (path.has(key)) return "done";
    if (closed.has(key)) return "visited";
    if (open.has(key)) return "queued";
    if (key === start || key === goal) return "compare";
    return "default";
  };

  return (
    <VisualizerLayout
      title="A* Search"
      description="Find a shortest grid path by prioritizing f(n) = g(n) + h(n), where g is the path cost and h is Manhattan distance to the goal."
      isLoaded={visualizer.isLoaded}
      inputSection={<RunButton onRun={run} busy={narration.preparing} />}
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Press Run to search the grid with A*."
      statsSection={
        <>
          <Stat label="Open" value={open.size} />
          <Stat label="Closed" value={closed.size} />
          <Stat label="Path cost" value={step.pathCost ?? "—"} />
          <Stat label="Result" value={step.finished ? (step.path?.length ? "Found" : "No path") : "—"} />
        </>
      }
    >
      <GridTable
        columns={A_STAR_GRID.grid[0].map((_, col) => String(col))}
        rows={A_STAR_GRID.grid.map((row, r) => ({
          label: String(r),
          cells: row.map((value, col) => {
            const key = keyOf(r, col);
            if (value === 1) return "#";
            if (key === start) return "S";
            if (key === goal) return "G";
            const score = step.fScores?.[key];
            return score === undefined ? "·" : String(score);
          }),
        }))}
        stateOf={stateOf}
        cellSize={48}
      />
    </VisualizerLayout>
  );
}
