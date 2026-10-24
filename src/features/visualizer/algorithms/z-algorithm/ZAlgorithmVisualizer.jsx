import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, zAlgorithmSteps } from "./zAlgorithmSteps";

const MAX_TEXT_CHARACTERS = 18;
const MAX_PATTERN_CHARACTERS = 8;

export default function ZAlgorithmVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [text, setText] = useState("ababcababc");
  const [pattern, setPattern] = useState("ababc");
  const [input, setInput] = useState({ text: [], pattern: [] });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    const textChars = Array.from(text);
    const patternChars = Array.from(pattern);
    if (textChars.length > MAX_TEXT_CHARACTERS || patternChars.length > MAX_PATTERN_CHARACTERS) {
      setError(`Use at most ${MAX_TEXT_CHARACTERS} text and ${MAX_PATTERN_CHARACTERS} pattern Unicode code points so they fit in the visualizer.`);
      return;
    }

    try {
      const steps = await narration.prepare(zAlgorithmSteps(text, pattern));
      setInput({ text: textChars, pattern: patternChars });
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Z-Algorithm steps.");
    }
  };

  const step = visualizer.currentState;
  const textStart = input.pattern.length + (step.separator?.length ?? 1);
  const combinedDisplay = (step.combined ?? []).map((character, index) =>
    index >= input.pattern.length && index < textStart ? "SEP" : character);
  const combinedState = (index) => {
    if (step.matches?.some((position) =>
      index >= textStart + position && index < textStart + position + input.pattern.length)) return "done";
    if (index === step.comparedPrefixIndex || index === step.comparedCombinedIndex) {
      return step.action === "stop-mismatch" ? "swap" : "compare";
    }
    if (index === step.index) return "active";
    if (index === step.left || index === step.right) return "compare";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Z-Algorithm String Matching"
      description="Build Z values for S = pattern + a collision-safe separator + text, using the [L, R] Z-box to reuse prior matches. Z[0] is 0. Empty pattern matches every text boundary from 0 through n. Expected O(n + m) time and O(n + m) auxiliary space for the combined sequence and Z array, excluding returned output."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Text" value={text} onChange={setText} width="w-64" />
          <Field label="Pattern" value={pattern} onChange={setPattern} width="w-40" />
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
      placeholderText="Enter a text and pattern exactly as they should be matched, then press Run."
      statsSection={
        <>
          <Stat label="Current index i" value={step.index ?? "—"} />
          <Stat label="Z-box [L, R]" value={step.phase === "setup" ? "—" : `[${step.left}, ${step.right}]`} />
          <Stat label="Matches (zero-based)" value={step.matches?.join(", ") || "none"} />
        </>
      }
    >
      <div className="w-full space-y-4">
        <section aria-label="Combined pattern separator and text">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">
            Combined sequence S = pattern + separator + text
          </p>
          {combinedDisplay.length ? (
            <ArrayBoxes
              id="z-algorithm-combined"
              values={combinedDisplay}
              stateOf={combinedState}
              pointers={[
                { index: step.index, label: "i", color: "amber", position: "above" },
                { index: step.left, label: "L", color: "purple", position: "below" },
                { index: step.right, label: "R", color: "cyan", position: "below" },
                { index: step.comparedPrefixIndex, label: "prefix", color: "green", position: "above" },
                { index: step.comparedCombinedIndex, label: "compare", color: "red", position: "below" },
              ]}
            />
          ) : <p className="py-3 text-center text-xs text-gray-500">(empty sequence)</p>}
        </section>
        <section aria-label="Z array">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">Z array (Z[0] = 0)</p>
          <ArrayBoxes
            id="z-algorithm-values"
            values={step.z ?? []}
            stateOf={(index) => index === step.index ? "active" : "default"}
            showIndex
          />
        </section>
        <section aria-label="Match positions">
          <p className="text-center text-xs text-gray-400">
            {step.result === null
              ? `Matches so far (zero-based): ${step.matches?.join(", ") || "none"}`
              : `All match positions (zero-based): ${step.result.join(", ") || "none"}`}
          </p>
          {step.action === "reuse" && (
            <p className="mt-1 text-center text-xs text-cyan-300">
              The Z-box reuses a previously computed Z value, capped at its right boundary.
            </p>
          )}
          {step.action === "match" && (
            <p className="mt-1 text-center text-xs text-cyan-300">
              Separate text positions are scanned in order, so overlapping matches are retained.
            </p>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
