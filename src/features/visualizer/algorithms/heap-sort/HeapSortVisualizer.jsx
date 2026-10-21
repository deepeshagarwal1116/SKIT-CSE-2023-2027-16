import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { Bars, ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseNumbers, randomNumbers } from "../../kits";
import { heapSortCode, heapSortSteps, heapTreeForStep } from "./heapSortSteps";

export default function HeapSortVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("12, 4, 17, 8, 3, 10, 6, 15");
  const [order, setOrder] = useState("ascending");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let numbers;
    try {
      numbers = parseNumbers(input, { min: -99, max: 99, minCount: 1, maxCount: 10 });
    } catch (parseError) {
      setError(parseError.message);
      return;
    }
    visualizer.load(await narration.prepare(heapSortSteps(numbers, order)));
  };

  const step = visualizer.currentState;
  const activeOrder = step.order ?? order;
  const isAscending = activeOrder === "ascending";
  const heapKind = isAscending ? "max-heap" : "min-heap";
  const extreme = isAscending ? "largest" : "smallest";
  const stateOf = (index) => {
    if (index >= step.sortedFrom) return "done";
    if (step.swapped?.includes(index)) return "swap";
    if (step.compare?.includes(index)) return "compare";
    if (index >= step.heapSize) return "done";
    if ([step.rootIndex, step.leftIndex, step.rightIndex, step.largestIndex].includes(index)) return "active";
    return "default";
  };
  const labels = [
    { index: step.rootIndex, label: "root", color: "amber" },
    { index: step.leftIndex, label: "left", color: "cyan" },
    { index: step.rightIndex, label: "right", color: "purple" },
    { index: step.largestIndex, label: extreme, color: "emerald" },
  ].filter(({ index }) => index !== null && index !== undefined && index < step.heapSize);
  const heap = heapTreeForStep(step);
  const heapStateOf = (id) => stateOf(Number(id));
  const edgeStateOf = (parent, child) => {
    const pair = [Number(parent), Number(child)];
    if (step.swapped?.every((index) => pair.includes(index)) && step.swapped.length === 2) return "swap";
    if (step.compare?.every((index) => pair.includes(index))) return "compare";
    if (Number(parent) === step.rootIndex && Number(child) === step.largestIndex) return "active";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Heap Sort"
      description={`Build a ${heapKind}, then repeatedly move its ${extreme} value to the sorted suffix and sift down the new root. Heap Sort is in-place, O(n log n), and not stable.`}
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Whole numbers (−99 to 99, up to 10)" value={input} onChange={setInput} />
          <SelectField
            label="Sort order"
            value={order}
            onChange={setOrder}
            options={[
              { value: "ascending", label: "Ascending (max-heap)" },
              { value: "descending", label: "Descending (min-heap)" },
            ]}
          />
          <RunButton onRun={run} busy={narration.preparing} onRandom={() => setInput(randomNumbers(8, -99, 99))} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={heapSortCode(activeOrder)}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter some whole numbers, then press Run."
      statsSection={
        <>
          <Stat label="phase" value={step.phase} />
          <Stat label="heap size" value={step.heapSize} />
          <Stat label="comparisons" value={step.comparisons} />
          <Stat label="swaps" value={step.swaps} />
        </>
      }
    >
      <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <section className="flex min-h-64 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Active {heapKind}</h3>
          <p className="mb-3 text-center text-xs text-gray-500">Each node shows its array index above its value.</p>
          <TreeView
            nodes={heap.nodes}
            root={heap.root}
            stateOf={heapStateOf}
            edgeStateOf={edgeStateOf}
            badgeOf={(id) => id}
          />
        </section>
        <section className="flex min-h-64 flex-col items-center rounded-xl border border-gray-700/70 bg-gray-900/30 p-4">
          <h3 className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Array representation</h3>
          <p className="mb-3 text-center text-xs text-gray-500">
            {step.phase === "build" ? `The whole array is being arranged into a ${heapKind}.` : "Green values are fixed in the sorted suffix."}
          </p>
          <Bars values={step.array ?? []} stateOf={stateOf} labels={labels} />
        </section>
      </div>
    </VisualizerLayout>
  );
}
