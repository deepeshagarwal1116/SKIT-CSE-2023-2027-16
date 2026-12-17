import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CELL, pick } from "../../kits/theme";
import { CODE, GRAPHS, edgeKey, kruskalSteps, parseEdges } from "./kruskalSteps";

// Undirected weighted GraphView plus the edge list in Kruskal's order. Tree edges turn green,
// skipped (cycle) edges turn red then fade, and each vertex's caption is its Union-Find root.
const EXAMPLES = {
  ...Object.fromEntries(Object.entries(GRAPHS).map(([id, g]) => [id, { label: g.label }])),
  custom: { label: "My own edges" },
};
const DEFAULT_CUSTOM = "A-B 4, A-C 1, B-C 2, B-D 5, C-D 8, C-E 10, D-E 2, D-F 6, E-F 3";

export default function KruskalVisualizer() {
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
    const prepared = await narration.prepare(kruskalSteps(chosen));
    setGraph(chosen);
    visualizer.load(prepared);
  };

  const shown = visualizer.isLoaded ? graph : example === "custom" ? null : GRAPHS[example];
  const step = visualizer.currentState;
  const status = step.status ?? {};
  const current = step.current ? step.sorted.find((e) => edgeKey(e) === step.current) : null;
  const edgeStateOf = (e) => {
    const key = edgeKey(e);
    if (key === step.current) return status[key] === "rejected" ? "swap" : status[key] === "mst" ? "active" : "compare";
    if (status[key] === "mst") return "done";
    if (status[key] === "rejected") return "dim";
    return "default";
  };
  const stateOf = (id) => {
    if (current && (id === current.from || id === current.to)) return status[step.current] === "rejected" ? "swap" : "compare";
    const inTree = Object.keys(status).some((k) => status[k] === "mst" && k.split("-").includes(id));
    return inTree ? "done" : "default";
  };
  const chipState = (e) => {
    const key = edgeKey(e);
    if (key === step.current) return status[key] === "rejected" ? "swap" : status[key] === "mst" ? "done" : "compare";
    if (status[key] === "mst") return "done";
    if (status[key] === "rejected") return "dim";
    return "default";
  };
  const need = shown ? shown.nodes.length - 1 : 0;

  return (
    <VisualizerLayout
      title="Kruskal's Minimum Spanning Tree"
      description="Sort the edges by weight and take each one unless it would close a cycle. Union-Find checks for cycles in almost O(1), so the sort dominates: O(E log E) time and O(V) extra space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Graph" value={example} onChange={setExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          {example === "custom" && <Field label="Edges (like A-B 4; vertices A to H, up to 12 edges)" value={custom} onChange={setCustom} width="w-96" />}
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
          <Stat label="tree edges" value={step.status ? `${step.count} / ${need}` : "–"} />
          <Stat label="total weight" value={step.status ? step.total : "–"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-4">
        {shown && (
          <GraphView
            nodes={shown.nodes}
            edges={shown.edges}
            stateOf={stateOf}
            edgeStateOf={edgeStateOf}
            captionOf={(id) => (step.roots ? `set ${step.roots[id]}` : null)}
          />
        )}
        {step.sorted && (
          <div className="flex w-full flex-col items-center gap-2">
            <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">
              {step.line === 1 && step.sorted === shown?.edges ? "edges" : "edges, lightest first"}
            </h3>
            <ul className="flex flex-wrap justify-center gap-2" aria-label="Edges in Kruskal's order">
              {step.sorted.map((e) => {
                const state = chipState(e);
                return (
                  <li
                    key={edgeKey(e)}
                    data-kit-state={state}
                    className={`rounded-lg border-2 px-2 py-1 font-mono text-xs font-bold transition-colors duration-300 ${pick(CELL, state)} ${state === "dim" ? "line-through" : ""}`}
                  >
                    {e.from}–{e.to} <span className="opacity-70">{e.weight}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-gray-400" aria-label="Graph legend">
          <span><span className="text-amber-300">●</span> edge being checked</span>
          <span><span className="text-emerald-300">●</span> in the tree</span>
          <span><span className="text-rose-300">●</span> skipped: would close a cycle</span>
          <span>Caption: the vertex's Union-Find root</span>
        </div>
      </div>
    </VisualizerLayout>
  );
}
