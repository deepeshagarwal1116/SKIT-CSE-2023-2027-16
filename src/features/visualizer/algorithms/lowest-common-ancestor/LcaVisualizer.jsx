import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat, TreeView, parseInteger } from "../../kits";
import { CODE, lcaSteps } from "./lcaSteps";

const INITIAL_STATE = {
  line: 1,
  phase: "idle",
  message: "Enter a binary tree and target values p and q.",
  narration: "Enter a binary tree and target values p and q.",
  authored: {},
  current: null,
  callSide: null,
  path: [],
  stack: [],
  marks: {},
  leftResult: null,
  rightResult: null,
  returned: null,
  result: null,
};

const labelResult = (nodes, id) => id === null ? "null" : String(nodes[id]?.value ?? "—");

export default function LcaVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("3, 5, 1, 6, 2, 0, 8, null, null, 7, 4");
  const [p, setP] = useState("5");
  const [q, setQ] = useState("4");
  const [tree, setTree] = useState({ nodes: {}, root: null, pId: null, qId: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const targetP = parseInteger(p, { min: -999, max: 999, name: "p" });
      const targetQ = parseInteger(q, { min: -999, max: 999, name: "q" });
      const result = lcaSteps(input, targetP, targetQ);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root, pId: result.pId, qId: result.qId });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate LCA steps.");
    }
  };

  const step = visualizer.currentState;
  const onPath = new Set((step.path ?? []).map(String));
  const stateOf = (id) => step.marks?.[id] ?? "default";
  const frames = (step.stack ?? []).map((frame) => ({
    label: `lca(${labelResult(tree.nodes, frame.nodeId)})`,
    parts: frame.nodeId === null ? undefined : [
      { name: "left", state: frame.stage === "enter" || frame.stage === "left" ? "active" : frame.leftResult !== null || frame.stage === "right" ? "done" : "dim" },
      { name: "right", state: frame.stage === "right" ? "active" : frame.stage === "return" ? "done" : "dim" },
    ],
  }));
  const answer = step.phase === "done" && step.result !== null
    ? labelResult(tree.nodes, step.result)
    : "—";

  return (
    <VisualizerLayout
      title="Lowest Common Ancestor"
      description="Run recursive DFS on a general binary tree (not necessarily a BST). The standard solution assumes both distinct target nodes exist. Input uses comma-separated level-order values; use null for a missing child."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Level-order tree (max 15 nodes)" value={input} onChange={setInput} width="w-80" />
          <Field label="Target p" value={p} onChange={setP} width="w-24" />
          <Field label="Target q" value={q} onChange={setQ} width="w-24" />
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
      placeholderText="Enter a level-order binary tree, p and q, then press Run."
      statsSection={
        <>
          <Stat label="Current recursive node" value={step.current !== null ? labelResult(tree.nodes, step.current) : "null"} />
          <Stat label="Left subtree result" value={labelResult(tree.nodes, step.leftResult)} />
          <Stat label="Right subtree result" value={labelResult(tree.nodes, step.rightResult)} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <TreeView
          nodes={tree.nodes}
          root={tree.root}
          stateOf={stateOf}
          edgeStateOf={(parent, child) => onPath.has(String(parent)) && onPath.has(String(child)) ? "active" : "default"}
          badgeOf={(id) => {
            const labels = [id === tree.pId && "p", id === tree.qId && "q"].filter(Boolean);
            return labels.length ? labels.join(" = ") : null;
          }}
        />
        <div className="flex w-full flex-wrap items-start justify-center gap-5">
          <CallStack frames={frames} title="Recursive calls" emptyText="No active calls" />
          <div className="grid min-w-48 grid-cols-2 gap-2 text-center">
            <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-2">
              <p className="text-[10px] uppercase text-gray-500">Returned by call</p>
              <p className="mt-1 font-mono text-lg font-bold text-gray-200">{labelResult(tree.nodes, step.returned)}</p>
            </div>
            <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-2">
              <p className="text-[10px] uppercase text-gray-500">Final LCA</p>
              <p className="mt-1 font-mono text-lg font-bold text-cyan-300">{answer}</p>
            </div>
          </div>
        </div>
        <p className="text-center text-xs text-gray-500">
          Time: O(n), where n is the number of nodes. Recursive call stack: O(h), where h is tree height.
        </p>
      </div>
    </VisualizerLayout>
  );
}
