import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, LinkedListView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, separateChainingSteps } from "./separateChainingSteps";

const OPERATIONS = [
  { value: "insert", label: "Insert" },
  { value: "search", label: "Search" },
  { value: "delete", label: "Delete" },
];

export default function SeparateChainingVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [operation, setOperation] = useState("insert");
  const [keyInput, setKeyInput] = useState("12");
  const [table, setTable] = useState(Array.from({ length: 7 }, () => []));
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    const key = Number(keyInput.trim());
    if (!keyInput.trim() || !Number.isSafeInteger(key) || key < 0 || key > 99) {
      setError("Key must be a whole number from 0 to 99.");
      return;
    }
    try {
      const steps = await narration.prepare(separateChainingSteps(operation, key, table));
      setTable(steps.at(-1).table);
      visualizer.load(steps);
    } catch (runError) {
      setError(runError.message || "Unable to generate separate chaining steps.");
    }
  };

  const clear = () => {
    setTable(Array.from({ length: 7 }, () => []));
    visualizer.reset();
  };

  const step = visualizer.currentState;
  const displayTable = step.table ?? table;
  const activeChain = step.activeIndex === null ? [] : (displayTable[step.activeIndex] ?? []);
  const chainValues = activeChain;

  return (
    <VisualizerLayout
      title="Separate Chaining"
      description="Resolve hash collisions by storing colliding keys in a linked list at the same bucket."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Operation" value={operation} onChange={setOperation} options={OPERATIONS} />
          <Field label="Key (0–99)" value={keyInput} onChange={setKeyInput} width="w-28" inputMode="numeric" />
          <RunButton onRun={run} busy={narration.preparing} />
          <button onClick={clear} className="mt-5 rounded-xl border border-gray-700 px-3 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-800">Clear table</button>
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
      placeholderText="Choose insert, search, or delete and enter a key from 0 to 99."
      statsSection={
        <>
          <Stat label="Operation" value={step.operation ?? "—"} />
          <Stat label="Home bucket" value={step.base ?? "—"} />
          <Stat label="Chain length" value={step.chainLength ?? "—"} />
          <Stat label="Result" value={step.event === "found" ? `Found in bucket ${step.activeIndex}` : step.event === "not-found" ? "Not found" : step.event === "insert" ? `Inserted in bucket ${step.activeIndex}` : step.event === "delete" ? `Deleted from bucket ${step.activeIndex}` : "—"} />
        </>
      }
    >
      <div className="flex w-full flex-col gap-6">
        <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
          <h3 className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Hash buckets</h3>
          <GridTable
            columns={displayTable.map((_, index) => String(index))}
            rows={[{ label: "chain", cells: displayTable.map((chain) => chain.length ? `[${chain.join(", ")}]` : "empty") }]}
            stateOf={(_row, column) => column === step.activeIndex ? (step.event === "found" || step.event === "insert" ? "done" : "compare") : column === step.base ? "queued" : displayTable[column].length ? "default" : "dim"}
            cellSize={78}
          />
        </section>
        <section className="rounded-xl border border-gray-700/70 bg-gray-900/30 p-3 sm:p-4">
          <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-gray-400">
            {step.activeIndex === null ? "Linked list chain" : `Bucket ${step.activeIndex} linked list`}
          </h3>
          {chainValues.length ? (
            <LinkedListView
              values={chainValues}
              next={chainValues.map((_, index) => index + 1 < chainValues.length ? index + 1 : chainValues.length)}
              stateOf={(index) => chainValues[index] === step.key && (step.event === "found" || step.event === "delete") ? "done" : index === step.nodeIndex ? "active" : "default"}
              pointers={step.nodeIndex !== null && step.nodeIndex !== undefined ? [{ index: step.nodeIndex, label: "node", color: "cyan" }] : []}
              edgeStateOf={() => "default"}
            />
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">This bucket has no linked-list nodes.</p>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
