import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GraphView, GridTable, RunButton, SelectField, Stat } from "../../kits";
import { CELL, pick } from "../../kits/theme";
import { fmt, parseEdges } from "../floyd-warshall/floydSteps";
import { CODE, GRAPHS, bellmanFordSteps } from "./bellmanFordSteps";

// Directed GraphView on top (distance and parent under each vertex), the edges in the order
// they are relaxed, and a table with the distances after every round.
const EXAMPLES = [...Object.entries(GRAPHS).map(([value, g]) => ({ value, label: g.label })), { value: "custom", label: "My own edges" }];
const SOURCES = ["A", "B", "C", "D", "E"].map((id) => ({ value: id, label: id }));
const DEFAULT_CUSTOM = "A>B 4, A>C 2, C>B -1, B>D 3, D>E -2";

const same = (a, b) => Boolean(a && b) && a.from === b.from && a.to === b.to;

export default function BellmanFordVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("slow");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);
  const [source, setSource] = useState("A");
  const [graph, setGraph] = useState(GRAPHS.slow);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let chosen;
    let steps;
    try {
      chosen = example === "custom" ? parseEdges(custom) : GRAPHS[example];
      steps = bellmanFordSteps(chosen, source);
    } catch (e) {
      setError(e.message);
      return;
    }
    const prepared = await narration.prepare(steps);
    setGraph(chosen);
    visualizer.load(prepared);
  };

  const shown = visualizer.isLoaded ? graph : example === "custom" ? null : GRAPHS[example];
  const step = visualizer.currentState;
  const { edge, changed, cycle, finished, parent, dist } = step;
  const onCycle = (e) => cycle?.some((id, i) => id === e.from && cycle[i + 1] === e.to);

  const stateOf = (id) => {
    if (cycle) return cycle.includes(id) ? "swap" : "default";
    if (finished) return dist[id] === Infinity ? "dim" : "done";
    if (edge?.from === id) return "active";
    if (edge?.to === id) return changed ? "done" : "compare";
    return id === step.source ? "queued" : "default";
  };
  const edgeStateOf = (e) => {
    if (cycle) return onCycle(e) ? "swap" : "default";
    if (finished) return parent[e.to] === e.from ? "done" : "default";
    if (same(edge, e)) return changed ? "done" : "compare";
    return "default";
  };
  const captionOf = (id) => (dist ? `d=${fmt(dist[id])}${parent[id] ? ` ← ${parent[id]}` : ""}` : null);
  const cellState = (r, c) => {
    const id = step.ids[c];
    if (r < step.round) return "dim";
    if (edge && !cycle && edge.to === id) return changed ? "done" : "compare";
    if (edge && !cycle && edge.from === id) return "active";
    return "default";
  };
  const updates = visualizer.isLoaded ? visualizer.history.slice(0, visualizer.currentStep + 1).filter((s) => s.changed).length : null;

  return (
    <VisualizerLayout
      title="Bellman-Ford Shortest Paths"
      description="Relax every edge, up to V − 1 times. Slower than Dijkstra, but it allows negative edges and detects negative cycles. O(V × E) time and O(V) space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Graph" value={example} onChange={setExample} options={EXAMPLES} />
          {example === "custom" && <Field label="Edges, in relaxing order (like A>B 3; A to E, weight -99 to 99)" value={custom} onChange={setCustom} width="w-96" />}
          <SelectField label="Source" value={source} onChange={setSource} options={SOURCES} />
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
      placeholderText="Pick a graph or type your own edges, choose the source, then press Run."
      statsSection={
        <>
          <Stat label="round" value={step.round ? `${step.round} / ${step.ids.length - 1}` : "–"} />
          <Stat label="updates so far" value={updates ?? "–"} />
          <Stat label="negative cycle" value={finished ? (cycle ? cycle.join(" → ") : "none") : "–"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-2">
        {shown && <GraphView nodes={shown.nodes} edges={shown.edges} directed stateOf={stateOf} edgeStateOf={edgeStateOf} captionOf={captionOf} />}
        {step.table && (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Edges in relaxing order">
              {graph.edges.map((e) => (
                <span key={`${e.from}${e.to}`} className={`rounded-lg border px-2 py-1 font-mono text-xs font-semibold ${pick(CELL, finished && !cycle ? "default" : edgeStateOf(e))}`}>
                  {e.from}→{e.to} {e.weight}
                </span>
              ))}
            </div>
            <GridTable
              columns={step.ids}
              rows={step.table.map((row, r) => ({ label: r === 0 ? "start" : `round ${r}`, cells: row.map(fmt) }))}
              stateOf={cellState}
            />
          </>
        )}
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-gray-400" aria-label="Legend">
          <span><span className="text-cyan-300">●</span> edge starts here (u)</span>
          <span><span className="text-amber-300">●</span> checked, not better</span>
          <span><span className="text-emerald-300">●</span> improved / shortest path</span>
          <span><span className="text-rose-300">●</span> negative cycle</span>
        </div>
      </div>
    </VisualizerLayout>
  );
}
