import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GridTable, RunButton, SelectField, Stat } from "../../kits";
import { CODE, lfuCacheSteps, OPERATIONS } from "./lfuCacheSteps";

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

export default function LfuCacheVisualizer() {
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
      const steps = await narration.prepare(lfuCacheSteps(capacity, cache, operation, key, value));
      setCache(steps.at(-1).cache);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate LFU cache steps.");
    }
  };

  const clearCache = () => {
    setCache([]);
    visualizer.reset();
    setError("");
  };

  const step = visualizer.currentState;
  const mapEntries = step.mapEntries ?? cache;
  const buckets = step.frequencyBuckets ?? [];

  return (
    <VisualizerLayout
      title="LFU Cache"
      description="Track access frequency with recency ordering inside each bucket; evict the least-frequent entry and break ties by least-recently used."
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
          <Stat label="Minimum frequency" value={step.minFrequency ?? "—"} />
          <Stat label="Entries / capacity" value={`${mapEntries.length} / ${step.capacity ?? "—"}`} />
        </>
      }
    >
      <div className="grid w-full grid-cols-1 gap-8">
        <section className="min-w-0 rounded-xl border border-gray-800 bg-gray-950/30 p-3">
          <h4 className="mb-2 text-center text-sm font-semibold text-cyan-300">HashMap: key → entry</h4>
          <GridTable
            columns={Array.from({ length: Math.max(1, mapEntries.length) }, (_, index) => `Entry ${index + 1}`)}
            rows={[
              { label: "key", cells: mapEntries.length ? mapEntries.map((entry) => entry.key) : [null] },
              { label: "value", cells: mapEntries.length ? mapEntries.map((entry) => entry.value) : [null] },
              { label: "frequency", cells: mapEntries.length ? mapEntries.map((entry) => entry.frequency) : [null] },
            ]}
            stateOf={(row, column) => {
              const entry = mapEntries[column];
              if (!entry) return "dim";
              if (entry.key === step.checkingKey) return "compare";
              if (entry.key === step.currentKey) return "active";
              if (entry.key === step.evictedKey) return "swap";
              if (row === 2 && entry.key === step.changedKey) return "queued";
              return "default";
            }}
            cellSize={60}
          />
        </section>
        <section className="min-w-0 rounded-xl border border-gray-800 bg-gray-950/30 p-3">
          <h4 className="mb-3 text-center text-sm font-semibold text-cyan-300">Frequency buckets (LRU → MRU)</h4>
          {buckets.length ? (
            <div className="space-y-3">
              {buckets.map(({ frequency, keys }) => (
                <div key={frequency} className={`rounded-lg border p-3 ${frequency === step.minFrequency ? "border-amber-500/70 bg-amber-950/20" : "border-gray-700 bg-gray-900/50"}`}>
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-gray-200">Frequency {frequency}</span>
                    {frequency === step.minFrequency && <span className="text-amber-300">minimum / eviction bucket</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {keys.map((entryKey, index) => {
                      const entry = mapEntries.find(({ key }) => key === entryKey);
                      const highlighted = entryKey === step.currentKey || entryKey === step.changedKey;
                      const evicted = entryKey === step.evictedKey;
                      return (
                        <React.Fragment key={entryKey}>
                          {index > 0 && <span className="text-gray-600" aria-hidden="true">→</span>}
                          <span className={`rounded-md border px-3 py-2 font-mono text-sm ${evicted ? "border-rose-500 bg-rose-950/50 text-rose-200" : highlighted ? "border-cyan-400 bg-cyan-950/60 text-cyan-100" : "border-gray-700 bg-gray-800 text-gray-200"}`}>
                            key {entryKey}: {entry?.value}
                          </span>
                        </React.Fragment>
                      );
                    })}
                    <span className="text-xs text-gray-500">LRU → MRU</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">No frequency buckets; the cache is empty.</p>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
