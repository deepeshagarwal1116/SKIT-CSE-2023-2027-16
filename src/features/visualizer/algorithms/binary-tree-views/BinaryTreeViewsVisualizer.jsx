import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, SelectField, Stat, TreeView } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, binaryTreeViewsSteps } from "./binaryTreeViewsSteps";

const INITIAL_STATE = {
  phase: "idle",
  view: "left",
  approach: "bfs",
  current: null,
  queue: [],
  stack: [],
  processed: [],
  levels: {},
  coordinates: {},
  visibleByLevel: {},
  visibleByColumn: {},
  selected: [],
  output: [],
  finalResult: [],
  columns: [],
  childHighlights: {},
  line: 1,
  message: "Choose a tree view and press Run.",
  narration: "Choose a tree view and press Run.",
  authored: {},
};

const EXAMPLES = {
  balanced: { label: "Balanced / complete tree", input: "1, 2, 3, 4, 5, 6, 7" },
  tie: { label: "Same depth & horizontal distance", input: "1, 2, 3, null, 5, 4, null" },
  left: { label: "Left-skewed tree", input: "1, 2, null, 3, null, 4" },
  right: { label: "Right-skewed tree", input: "1, null, 2, null, 3, null, 4" },
  single: { label: "Single node", input: "42" },
  empty: { label: "Empty tree", input: "" },
  custom: { label: "Custom input", input: null },
};

const VIEW_OPTIONS = [
  { value: "left", label: "Left view" },
  { value: "right", label: "Right view" },
  { value: "top", label: "Top view" },
  { value: "bottom", label: "Bottom view" },
];

