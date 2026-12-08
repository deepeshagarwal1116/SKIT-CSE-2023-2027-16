import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, LinkedListView, RunButton, Stat, TreeView } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, binaryTreeToDllSteps } from "./binaryTreeToDllSteps";

const INITIAL_STATE = {
  phase: "idle", current: null, previous: null, head: null, tail: null,
  order: [], visited: [], stack: [], links: {}, line: 1,
  message: "Enter a level-order tree and press Run.",
  narration: "Enter a level-order tree and press Run.", authored: {},
};

export default function BinaryTreeToDllVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("4, 2, 6, 1, 3, 5, 7");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const result = binaryTreeToDllSteps(input);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate binary-tree-to-DLL steps.");
    }
  };

  const step = visualizer.currentState;
  const visited = new Set(step.visited ?? []);
  const activeStack = new Set(step.stack ?? []);
  const stateOf = (id) => {
    if (step.current === id) return "active";
    if (visited.has(id)) return "done";
    if (activeStack.has(id)) return "queued";
    return "default";
  };
  const stateTreeEdges = (parent, child) => step.child === child ? "active" : "default";

  const listIds = step.order ?? [];
  const indexOf = new Map(listIds.map((id, index) => [id, index]));
  const next = listIds.map((id, index) => {
    const link = step.links?.[id];
    return link?.nextSet && link.next !== null ? indexOf.get(link.next) : link?.nextSet ? listIds.length : index;
  });
  const previous = listIds.map((id, index) => {
    const link = step.links?.[id];
    return link?.prevSet && link.prev !== null ? indexOf.get(link.prev) : link?.prevSet ? -1 : index;
  });
  const listValues = listIds.map((id) => tree.nodes[id]?.value ?? "—");
  const listState = (index) => listIds[index] === step.current ? "active" : "done";
  const pointers = [
    step.head !== null && indexOf.has(step.head) ? { index: indexOf.get(step.head), label: "head", color: "emerald" } : null,
    step.tail !== null && indexOf.has(step.tail) ? { index: indexOf.get(step.tail), label: "tail", color: "purple" } : null,
  ].filter(Boolean);
  const stack = (step.stack ?? []).map((id) => tree.nodes[id]?.value ?? "—");

  return (
    <VisualizerLayout
      title="Binary Tree to Doubly Linked List"
      description="Convert a binary tree in place with recursive inorder traversal. The inorder predecessor and successor become each node's prev and next pointers."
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
      placeholderText="Enter a level-order binary tree, then press Run. Use null to represent a missing child."
      statsSection={
        <>
          <Stat label="Current phase" value={step.phase} />
          <Stat label="Current node" value={step.current === null ? "—" : tree.nodes[step.current]?.value ?? "—"} />
          <Stat label="Previous / tail" value={step.previous === null ? "—" : tree.nodes[step.previous]?.value ?? "—"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <div className="grid w-full min-w-0 gap-4 xl:grid-cols-2">
          <section className="min-w-0 rounded-xl border border-gray-800 bg-gray-950/30 p-3" aria-label="Original binary tree">
            <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">Original tree · inorder traversal</h3>
            <TreeView nodes={tree.nodes} root={tree.root} stateOf={stateOf} edgeStateOf={stateTreeEdges} />
          </section>
          <section className="min-w-0 overflow-x-auto rounded-xl border border-gray-800 bg-gray-950/30 p-3" aria-label="Doubly linked list being formed">
            <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">DLL formed so far · prev ⇄ next</h3>
            {listValues.length ? (
              <LinkedListView values={listValues} next={next} previous={previous} stateOf={listState} pointers={pointers} />
            ) : <p className="py-8 text-center text-sm text-gray-500">No nodes linked yet.</p>}
          </section>
        </div>

        <section className="w-full rounded-xl border border-gray-800 bg-gray-950/40 p-3" aria-label="Recursive call stack">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Recursive call stack · bottom to top</h3>
          <div className="flex min-h-8 flex-wrap gap-2">
            {stack.length ? stack.map((value, index) => (
              <span key={`${index}-${value}`} className={`rounded border px-2 py-1 font-mono text-xs ${index === stack.length - 1 ? CELL.active : CELL.queued}`}>
                convert({value})
              </span>
            )) : <span className="text-sm text-gray-500">Empty</span>}
          </div>
        </section>

        {step.phase === "done" && (
          <section className="w-full rounded-xl border border-emerald-800 bg-emerald-950/30 p-3 text-center" aria-label="Final doubly linked list" aria-live="polite">
            <h3 className="text-xs font-semibold uppercase text-emerald-300">Final DLL</h3>
            <p className="mt-2 font-mono text-lg font-bold text-emerald-200">{(step.result ?? []).join(" ⇄ ") || "(empty tree)"}</p>
            <p className="mt-1 text-xs text-gray-300">
              Forward: {(step.result ?? []).join(" → ") || "∅"} · Backward: {[...(step.result ?? [])].reverse().join(" → ") || "∅"}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Head: {step.head === null ? "null" : tree.nodes[step.head]?.value} · Tail: {step.tail === null ? "null" : tree.nodes[step.tail]?.value}
            </p>
          </section>
        )}

        <section className="grid w-full gap-3 text-left md:grid-cols-2" aria-label="Binary tree to DLL learning guide">
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-cyan-300">Problem & intuition</h3>
            <p className="text-xs leading-relaxed text-gray-300">Rewire every binary-tree node into a doubly linked list without creating replacement nodes. Inorder defines the list order: the previous inorder node is prev, and the next inorder node is next. The leftmost node is head and the rightmost node is tail.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-violet-300">Recursive algorithm</h3>
            <p className="text-xs leading-relaxed text-gray-300">Recurse left, link the current node to the previously visited node, then recurse right. Save the original right child before rewiring; otherwise its tree edge could be lost. Keep a tail pointer to connect each adjacent inorder pair in O(1).</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-amber-300">Pseudocode & complexity</h3>
            <pre className="overflow-x-auto whitespace-pre-wrap text-xs leading-relaxed text-gray-300">{`convert(node):
  if node == null: return
  right = node.right
  convert(node.left)
  node.left = tail
  if tail: tail.right = node
  else: head = node
  tail = node
  convert(right)
head.left = null; tail.right = null`}</pre>
            <p className="mt-2 text-xs text-gray-400">Time O(n), auxiliary recursion space O(h), where h is tree height. The rewiring itself uses O(1) extra pointers.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-emerald-300">Dry run & edge cases</h3>
            <p className="text-xs leading-relaxed text-gray-300">For root 4 with children 2 and 6, and leaves 1, 3, 5, 7, inorder is 1, 2, 3, 4, 5, 6, 7. Each newly visited node links back to the tail and the tail links forward. Empty tree gives null head/tail; one node points both ways to null. Skewed and balanced shapes both work. Negative and duplicate values are preserved as nodes—order is structural inorder, not a numeric sort.</p>
          </article>
        </section>

        <div className="flex flex-wrap justify-center gap-2 text-[11px] text-gray-400" aria-label="Visualization legend">
          {[["current node", "active"], ["converted node", "done"], ["recursion stack", "queued"]].map(([label, state]) => (
            <span key={label} className={`rounded border px-2 py-1 ${CELL[state]}`}>{label}</span>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
