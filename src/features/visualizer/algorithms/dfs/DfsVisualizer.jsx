import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, GRAPH, dfsSteps } from "./dfsSteps";

const sameEdge = (e, [a, b]) => (e.from === a && e.to === b) || (e.from === b && e.to === a);

// GraphView (same graph as BFS, so the orders can be compared) + CallStack for the recursion.
// Each node's caption shows its discovery/finish times once known.
export default function DfsVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [start, setStart] = useState("A");

  const run = async () => visualizer.load(await narration.prepare(dfsSteps(GRAPH, start)));

  const step = visualizer.currentState;
  const onStack = new Set(step.stack ?? []);
  const finished = new Set(step.finished ?? []);
  const stateOf = (id) => {
    if (id === step.checking) return "compare";
    if (id === step.current) return "active";
    if (finished.has(id)) return "done";
    if (onStack.has(id)) return "visited";
    return "default";
  };
  const edgeStateOf = (e) => {
    if (step.current && step.checking && sameEdge(e, [step.current, step.checking])) return "compare";
    if ((step.treeEdges ?? []).some((t) => sameEdge(e, t))) return "done";
    return "default";
  };
  const captionOf = (id) => {
    const d = step.discovery?.[id];
    if (d === undefined) return null;
    const f = step.finish?.[id];
    return f === undefined ? `${d}/–` : `${d}/${f}`;
  };
  const frames = (step.stack ?? []).map((id) => ({
    label: `dfs(${id})`,
    parts: [{ name: id === step.current ? "running" : "waiting", state: id === step.current ? "active" : "dim" }],
  }));

  return (
    <VisualizerLayout
      title="Depth-First Search"
      description="Explore a graph by going as deep as possible along one path before backtracking. The recursion's call stack remembers the way back. O(V + E) time."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Start node" value={start} onChange={setStart} options={GRAPH.nodes.map((n) => ({ value: n.id, label: n.id }))} />
          <RunButton onRun={run} busy={narration.preparing} />
        </>
      }
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Choose a start node, then press Run."
      statsSection={
        <>
          <Stat label="visit order" value={step.order?.length ? step.order.join(" ") : "–"} />
          <Stat label="stack depth" value={step.stack?.length ?? 0} />
          <Stat label="deepest so far" value={step.maxDepth ?? 0} />
        </>
      }
    >
      <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="flex flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <p className="mb-2 text-center text-xs text-gray-500">Under each node: discovery time / finish time. Green edges form the DFS tree.</p>
          <GraphView nodes={GRAPH.nodes} edges={GRAPH.edges} stateOf={stateOf} edgeStateOf={edgeStateOf} captionOf={captionOf} />
        </section>
        <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <CallStack frames={frames} emptyText="no calls running" />
        </section>
      </div>
    </VisualizerLayout>
  );
}
