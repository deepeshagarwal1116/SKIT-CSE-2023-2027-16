import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, Stat } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, kadaneSteps, parseKadaneArray } from "./kadaneSteps";

export default function KadaneVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("-2, 1, -3, 4, -1, 2, 1, -5, 4");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseKadaneArray(arrayText);
      const steps = await narration.prepare(kadaneSteps(values));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Kadane's Algorithm steps.");
    }
  };

  const step = visualizer.currentState;
  const displayedArray = step.array ?? array;
  const stateOf = (position) => {
    if (position === step.index && position < displayedArray.length) {
      return "active";
    }
    if (position >= step.bestStart && position <= step.bestEnd) return "done";
    return "default";
  };
  const markerAt = (position) => {
    const markers = [];
    if (position === step.index && position < displayedArray.length) {
      markers.push(<span key="scan" className="text-cyan-200">i</span>);
    }
    if (position === step.currentStart && position < displayedArray.length) {
      markers.push(<span key="start" className="text-amber-200">S</span>);
    }
    return markers;
  };

  return (
    <VisualizerLayout
      title="Kadane's Algorithm"
      description="Find the maximum-sum contiguous subarray in O(n) time and O(1) extra space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Array" value={arrayText} onChange={setArrayText} />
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
      placeholderText="Enter up to 12 whole numbers. The best contiguous subarray and sum will be highlighted."
      statsSection={
        <>
          <Stat label="Index" value={step.index ?? "—"} />
          <Stat label="Current sum" value={step.currentSum ?? "—"} />
          <Stat label="Current range" value={step.currentStart == null ? "—" : `[${step.currentStart}, ${step.currentEnd}]`} />
          <Stat label="Best sum" value={step.bestSum ?? "—"} />
          <Stat label="Best range" value={step.bestStart == null ? "—" : `[${step.bestStart}, ${step.bestEnd}]`} />
          <Stat label="Best subarray" value={step.result ? `[${step.result.values.join(", ")}]` : "—"} />
        </>
      }
    >
      <section aria-label="Kadane array visualization" className="my-10">
        <div className="mx-auto mb-3 flex max-w-4xl flex-wrap items-center justify-between gap-2 px-2 text-xs text-gray-400">
          <p>
            <span className="font-bold text-cyan-200">i</span> scan
            <span className="mx-2 text-gray-600">·</span>
            <span className="font-bold text-amber-200">S</span> current start
            <span className="mx-2 text-gray-600">·</span>
            <span className="font-bold text-emerald-200">Green</span> best subarray
          </p>
          <p className="font-mono text-emerald-200">
            Best: {step.bestStart == null ? "—" : `[${step.bestStart}, ${step.bestEnd}]`}
          </p>
        </div>
        <div className="overflow-x-auto px-2 pb-2">
          <div
            className="mx-auto grid max-w-4xl gap-2"
            style={{
              gridTemplateColumns: `repeat(${displayedArray.length || 1}, minmax(2.5rem, 1fr))`,
              minWidth: `${Math.max(displayedArray.length, 1) * 2.5}rem`,
            }}
          >
            {displayedArray.map((_, position) => (
              <div
                key={`marker-${position}`}
                aria-label={[
                  position === step.index && position < displayedArray.length ? `scan index ${position}` : "",
                  position === step.currentStart && position < displayedArray.length ? `current start index ${position}` : "",
                ].filter(Boolean).join(", ") || `index ${position}`}
                className="flex h-6 items-center justify-center gap-1 font-mono text-xs font-bold"
              >
                {markerAt(position)}
              </div>
            ))}
            {displayedArray.map((value, position) => {
              const state = stateOf(position);
              return (
                <div
                  key={`value-${position}`}
                  id={`kadane-array-element-${position}`}
                  data-kit-state={state}
                  className={`flex h-14 flex-col items-center justify-center rounded-xl border-2 font-mono text-sm font-bold transition-colors duration-300 ${CELL[state]}`}
                >
                  {value}
                  <span className="text-[9px] font-normal text-gray-500">{position}</span>
                </div>
              );
            })}
          </div>
        </div>
        {displayedArray.length === 0 && (
          <p className="text-center text-sm text-gray-500">Run the algorithm to see the array markers.</p>
        )}
      </section>
    </VisualizerLayout>
  );
}
