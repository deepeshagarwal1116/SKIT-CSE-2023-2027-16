import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, SelectField, Stat, TreeView } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, threadedBinaryTreeSteps } from "./threadedBinaryTreeSteps";

const INITIAL_STATE = {
  variant: "double",
  direction: "forward",
  phase: "idle",
  current: null,
  visited: [],
  output: [],
  leftLinks: {},
  rightLinks: {},
  leftThreadFlags: {},
  rightThreadFlags: {},
  threadEdges: [],
  line: 1,
  message: "Choose a threading variant and press Run.",
  narration: "Choose a threading variant and press Run.",
  authored: {},
};

const VARIANTS = [
  { value: "single", label: "Single (right-threaded)" },
  { value: "double", label: "Double (left + right threaded)" },
];

const DIRECTIONS = [
  { value: "forward", label: "Forward inorder" },
  { value: "reverse", label: "Reverse inorder" },
];

const POINTER_STYLES = {
  child: "border-gray-600 bg-gray-950/40 text-gray-300",
  predecessor: "border-blue-400 bg-blue-500/10 text-blue-300",
  successor: "border-rose-400 bg-rose-500/10 text-rose-200",
  empty: "border-gray-700 bg-gray-950/40 text-gray-500",
};

function nodeLabel(nodes, id) {
  return id === null || id === undefined ? "null" : `${nodes[id]?.value} · #${id}`;
}

export default function ThreadedBinaryTreeVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 850, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("4, 2, 6, 1, 3, 5, 7");
  const [variant, setVariant] = useState("double");
  const [direction, setDirection] = useState("forward");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const chooseVariant = (value) => {
    setVariant(value);
    if (value === "single") setDirection("forward");
  };

  const run = async () => {
    setError("");
    try {
      const result = threadedBinaryTreeSteps(input, variant, direction);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate threaded binary tree steps.");
    }
  };

  const step = visualizer.currentState;
  const visited = new Set(step.visited ?? []);
  const stateOf = (id) => {
    if (step.current === id) return "active";
    if (visited.has(id)) return "done";
    return "default";
  };
  const edgeStateOf = (parent, child) => (
    visited.has(parent) && visited.has(child) ? "visited" : "default"
  );
  const current = step.current;
  const currentValue = current === null ? "—" : nodeLabel(tree.nodes, current);
  const directionLabel = step.direction === "reverse" ? "reverse" : "forward";

  const pointerRows = Object.keys(tree.nodes).map((id) => {
    const node = tree.nodes[id];
    const leftThread = Boolean(step.leftThreadFlags?.[id]);
    const rightThread = Boolean(step.rightThreadFlags?.[id]);
    const leftTarget = step.leftLinks?.[id] ?? null;
    const rightTarget = step.rightLinks?.[id] ?? null;
    const leftKind = leftThread ? "predecessor" : node.left !== null ? "child" : "empty";
    const rightKind = rightThread ? "successor" : node.right !== null ? "child" : "empty";
    return {
      id,
      value: node.value,
      left: `${leftThread ? "pred thread" : node.left !== null ? "left child" : "null"} → ${nodeLabel(tree.nodes, leftTarget)}`,
      right: `${rightThread ? "succ thread" : node.right !== null ? "right child" : "null"} → ${nodeLabel(tree.nodes, rightTarget)}`,
      leftKind,
      rightKind,
      leftFlag: leftThread ? "THREAD" : node.left !== null ? "CHILD" : "NONE",
      rightFlag: rightThread ? "THREAD" : node.right !== null ? "CHILD" : "NONE",
    };
  });

  return (
    <VisualizerLayout
      title="Threaded Binary Tree"
      description="Replace null child pointers with tagged inorder predecessor and successor threads, then traverse without recursion or an explicit stack."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Threading variant" value={variant} onChange={chooseVariant} options={VARIANTS} />
          <SelectField
            label="Traversal direction"
            value={direction}
            onChange={setDirection}
            options={DIRECTIONS.filter((option) => variant === "double" || option.value === "forward")}
          />
          <Field
            label="Level-order tree (max 15 nodes; null for missing children)"
            value={input}
            onChange={setInput}
            width="w-full sm:w-[21rem]"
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
      placeholderText="Choose single or double threading, enter a level-order tree, and press Run. Use null for missing children; an empty input visualizes an empty tree."
      statsSection={
        <>
          <Stat label="Current node" value={currentValue} />
          <Stat
            label="Left pointer"
            value={current === null ? "—" : step.leftThreadFlags?.[current] ? `pred thread → ${nodeLabel(tree.nodes, step.leftLinks[current])}` : "child / null"}
          />
          <Stat
            label="Right pointer"
            value={current === null ? "—" : step.rightThreadFlags?.[current] ? `succ thread → ${nodeLabel(tree.nodes, step.rightLinks[current])}` : "child / null"}
          />
        </>
      }
    >
      <div className="flex w-full min-w-0 flex-col items-center gap-5">
        <div className="grid w-full min-w-0 gap-4 xl:grid-cols-2">
          <section className="min-w-0 overflow-x-auto rounded-xl border border-gray-800 bg-gray-950/40 p-3" aria-label="Original binary tree">
            <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">Original binary tree · actual child edges</h3>
            <TreeView nodes={tree.nodes} root={tree.root} stateOf={stateOf} edgeStateOf={edgeStateOf} />
          </section>
          <section className="min-w-0 overflow-x-auto rounded-xl border border-gray-800 bg-gray-950/40 p-3" aria-label="Threaded binary tree">
            <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
              {step.phase === "done" ? "Final threaded tree" : "Threaded tree · conversion in progress"}
            </h3>
            <TreeView
              nodes={tree.nodes}
              root={tree.root}
              stateOf={stateOf}
              edgeStateOf={edgeStateOf}
              threadEdges={step.threadEdges ?? []}
            />
          </section>
        </div>

        <section className="w-full min-w-0 overflow-x-auto rounded-xl border border-gray-800 bg-gray-950/40 p-3" aria-label="Thread flags and pointers">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Pointer tags · child links are preserved; THREAD flags identify inorder links</h3>
          {pointerRows.length ? (
            <div className="grid min-w-[35rem] gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {pointerRows.map((row) => (
                <article key={row.id} className={`rounded-lg border p-2 text-xs ${row.id === current ? CELL.active : "border-gray-800 bg-gray-900/40 text-gray-300"}`}>
                  <h4 className="mb-1 font-mono font-bold">Node {row.value} · id {row.id}</h4>
                  <p className={`mb-1 rounded border px-2 py-1 font-mono ${POINTER_STYLES[row.leftKind]}`}>
                    L={row.leftFlag} · {row.left}
                  </p>
                  <p className={`rounded border px-2 py-1 font-mono ${POINTER_STYLES[row.rightKind]}`}>
                    R={row.rightFlag} · {row.right}
                  </p>
                </article>
              ))}
            </div>
          ) : <p className="text-sm text-gray-500">Empty tree: no pointers or thread flags.</p>}
        </section>

        <section className="w-full min-w-0 rounded-xl border border-gray-800 bg-gray-950/40 p-3" aria-label="Inorder traversal output" aria-live="polite">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {directionLabel} inorder output · {step.visited?.length ?? 0} / {Object.keys(tree.nodes).length} visited
          </h3>
          <div className="flex min-h-9 flex-wrap gap-2">
            {(step.output ?? []).length ? step.output.map((value, index) => (
              <span key={`${index}-${step.visited[index]}`} className={`rounded border px-2.5 py-1 font-mono text-sm ${index === step.visited.length - 1 && step.phase !== "done" ? CELL.active : CELL.done}`}>
                {value}
              </span>
            )) : <span className="text-sm text-gray-500">No nodes visited yet.</span>}
          </div>
          {step.phase === "done" && (
            <p className="mt-2 text-center font-mono text-lg font-bold text-emerald-300" aria-label="Final traversal result">
              [{(step.result ?? []).join(", ")}]
            </p>
          )}
        </section>

        <div className="flex flex-wrap justify-center gap-2 text-[11px] text-gray-400" aria-label="Threaded tree legend">
          {[["current node", "active"], ["visited node", "done"]].map(([label, state]) => (
            <span key={label} className={`rounded border px-2 py-1 ${CELL[state]}`}>{label}</span>
          ))}
          <span className="rounded border border-gray-600 px-2 py-1 text-gray-400">solid gray · actual child edge</span>
          <span className="rounded border border-blue-400 bg-blue-500/10 px-2 py-1 text-blue-300">dashed blue · predecessor thread</span>
          <span className="rounded border border-rose-400 bg-rose-500/10 px-2 py-1 text-rose-200">dashed rose · successor thread</span>
        </div>

        <section className="grid w-full gap-3 text-left md:grid-cols-2" aria-label="Threaded binary tree learning guide">
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-cyan-300">Problem statement · what is threading?</h3>
            <p className="text-xs leading-relaxed text-gray-300">A binary tree can have many null child pointers. Threading reuses those vacant links to connect nodes in inorder, with a tag on each pointer to distinguish a thread from a real child. The original child relationships remain intact. A thread links the predecessor/successor in traversal order, not necessarily a parent or a numerically adjacent value.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-violet-300">Why threading? · single vs double</h3>
            <p className="text-xs leading-relaxed text-gray-300"><b>Single right-threaded:</b> null right pointers point to inorder successors and support forward inorder. <b>Double-threaded:</b> null left pointers point to predecessors as well, so traversal works in both directions. The Boolean left/right flags mean THREAD when set and CHILD when clear. The leftmost predecessor and rightmost successor boundary threads have null targets.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-amber-300">Construction and traversal pseudocode</h3>
            <pre className="overflow-x-auto whitespace-pre-wrap text-xs leading-relaxed text-gray-300">{`Build in inorder:
  for each node x:
    if double && x.left == null:
      x.left = predecessor(x); lTag = THREAD
    if x.right == null:
      x.right = successor(x); rTag = THREAD

Forward:
  x = leftmost(root)
  while x != null:
    visit(x)
    if x.rTag == THREAD: x = x.right
    else: x = leftmost(x.right)

Reverse (double only): mirror via left threads / rightmost()`}</pre>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-emerald-300">Dry run · 2 with left 1 and right 3</h3>
            <p className="text-xs leading-relaxed text-gray-300">Inorder is 1, 2, 3. Node 1 has a null right pointer, so it gets a successor thread to 2; node 3's null left pointer becomes a predecessor thread to 2. In a double-threaded tree, 1's missing left pointer is a null boundary thread and 3's missing right pointer is a null boundary thread. Forward traversal follows 1 → 2 → actual right subtree node 3; reverse follows 3 → 2 → 1.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-sky-300">Complexity and comparison</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-xs text-gray-300">
                <thead><tr className="border-b border-gray-700 text-gray-400">{["Method", "Traversal time", "Auxiliary traversal space", "Pointer changes"].map((item) => <th key={item} className="px-2 py-1.5 font-semibold">{item}</th>)}</tr></thead>
                <tbody>
                  {[
                    ["Threaded", "O(n)", "O(1)", "Permanent threads + flags"],
                    ["Recursive", "O(n)", "O(h) call stack", "None"],
                    ["Iterative", "O(n)", "O(h) explicit stack", "None"],
                    ["Morris", "O(n)", "O(1)", "Temporary threads, restored"],
                  ].map((row) => <tr key={row[0]} className="border-b border-gray-800">{row.map((cell) => <td key={cell} className="px-2 py-1.5">{cell}</td>)}</tr>)}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-400">Building thread metadata takes O(n) time. This visualizer's inorder collection and stored snapshots require O(n) space; subsequent traversal needs O(1) auxiliary pointers, excluding output.</p>
          </article>
          <article className="rounded-xl border border-gray-800 bg-gray-950/40 p-3">
            <h3 className="mb-2 font-semibold text-rose-300">Advantages, limitations, and edge cases</h3>
            <p className="text-xs leading-relaxed text-gray-300">Threads avoid a recursion or explicit stack on repeated traversals and make inorder neighbors directly accessible. They add tag/pointer bookkeeping, complicate insertion/deletion, and require every operation to respect flags instead of treating all links as children. Empty, one-node, balanced, and skewed trees work; duplicate values remain separate nodes because links follow identity and structure. Boundary threads point to null. Morris also uses O(1) traversal space, but its links are temporary and must be restored.</p>
          </article>
        </section>
      </div>
    </VisualizerLayout>
  );
}
