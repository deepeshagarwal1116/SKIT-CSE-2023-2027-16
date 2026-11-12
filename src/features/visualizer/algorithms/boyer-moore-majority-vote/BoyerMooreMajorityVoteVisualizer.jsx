import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, boyerMooreMajorityVoteSteps, parseBoyerMooreArray } from "./boyerMooreMajorityVoteSteps";

export default function BoyerMooreMajorityVoteVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("2, 2, 1, 1, 1, 2, 2");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parseBoyerMooreArray(input);
      const steps = await narration.prepare(boyerMooreMajorityVoteSteps(values));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Boyer–Moore Majority Vote steps.");
    }
  };

  const step = visualizer.currentState;
  const displayedArray = step.array ?? array;
  const stateOf = (position) => {
    if (position === step.index && position < displayedArray.length) return "active";
    if (step.phase === "verify" && position < step.index && displayedArray[position] === step.candidate) return "done";
    if (position === step.candidateIndex) return "visited";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Boyer–Moore Majority Vote"
      description="Find a value occurring more than half the time by canceling opposing votes, then verify the candidate in a second pass."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Integer array (up to 12)" value={input} onChange={setInput} />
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
      placeholderText="Enter up to 12 whole numbers. The second pass checks whether a strict majority exists."
      statsSection={
        <>
          <Stat label="Pass" value={step.phase === "verify" ? "Verify" : "Candidate vote"} />
          <Stat label="Scan index" value={step.index ?? "—"} />
          <Stat label="Candidate" value={step.candidate ?? "—"} />
          <Stat label="Vote balance" value={step.votes ?? 0} />
          <Stat label="Verified frequency" value={step.phase === "verify" ? step.occurrences : "—"} />
          <Stat
            label="Majority element"
            value={step.result === null ? (step.event === "complete" ? "None" : "—") : step.result}
          />
        </>
      }
    >
      <ArrayBoxes
        id="boyer-moore-majority-vote-array"
        values={displayedArray}
        stateOf={stateOf}
        pointers={[
          { index: step.index, label: step.phase === "verify" ? "verify" : "scan", color: "cyan", position: "above" },
          { index: step.candidateIndex, label: "candidate", color: "amber", position: "below" },
        ]}
      />
    </VisualizerLayout>
  );
}
