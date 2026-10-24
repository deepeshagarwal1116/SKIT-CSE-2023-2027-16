import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, GridTable, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, anagramCheckSteps } from "./anagramCheckSteps";

const MAX_CHARACTERS = 10;

export default function AnagramCheckVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [first, setFirst] = useState("listen");
  const [second, setSecond] = useState("silent");
  const [strings, setStrings] = useState([[], []]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    const firstChars = Array.from(first);
    const secondChars = Array.from(second);
    if (firstChars.length > MAX_CHARACTERS || secondChars.length > MAX_CHARACTERS) {
      setError(`Use ${MAX_CHARACTERS} Unicode code points or fewer in each string so they fit in the visualizer.`);
      return;
    }

    try {
      const steps = await narration.prepare(anagramCheckSteps(first, second));
      setStrings([firstChars, secondChars]);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate anagram check steps.");
    }
  };

  const step = visualizer.currentState;
  const charactersState = (phase) => (index) => {
    if (step.phase !== phase || step.index === null) return "default";
    if (step.index === index) return step.action === "mismatch" ? "swap" : "compare";
    return index < step.index ? "done" : "default";
  };
  const frequencyKeys = step.frequencies.map(([char]) => JSON.stringify(char));
  const frequencyValues = step.frequencies.map(([, count]) => count);
  const frequencyState = (_row, column) =>
    step.action === "increment" || step.action === "decrement"
      ? step.frequencies[column]?.[0] === step.currentChar
        ? "active"
        : "default"
      : "default";
  const result = step.result === null ? "—" : step.result ? "Anagrams" : "Not anagrams";

  return (
    <VisualizerLayout
      title="Anagram Check"
      description="Count exact Unicode code points in the first string, then decrement counts with the second. Case, spaces and punctuation are significant. Runs in O(n + m) time and O(k) auxiliary space."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="First string" value={first} onChange={setFirst} width="w-52" />
          <Field label="Second string" value={second} onChange={setSecond} width="w-52" />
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
      placeholderText="Enter both strings exactly as they should be checked, then press Run."
      statsSection={
        <>
          <Stat label="Phase" value={step.phase} />
          <Stat label="Current character" value={step.currentChar ?? "—"} />
          <Stat label="Result" value={result} />
        </>
      }
    >
      <div className="w-full space-y-6">
        <section aria-label="First string">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">First string</p>
          {strings[0].length ? (
            <ArrayBoxes
              id="anagram-first-string"
              values={strings[0]}
              stateOf={charactersState("first")}
              pointers={step.phase === "first" && step.index !== null
                ? [{ index: step.index, label: "count", color: "amber", position: "above" }]
                : []}
            />
          ) : (
            <p className="py-3 text-center text-xs text-gray-500">(empty)</p>
          )}
        </section>
        <section aria-label="Second string">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">Second string</p>
          {strings[1].length ? (
            <ArrayBoxes
              id="anagram-second-string"
              values={strings[1]}
              stateOf={charactersState("second")}
              pointers={step.phase === "second" && step.index !== null
                ? [{ index: step.index, label: "check", color: "purple", position: "above" }]
                : []}
            />
          ) : (
            <p className="py-3 text-center text-xs text-gray-500">(empty)</p>
          )}
        </section>
        <section aria-label="Character frequency map">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">Character frequency map</p>
          {frequencyKeys.length ? (
            <GridTable
              columns={frequencyKeys}
              rows={[{ label: "count", cells: frequencyValues }]}
              stateOf={frequencyState}
              cellSize={40}
            />
          ) : (
            <p className="py-3 text-center text-xs text-gray-500">No characters counted yet.</p>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
