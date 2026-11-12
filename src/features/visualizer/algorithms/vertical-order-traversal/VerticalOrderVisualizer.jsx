import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, Stat, TreeView } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, verticalOrderSteps } from "./verticalOrderSteps";

const INITIAL_STATE = {
  phase: "idle",
  current: null,
  queue: [],
  coordinates: {},
  processed: [],
  coordinateGroups: {},
  columns: [],
  finalResult: [],
  childHighlights: {},
  collisionIds: [],
  line: 1,
  message: "Enter a level-order tree and press Run.",
  narration: "Enter a level-order tree and press Run.",
  authored: {},
};

const pointLabel = ({ row, col }) => `(${row}, ${col})`;

export default function VerticalOrderVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("3, 9, 20, null, null, 15, 7");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const result = verticalOrderSteps(input);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate vertical traversal steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (id) => {
    if (step.current === id) return "active";
    if (step.childHighlights?.[id] === "left") return "swap";
    if (step.childHighlights?.[id] === "right") return "queued";
    if (step.collisionIds?.includes(id)) return "compare";
    if (step.processed?.includes(id)) return "visited";
    return "default";
  };
  const edgeStateOf = (parent, child) => {
    if (step.childHighlights?.[child] === "left" || step.childHighlights?.[child] === "right") return "active";
    if (step.processed?.includes(parent) && step.processed?.includes(child)) return "visited";
    return "default";
  };
  const queue = step.queue ?? [];
  const coordinates = step.coordinates ?? {};

  return (
    <VisualizerLayout
      title="Vertical Order Traversal"
      description="Run BFS while assigning row and column coordinates. Return columns left to right; within each column sort by row, then sort equal-coordinate nodes by value."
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
          <Stat label="Phase" value={step.phase} />
          <Stat label="Current node" value={step.current === null ? "—" : tree.nodes[step.current]?.value ?? "—"} />
          <Stat label="Current coordinate" value={step.current !== null && coordinates[step.current] ? pointLabel(coordinates[step.current]) : "—"} />
          <Stat label="Queue length" value={queue.length} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <div className="flex w-full flex-wrap items-start justify-center gap-5">
          <TreeView
            nodes={tree.nodes}
            root={tree.root}
            stateOf={stateOf}
            edgeStateOf={edgeStateOf}
            badgeOf={(id) => coordinates[id] ? pointLabel(coordinates[id]) : null}
          />
          <section className="min-w-52 rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label="BFS queue">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">BFS queue (front → back)</h3>
            <div className="flex min-h-8 flex-wrap gap-2">
              {queue.length ? queue.map((item, index) => (
                <span key={item.id} className={`rounded border px-2 py-1 font-mono text-xs ${index === 0 ? CELL.active : CELL.queued}`}>
                  {tree.nodes[item.id]?.value} {pointLabel(item)}
                </span>
              )) : <span className="text-sm text-gray-500">Empty</span>}
            </div>
          </section>
        </div>

        <section className="w-full overflow-x-auto rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label="Node coordinate table">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Node coordinates</h3>
          <table className="mx-auto text-left text-xs">
            <thead className="text-gray-500"><tr><th className="px-3 py-1">Node</th><th className="px-3 py-1">Row</th><th className="px-3 py-1">Column</th></tr></thead>
            <tbody>
              {Object.entries(coordinates).map(([id, point]) => (
                <tr key={id} className={step.current === id ? "text-cyan-200" : "text-gray-300"}>
                  <td className="px-3 py-1">{tree.nodes[id]?.value ?? "—"}</td>
                  <td className="px-3 py-1">{point.row}</td>
                  <td className="px-3 py-1">{point.col}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="flex w-full flex-wrap items-start justify-center gap-3" aria-label="Vertical column groups" aria-live="polite">
          {(step.columns ?? []).map((column) => (
            <section key={column.col} className="min-w-20 rounded-lg border border-emerald-900/70 bg-emerald-950/20 p-2 text-center">
              <h3 className="mb-2 text-xs font-semibold text-emerald-300">Column {column.col}</h3>
              <div className="flex flex-col gap-1">
                {column.entries.map((entry, index) => (
                  <span key={`${entry.id}-${index}`} className={`rounded border px-2 py-1 font-mono text-sm ${CELL.done}`} title={`row ${entry.row}, value ${entry.value}`}>
                    {entry.value} <span className="text-[10px] text-gray-400">r{entry.row}</span>
                  </span>
                ))}
              </div>
            </section>
          ))}
        </div>

        {step.collisionGroups?.length > 0 && (
          <p className="text-center text-xs text-amber-300" aria-live="polite">
            Same-coordinate collisions are sorted by value ascending.
          </p>
        )}
        {step.phase === "done" && (
          <section className="w-full rounded-xl border border-emerald-800 bg-emerald-950/30 p-3 text-center" aria-label="Final vertical traversal" aria-live="polite">
            <h3 className="text-xs font-semibold uppercase text-emerald-300">Final vertical traversal</h3>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {(step.finalResult ?? []).map((column, index) => (
                <span key={index} className={`rounded-lg border px-3 py-2 font-mono text-sm font-bold ${CELL.done}`}>
                  [{column.join(", ")}]
                </span>
              ))}
              {!step.finalResult?.length && <span className="text-gray-400">[]</span>}
            </div>
          </section>
        )}
        <div className="flex flex-wrap justify-center gap-2 text-[11px] text-gray-400" aria-label="Tree highlighting legend">
          {[["current", "active"], ["visited", "visited"], ["left child", "swap"], ["right child", "queued"], ["coordinate collision", "compare"], ["final column", "done"]].map(([label, state]) => (
            <span key={label} className={`rounded border px-2 py-1 ${CELL[state]}`}>{label}</span>
          ))}
        </div>
        <p className="text-center text-xs text-gray-500">
          BFS takes O(n); sorting all column entries takes O(n log n) time. Coordinates and output require O(n) space.
        </p>
      </div>
    </VisualizerLayout>
  );
}

