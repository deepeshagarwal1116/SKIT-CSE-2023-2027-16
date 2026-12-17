import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GraphView, GridTable, RunButton, SelectField, Stat } from "../../kits";
import { CODE, GRAPHS, floydSteps, fmt, parseEdges } from "./floydSteps";

// Directed GraphView on top, the V×V distance table underneath. In round k the stop vertex
// is violet; the cell being checked is amber (green when it improves) and the two cells it
// is built from, dist[i][k] and dist[k][j], are cyan.
const EXAMPLES = {
  ...Object.fromEntries(Object.entries(GRAPHS).map(([id, g]) => [id, { label: g.label }])),
  custom: { label: "My own edges" },
};
const DEFAULT_CUSTOM = "A>B 4, B>C 1, C>A 2, A>D 9, C>D 3, D>B -2";

export default function FloydWarshallVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("classic");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);
  const [graph, setGraph] = useState(GRAPHS.classic);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let chosen = GRAPHS[example];
    if (example === "custom") {
      try {
        chosen = parseEdges(custom);
      } catch (e) {
        setError(e.message);
        return;
      }
    }
    const prepared = await narration.prepare(floydSteps(chosen));
    setGraph(chosen);
    visualizer.load(prepared);
  };

  const shown = visualizer.isLoaded ? graph : example === "custom" ? null : GRAPHS[example];
  const step = visualizer.currentState;
  const ids = step.ids ?? [];
  const { k, i, j } = step;
  const stateOf = (id) => {
    if (id === k) return "visited";
    if (id === i) return "active";
    if (id === j) return step.changed ? "done" : "compare";
    return "default";
  };
  const edgeStateOf = (e) => {
    if (i && j && e.from === i && e.to === j) return step.changed ? "done" : "compare";
    if (k && ((e.from === i && e.to === k) || (e.from === k && e.to === j))) return "active";
    return "default";
  };
  const cellState = (r, c) => {
    const [R, C] = [ids[r], ids[c]];
    if (step.line === 7 && r === c && step.dist[r][c] < 0) return "swap";
    if (R === i && C === j) return step.changed ? "done" : "compare";
    if ((R === i && C === k) || (R === k && C === j)) return "active";
    if (k && (R === k || C === k)) return "visited";
    if (i && R === i && !j) return "dim";
    return "default";
  };
  const updates = visualizer.isLoaded ? visualizer.history.slice(0, visualizer.currentStep + 1).filter((s) => s.changed).length : null;

  return (
    <VisualizerLayout
      title="Floyd-Warshall (All-Pairs Shortest Paths)"
      description="Dynamic programming over the allowed stops: in round k, every pair i, j may go through k. Works with negative edges and detects negative cycles. O(V³) time and O(V²) space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Graph" value={example} onChange={setExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          {example === "custom" && <Field label="Edges (like A>B 3; vertices A to E, weight -99 to 99)" value={custom} onChange={setCustom} width="w-96" />}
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
      placeholderText="Pick a graph or type your own edges, then press Run."
      statsSection={
        <>
          <Stat label="round (stop k)" value={k ?? "–"} />
          <Stat label="updates so far" value={updates ?? "–"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-2">
        {shown && <GraphView nodes={shown.nodes} edges={shown.edges} directed stateOf={stateOf} edgeStateOf={edgeStateOf} />}
        {step.dist && (
          <div className="flex w-full flex-col items-center">
            <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">dist[from][to]</h3>
            <GridTable
              columns={ids}
              rows={step.dist.map((row, r) => ({ label: ids[r], cells: row.map(fmt) }))}
              stateOf={cellState}
            />
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-gray-400" aria-label="Legend">
          <span><span className="text-violet-300">●</span> stop k (its row and column)</span>
          <span><span className="text-cyan-300">●</span> dist[i][k] and dist[k][j]</span>
          <span><span className="text-amber-300">●</span> dist[i][j] being checked</span>
          <span><span className="text-emerald-300">●</span> improved</span>
        </div>
      </div>
    </VisualizerLayout>
  );
}
