import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, LinkedListView, RunButton, SelectField, Stat } from "../../kits";
import { lruCacheSteps, OPERATIONS, CODE } from "./lruCacheSteps";

const OPERATION_OPTIONS = Object.entries(OPERATIONS).map(([value, label]) => ({ value, label }));
const initialCapacity = "3";

function parseInput(text, name) {
  const trimmed = text.trim();
  const parsed = Number(trimmed);
  if (!trimmed || !Number.isSafeInteger(parsed) || parsed < 0 || parsed > 99) {
    throw new RangeError(`${name} must be a whole number from 0 to 99.`);
  }
  return parsed;
}

export default function LruCacheVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [capacityInput, setCapacityInput] = useState(initialCapacity);
  const [operation, setOperation] = useState("get");
  const [keyInput, setKeyInput] = useState("1");
  const [valueInput, setValueInput] = useState("10");
  const [cache, setCache] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const capacity = Number(capacityInput.trim());
      const key = parseInput(keyInput, "Key");
      const value = operation === "put" ? parseInput(valueInput, "Value") : undefined;
      const steps = await narration.prepare(lruCacheSteps(capacity, cache, operation, key, value));
      setCache(steps.at(-1).cache);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate LRU cache steps.");
    }
  };

  const clearCache = () => {
    setCache([]);
    visualizer.reset();
    setError("");
  };

  const step = visualizer.currentState;
  const list = step.cache ?? cache;
  const mapEntries = step.mapEntries ?? cache;
  const currentIndex = step.currentIndex;
  const stateOf = (index) => {
    if (index === currentIndex) return "active";
    if (list[index]?.key === step.evictedKey) return "swap";
    if (list[index]?.key === step.changedKey) return "queued";
    return "default";
  };
  const indexFor = (key) => list.findIndex((entry) => entry.key === key);

  return (
    <VisualizerLayout
      title="LRU Cache"
      description="Combine a HashMap with a doubly linked list to support get, put, recency updates, and least-recently-used eviction."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Operation" value={operation} onChange={setOperation} options={OPERATION_OPTIONS} />
          <Field label="Capacity (1–5)" value={capacityInput} onChange={setCapacityInput} width="w-28" inputMode="numeric" />
          <Field label="Key (0–99)" value={keyInput} onChange={setKeyInput} width="w-24" inputMode="numeric" />
          {operation === "put" && <Field label="Value (0–99)" value={valueInput} onChange={setValueInput} width="w-24" inputMode="numeric" />}
          <RunButton onRun={run} busy={narration.preparing} />
          <button onClick={clearCache} className="mt-5 rounded-xl border border-gray-700 px-3 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-800">
            Clear cache
          </button>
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
      placeholderText="Choose get or put, enter a capacity and key, then press Run. Each operation uses the previous cache state."
      statsSection={
        <>
          <Stat label={step.operation === "get" ? "get result" : "Cache outcome"} value={step.operation === "get" && step.returnValue !== null ? step.returnValue : step.result ?? "—"} />
          <Stat label="Head (MRU)" value={step.headKey ?? "null"} />
          <Stat label="Tail (LRU)" value={step.tailKey ?? "null"} />
        </>
      }
    >
      <div className="grid w-full grid-cols-1 gap-8">
        <section className="min-w-0 rounded-xl border border-gray-800 bg-gray-950/30 p-3">
          <h4 className="mb-2 text-center text-sm font-semibold text-cyan-300">HashMap: key → cache node</h4>
          <GridTable
            columns={Array.from({ length: Math.max(1, mapEntries.length) }, (_, index) => `Entry ${index + 1}`)}
            rows={[
              { label: "key", cells: mapEntries.length ? mapEntries.map((entry) => entry.key) : [null] },
              { label: "value", cells: mapEntries.length ? mapEntries.map((entry) => entry.value) : [null] },
              { label: "node", cells: mapEntries.length ? mapEntries.map((entry) => `N${entry.key}`) : [null] },
            ]}
            stateOf={(row, column) => {
              const entry = mapEntries[column];
              if (!entry) return "dim";
              if (entry.key === step.checkingKey) return "compare";
              if (entry.key === step.currentKey) return "active";
              if (entry.key === step.evictedKey) return "swap";
              return row >= 0 ? "default" : "default";
            }}
            cellSize={60}
          />
        </section>
        <section className="min-w-0 rounded-xl border border-gray-800 bg-gray-950/30 p-3">
          <h4 className="mb-1 text-center text-sm font-semibold text-cyan-300">Doubly linked list (MRU → LRU)</h4>
          <LinkedListView
            values={list.map((entry) => `N${entry.key}`)}
            next={step.next ?? list.map((_, index) => index + 1)}
            previous={step.previous ?? list.map((_, index) => index - 1)}
            stateOf={stateOf}
            pointers={[
              ...(list.length ? [{ index: 0, label: "head / MRU", color: "emerald" }] : [{ index: -1, label: "head / MRU", color: "emerald" }]),
              ...(list.length ? [{ index: list.length - 1, label: "tail / LRU", color: "rose" }] : [{ index: -1, label: "tail / LRU", color: "rose" }]),
              ...(Number.isInteger(currentIndex) ? [{ index: currentIndex, label: "curr", color: "cyan" }] : []),
              ...(Number.isInteger(indexFor(step.checkingKey)) ? [{ index: indexFor(step.checkingKey), label: "lookup", color: "amber" }] : []),
            ]}
            edgeStateOf={(index) => {
              if (list[index]?.key === step.changedKey) return "swap";
              if (list[index]?.key === step.currentKey) return "active";
              return "default";
            }}
          />
        </section>
      </div>
    </VisualizerLayout>
  );
}
