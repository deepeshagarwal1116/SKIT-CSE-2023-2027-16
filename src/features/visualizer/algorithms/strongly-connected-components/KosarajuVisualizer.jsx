import React from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { GraphView, RunButton, Stat } from "../../kits";
import { CODE, GRAPH, kosarajuSteps } from "./kosarajuSteps";

const SCC_STYLES = [
  "fill-cyan-400 stroke-cyan-200",
  "fill-emerald-400 stroke-emerald-200",
  "fill-amber-400 stroke-amber-200",
  "fill-violet-400 stroke-violet-200",
  "fill-rose-400 stroke-rose-200",
  "fill-blue-400 stroke-blue-200",
];

export default function KosarajuVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const run = async () => visualizer.load(await narration.prepare(kosarajuSteps(GRAPH)));
  const step = visualizer.currentState;
  const visited = new Set(step.visited ?? []);
  const isFirst = step.phase !== "second";
  const transposeEdges = GRAPH.edges.map((e) => ({ from: e.to, to: e.from }));

  const stateOf = (id) => {
    if (id === step.active) return "active";
    if (visited.has(id)) return "visited";
    return "default";
  };
  const nodeStyleOf = (id) => step.sccMap?.[id] !== undefined ? SCC_STYLES[step.sccMap[id] % SCC_STYLES.length] : null;
  const edgeStateOf = (e) => {
    const edge = step.currentEdge;
    if (edge && edge[0] === e.from && edge[1] === e.to) return "active";
    if ((step.traversalEdges ?? []).some(([from, to]) => from === e.from && to === e.to)) return "done";
    if ((step.reversingEdges ?? []).some(([from, to]) => from === e.from && to === e.to)) return "compare";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Strongly Connected Components"
      description="Kosaraju's algorithm runs DFS on the original graph, reverses every edge, then runs DFS again in decreasing finishing-time order. Time: O(V + E). Space: O(V + E)."
      isLoaded={visualizer.isLoaded}
      inputSection={<RunButton onRun={run} busy={narration.preparing} />}
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Press Run Kosaraju to begin."
      statsSection={
        <>
          <Stat label="First DFS stack" value={(step.callStack ?? []).join(" → ") || "empty"} />
          <Stat label="Finishing stack (top last)" value={(step.finishStack ?? []).join(" ") || "empty"} />
          <Stat label="SCCs" value={(step.components ?? []).length ? (step.components ?? []).map((c) => `{${c.join(", ")}}`).join("  ") : "–"} />
        </>
      }
    >
      <div className="grid w-full gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-800 p-3">
          <h3 className="mb-2 text-center text-sm font-bold text-cyan-300">{isFirst ? "Original graph — first DFS pass" : "Original graph"}</h3>
          <GraphView
            nodes={GRAPH.nodes}
            edges={GRAPH.edges}
            directed
            stateOf={stateOf}
            edgeStateOf={edgeStateOf}
            nodeStyleOf={nodeStyleOf}
            captionOf={(id) => step.finishingOrder?.includes(id) ? `finish ${step.finishingOrder.indexOf(id) + 1}` : null}
          />
        </section>
        <section className="rounded-2xl border border-gray-800 p-3">
          <h3 className="mb-2 text-center text-sm font-bold text-violet-300">{step.transpose || step.phase === "transpose" ? "Transpose graph" : "Transpose graph (shown after pass 1)"}</h3>
          {step.transpose || step.phase === "transpose" ? (
            <GraphView
              nodes={GRAPH.nodes}
              edges={transposeEdges}
              directed
              stateOf={stateOf}
              edgeStateOf={edgeStateOf}
              nodeStyleOf={nodeStyleOf}
              captionOf={(id) => step.sccMap?.[id] !== undefined ? `C${step.sccMap[id] + 1}` : null}
            />
          ) : (
            <p className="py-24 text-center text-sm text-gray-500">The reversed graph appears after the first DFS pass.</p>
          )}
        </section>
      </div>
      <div className="mt-4 w-full text-center">
        <p className="text-sm text-gray-300">
          Finishing order: {(step.finishingOrder ?? []).join(" → ") || "building..."}
        </p>
        {step.finished && (
          <p className="mt-3 rounded-xl border border-emerald-700 bg-emerald-950/30 p-3 text-emerald-300">
            Final SCC groups: {(step.components ?? []).map((c) => `{ ${c.join(", ")} }`).join("  ")}
          </p>
        )}
      </div>
    </VisualizerLayout>
  );
}
