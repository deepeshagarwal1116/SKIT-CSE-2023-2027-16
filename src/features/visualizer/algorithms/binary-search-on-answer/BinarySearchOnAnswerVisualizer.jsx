import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat } from "../../kits";
import { CODE, binarySearchOnAnswerSteps, parsePilesInput } from "./binarySearchOnAnswerSteps";

export default function BinarySearchOnAnswerVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [pilesText, setPilesText] = useState("3, 6, 7, 11");
  const [hoursText, setHoursText] = useState("8");
  const [piles, setPiles] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const nums = parsePilesInput(pilesText);
      const hours = Number(hoursText);
      if (hoursText.trim() === "" || !Number.isInteger(hours) || hours <= 0) {
        throw new Error("Enter a positive whole number of hours.");
      }
      const steps = await narration.prepare(binarySearchOnAnswerSteps(nums, hours));
      setPiles(nums);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message);
    }
  };

  const step = visualizer.currentState ?? { lo: 1, hi: 1, mid: null, answer: null, requiredHours: null, line: 1 };
  const pileState = () => (step.answer !== null ? "done" : step.mid !== null ? "active" : "default");

  return (
    <VisualizerLayout
      title="Binary Search on Answer"
      description="Search a monotonic answer range, checking whether each candidate is feasible."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Pile sizes" value={pilesText} onChange={setPilesText} />
          <Field label="Hours" value={hoursText} onChange={setHoursText} width="w-24" inputMode="numeric" />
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
      placeholderText="Enter pile sizes and the available hours, then press Run."
      statsSection={
        <>
          <Stat label="low" value={step.lo} />
          <Stat label="candidate" value={step.mid} />
          <Stat label="high" value={step.hi} />
          <Stat label="hours needed" value={step.requiredHours} />
        </>
      }
    >
      <ArrayBoxes id="answer-piles" values={piles} stateOf={pileState} />
      {piles.length > 0 && step.mid !== null && (
        <ArrayBoxes
          id="answer-required"
          values={piles.map((pile) => Math.ceil(pile / step.mid))}
          stateOf={() => "compare"}
          pointers={[]}
        />
      )}
    </VisualizerLayout>
  );
}
