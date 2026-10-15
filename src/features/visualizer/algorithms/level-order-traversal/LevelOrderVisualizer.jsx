import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, Stat, TreeView, parseNumbers } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, levelOrderSteps } from "./levelOrderSteps";

// TreeView kit + a queue shown as a row of chips. The tree is a BST built from the input.
export default function LevelOrderVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("50, 30, 70, 20, 40, 60, 80");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let nums;
    try {
      nums = parseNumbers(input, { min: 0, max: 99, maxCount: 10 });
      if (new Set(nums).size !== nums.length) throw new Error("Use different values: a binary search tree here has no duplicates.");
    } catch (e) {
      setError(e.message);
      return;
    }
    const { nodes, root, steps } = levelOrderSteps(nums);
    const prepared = await narration.prepare(steps);
    setTree({ nodes, root });
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const inQueue = new Set((step.queue ?? []).map(String));
  const stateOf = (id) => {
    if (String(step.current) === id) return "active";
    if (step.order?.[id]) return "done";
    if (inQueue.has(id)) return "queued";
    return "default";
  };
  const valueOf = (id) => tree.nodes[id]?.value;

  return (
    <VisualizerLayout
      title="Level Order Traversal"
      description="Visit a binary tree level by level, left to right, using a queue."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Values inserted into a BST (up to 10)" value={input} onChange={setInput} />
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
      placeholderText="Enter some values, then press Run."
      statsSection={
        <>
          <Stat label="current" value={step.current !== null && step.current !== undefined ? valueOf(step.current) : "–"} />
          <Stat label="in queue" value={step.queue?.length ?? 0} />
          <Stat label="visited" value={step.output?.length ?? 0} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-4">
        <TreeView
          nodes={tree.nodes}
          root={tree.root}
          stateOf={stateOf}
          badgeOf={(id) => (step.level?.[id] ? `L${step.level[id]}` : null)}
        />
        <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Queue">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Queue (front → back)</span>
          {(step.queue ?? []).length === 0 && <span className="text-sm text-gray-500">empty</span>}
          {(step.queue ?? []).map((id) => (
            <span key={id} data-kit-state="queued" className={`rounded-lg border-2 px-2.5 py-1 font-mono text-sm font-bold ${CELL.queued}`}>
              {valueOf(id)}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Output">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Output</span>
          {(step.output ?? []).map((value, i) => (
            <span key={i} data-kit-state="done" className={`rounded-lg border-2 px-2.5 py-1 font-mono text-sm font-bold ${CELL.done}`}>
              {value}
            </span>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
