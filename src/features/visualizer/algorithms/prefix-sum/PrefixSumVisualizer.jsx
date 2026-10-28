import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, parseInteger, RunButton, Stat } from "../../kits";
import { CODE, parsePrefixSumArray, prefixSumSteps } from "./prefixSumSteps";

export default function PrefixSumVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("2, 4, 1, 7, 3, 6");
  const [leftText, setLeftText] = useState("1");
  const [rightText, setRightText] = useState("4");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const values = parsePrefixSumArray(arrayText);
      const left = parseInteger(leftText, { min: 0, max: values.length - 1, name: "a left index" });
      const right = parseInteger(rightText, { min: left, max: values.length - 1, name: "a right index" });
      const steps = await narration.prepare(prefixSumSteps(values, left, right));
      setArray(values);
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate Prefix Sum steps.");
    }
  };

  const step = visualizer.currentState;
  const arrayState = (index) => {
    if (step.phase === "query") return index >= step.left && index <= step.right ? "done" : "default";
    if (index === step.index && step.event !== "loop" && step.event !== "ready") return "active";
    if (index < step.completedThrough) return "visited";
    return "default";
  };
  const prefixState = (index) => {
    if (step.phase === "query") {
      if (index === step.left || index === step.right + 1) return step.result === null ? "compare" : "done";
      return "visited";
    }
    if (index === step.prefixIndex && step.event !== "ready") return "active";
    if (index <= step.completedThrough) return "visited";
    return "dim";
  };

  return (
    <VisualizerLayout
      title="Prefix Sum"
      description="Build cumulative totals once, then answer an inclusive range-sum query in O(1) time."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Array" value={arrayText} onChange={setArrayText} />
          <Field label="Left index" value={leftText} onChange={setLeftText} width="w-24" inputMode="numeric" />
          <Field label="Right index" value={rightText} onChange={setRightText} width="w-24" inputMode="numeric" />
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
      placeholderText="Enter up to 12 whole numbers and an inclusive left/right index range, then press Run."
      statsSection={
        <>
          <Stat label="Build index" value={step.phase === "query" ? "Complete" : step.index ?? "—"} />
          <Stat label="Prefix sum" value={step.sum ?? "—"} />
          <Stat label="Range" value={step.phase === "query" ? `[${step.left}, ${step.right}]` : "—"} />
          <Stat label="Range sum" value={step.result ?? "—"} />
        </>
      }
    >
      <div className="space-y-8">
        <section>
          <h3 className="text-center text-sm font-semibold text-gray-300">Input array</h3>
          <ArrayBoxes
            id="prefix-sum-input"
            values={array}
            stateOf={arrayState}
            pointers={[
              { index: step.index, label: "i", color: "cyan", position: "above" },
              ...(step.phase === "query"
                ? [
                    { index: step.left, label: "L", color: "amber", position: "above" },
                    { index: step.right, label: "R", color: "purple", position: "below" },
                  ]
                : []),
            ]}
          />
        </section>
        <section>
          <h3 className="text-center text-sm font-semibold text-gray-300">Prefix sums (prefix[0] = 0)</h3>
          {step.prefix ? (
            <ArrayBoxes
              id="prefix-sum-values"
              values={step.prefix.map((value) => value ?? "—")}
              stateOf={prefixState}
              pointers={
                step.phase === "query"
                  ? [
                      { index: step.left, label: "before L", color: "amber", position: "above" },
                      { index: step.right + 1, label: "through R", color: "purple", position: "below" },
                    ]
                  : [{ index: step.prefixIndex, label: "prefix", color: "cyan", position: "above" }]
              }
            />
          ) : (
            <p className="my-12 text-center text-sm text-gray-400">Run the algorithm to build the prefix array.</p>
          )}
        </section>
      </div>
    </VisualizerLayout>
  );
}
