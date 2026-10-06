import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, GRAPH, bfsSteps } from "./bfsSteps";

const sameEdge = (e, [a, b]) => (e.from === a && e.to === b) || (e.from === b && e.to === a);

// Example of the GraphView kit. DFS, Dijkstra and others can reuse this file with their
// own *Steps.js (Dijkstra would add weights to GRAPH.edges and a distance caption).
export default function BfsVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [start, setStart] = useState("A");

  const run = async () => visualizer.load(await narration.prepare(bfsSteps(GRAPH, start)));

  const step = visualizer.currentState;
  const visited = new Set(step.visited ?? []);
  const inQueue = new Set(step.queue ?? []);
  const processed = new Set(step.order ?? []);
  const stateOf = (id) => {
    if (id === step.current) return "active";
    if (id === step.checking) return "compare";
    if (processed.has(id)) return "done";
    if (inQueue.has(id) || visited.has(id)) return "queued";
    return "default";
  };
  const edgeStateOf = (e) => {
    if (step.current && step.checking && sameEdge(e, [step.current, step.checking])) return "compare";
    if ((step.treeEdges ?? []).some((t) => sameEdge(e, t))) return "done";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Breadth-First Search"
      description="Explore a graph level by level: a queue makes sure closer nodes are visited before farther ones."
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
          <Stat label="queue (front → back)" value={step.queue?.length ? step.queue.join(" ") : "empty"} />
          <Stat label="visit order" value={step.order?.length ? step.order.join(" ") : "–"} />
          <Stat label="visited" value={`${visited.size}/${GRAPH.nodes.length}`} />
        </>
      }
    >
      <GraphView
        nodes={GRAPH.nodes}
        edges={GRAPH.edges}
        stateOf={stateOf}
        edgeStateOf={edgeStateOf}
        captionOf={(id) => (step.level?.[id] !== undefined ? `level ${step.level[id]}` : null)}
      />
    </VisualizerLayout>
  );
}
