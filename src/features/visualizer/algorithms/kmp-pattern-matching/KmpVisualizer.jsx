import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, kmpSteps } from "./kmpSteps";

const MAX_TEXT_CHARACTERS = 18;
const MAX_PATTERN_CHARACTERS = 8;

export default function KmpVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [text, setText] = useState("ababababca");
  const [pattern, setPattern] = useState("ababac");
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
      const steps = await narration.prepare(kmpSteps(text, pattern));
      setInput({ text: textChars, pattern: patternChars });
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate KMP steps.");
    }
  };

  const step = visualizer.currentState;
  const patternState = (index) => {
    if (step.phase === "lps") {
      if (step.action === "fallback" &&
          (index === step.suffixIndex || index === step.comparedPrefixIndex)) return "swap";
      if ((step.action === "compare" || step.action === "assign") &&
          (index === step.suffixIndex || index === step.comparedPrefixIndex)) return "compare";
      return "default";
    }
    if (step.matches?.some((start) => index >= 0 && index < input.pattern.length &&
        start <= step.comparedTextIndex && start + input.pattern.length > step.comparedTextIndex) &&
        index === step.comparedPatternIndex) return "done";
    if (step.action === "fallback" &&
        (index === step.comparedPatternIndex || index === step.fallbackFrom - 1)) return "swap";
    if (index === step.comparedPatternIndex) {
      return step.action === "compare" ? "active" : "compare";
    }
    return "default";
  };
  const textState = (index) => {
    if (step.matches?.some((start) => index >= start && index < start + input.pattern.length)) return "done";
    if (step.action === "fallback" && step.comparedTextIndex === index) return "swap";
    if (step.comparedTextIndex === index) return step.action === "compare" ? "active" : "compare";
    return "default";
  };

  return (
    <VisualizerLayout
      title="KMP String Matching"
      description="Build the LPS (Longest Proper Prefix which is also a Suffix) array, then search exactly across Unicode code points without rechecking text characters. Empty pattern matches every boundary from 0 through the text length. Expected O(n + m) time and O(m) auxiliary space for LPS, excluding inputs and output."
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
          <Stat label="Phase" value={step.phase === "lps" ? "A · Build LPS" : step.phase === "search" ? "B · Search" : "Complete"} />
          <Stat label="Indices (i, j / len)" value={`${step.i ?? "—"}, ${step.j ?? "—"} / ${step.len ?? "—"}`} />
          <Stat label="Matches (zero-based)" value={step.matches?.join(", ") || "none"} />
        </>
      }
    >
      <div className="w-full space-y-5">
        <section aria-label="LPS construction">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">
            Phase A · Pattern and LPS array
          </p>
          {input.pattern.length ? (
            <>
              <ArrayBoxes
                id="kmp-lps-pattern"
                values={input.pattern}
                stateOf={patternState}
                pointers={[
                  { index: step.len, label: "len", color: "purple", position: "above" },
                  { index: step.i, label: "i", color: "amber", position: "below" },
                ]}
              />
              <p className="mb-1 text-center text-xs font-semibold text-gray-500">LPS values</p>
              <ArrayBoxes
                id="kmp-lps-values"
                values={step.lps ?? []}
                stateOf={(index) => index === step.lpsIndex ? "active" : "default"}
                showIndex={false}
              />
            </>
          ) : <p className="py-3 text-center text-xs text-gray-500">(empty pattern)</p>}
        </section>

        {(step.phase === "search" || step.phase === "done") && (
          <section aria-label="Text search">
            <p className="mb-1 text-center text-xs font-semibold text-gray-400">Phase B · Text search</p>
            <p className="mb-1 text-center text-xs text-gray-500">Text</p>
            {input.text.length ? (
              <ArrayBoxes
                id="kmp-search-text"
                values={input.text}
                stateOf={textState}
                pointers={[{ index: step.i, label: "i", color: "amber", position: "above" }]}
              />
            ) : <p className="py-3 text-center text-xs text-gray-500">(empty text)</p>}
            <p className="mb-1 text-center text-xs text-gray-500">Pattern · pointer j</p>
            {input.pattern.length ? (
              <ArrayBoxes
                id="kmp-search-pattern"
                values={input.pattern}
                stateOf={patternState}
                pointers={[{ index: step.j, label: "j", color: "purple", position: "above" }]}
              />
            ) : <p className="py-3 text-center text-xs text-gray-500">(empty pattern)</p>}
          </section>
        )}

        <section aria-label="Match positions">
          <p className="text-center text-xs text-gray-400">
            {step.result === null
              ? `Matches so far (zero-based): ${step.matches?.join(", ") || "none"}`
              : `All match positions (zero-based): ${step.result.join(", ") || "none"}`}
          </p>
          {step.action === "match-fallback" && (
            <p className="mt-1 text-center text-xs text-cyan-300">
              After a match, j falls back through LPS so overlapping matches remain possible.
            </p>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
