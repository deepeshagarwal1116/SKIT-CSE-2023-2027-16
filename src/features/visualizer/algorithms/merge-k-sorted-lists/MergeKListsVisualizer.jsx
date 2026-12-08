import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, LinkedListView, RunButton, SelectField, Stat, TreeView } from "../../kits";
import { CODE, mergeKSteps, parseLists } from "./mergeKSteps";

// One LinkedListView row per input list (merged nodes dimmed, the node waiting in the heap
// highlighted), the min-heap as a TreeView with each node's list as a badge, and the merged
// list growing underneath.
const EXAMPLES = {
  classic: { label: "[1, 4, 5], [1, 3, 4], [2, 6]", lists: "1, 4, 5 | 1, 3, 4 | 2, 6" },
  four: { label: "Four lists: 2 7 | 1 9 | 3 4 8 | 5", lists: "2, 7 | 1, 9 | 3, 4, 8 | 5" },
  uneven: { label: "One long list and two short ones", lists: "1, 3, 5, 7, 9 | 4 | 8, 10" },
  empty: { label: "With an empty list", lists: "1, 6 | | 2, 3" },
  custom: { label: "My own lists" },
};

const listLabel = (i) => `L${i + 1}`;

export default function MergeKListsVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("classic");
  const [input, setInput] = useState(EXAMPLES.classic.lists);
  const [error, setError] = useState("");

  const chooseExample = (id) => {
    setExample(id);
    if (EXAMPLES[id].lists !== undefined) setInput(EXAMPLES[id].lists);
  };

  const run = async () => {
    setError("");
    let lists;
    try {
      lists = parseLists(input);
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.load(await narration.prepare(mergeKSteps(lists).steps));
  };

  const step = visualizer.currentState;
  const lists = step.lists ?? [];
  const heap = step.heap ?? [];
  const merged = step.merged ?? [];
  const inHeap = new Set(heap.map((e) => `${e.list}:${e.pos}`));
  const tree = {};
  heap.forEach((e, i) => {
    tree[i] = { value: e.value, left: 2 * i + 1 < heap.length ? 2 * i + 1 : null, right: 2 * i + 2 < heap.length ? 2 * i + 2 : null };
  });

  return (
    <VisualizerLayout
      title="Merge K Sorted Lists"
      description="Merge k sorted linked lists into one. A min-heap holds the current head of each list; pop the smallest, link it to the result, and push the next node from the same list. O(N log k) time, O(k) extra space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Example" value={example} onChange={chooseExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          <Field
            label="Sorted lists separated by | (2 to 4 lists, 0–99, up to 12 numbers)"
            value={input}
            onChange={(v) => {
              setInput(v);
              setExample("custom");
            }}
            width="w-80"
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
      placeholderText="Pick an example or type your own sorted lists, then press Run."
      statsSection={
        <>
          <Stat label="heap size" value={heap.length} />
          <Stat label="merged" value={`${merged.length} / ${lists.reduce((s, l) => s + l.length, 0)}`} />
          <Stat label="comparisons" value={step.comparisons ?? 0} />
        </>
      }
    >
      <div className="flex w-full flex-col gap-6">
        <section className="flex flex-col gap-2 rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Input lists</h3>
          {lists.map((l, li) => (
            <div key={li} className="flex items-center gap-3">
              <span className="w-8 shrink-0 font-mono text-sm font-bold text-violet-300">{listLabel(li)}</span>
              {l.length ? (
                <LinkedListView
                  values={l}
                  next={l.map((_, i) => i + 1)}
                  stateOf={(i) => (i < step.taken[li] ? "dim" : inHeap.has(`${li}:${i}`) ? "queued" : "default")}
                  pointers={step.taken[li] < l.length ? [{ index: step.taken[li], label: "head", color: "amber" }] : [{ index: l.length, label: "head", color: "amber" }]}
                />
              ) : (
                <span className="text-sm text-gray-500">empty</span>
              )}
            </div>
          ))}
        </section>
        <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-2">
          <section className="flex min-h-56 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
            <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Min-heap of list heads</h3>
            <p className="mb-3 text-center text-xs text-gray-500">The badge says which list each node came from.</p>
            <TreeView nodes={tree} root={heap.length ? 0 : null} stateOf={(id) => step.marks?.[id] ?? "default"} badgeOf={(id) => listLabel(heap[id].list)} />
          </section>
          <section className="flex min-h-56 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
            <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Merged list</h3>
            <p className="mb-3 text-center text-xs text-gray-500">{merged.length ? `From: ${merged.map((m) => listLabel(m.list)).join(" ")}` : "Nothing merged yet"}</p>
            {merged.length > 0 && (
              <LinkedListView
                values={merged.map((m) => m.value)}
                next={merged.map((_, i) => i + 1)}
                stateOf={(i) => (i === merged.length - 1 && step.line === 7 ? "done" : "visited")}
                pointers={[{ index: merged.length - 1, label: "tail", color: "emerald" }]}
              />
            )}
          </section>
        </div>
      </div>
    </VisualizerLayout>
  );
}
