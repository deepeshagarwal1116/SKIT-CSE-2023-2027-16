import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, INITIAL_STATE, palindromeCheckSteps } from "./palindromeCheckSteps";

const MAX_CHARACTERS = 12;

export default function PalindromeCheckVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("racecar");
  const [characters, setCharacters] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");

    const nextCharacters = Array.from(input);
    if (nextCharacters.length > MAX_CHARACTERS) {
      setError(`Use ${MAX_CHARACTERS} Unicode characters or fewer so the array fits in the visualizer.`);
      return;
    }

    try {
      const steps = await narration.prepare(palindromeCheckSteps(input));
      setCharacters(nextCharacters);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate palindrome check steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (index) => {
    if (step.comparison === "mismatch" && (index === step.comparedLeft || index === step.comparedRight)) return "swap";
    if (step.matchedIndices.includes(index)) return "done";
    if (step.line === 4 && step.comparison === "match" && (index === step.comparedLeft || index === step.comparedRight)) return "compare";
    if (index === step.left || index === step.right) return "active";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Palindrome Check"
      description="Compare exact, case-sensitive Unicode characters from both ends. Spaces and punctuation are significant and are never removed."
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
      placeholderText="Enter text exactly as it should be checked, then press Run. Empty text is a palindrome."
      statsSection={
        <>
          <Stat label="Left pointer" value={step.left} />
          <Stat label="Right pointer" value={step.right} />
          <Stat label="Result" value={step.result === null ? "—" : step.result ? "Palindrome" : "Not palindrome"} />
        </>
      }
    >
      {characters.length === 0 ? (
        <p className="text-sm text-gray-400" aria-label="Empty string">The input is empty.</p>
      ) : (
        <ArrayBoxes
          id="palindrome-characters"
          values={characters}
          stateOf={stateOf}
          pointers={[
            { index: step.left, label: "left", color: "amber", position: "above" },
            { index: step.right, label: "right", color: "purple", position: "below" },
          ]}
        />
      )}
    </VisualizerLayout>
  );
}
