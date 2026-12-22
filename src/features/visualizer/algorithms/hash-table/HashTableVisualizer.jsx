import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, SelectField, Stat } from "../../kits";
import { CODE, hashTableSteps } from "./hashTableSteps";

const OPERATIONS = [
  { value: "insert", label: "Insert" },
  { value: "search", label: "Search" },
  { value: "delete", label: "Delete" },
];

export default function HashTableVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [operation, setOperation] = useState("insert");
  const [keyInput, setKeyInput] = useState("12");
  const [table, setTable] = useState(Array(7).fill(null));
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    const key = Number(keyInput.trim());
    if (!keyInput.trim() || !Number.isInteger(key) || key < 0 || key > 99) {
      setError("Key must be a whole number from 0 to 99.");
      return;
    }
    const steps = await narration.prepare(hashTableSteps(operation, key, table));
    setTable(steps.at(-1).table);
    visualizer.load(steps);
  };

  const clear = () => {
    setTable(Array(7).fill(null));
    visualizer.reset();
  };

  const step = visualizer.currentState;
  const displayTable = step.table ?? table;
  const activeIndex = step.activeIndex;

  return (
    <VisualizerLayout
      title="Hash Table Operations"
      description="Insert, search, and delete integer keys with division hashing and linear probing."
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
      placeholderText="Choose an operation and enter a key from 0 to 99."
      statsSection={
        <>
          <Stat label="Result" value={step.event === "insert" || step.event === "delete" ? `Bucket ${step.activeIndex}` : step.event === "found" ? `Found at ${step.activeIndex}` : step.event === "not-found" ? "Not found" : "—"} />
          <Stat label="Home bucket" value={step.base ?? "—"} />
          <Stat label="Probes" value={step.checks ?? 0} />
        </>
      }
    >
      <GridTable
        columns={displayTable.map((_, index) => String(index))}
        rows={[{ label: "key", cells: displayTable }]}
        stateOf={(_row, column) => {
          if (column === activeIndex) {
            if (step.event === "insert" || step.event === "found") return "done";
            if (step.event === "delete") return "swap";
            if (step.event === "duplicate") return "active";
            return "compare";
          }
          if (column === step.base) return "queued";
          return displayTable[column] === null ? "dim" : "default";
        }}
        cellSize={58}
      />
    </VisualizerLayout>
  );
}
