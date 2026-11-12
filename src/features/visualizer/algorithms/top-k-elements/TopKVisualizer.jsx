import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseInteger, parseNumbers, randomNumbers } from "../../kits";
import { KINDS, heapTree } from "../binary-heap/heapSteps";
import { GOALS, topKCode, topKSteps } from "./topKSteps";

// The input is read left to right (ArrayBoxes with a pointer); the size-k heap is drawn as a
// tree and as its array, coloured by one marks map (node id = heap index).
const EXAMPLES = {
  "largest-3": { label: "3 largest of 7, 2, 9, 4, 11, 5, 8", goal: "largest", values: "7, 2, 9, 4, 11, 5, 8", k: "3" },
  "smallest-2": { label: "2 smallest of 7, 2, 9, 4, 11, 1", goal: "smallest", values: "7, 2, 9, 4, 11, 1", k: "2" },
  "largest-4": { label: "4 largest of 1 to 10", goal: "largest", values: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10", k: "4" },
  custom: { label: "My own values" },
};

export default function TopKVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("largest-3");
  const [input, setInput] = useState(EXAMPLES["largest-3"].values);
  const [goal, setGoal] = useState("largest");
  const [k, setK] = useState("3");
  const [ran, setRan] = useState({ goal: "largest", values: [] });
  const [error, setError] = useState("");

  const chooseExample = (id) => {
    setExample(id);
    const e = EXAMPLES[id];
    if (!e.values) return;
    setInput(e.values);
    setGoal(e.goal);
    setK(e.k);
  };
  const edit = (setter) => (value) => {
    setter(value);
    setExample("custom");
  };

  const run = async () => {
    setError("");
    let nums;
    let size;
    try {
      nums = parseNumbers(input, { min: 0, max: 99, maxCount: 10 });
      size = parseInteger(k, { min: 1, max: nums.length, name: "k" });
    } catch (e) {
      setError(e.message);
      return;
    }
    const { steps } = topKSteps(nums, size, goal);
    const prepared = await narration.prepare(steps);
    setRan({ goal, values: nums });
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const heap = step.heap ?? [];
  const tree = heapTree(heap);
  const stateOf = (i) => step.marks?.[i] ?? "default";
  const [edgeParent, edgeChild] = step.edge ?? [];
  const at = step.at;
  const done = step.line === 8;
  const inputState = (i) => (at === null || at === undefined ? (done ? "dim" : "default") : i === at ? "active" : i < at ? "dim" : "default");
  const K = KINDS[GOALS[ran.goal].kind];

  return (
    <VisualizerLayout
      title="Top K Elements"
      description="Keep the k best values with a heap of size k. For the k largest, a min-heap's root is the weakest value kept, so a new value gets in only if it beats the root. O(n log k) time and O(k) space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Example" value={example} onChange={chooseExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          <Field label="Values (0–99, up to 10)" value={input} onChange={edit(setInput)} />
          <SelectField label="Find" value={goal} onChange={edit(setGoal)} options={Object.entries(GOALS).map(([value, g]) => ({ value, label: g.label }))} />
          <Field label="k" value={k} onChange={edit(setK)} width="w-24" />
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
      codeContent={topKCode(ran.goal)}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Pick an example or type your own values and k, then press Run."
      statsSection={
        <>
          <Stat label="heap size" value={heap.length} />
          <Stat label="heap root" value={heap.length ? heap[0] : "–"} />
          <Stat label="comparisons" value={step.comparisons ?? 0} />
          <Stat label="swaps" value={step.swaps ?? 0} />
        </>
      }
    >
      <div className="flex w-full flex-col gap-6">
        <section className="flex flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Input, read left to right</h3>
          <ArrayBoxes id="top-k-input" values={ran.values} stateOf={inputState} pointers={[{ index: at, label: "x", color: "cyan", position: "above" }]} />
        </section>
        <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-2">
          <section className="flex min-h-64 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
            <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Size-k {K.name}</h3>
            <p className="mb-3 text-center text-xs text-gray-500">The root is the weakest value kept. The number above each node is its index.</p>
            <TreeView
              nodes={tree.nodes}
              root={tree.root}
              stateOf={(id) => stateOf(Number(id))}
              edgeStateOf={(parent, child) => (Number(parent) === edgeParent && Number(child) === edgeChild ? "active" : "default")}
              badgeOf={(id) => id}
            />
          </section>
          <section className="flex min-h-64 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
            <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Heap array</h3>
            {heap.length ? <ArrayBoxes id="top-k-heap" values={heap} stateOf={stateOf} /> : <p className="my-16 text-sm text-gray-500">Empty heap</p>}
          </section>
        </div>
      </div>
    </VisualizerLayout>
  );
}
