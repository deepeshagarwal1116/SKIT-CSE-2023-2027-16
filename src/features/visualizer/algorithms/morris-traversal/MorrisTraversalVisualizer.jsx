import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, SelectField, Stat, TreeView } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, morrisTraversalSteps } from "./morrisTraversalSteps";

const INITIAL_STATE = {
  order: "inorder",
  phase: "idle",
  current: null,
  predecessor: null,
  searchPath: [],
  threads: [],
  rightLinks: {},
  visited: [],
  output: [],
  line: 1,
  message: "Choose a traversal and press Run.",
  narration: "Choose a traversal and press Run.",
  authored: {},
};

const VARIANTS = [
  { value: "inorder", label: "Morris Inorder" },
  { value: "preorder", label: "Morris Preorder" },
];

const COMPARISON = [
  ["Time", "O(n)", "O(n)", "O(n)"],
  ["Auxiliary space", "O(h)", "O(h)", "O(1)"],
  ["Uses stack", "Call stack", "Explicit stack", "No"],
  ["Modifies tree temporarily", "No", "No", "Yes"],
];

export default function MorrisTraversalVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 850, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("1, 2, 3, 4, 5, 6, 7");
  const [order, setOrder] = useState("inorder");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const result = morrisTraversalSteps(input, order);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate Morris traversal steps.");
    }
  };

  const step = visualizer.currentState;
  const path = new Set(step.searchPath ?? []);
  const visited = new Set(step.visited ?? []);
  const stateOf = (id) => {
    if (id === step.current) return "active";
    if (id === step.predecessor) return "compare";
    if (path.has(id)) return "queued";
    if (visited.has(id)) return "done";
    return "default";
  };
  const edgeStateOf = (parent, child) => (
    step.phase === "inspect-predecessor" && path.has(parent) && path.has(child) ? "active"
      : visited.has(parent) && visited.has(child) ? "visited"
        : "default"
  );
  const threadEdges = (step.threads ?? []).map(({ from, to }) => ({ from, to }));
  const currentValue = step.current === null ? "—" : tree.nodes[step.current]?.value ?? "—";
  const predecessorValue = step.predecessor === null ? "—" : tree.nodes[step.predecessor]?.value ?? "—";
  const code = CODE[step.order ?? order];

  return (
    <VisualizerLayout
      title="Morris Traversal"
      description="Traverse a binary tree in inorder or preorder using temporary predecessor threads, constant auxiliary pointer space, and no stack."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Traversal variant" value={order} onChange={setOrder} options={VARIANTS} />
          <Field label="Level-order tree (max 15 nodes; use null for missing children)" value={input} onChange={setInput} width="w-[30rem]" />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={code}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Choose Morris Inorder or Morris Preorder, enter a level-order tree, and press Run."
      statsSection={
        <>
          <Stat label="Current node" value={currentValue} />
          <Stat label="Predecessor" value={predecessorValue} />
          <Stat label="Visited / total" value={`${step.visited?.length ?? 0} / ${Object.keys(tree.nodes).length}`} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <section className="w-full min-w-0 overflow-x-auto rounded-xl border border-gray-800 bg-gray-950/30 p-3" aria-label="Morris traversal tree">
          <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
            {step.treeRestored ? "Tree restored" : "Tree with temporary threads shown"}
          </h3>
          <TreeView
            nodes={tree.nodes}
            root={tree.root}
            stateOf={stateOf}
            edgeStateOf={edgeStateOf}
            threadEdges={threadEdges}
          />
        </section>

        <section className="w-full rounded-xl border border-gray-800 bg-gray-950/40 p-3" aria-label="Traversal output" aria-live="polite">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">{step.order ?? order} output</h3>
          <div className="flex min-h-9 flex-wrap gap-2">
            {(step.output ?? []).length ? step.output.map((value, index) => (
              <span key={`${index}-${step.visited[index]}`} className={`rounded border px-2.5 py-1 font-mono text-sm ${CELL.done}`}>
                {value}
              </span>
            )) : <span className="text-sm text-gray-500">No nodes visited yet.</span>}
          </div>
        </section>

        <section className="w-full rounded-xl border border-gray-800 bg-gray-950/40 p-3" aria-label="Temporary threaded links">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Temporary threads (predecessor → ancestor)</h3>
          <div className="flex min-h-8 flex-wrap gap-2">
            {(step.threads ?? []).length ? step.threads.map(({ from, to }) => (
              <span key={from} className="rounded border border-rose-400 bg-rose-500/15 px-2 py-1 font-mono text-xs text-rose-200">
                {tree.nodes[from]?.value} → {tree.nodes[to]?.value} (temporary)
              </span>
            )) : <span className="text-sm text-gray-500">None</span>}
          </div>
        </section>

        <div className="flex flex-wrap justify-center gap-2 text-[11px] text-gray-400" aria-label="Morris traversal legend">
          {[["current node", "active"], ["predecessor", "compare"], ["predecessor search", "queued"], ["visited", "done"]].map(([label, state]) => (
            <span key={label} className={`rounded border px-2 py-1 ${CELL[state]}`}>{label}</span>
          ))}
          <span className="rounded border border-gray-600 bg-gray-950 px-2 py-1 text-gray-400">normal tree edges</span>
          <span className="rounded border border-rose-400 bg-rose-500/15 px-2 py-1 text-rose-200">temporary thread</span>
        </div>

        {step.phase === "done" && (
          <section className="w-full rounded-xl border border-emerald-800 bg-emerald-950/30 p-3 text-center" aria-label="Final traversal result" aria-live="polite">
            <h3 className="text-xs font-semibold uppercase text-emerald-300">Final {step.order} traversal · original tree restored</h3>
            <p className="mt-2 font-mono text-lg font-bold text-emerald-200">[{(step.result ?? []).join(", ")}]</p>
            <p className="mt-1 text-xs text-gray-400">Active temporary threads: {(step.threads ?? []).length}</p>
          </section>
        )}

        <section className="grid w-full gap-3 text-left md:grid-cols-2" aria-label="Morris traversal learning guide">
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-cyan-300">What and why?</h3>
            <p className="text-xs leading-relaxed text-gray-300">Morris Traversal performs depth-first traversal without recursion or an explicit stack. If a node has a left subtree, temporarily point the rightmost node in that subtree (its inorder predecessor) back to the node. That thread gives a return route; remove it when encountered again. Each temporary pointer is restored before completion.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-violet-300">Inorder and preorder</h3>
            <p className="text-xs leading-relaxed text-gray-300"><b>Inorder:</b> with no left child, visit and move right. Otherwise create a thread and move left; when the thread is found again, remove it, visit the node, and move right. <b>Preorder:</b> visit when creating a thread, before moving left. If there is no left child, visit and move right. On return, remove the thread without visiting again.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-amber-300">{step.order ?? order} pseudocode</h3>
            <pre className="overflow-x-auto whitespace-pre-wrap text-xs leading-relaxed text-gray-300">{(step.order ?? order) === "inorder"
              ? `while current:
  if current.left == null:
    visit(current); current = current.right
  else:
    pred = rightmost(current.left)
    if pred.right == null:
      pred.right = current; current = current.left
    else:
      pred.right = null
      visit(current); current = current.right`
              : `while current:
  if current.left == null:
    visit(current); current = current.right
  else:
    pred = rightmost(current.left)
    if pred.right == null:
      visit(current)
      pred.right = current; current = current.left
    else:
      pred.right = null; current = current.right`}</pre>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-emerald-300">Dry run · root 1, left 2, and 2's right child 3</h3>
            <p className="text-xs leading-relaxed text-gray-300">Inorder: create thread 3 → 1, move left, visit 2, follow its thread to 1, remove 3 → 1, then visit 1 and 3. Output: 2, 1, 3. Preorder: visit 1 as thread 3 → 1 is created, visit 2, remove the thread on return, then visit 3. Output: 1, 2, 3.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-sky-300">Complexity comparison</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-xs text-gray-300">
                <thead><tr className="border-b border-gray-700 text-gray-400">{["Feature", "Recursive", "Iterative", "Morris"].map((item) => <th key={item} className="px-2 py-1.5 font-semibold">{item}</th>)}</tr></thead>
                <tbody>{COMPARISON.map(([feature, recursive, iterative, morris]) => (
                  <tr key={feature} className="border-b border-gray-800">
                    <th scope="row" className="px-2 py-1.5 font-medium text-gray-300">{feature}</th>
                    <td className="px-2 py-1.5">{recursive}</td><td className="px-2 py-1.5">{iterative}</td><td className="px-2 py-1.5">{morris}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-gray-400">Morris takes O(n) time and O(1) auxiliary pointer space, excluding required output and visualization snapshots.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-rose-300">Advantages, limits & interview prompts</h3>
            <p className="text-xs leading-relaxed text-gray-300">It avoids O(h) stack space and works with duplicate values because it follows node links, not value comparisons. The tree is temporarily modified, so it is unsuitable when concurrent readers or immutable/shared trees are involved. Always remove threads—even when writing a production traversal that might exit early. Interview prompts: prove each edge is followed only a constant number of times; identify the inorder predecessor; explain why preorder visits at thread creation; and show how the original tree is restored. Empty, one-node, balanced, and skewed trees are all handled.</p>
          </article>
        </section>
      </div>
    </VisualizerLayout>
  );
}
