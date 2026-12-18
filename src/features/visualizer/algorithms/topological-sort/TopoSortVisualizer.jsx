import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, DFS_CODE, GRAPHS, dfsTopoSteps, topoSteps } from "./topoSteps";

// Directed GraphView. Each node's caption is its remaining in-degree; removed edges fade out,
// and nodes left in a cycle turn red at the end.
export default function TopoSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [graphKey, setGraphKey] = useState("courses");
  const [ranKey, setRanKey] = useState("courses");
  const [approach, setApproach] = useState("kahn");
  const [ranApproach, setRanApproach] = useState("kahn");

  const run = async () => {
    const prepared = await narration.prepare(
      approach === "kahn" ? topoSteps(GRAPHS[graphKey]) : dfsTopoSteps(GRAPHS[graphKey])
    );
    setRanKey(graphKey);
    setRanApproach(approach);
    visualizer.load(prepared);
  };

  const graph = GRAPHS[visualizer.isLoaded ? ranKey : graphKey];
  const step = visualizer.currentState;
  const inQueue = new Set(step.queue ?? []);
  const placed = new Set(step.order ?? []);
  const inCycle = new Set(step.cycle ?? []);
  const removed = new Set(step.removed ?? []);
  const stateOf = (id) => {
    if (ranApproach === "dfs" && step.states?.[id] === 1) return "active";
    if (ranApproach === "dfs" && step.states?.[id] === 2) return "done";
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
      description="Order the nodes of a directed acyclic graph so every edge points forward. Kahn's approach uses indegrees and a queue (O(V + E) time); DFS uses finish time and a call stack (O(V + E) time). Both use O(V + E) space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Graph" value={graphKey} onChange={setGraphKey} options={Object.entries(GRAPHS).map(([value, g]) => ({ value, label: g.label }))} />
          <SelectField
            label="Approach"
            value={approach}
            onChange={setApproach}
            options={[
              { value: "kahn", label: "Kahn (indegree + queue)" },
              { value: "dfs", label: "DFS (finish stack)" },
            ]}
          />
          <RunButton onRun={run} busy={narration.preparing} />
        </>
      }
      codeContent={ranApproach === "dfs" ? DFS_CODE : CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Choose a graph, then press Run."
      statsSection={
        <>
          <Stat
            label={ranApproach === "dfs" ? "call stack (top last)" : "queue (front → back)"}
            value={ranApproach === "dfs" ? (step.stack?.length ? step.stack.join(" ") : "empty") : (step.queue?.length ? step.queue.join(" ") : "empty")}
          />
          <Stat label="order" value={step.order?.length ? step.order.join(" ") : "–"} />
          <Stat label="Result" value={step.finished ? (step.possible === false ? "Cycle" : "Topological order") : "—"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center">
        <p className="mb-2 text-center text-xs text-gray-500">
          {ranApproach === "dfs"
            ? "0 = unvisited, 1 = visiting, 2 = finished. The call stack is shown above."
            : "Under each node: remaining in-degree. Faded arrows have been removed."}
        </p>
        <GraphView
          nodes={graph.nodes}
          edges={graph.edges}
          directed
          stateOf={stateOf}
          edgeStateOf={edgeStateOf}
          captionOf={(id) => ranApproach === "dfs"
            ? `state ${step.states?.[id] ?? 0}`
            : (step.indeg ? `in ${step.indeg[id]}` : null)}
        />
        {step.finished && (
          <p className="mt-3 text-center text-sm text-emerald-300">
            {step.possible === false
              ? `Cycle detected among ${step.cycle?.join(", ") || "remaining nodes"}; topological ordering is impossible.`
              : `Final topological order: ${step.order?.join(" → ")}`}
          </p>
        )}
      </div>
    </VisualizerLayout>
  );
}
