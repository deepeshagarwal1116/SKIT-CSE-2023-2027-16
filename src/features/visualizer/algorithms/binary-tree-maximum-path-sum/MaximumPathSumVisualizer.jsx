import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat, TreeView } from "../../kits";
import { CODE, maximumPathSumSteps } from "./maximumPathSumSteps";

const INITIAL_STATE = {
  line: 1,
  phase: "idle",
  message: "Enter a level-order tree, then press Run.",
  narration: "Enter a level-order tree, then press Run.",
  authored: {},
  current: null,
  callSide: null,
  stack: [],
  path: [],
  marks: {},
  edgeMarks: {},
  leftGain: null,
  rightGain: null,
  rawLeftGain: null,
  rawRightGain: null,
  currentPathSum: null,
  globalMax: null,
  returnedContribution: null,
  returnedPath: [],
  candidatePath: [],
  ignoredBranches: [],
  bestPath: [],
  result: null,
  finalPath: [],
};

const valueOf = (nodes, id) => id === null || id === undefined ? "—" : String(nodes[id]?.value ?? "—");

export default function MaximumPathSumVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("-10, 9, 20, null, null, 15, 7");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const result = maximumPathSumSteps(input);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate maximum path sum steps.");
    }
  };

  const step = visualizer.currentState;
  const bestSet = new Set((step.bestPath ?? []).map(String));
  const candidateSet = new Set((step.candidatePath ?? []).map(String));
  const ignoredSet = new Set((step.ignoredBranches ?? []).map(String));
  const stateOf = (id) => {
    if (step.phase === "final" && bestSet.has(String(id))) return "done";
    if (step.current === id) return "active";
    if (ignoredSet.has(String(id))) return "dim";
    if (candidateSet.has(String(id))) return "compare";
    if (bestSet.has(String(id))) return "done";
    if (step.path?.includes(String(id))) return "visited";
    return "default";
  };
  const edgeStateOf = (parent, child) => {
    const key = [String(parent), String(child)].sort().join(":");
    return step.edgeMarks?.[key] ?? (step.path?.includes(String(parent)) && step.path?.includes(String(child)) ? "active" : "default");
  };
  const frames = (step.stack ?? []).map((frame) => ({
    label: `dfs(${valueOf(tree.nodes, frame.nodeId)})`,
    parts: frame.nodeId === null ? undefined : [
      { name: "left", state: frame.stage === "left" ? "active" : frame.leftGain !== null ? "done" : "dim" },
      { name: "right", state: frame.stage === "right" ? "active" : frame.rightGain !== null ? "done" : "dim" },
    ],
  }));
  const displayedPath = step.phase === "final" ? step.finalPath : step.bestPath;
  const finalPathLabel = displayedPath.map((id) => valueOf(tree.nodes, id)).join(" → ");
  const candidatePathLabel = (step.candidatePath ?? []).map((id) => valueOf(tree.nodes, id)).join(" → ");
  const returnedPathLabel = (step.returnedPath ?? []).map((id) => valueOf(tree.nodes, id)).join(" → ");

  return (
    <VisualizerLayout
      title="Binary Tree Maximum Path Sum"
      description="Recursively compute the best downward contribution from each node while considering a path through both children for the global answer. Level-order input accepts positive, negative, and zero values; use null for missing children."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Level-order tree (max 15 nodes)" value={input} onChange={setInput} width="w-96" />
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
      placeholderText="Enter a level-order binary tree, then press Run."
      statsSection={
        <>
          <Stat label="Left contribution" value={step.leftGain ?? "—"} />
          <Stat label="Right contribution" value={step.rightGain ?? "—"} />
          <Stat label="Current path / global max" value={`${step.currentPathSum ?? "—"} / ${step.globalMax ?? "—"}`} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <TreeView nodes={tree.nodes} root={tree.root} stateOf={stateOf} edgeStateOf={edgeStateOf} />
        <div className="flex w-full flex-wrap items-start justify-center gap-5">
          <CallStack frames={frames} title="Recursive DFS calls" emptyText="No active calls" />
          <div className="grid min-w-56 grid-cols-2 gap-2 text-center">
            <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-2">
              <p className="text-[10px] uppercase text-gray-500">Contribution returned to parent</p>
              <p className="mt-1 font-mono text-lg font-bold text-gray-200">{step.returnedContribution ?? "—"}</p>
            </div>
            <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-2">
              <p className="text-[10px] uppercase text-gray-500">Global maximum</p>
              <p className="mt-1 font-mono text-lg font-bold text-cyan-300">{step.globalMax ?? "—"}</p>
            </div>
          </div>
        </div>
        <div className="grid w-full gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-900/70 bg-amber-950/20 p-2 text-center">
            <p className="text-[10px] uppercase text-amber-300">Path candidate through current node</p>
            <p className="mt-1 font-mono text-sm text-gray-200">{candidatePathLabel || "—"}</p>
          </div>
          <div className="rounded-xl border border-cyan-900/70 bg-cyan-950/20 p-2 text-center">
            <p className="text-[10px] uppercase text-cyan-300">Single branch returned upward</p>
            <p className="mt-1 font-mono text-sm text-gray-200">{returnedPathLabel || "—"}</p>
          </div>
        </div>
        {step.phase === "final" && (
          <div className="w-full rounded-xl border border-emerald-800 bg-emerald-950/30 p-3 text-center" aria-live="polite">
            <p className="text-xs font-semibold text-emerald-300">Maximum-sum path</p>
            <p className="mt-1 font-mono text-lg font-bold text-white">{finalPathLabel}</p>
            <p className="text-xs text-gray-400">Sum: {step.result}</p>
          </div>
        )}
        <p className="text-center text-xs text-gray-500">
          Time: O(n). Recursive call stack: O(h), where n is the node count and h is tree height.
          A node’s returned contribution uses at most one child; the global path may use both.
        </p>
      </div>
    </VisualizerLayout>
  );
}