export default function BinaryTreeViewsVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 850, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState(EXAMPLES.balanced.input);
  const [example, setExample] = useState("balanced");
  const [view, setView] = useState("left");
  const [approach, setApproach] = useState("bfs");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const chooseExample = (value) => {
    setExample(value);
    if (EXAMPLES[value].input !== null) setInput(EXAMPLES[value].input);
  };

  const chooseView = (value) => {
    setView(value);
    if (value === "top" || value === "bottom") setApproach("bfs");
  };

  const run = async () => {
    setError("");
    try {
      const result = binaryTreeViewsSteps(input, view, approach);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate binary tree view steps.");
    }
  };

  const step = visualizer.currentState;
  const selected = new Set(step.selected ?? []);
  const queued = new Set((step.queue ?? []).map((item) => item.id));
  const activeStack = new Set(step.stack ?? []);
  const stateOf = (id) => {
    if (selected.has(id)) return "done";
    if (step.current === id) return "active";
    if (step.childHighlights?.[id]) return "swap";
    if (queued.has(id) || activeStack.has(id)) return "queued";
    if (step.processed?.includes(id)) return "visited";
    return "default";
  };
  const edgeStateOf = (parent, child) => (
    step.childHighlights?.[child] ? "active"
      : step.processed?.includes(parent) && step.processed?.includes(child) ? "visited"
        : "default"
  );
  const isHorizontalView = step.view === "top" || step.view === "bottom";
  const currentValue = step.current === null ? "—" : tree.nodes[step.current]?.value ?? "—";

  return (
    <VisualizerLayout
      title="Binary Tree Views"
      description="Explore left, right, top, and bottom views. Use BFS for all four; compare BFS and DFS for left and right views."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField
            label="Example tree"
            value={example}
            onChange={chooseExample}
            options={Object.entries(EXAMPLES).map(([value, item]) => ({ value, label: item.label }))}
          />
          <Field label="Level-order tree (max 15 nodes; null for missing children)" value={input} onChange={(value) => { setInput(value); setExample("custom"); }} width="w-[23rem]" />
          <SelectField label="View" value={view} onChange={chooseView} options={VIEW_OPTIONS} />
          <SelectField
            label="Approach"
            value={approach}
            onChange={setApproach}
            options={[
              { value: "bfs", label: "BFS (level order)" },
              { value: "dfs", label: "DFS (recursive)" },
            ].filter((option) => (view === "left" || view === "right") || option.value === "bfs")}
          />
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
      placeholderText="Choose one of the sample trees or enter comma-separated level-order values, then press Run."
      statsSection={
        <>
          <Stat label="Current phase" value={step.phase} />
          <Stat label="Current node" value={currentValue} />
          <Stat label={isHorizontalView ? "Horizontal distance" : "Level"} value={step.current !== null ? (isHorizontalView ? step.coordinates?.[step.current]?.col : step.levels?.[step.current]) ?? "—" : "—"} />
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
            badgeOf={(id) => step.coordinates?.[id] ? `L${step.coordinates[id].row} · HD ${step.coordinates[id].col}` : null}
          />
          {step.approach === "bfs" ? (
            <section className="min-w-52 rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label="BFS queue">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">BFS queue (front → back)</h3>
              <div className="flex min-h-8 flex-wrap gap-2">
                {(step.queue ?? []).length ? step.queue.map((item, index) => (
                  <span key={item.id} className={`rounded border px-2 py-1 font-mono text-xs ${index === 0 ? CELL.active : CELL.queued}`}>
                    {tree.nodes[item.id]?.value} · L{item.level} · HD {item.col}
                  </span>
                )) : <span className="text-sm text-gray-500">Empty</span>}
              </div>
            </section>
          ) : (
            <section className="min-w-40 rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label="DFS recursion stack">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">DFS recursion stack</h3>
              <div className="flex min-h-8 flex-col-reverse gap-2">
                {(step.stack ?? []).length ? step.stack.map((id) => (
                  <span key={id} className={`rounded border px-2 py-1 text-center font-mono text-xs ${id === step.current ? CELL.active : CELL.queued}`}>
                    {tree.nodes[id]?.value} · L{step.levels?.[id]}
                  </span>
                )) : <span className="text-sm text-gray-500">Empty</span>}
              </div>
            </section>
          )}
        </div>

        {isHorizontalView && (
          <section className="w-full overflow-x-auto rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label="Horizontal distance coordinates">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Horizontal distances (HD)</h3>
            <div className="flex flex-wrap justify-center gap-3">
              {(step.columns ?? []).map((column) => (
                <div key={column.col} className="min-w-16 rounded-lg border border-gray-700 p-2 text-center">
                  <h4 className="mb-1 text-xs font-semibold text-violet-300">HD {column.col}</h4>
                  {column.entries.map((entry) => (
                    <span key={entry.id} className={`mb-1 block rounded border px-2 py-1 font-mono text-xs ${entry.selected ? CELL.done : "border-gray-700 text-gray-400"}`} title={`level ${entry.row}, horizontal distance ${entry.col}`}>
                      {entry.value} <span className="text-[10px]">L{entry.row}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {step.phase === "done" && (
          <section className="w-full rounded-xl border border-emerald-800 bg-emerald-950/30 p-3 text-center" aria-label={`Final ${step.view} view`} aria-live="polite">
            <h3 className="text-xs font-semibold uppercase text-emerald-300">Final {step.view} view</h3>
            <p className="mt-2 font-mono text-lg font-bold text-emerald-200">[{(step.finalResult ?? []).join(", ")}]</p>
            {!step.finalResult?.length && <span className="text-sm text-gray-400">Empty tree: []</span>}
          </section>
        )}

        <section className="grid w-full gap-3 text-left md:grid-cols-2" aria-label="Binary tree views learning guide">
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-cyan-300">The four views</h3>
            <ul className="space-y-1 text-xs text-gray-300">
              <li><b>Left:</b> first node seen at each level.</li>
              <li><b>Right:</b> last node seen at each level.</li>
              <li><b>Top:</b> shallowest node at each horizontal distance.</li>
              <li><b>Bottom:</b> deepest node at each horizontal distance.</li>
            </ul>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-violet-300">BFS vs DFS · horizontal distance</h3>
            <p className="text-xs leading-relaxed text-gray-300">BFS visits level by level and naturally resolves top/bottom ties. DFS can compute left/right views by visiting the nearer side first. The root has HD 0; each left edge subtracts 1 and each right edge adds 1.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-amber-300">Complexity & interview notes</h3>
            <p className="text-xs leading-relaxed text-gray-300">All views take O(n) time. BFS uses O(w) queue space; recursive DFS uses O(h) call-stack space. Output maps need O(n) space. For bottom-view ties at equal depth and HD, this visualizer keeps the later left-to-right BFS node (the rightmost one).</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-emerald-300">Applications</h3>
            <p className="text-xs leading-relaxed text-gray-300">Tree views help produce readable hierarchy diagrams, expose boundary-facing nodes, and support level/column summaries in directory trees, UI navigation, and tree-based data inspection.</p>
          </article>
        </section>

        <div className="flex flex-wrap justify-center gap-2 text-[11px] text-gray-400" aria-label="Tree highlighting legend">
          {[["current", "active"], ["selected view node", "done"], ["processed", "visited"], ["queued / recursion path", "queued"], ["child edge", "swap"]].map(([label, state]) => (
            <span key={label} className={`rounded border px-2 py-1 ${CELL[state]}`}>{label}</span>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
