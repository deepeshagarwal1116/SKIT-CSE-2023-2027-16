import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseInteger, parseNumbers, randomNumbers } from "../../kits";
import { KINDS, MODES, heapCode, heapSteps, heapTree } from "./heapSteps";

// TreeView and ArrayBoxes side by side: the same heap drawn as a tree and as the array it
// really lives in. Node ids are array indices, so one `marks` map colours both.
const EXAMPLES = {
  "max-insert": { label: "Max-heap: insert 15, 40, 30, 50, 10, 45", mode: "insert", kind: "max", values: "15, 40, 30, 50, 10, 45" },
  "min-insert": { label: "Min-heap: insert 40, 20, 30, 10, 50, 5", mode: "insert", kind: "min", values: "40, 20, 30, 10, 50, 5" },
  "max-extract": { label: "Max-heap: extract 3 times", mode: "extract", kind: "max", values: "15, 40, 30, 50, 10, 45, 25", count: "3" },
  "min-extract": { label: "Min-heap: extract every value", mode: "extract", kind: "min", values: "8, 3, 9, 1, 6, 2", count: "6" },
  custom: { label: "My own values" },
};

export default function BinaryHeapVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("max-insert");
  const [input, setInput] = useState(EXAMPLES["max-insert"].values);
  const [mode, setMode] = useState("insert");
  const [kind, setKind] = useState("max");
  const [count, setCount] = useState("3");
  const [ran, setRan] = useState({ mode: "insert", kind: "max" });
  const [error, setError] = useState("");

  const chooseExample = (id) => {
    setExample(id);
    const e = EXAMPLES[id];
    if (!e.values) return;
    setInput(e.values);
    setMode(e.mode);
    setKind(e.kind);
    if (e.count) setCount(e.count);
  };
  const edit = (setter) => (value) => {
    setter(value);
    setExample("custom");
  };

  const run = async () => {
    setError("");
    let nums;
    let k = 1;
    try {
      nums = parseNumbers(input, { min: 0, max: 99, maxCount: 10 });
      if (mode === "extract") k = parseInteger(count, { min: 1, max: nums.length, name: "how many to extract" });
    } catch (e) {
      setError(e.message);
      return;
    }
    const { steps } = heapSteps(nums, mode, kind, k);
    const prepared = await narration.prepare(steps);
    setRan({ mode, kind });
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const array = step.array ?? [];
  const tree = heapTree(array);
  const stateOf = (i) => step.marks?.[i] ?? "default";
  const [edgeParent, edgeChild] = step.edge ?? [];
  const K = KINDS[ran.kind];

  return (
    <VisualizerLayout
      title="Binary Heap Insert & Extract"
      description="A binary heap is a complete binary tree kept in an array. Insert adds the value at the end and sifts it up; extract takes the root, moves the last value to the top and sifts it down. Both are O(log n)."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Example" value={example} onChange={chooseExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          <Field label="Values, inserted in this order (0–99, up to 10)" value={input} onChange={edit(setInput)} />
          <SelectField label="Heap" value={kind} onChange={edit(setKind)} options={Object.entries(KINDS).map(([value, h]) => ({ value, label: h.label }))} />
          <SelectField label="Operation" value={mode} onChange={edit(setMode)} options={Object.entries(MODES).map(([value, m]) => ({ value, label: m.label }))} />
          {mode === "extract" && <Field label="How many to extract" value={count} onChange={edit(setCount)} width="w-24" />}
          <RunButton
            onRun={run}
            busy={narration.preparing}
            onRandom={() => {
              setInput(randomNumbers(7, 0, 99));
              setExample("custom");
            }}
          />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={heapCode(ran.mode, ran.kind)}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Pick an example or type your own values, then press Run."
      statsSection={
        <>
          <Stat label="heap size" value={array.length} />
          <Stat label="comparisons" value={step.comparisons ?? 0} />
          <Stat label="swaps" value={step.swaps ?? 0} />
          {ran.mode === "extract" && <Stat label="extracted" value={(step.extracted ?? []).join(", ") || "–"} />}
        </>
      }
    >
      <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <section className="flex min-h-64 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">{K.name} as a tree</h3>
          <p className="mb-3 text-center text-xs text-gray-500">The number above each node is its array index.</p>
          <TreeView
            nodes={tree.nodes}
            root={tree.root}
            stateOf={(id) => stateOf(Number(id))}
            edgeStateOf={(parent, child) => (Number(parent) === edgeParent && Number(child) === edgeChild ? "active" : "default")}
            badgeOf={(id) => id}
          />
        </section>
        <section className="flex min-h-64 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Array representation</h3>
          <p className="mb-1 text-center text-xs text-gray-500">Children of index i are at 2i + 1 and 2i + 2; its parent is at (i − 1) / 2.</p>
          {array.length ? <ArrayBoxes id="heap-array" values={array} stateOf={stateOf} /> : <p className="my-16 text-sm text-gray-500">Empty heap</p>}
          {ran.mode === "extract" && (
            <>
              <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Extracted, in order</h3>
              {step.extracted?.length ? (
                <ArrayBoxes id="heap-extracted" values={step.extracted} stateOf={() => "done"} showIndex={false} />
              ) : (
                <p className="my-6 text-sm text-gray-500">Nothing yet</p>
              )}
            </>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
