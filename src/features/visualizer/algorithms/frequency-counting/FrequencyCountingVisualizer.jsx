import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, GridTable, RunButton, Stat } from "../../kits";
import { CODE, frequencyCountingSteps, parseFrequencyArray } from "./frequencyCountingSteps";

export default function FrequencyCountingVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("1, 3, 2, 1, 3, 1");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseFrequencyArray(input);
      visualizer.load(await narration.prepare(frequencyCountingSteps(values)));
      setArray(values);
    } catch (runError) {
      setError(runError.message || "Unable to count frequencies.");
    }
  };

  const step = visualizer.currentState;
  const displayedArray = step.array ?? array;
  const entries = step.entries ?? [];
  const columns = entries.map((entry) => String(entry.key));

  return (
    <VisualizerLayout
      title="Frequency Counting"
      description="Scan each item once and update the count stored for that item in a hash map."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Integer array (up to 12)" value={input} onChange={setInput} />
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
      placeholderText="Enter up to 12 whole numbers, then press Run."
      statsSection={
        <>
          <Stat label="Scan index" value={step.index ?? "—"} />
          <Stat label="Current value" value={step.value ?? "—"} />
          <Stat label="Distinct values" value={entries.length} />
          <Stat label="Most frequent" value={step.mostFrequent?.key ?? "—"} />
          <Stat label="Highest count" value={step.mostFrequent?.count ?? "—"} />
        </>
      }
    >
      <div className="flex w-full flex-col gap-5">
        <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
          <h3 className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Hash map frequency table</h3>
          {columns.length > 0 ? (
            <GridTable
              columns={columns}
              rows={[{ label: "count", cells: entries.map((entry) => entry.count) }]}
              stateOf={(_row, column) => column === step.activeKeyIndex ? "active" : "default"}
              cellSize={58}
            />
          ) : (
            <p className="text-center text-sm text-gray-500">Counts will appear here.</p>
          )}
        </section>
        <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
          <h3 className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Input array</h3>
          <ArrayBoxes
            id="frequency-counting-array"
            values={displayedArray}
            stateOf={(position) => position === step.index ? "active" : position < (step.index ?? 0) ? "visited" : "default"}
            pointers={[{ index: step.index, label: "scan", color: "cyan", position: "above" }]}
          />
        </section>
      </div>
    </VisualizerLayout>
  );
}
