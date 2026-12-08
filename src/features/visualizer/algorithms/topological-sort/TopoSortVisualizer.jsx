import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, GRAPHS, topoSteps } from "./topoSteps";

// Directed GraphView. Each node's caption is its remaining in-degree; removed edges fade out,
// and nodes left in a cycle turn red at the end.
export default function TopoSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [graphKey, setGraphKey] = useState("courses");
  const [ranKey, setRanKey] = useState("courses");

  const run = async () => {
    const prepared = await narration.prepare(topoSteps(GRAPHS[graphKey]));
    setRanKey(graphKey);
    visualizer.load(prepared);
  };

  const graph = GRAPHS[visualizer.isLoaded ? ranKey : graphKey];
  const step = visualizer.currentState;
  const inQueue = new Set(step.queue ?? []);
  const placed = new Set(step.order ?? []);
  const inCycle = new Set(step.cycle ?? []);
  const removed = new Set(step.removed ?? []);
  const stateOf = (id) => {
    if (id === step.checking) return "compare";
    if (id === step.current) return "active";
    if (inCycle.has(id)) return "swap";
    if (placed.has(id)) return "done";
    if (inQueue.has(id)) return "queued";
    return "default";
  };
  const edgeStateOf = (e) => {
    if (e.from === step.current && e.to === step.checking) return "compare";
    if (removed.has(`${e.from}>${e.to}`)) return "dim";
    if (inCycle.has(e.from) && inCycle.has(e.to)) return "swap";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Topological Sort"
      description="Order the nodes of a directed acyclic graph so every edge points forward, for example courses after their prerequisites. Kahn's algorithm keeps taking a node with no remaining incoming edges. O(V + E)."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Graph" value={graphKey} onChange={setGraphKey} options={Object.entries(GRAPHS).map(([value, g]) => ({ value, label: g.label }))} />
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
      placeholderText="Choose a graph, then press Run."
      statsSection={
        <>
          <Stat label="queue (front → back)" value={step.queue?.length ? step.queue.join(" ") : "empty"} />
          <Stat label="order" value={step.order?.length ? step.order.join(" ") : "–"} />
          <Stat label="placed" value={`${step.order?.length ?? 0}/${graph.nodes.length}`} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center">
        <p className="mb-2 text-center text-xs text-gray-500">Under each node: its remaining in-degree. Faded arrows have been removed.</p>
        <GraphView
          nodes={graph.nodes}
          edges={graph.edges}
          directed
          stateOf={stateOf}
          edgeStateOf={edgeStateOf}
          captionOf={(id) => (step.indeg ? `in ${step.indeg[id]}` : null)}
        />
      </div>
    </VisualizerLayout>
  );
}
