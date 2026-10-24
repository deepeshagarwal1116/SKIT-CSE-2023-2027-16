import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, HASH_BASE, HASH_MODULUS, INITIAL_STATE, rabinKarpSteps } from "./rabinKarpSteps";

const MAX_TEXT_CHARACTERS = 18;
const MAX_PATTERN_CHARACTERS = 8;

export default function RabinKarpVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [text, setText] = useState("abracadabra");
  const [pattern, setPattern] = useState("abra");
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
      const steps = await narration.prepare(rabinKarpSteps(text, pattern));
      setInput({ text: textChars, pattern: patternChars });
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Rabin-Karp steps.");
    }
  };

  const step = visualizer.currentState;
  const textState = (index) => {
    if (step.currentTextIndex === index) return step.phase === "verify" && step.action === "verify-mismatch" ? "swap" : "active";
    if (step.windowStart !== null && index >= step.windowStart && index < step.windowStart + input.pattern.length) {
      if (step.matches.includes(step.windowStart)) return "done";
      return "compare";
    }
    return "default";
  };
  const patternState = (index) => {
    if (step.currentPatternIndex === index) return step.action === "verify-mismatch" ? "swap" : "active";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Rabin–Karp String Matching"
      description={`Find exact, case-sensitive Unicode code-point matches with a polynomial rolling hash (base ${HASH_BASE}, modulus ${HASH_MODULUS}); spaces and punctuation are significant. Verify characters after every hash match. Expected O(n + m) time, worst-case O(nm), O(1) auxiliary space excluding inputs and output.`}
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
          <Stat label="Pattern hash" value={step.patternHash} />
          <Stat label="Window hash" value={step.windowHash} />
          <Stat label="Window start" value={step.windowStart ?? "—"} />
        </>
      }
    >
      <div className="w-full space-y-5">
        <section aria-label="Text">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">Text</p>
          {input.text.length ? (
            <ArrayBoxes
              id="rabin-karp-text"
              values={input.text}
              stateOf={textState}
              pointers={step.windowStart === null
                ? []
                : [{ index: step.windowStart, label: "start", color: "amber", position: "above" }]}
            />
          ) : <p className="py-3 text-center text-xs text-gray-500">(empty text)</p>}
        </section>
        <section aria-label="Pattern">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">Pattern</p>
          {input.pattern.length ? (
            <ArrayBoxes id="rabin-karp-pattern" values={input.pattern} stateOf={patternState} />
          ) : <p className="py-3 text-center text-xs text-gray-500">(empty pattern)</p>}
        </section>
        <section aria-label="Match positions">
          <p className="text-center text-xs text-gray-400">
            {step.result === null
              ? `Verified positions so far: ${step.matches.join(", ") || "none"}`
              : `Match positions (zero-based): ${step.matches.join(", ") || "none"}`}
            {step.collision ? " · hash collision verified and rejected" : ""}
          </p>
        </section>
      </div>
    </VisualizerLayout>
  );
}
