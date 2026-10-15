import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseNumbers } from "../../kits";
import { CELL } from "../../kits/theme";
import { MODES, codeFor, traversalSteps } from "./traversalSteps";

// Example of the TreeView and CallStack kits: a binary search tree built from the input, then
// traversed, with the recursion's call stack drawn next to it.
const PART_NAME = { left: "left", visit: "node", right: "right" };

export default function TraversalVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("50, 30, 70, 20, 40, 60, 80");
  const [mode, setMode] = useState("inorder");
  const [tree, setTree] = useState({ nodes: {}, root: null, mode: "inorder" });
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
    const { nodes, root, steps } = traversalSteps(nums, mode);
    const prepared = await narration.prepare(steps);
    setTree({ nodes, root, mode });
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const onPath = new Set((step.path ?? []).map(String));
  const stateOf = (id) => {
    if (String(step.current) === id) return "active";
    if (step.order?.[id]) return "done";
    if (onPath.has(id)) return "queued";
    return "default";
  };

  const frames = (step.stack ?? []).map((frame) => ({
    label: `traverse(${tree.nodes[frame.id]?.value})`,
    parts: MODES[tree.mode].order.map((part) => ({
      name: PART_NAME[part],
      state: frame.done.includes(part) ? "done" : frame.at === part ? "active" : "dim",
    })),
  }));

  return (
    <VisualizerLayout
      title="Tree Traversals"
      description="Visit every node of a binary tree depth-first: in-order, pre-order or post-order."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Values inserted into a BST (up to 10)" value={input} onChange={setInput} />
          <SelectField label="Order" value={mode} onChange={setMode} options={Object.entries(MODES).map(([value, m]) => ({ value, label: m.label }))} />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={codeFor(tree.mode)}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter some values, choose an order, then press Run."
      statsSection={
        <>
          <Stat label="current" value={step.current !== null && step.current !== undefined ? tree.nodes[step.current]?.value : "–"} />
          <Stat label="stack depth" value={step.stack?.length ?? 0} />
          <Stat label="visited" value={step.output?.length ?? 0} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-4">
        <div className="flex w-full flex-wrap items-start justify-center gap-6">
          <TreeView
            nodes={tree.nodes}
            root={tree.root}
            stateOf={stateOf}
            edgeStateOf={(parent, child) => (onPath.has(String(parent)) && onPath.has(String(child)) ? "active" : "default")}
            badgeOf={(id) => step.order?.[id] ?? null}
          />
          <CallStack frames={frames} />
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
