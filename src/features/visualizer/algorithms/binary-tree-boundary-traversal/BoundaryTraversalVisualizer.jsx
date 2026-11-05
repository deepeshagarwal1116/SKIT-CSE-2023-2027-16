import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, Stat, TreeView } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, boundaryTraversalSteps } from "./boundaryTraversalSteps";

const INITIAL_STATE = {
  phase: "idle",
  current: null,
  boundary: [],
  roles: {},
  line: 1,
  message: "Enter a level-order tree and press Run.",
  narration: "Enter a level-order tree and press Run.",
  authored: {},
};

const ROLE_LABELS = {
  root: "root",
  "left-boundary": "left",
  leaf: "leaf",
  "right-boundary": "right",
};

export default function BoundaryTraversalVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("1, 2, 3, 4, 5, 6, 7");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const result = boundaryTraversalSteps(input);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate boundary traversal steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (id) => {
    if (step.current === id) return "active";
    if (step.roles?.[id] === "root") return "done";
    if (step.roles?.[id] === "left-boundary") return "visited";
    if (step.roles?.[id] === "leaf") return "compare";
    if (step.roles?.[id] === "right-boundary") return "queued";
    return "default";
  };
  const edgeStateOf = (parent, child) =>
    step.roles?.[parent] && step.roles?.[child] ? "visited" : "default";
  const values = (step.boundary ?? []).map((id) => tree.nodes[id]?.value ?? "—");

  return (
    <VisualizerLayout
      title="Binary Tree Boundary Traversal"
      description="Traverse the boundary anti-clockwise: root, left boundary excluding leaves, all leaves from left to right, then right boundary excluding leaves in reverse."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Level-order tree (max 15 nodes; use null for missing children)" value={input} onChange={setInput} width="w-[30rem]" />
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
      placeholderText="Enter a level-order binary tree, then press Run. Use null to represent missing children."
      statsSection={
        <>
          <Stat label="Current phase" value={step.phase} />
          <Stat label="Current node" value={step.current === null ? "—" : tree.nodes[step.current]?.value ?? "—"} />
          <Stat label="Boundary nodes" value={step.boundary?.length ?? 0} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <TreeView nodes={tree.nodes} root={tree.root} stateOf={stateOf} edgeStateOf={edgeStateOf} badgeOf={(id) => ROLE_LABELS[step.roles?.[id]] ?? null} />
        <div className="flex flex-wrap justify-center gap-2" aria-label="Boundary traversal output" aria-live="polite">
          <span className="self-center text-xs font-semibold uppercase tracking-wider text-gray-500">Boundary</span>
          {(values.length ? values : ["∅"]).map((value, index) => (
            <span key={index} data-kit-state="done" className={`rounded-lg border-2 px-2.5 py-1 font-mono text-sm font-bold ${CELL.done}`}>
              {value}
            </span>
          ))}
        </div>
        {step.rightBoundary?.length > 0 && step.phase === "right-boundary" && (
          <div className="flex flex-wrap justify-center gap-2" aria-label="Collected right boundary">
            <span className="self-center text-xs font-semibold uppercase tracking-wider text-gray-500">Right boundary (top-down)</span>
            {step.rightBoundary.map((id, index) => (
              <span key={`${id}-${index}`} className={`rounded-lg border px-2.5 py-1 font-mono text-sm ${CELL.queued}`}>
                {tree.nodes[id]?.value ?? "—"}
              </span>
            ))}
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] text-gray-400" aria-label="Tree role legend">
          {Object.entries(ROLE_LABELS).map(([role, label]) => {
            const state = { root: "done", "left-boundary": "visited", leaf: "compare", "right-boundary": "queued" }[role];
            return <span key={role} className={`rounded border px-2 py-1 ${CELL[state]}`}>{label}</span>;
          })}
        </div>
        {step.phase === "done" && (
          <p className="text-center font-mono text-sm font-bold text-emerald-300" aria-live="polite">
            Anti-clockwise order: {values.join(" → ") || "(empty tree)"}
          </p>
        )}
        <p className="text-center text-xs text-gray-500">
          Traversal time: O(n). Leaf-sweep recursion uses O(h) stack space, where n is the node count and h is tree height; output uses O(n) space.
        </p>
      </div>
    </VisualizerLayout>
  );
}
