import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseNumbers, randomNumbers } from "../../kits";
import { heapTree } from "../binary-heap/heapSteps";
import { KINDS, buildHeapCode, buildHeapSteps } from "./buildHeapSteps";

// Same tree + array layout as Binary Heap. Violet nodes are subtrees that are already heaps.
const EXAMPLES = {
  "max-small": { label: "Max-heap: 4, 10, 3, 5, 1", kind: "max", values: "4, 10, 3, 5, 1" },
  "max-sorted": { label: "Max-heap from sorted input: 1 to 10", kind: "max", values: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10" },
  "min-mixed": { label: "Min-heap: 9, 4, 7, 1, 8, 2", kind: "min", values: "9, 4, 7, 1, 8, 2" },
  custom: { label: "My own values" },
};

export default function BuildHeapVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("max-small");
  const [input, setInput] = useState(EXAMPLES["max-small"].values);
  const [kind, setKind] = useState("max");
  const [ranKind, setRanKind] = useState("max");
  const [error, setError] = useState("");

  const chooseExample = (id) => {
    setExample(id);
    const e = EXAMPLES[id];
    if (!e.values) return;
    setInput(e.values);
    setKind(e.kind);
  };
  const edit = (setter) => (value) => {
    setter(value);
    setExample("custom");
  };

  const run = async () => {
    setError("");
    let nums;
    try {
      nums = parseNumbers(input, { min: 0, max: 99, maxCount: 10 });
    } catch (e) {
      setError(e.message);
      return;
    }
    const { steps } = buildHeapSteps(nums, kind);
    const prepared = await narration.prepare(steps);
    setRanKind(kind);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const array = step.array ?? [];
  const tree = heapTree(array);
  const stateOf = (i) => step.marks?.[i] ?? "default";
  const [edgeParent, edgeChild] = step.edge ?? [];
  const K = KINDS[ranKind];

  return (
    <VisualizerLayout
      title="Build Heap (Heapify)"
      description="Turn any array into a heap in place. The leaves are already heaps, so sift down each parent from the last one back to the root. This takes O(n), faster than inserting the values one by one."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Example" value={example} onChange={chooseExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          <Field label="Array (0–99, up to 10 values)" value={input} onChange={edit(setInput)} />
          <SelectField label="Heap" value={kind} onChange={edit(setKind)} options={Object.entries(KINDS).map(([value, h]) => ({ value, label: h.label }))} />
          <RunButton
            onRun={run}
            busy={narration.preparing}
            onRandom={() => {
              setInput(randomNumbers(8, 0, 99));
              setExample("custom");
            }}
          />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={buildHeapCode(ranKind)}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Pick an example or type your own array, then press Run."
      statsSection={
        <>
          <Stat label="sifting index" value={step.current ?? "–"} />
          <Stat label="comparisons" value={step.comparisons ?? 0} />
          <Stat label="swaps" value={step.swaps ?? 0} />
        </>
      }
    >
      <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <section className="flex min-h-64 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Array as a tree</h3>
          <p className="mb-3 text-center text-xs text-gray-500">The number above each node is its array index. Violet nodes already root a {K.name}.</p>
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
          <p className="mb-1 text-center text-xs text-gray-500">Parents are indices 0 to n/2 − 1; everything after them is a leaf.</p>
          <ArrayBoxes
            id="build-heap-array"
            values={array}
            stateOf={stateOf}
            pointers={step.current === null || step.current === undefined ? [] : [{ index: step.current, label: "i", color: "cyan", position: "above" }]}
          />
        </section>
      </div>
    </VisualizerLayout>
  );
}
