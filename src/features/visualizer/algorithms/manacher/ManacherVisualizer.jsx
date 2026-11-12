import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, manacherSteps } from "./manacherSteps";

const MAX_CHARACTERS = 12;

export default function ManacherVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("babad");
  const [characters, setCharacters] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    const nextCharacters = Array.from(input);
    if (nextCharacters.length > MAX_CHARACTERS) {
      setError(`Use ${MAX_CHARACTERS} Unicode code points or fewer so the transformed sequence fits in the visualizer.`);
      return;
    }

    try {
      const steps = await narration.prepare(manacherSteps(input));
      setCharacters(nextCharacters);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Manacher steps.");
    }
  };

  const step = visualizer.currentState;
  const originalState = (index) => {
    if (step.result && index >= step.result.startIndex && index <= step.result.endIndex) return "done";
    const radius = step.index === null ? null : step.radii[step.index];
    const candidateStart = radius === null ? null : Math.floor((step.index - radius) / 2);
    const candidateEnd = candidateStart === null ? null : candidateStart + radius - 1;
    if (candidateStart !== null && index >= candidateStart && index <= candidateEnd) return "compare";
    return "default";
  };
  const transformedState = (index) => {
    if (step.index === index) return "active";
    if (index === step.mirror) return "compare";
    if (index === step.comparedLeft || index === step.comparedRight) {
      return step.action === "compare-mismatch" ? "swap" : "compare";
    }
    if (step.result && index >= step.bestCenter - step.bestRadius &&
        index <= step.bestCenter + step.bestRadius) return "done";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Manacher's Algorithm"
      description="Find the longest exact, case-sensitive palindromic substring in O(n) time and O(n) auxiliary space. Separators unify odd/even centers; mirrored radii reduce repeated comparisons. Equal-length answers choose the earliest start. For empty input the result is an empty substring at start 0, end -1."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Text (exact characters)" value={input} onChange={setInput} width="w-64" />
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
      placeholderText="Enter text exactly as it should be analyzed, then press Run."
      statsSection={
        <>
          <Stat label="Center / right boundary" value={`${step.center ?? "—"} / ${step.right ?? "—"}`} />
          <Stat label="Index / mirror" value={`${step.index ?? "—"} / ${step.mirror ?? "—"}`} />
          <Stat label="Best radius" value={step.bestRadius ?? "—"} />
        </>
      }
    >
      <div className="w-full space-y-4">
        <section aria-label="Original string">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">Original string</p>
          {characters.length ? (
            <ArrayBoxes
              id="manacher-original"
              values={characters}
              stateOf={originalState}
            />
          ) : <p className="py-3 text-center text-xs text-gray-500">(empty string)</p>}
        </section>
        <section aria-label="Transformed string and palindrome radii">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">
            Transformed string · START guard · SEP separator · END guard
          </p>
          {step.transformed?.length ? (
            <>
              <ArrayBoxes
                id="manacher-transformed"
                values={step.transformed}
                stateOf={transformedState}
                pointers={[
                  { index: step.index, label: "i", color: "amber", position: "above" },
                  { index: step.mirror, label: "mirror", color: "purple", position: "below" },
                  { index: step.center, label: "center", color: "cyan", position: "above" },
                  { index: step.right, label: "right", color: "green", position: "below" },
                  { index: step.comparedLeft, label: "left", color: "red", position: "above" },
                  { index: step.comparedRight, label: "right compare", color: "red", position: "below" },
                ]}
              />
              <p className="mb-1 text-center text-xs font-semibold text-gray-500">Palindrome radii</p>
              <ArrayBoxes
                id="manacher-radii"
                values={step.radii}
                stateOf={(index) => index === step.index ? "active" : "default"}
                showIndex={false}
              />
            </>
          ) : <p className="py-3 text-center text-xs text-gray-500">(no transformed values)</p>}
        </section>
        <section aria-label="Longest palindromic substring">
          {step.result ? (
            <p className="text-center text-sm text-cyan-200">
              Longest palindrome: <span className="font-mono font-bold">{JSON.stringify(step.result.substring)}</span>
              {" "}· original indices {step.result.startIndex} through {step.result.endIndex}
              {" "}· earliest start wins ties
            </p>
          ) : (
            <p className="text-center text-xs text-gray-400">
              Best so far: {JSON.stringify(characters.slice(step.bestStart, step.bestEnd + 1).join(""))}
              {" "}· indices {step.bestStart} through {step.bestEnd}
            </p>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
