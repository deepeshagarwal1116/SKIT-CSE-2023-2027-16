import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, LinkedListView, RunButton, SelectField, Stat, parseNumbers, randomNumbers } from "../../kits";
import { CODES, doublyListSteps, floydCycleSteps, mergeListSteps, singlyListSteps } from "./linkedListDemoSteps";

const TITLES = {
  "singly-linked-list": ["Singly Linked List Operations", "Traverse nodes by following each next pointer."],
  "merge-two-sorted-lists": ["Merge Two Sorted Lists", "Compare the two heads and link nodes in sorted order."],
  "floyd-cycle-detection": ["Cycle Detection (Floyd)", "Move slow and fast pointers to detect a cycle in constant space."],
  "doubly-linked-list": ["Doubly Linked List", "Explore how each node keeps both next and previous links."],
};

export default function LinkedListTopicVisualizer({ algorithmId }) {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("1, 2, 3, 4, 5");
  const [secondInput, setSecondInput] = useState("2, 4, 6");
  const [hasCycle, setHasCycle] = useState("true");
  const [values, setValues] = useState([]);
  const [error, setError] = useState("");
  const [modeData, setModeData] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [title, description] = TITLES[algorithmId];

  const run = async () => {
    setError("");
    try {
      const first = parseNumbers(input, { min: 0, max: 99, minCount: algorithmId === "floyd-cycle-detection" ? 1 : 2, maxCount: 6 });
      let steps;
      if (algorithmId === "merge-two-sorted-lists") {
        const second = parseNumbers(secondInput, { min: 0, max: 99, minCount: 2, maxCount: 6 });
        if (first.some((v, i) => i && v < first[i - 1]) || second.some((v, i) => i && v < second[i - 1])) {
          throw new Error("Enter each input list in sorted order.");
        }
        const merged = mergeListSteps(first, second);
        steps = merged.steps;
        setValues(merged.values);
        setModeData({ sourceLengths: [first.length, second.length] });
      } else {
        steps = algorithmId === "singly-linked-list" ? singlyListSteps(first)
          : algorithmId === "floyd-cycle-detection" ? floydCycleSteps(first, hasCycle === "true")
            : doublyListSteps(first);
        setValues(first);
        setModeData(null);
      }
      const prepared = await narration.prepare(steps);
      visualizer.load(prepared);
      setRunKey((key) => key + 1);
    } catch (e) {
      setError(e.message);
    }
  };

  const step = visualizer.currentState;
  const next = step.next ?? [];
  const pointerIndex = (index) => Number.isInteger(index) ? index : undefined;
  const pointers = algorithmId === "floyd-cycle-detection"
    ? [{ index: pointerIndex(step.slow), label: "slow", color: "cyan" }, { index: pointerIndex(step.fast), label: "fast", color: "amber" }]
    : algorithmId === "merge-two-sorted-lists"
      ? [...(Number.isInteger(step.curr) ? [{ index: step.curr, label: "take", color: "cyan" }] : []), ...(Number.isInteger(step.head) ? [{ index: step.head, label: "head", color: "emerald" }] : [])]
      : [{ index: pointerIndex(step.curr), label: "curr", color: "cyan" }];
  const stateOf = (i) => {
    if (step.slow === i || step.fast === i || step.curr === i) return "active";
    if (step.head === i) return "done";
    if (step.visited?.includes(i) || step.order?.includes(i)) return "visited";
    return "default";
  };
  const previous = algorithmId === "doubly-linked-list" ? (step.previous ?? []) : undefined;

  return (
    <VisualizerLayout
      title={title}
      description={description}
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label={algorithmId === "merge-two-sorted-lists" ? "Sorted list A" : "List values, head first (up to 6)"} value={input} onChange={setInput} />
          {algorithmId === "merge-two-sorted-lists" && <Field label="Sorted list B" value={secondInput} onChange={setSecondInput} />}
          {algorithmId === "floyd-cycle-detection" && <SelectField label="List shape" value={hasCycle} onChange={setHasCycle} options={[{ value: "true", label: "Contains a cycle" }, { value: "false", label: "No cycle" }]} />}
          <RunButton onRun={run} busy={narration.preparing} onRandom={() => setInput(randomNumbers(5, 1, 30))} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODES[algorithmId]}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter list values, then press Run."
      statsSection={
        <>
          {algorithmId === "floyd-cycle-detection" ? <><Stat label="slow" value={Number.isInteger(step.slow) ? values[step.slow] ?? "null" : "–"} /><Stat label="fast" value={Number.isInteger(step.fast) ? values[step.fast] ?? "null" : "–"} /><Stat label="cycle" value={step.result === undefined ? "–" : step.result ? "Yes" : "No"} /></>
            : algorithmId === "merge-two-sorted-lists" ? <><Stat label="merged nodes" value={step.order?.length ?? 0} /><Stat label="A / B sizes" value={modeData?.sourceLengths?.join(" / ") ?? "–"} /></>
              : algorithmId === "doubly-linked-list" ? <><Stat label="current" value={Number.isInteger(step.curr) ? values[step.curr] : "–"} /><Stat label="previous" value={Number.isInteger(step.curr) && step.curr > 0 ? values[step.curr - 1] : "null"} /><Stat label="next" value={Number.isInteger(step.curr) && step.curr + 1 < values.length ? values[step.curr + 1] : "null"} /></>
                : <Stat label="visited" value={step.visited?.length ?? 0} />}
        </>
      }
    >
      <LinkedListView key={runKey} values={values} next={next} previous={previous} stateOf={stateOf} edgeStateOf={(i) => (step.curr === i ? "active" : step.order?.includes(i) ? "visited" : "default")} pointers={pointers} />
    </VisualizerLayout>
  );
}
