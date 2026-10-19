import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, dijkstraSteps, GRAPH } from "./dijkstraSteps";

const NODE_OPTIONS = GRAPH.nodes.map(({ id }) => ({ value: id, label: id }));
const sameEdge = (edge, other) => edge.from === other.from && edge.to === other.to;
const formatDistance = (distance) => (Number.isFinite(distance) ? distance : "∞");

export default function DijkstraVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [source, setSource] = useState("A");
  const [destination, setDestination] = useState("H");

  const run = async () => {
    visualizer.load(await narration.prepare(dijkstraSteps(GRAPH, source, destination)));
  };

  const step = visualizer.currentState;
  const settled = new Set(step.settled ?? []);
  const pathEdges = (step.finalPath ?? []).slice(1).map((to, index) => ({
    from: step.finalPath[index],
    to,
  }));
  const stateOf = (id) => {
    if (id === step.current) return "active";
    if (id === step.checking) return "compare";
    if (settled.has(id)) return "done";
    if (id === step.source) return "queued";
    return "default";
  };
  const edgeStateOf = (edge) => {
    if (pathEdges.some((pathEdge) => sameEdge(edge, pathEdge))) return "done";
    if (step.lastAttempt && sameEdge(edge, step.lastAttempt)) return step.lastAttempt.updated ? "active" : "compare";
    if ((step.relaxedEdges ?? []).some((relaxed) => sameEdge(edge, relaxed))) return "queued";
    return "default";
  };
  const captionOf = (id) => {
    if (!step.distances) return null;
    const predecessor = step.predecessors[id];
    return `d=${formatDistance(step.distances[id])}${predecessor ? ` ← ${predecessor}` : ""}`;
  };

  return (
    <VisualizerLayout
      title="Dijkstra's Shortest Path"
      description="Use a min-priority queue to settle nodes in increasing distance and relax weighted edges. Requires non-negative edge weights. Lazy binary-heap implementation: O((V + E) log(V + E)) time and O(V + E) space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Source node" value={source} onChange={setSource} options={NODE_OPTIONS} />
          <SelectField label="Destination node" value={destination} onChange={setDestination} options={NODE_OPTIONS} />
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
      placeholderText="Choose a source and destination, then press Run to find the shortest path."
      statsSection={
        <>
          <Stat label="Min-priority queue" value={step.queue?.length ? step.queue.map(({ node, distance }) => `${node}:${distance}`).join(" · ") : "empty"} />
          <Stat label="Shortest path" value={step.finished ? (step.finalPath?.join(" → ") ?? "unreachable") : "—"} />
          <Stat label="Total distance" value={step.finished ? (step.totalDistance ?? "unreachable") : "—"} />
        </>
      }
    >
      <div className="w-full space-y-3">
        <GraphView
          nodes={GRAPH.nodes}
          edges={GRAPH.edges}
          directed={GRAPH.directed}
          stateOf={stateOf}
          edgeStateOf={edgeStateOf}
          captionOf={captionOf}
        />
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-gray-400" aria-label="Graph legend">
          <span><span className="text-cyan-300">●</span> current / updated</span>
          <span><span className="text-emerald-300">●</span> settled / final path</span>
          <span><span className="text-amber-300">●</span> edge being checked</span>
          <span>Node label: tentative distance ← predecessor</span>
        </div>
        {step.settledOrder && (
          <p className="text-center text-xs text-gray-500">
            Settled: {step.settledOrder.length ? step.settledOrder.join(" → ") : "none"}
          </p>
        )}
      </div>
    </VisualizerLayout>
  );
}
