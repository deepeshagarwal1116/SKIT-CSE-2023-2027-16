import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import LinkedListView from "../../kits/LinkedListView";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { SelectField } from "../../kits";
import { CODES, SLL_CODES, SLL_OPERATIONS, doublyListSteps, floydCycleSteps, mergeListSteps, reverseListSteps, singlyListOperationSteps } from "./linkedListDemoSteps";

const parseNumbers = (text, minCount = 2) => {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length < minCount || parts.length > 6) throw new Error(`Enter ${minCount === 1 ? "1–6" : "2–6"} values.`);
  const values = parts.map(Number);
  if (values.some((value) => !Number.isInteger(value) || value < 0 || value > 99)) {
    throw new Error("Use whole numbers from 0 to 99.");
  }
  return values;
};

function Stat({ label, value }) {
  return <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-4 text-center"><p className="text-xs uppercase tracking-wider text-gray-500">{label}</p><p className="mt-1 font-mono text-2xl font-bold text-gray-200">{value ?? "–"}</p></div>;
}

const TITLES = {
  "singly-linked-list": ["Singly Linked List Operations", "Traverse, insert, and delete nodes by updating next pointers."],
  "reverse-linked-list": ["Reverse a Linked List", "Reverse every next pointer using prev, curr, and next."],
  "merge-two-sorted-lists": ["Merge Two Sorted Lists", "Compare the two heads and link nodes in sorted order."],
  "floyd-cycle-detection": ["Cycle Detection (Floyd)", "Move slow and fast pointers to detect a cycle in constant space."],
  "doubly-linked-list": ["Doubly Linked List", "Explore how each node keeps both next and previous links."],
};

export default function LinkedListTopicVisualizer({ algorithmId }) {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("1, 2, 3, 4, 5");
  const [sllOperation, setSllOperation] = useState("traverse");
  const [insertValue, setInsertValue] = useState("9");
  const [position, setPosition] = useState("2");
  const [deleteValue, setDeleteValue] = useState("3");
  const [secondInput, setSecondInput] = useState("2, 4, 6");
  const [hasCycle, setHasCycle] = useState("true");
  const [values, setValues] = useState([]);
  const [error, setError] = useState("");
  const [modeData, setModeData] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const [title, description] = TITLES[algorithmId];
  const isSinglyList = algorithmId === "singly-linked-list";
  const sllOperationOptions = Object.entries(SLL_OPERATIONS).map(([value, label]) => ({ value, label }));

  const run = async () => {
    setError("");
    try {
      if (isSinglyList) {
        const parts = input.split(/[\s,]+/).filter(Boolean);
        if (parts.length > 6) throw new Error("Enter 0–6 values.");
        const initialValues = parts.map(Number);
        if (initialValues.some((value) => !Number.isInteger(value) || value < 0 || value > 99)) {
          throw new Error("Use whole numbers from 0 to 99.");
        }
        const positionNumber = position.trim() === "" ? Number.NaN : Number(position);
        const rawTarget = sllOperation === "delete-value" ? deleteValue : insertValue;
        const targetValue = rawTarget.trim() === "" ? Number.NaN : Number(rawTarget);
        const steps = singlyListOperationSteps(initialValues, sllOperation, {
          position: positionNumber,
          value: targetValue,
        });
        setValues(steps.at(-1).finalValues);
        setInput(steps.at(-1).finalValues.join(", "));
        setModeData(null);
        visualizer.load(await narration.prepare(steps));
        setRunKey((key) => key + 1);
        return;
      }
      const first = parseNumbers(input, algorithmId === "floyd-cycle-detection" || algorithmId === "reverse-linked-list" ? 1 : 2);
      let steps;
      if (algorithmId === "merge-two-sorted-lists") {
        const second = parseNumbers(secondInput, 2);
        if (first.some((v, i) => i && v < first[i - 1]) || second.some((v, i) => i && v < second[i - 1])) {
          throw new Error("Enter each input list in sorted order.");
        }
        const merged = mergeListSteps(first, second);
        steps = merged.steps;
        setValues(merged.values);
        setModeData({ sourceLengths: [first.length, second.length] });
      } else {
        steps = algorithmId === "reverse-linked-list" ? reverseListSteps(first)
          : algorithmId === "floyd-cycle-detection" ? floydCycleSteps(first, hasCycle === "true")
            : doublyListSteps(first);
        setValues(first);
        setModeData(null);
      }
      visualizer.load(await narration.prepare(steps));
      setRunKey((key) => key + 1);
    } catch (e) {
      setError(e.message);
    }
  };

  const step = visualizer.currentState;
  const next = step.next ?? [];
  const displayValues = isSinglyList ? (step.values ?? values) : values;
  const pointerIndex = (index) => Number.isInteger(index) ? index : undefined;
  const pointers = algorithmId === "floyd-cycle-detection"
    ? [{ index: pointerIndex(step.slow), label: "slow", color: "cyan" }, { index: pointerIndex(step.fast), label: "fast", color: "amber" }]
    : algorithmId === "reverse-linked-list"
      ? [{ index: pointerIndex(step.prev), label: "prev", color: "purple" }, { index: pointerIndex(step.curr), label: "curr", color: "cyan" }, ...(Number.isInteger(step.nextPtr) ? [{ index: step.nextPtr, label: "next", color: "amber" }] : []), ...(Number.isInteger(step.head) ? [{ index: step.head, label: "head", color: "emerald" }] : [])]
    : algorithmId === "merge-two-sorted-lists"
      ? [...(Number.isInteger(step.curr) ? [{ index: step.curr, label: "take", color: "cyan" }] : []), ...(Number.isInteger(step.head) ? [{ index: step.head, label: "head", color: "emerald" }] : [])]
      : isSinglyList
        ? [
          { index: pointerIndex(step.head), label: "head", color: "emerald" },
          ...(Number.isInteger(step.curr) ? [{ index: pointerIndex(step.curr), label: "curr", color: "cyan" }] : []),
          ...(Number.isInteger(step.prev) && step.prev >= -1 ? [{ index: pointerIndex(step.prev), label: "prev", color: "purple" }] : []),
          ...(Number.isInteger(step.nextPtr) ? [{ index: pointerIndex(step.nextPtr), label: "next", color: "amber" }] : []),
        ]
        : [{ index: pointerIndex(step.curr), label: "curr", color: "cyan" }];
  const stateOf = (i) => {
    if (step.slow === i || step.fast === i || step.curr === i) return "active";
    if (isSinglyList && step.head === i) return "done";
    if (isSinglyList && step.prev === i) return "compare";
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
          {isSinglyList && <SelectField label="Operation" value={sllOperation} onChange={setSllOperation} options={sllOperationOptions} />}
          <label className="flex flex-col text-xs text-gray-400">
            {isSinglyList ? "List values, head first (0–6; blank = empty)" : algorithmId === "merge-two-sorted-lists" ? "Sorted list A" : "List values, head first (up to 6)"}
            <input value={input} onChange={(event) => setInput(event.target.value)} className="mt-1 w-64 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200" />
          </label>
          {isSinglyList && sllOperation.startsWith("insert-") && <label className="flex flex-col text-xs text-gray-400">Value to insert<input inputMode="numeric" value={insertValue} onChange={(event) => setInsertValue(event.target.value)} className="mt-1 w-28 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200" /></label>}
          {isSinglyList && (sllOperation === "insert-position" || sllOperation === "delete-position") && <label className="flex flex-col text-xs text-gray-400">Zero-based position<input inputMode="numeric" value={position} onChange={(event) => setPosition(event.target.value)} className="mt-1 w-28 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200" /></label>}
          {isSinglyList && sllOperation === "delete-value" && <label className="flex flex-col text-xs text-gray-400">Value to delete<input inputMode="numeric" value={deleteValue} onChange={(event) => setDeleteValue(event.target.value)} className="mt-1 w-28 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200" /></label>}
          {algorithmId === "merge-two-sorted-lists" && <label className="flex flex-col text-xs text-gray-400">Sorted list B<input value={secondInput} onChange={(event) => setSecondInput(event.target.value)} className="mt-1 w-64 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200" /></label>}
          {algorithmId === "floyd-cycle-detection" && <label className="flex flex-col text-xs text-gray-400">List shape<select value={hasCycle} onChange={(event) => setHasCycle(event.target.value)} className="mt-1 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200"><option value="true">Contains a cycle</option><option value="false">No cycle</option></select></label>}
          <div className="mt-5 flex gap-2">
            <button onClick={run} className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-700">Run</button>
            <button onClick={() => setInput(Array.from({ length: 5 }, () => Math.floor(Math.random() * 30) + 1).join(", "))} className="rounded-xl border border-gray-700 px-3 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-800">Random</button>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-rose-400">{error}</p>}
        </>
      }
      codeContent={isSinglyList ? SLL_CODES[sllOperation] : CODES[algorithmId]}
      activeLine={step.line}
      message={spokenText(step)}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText={isSinglyList ? "Choose an operation, enter list values (or leave blank for an empty list), then press Run." : "Enter list values, then press Run."}
      statsSection={
        <>
          {isSinglyList ? <><Stat label="current node" value={Number.isInteger(step.curr) && step.curr < displayValues.length ? displayValues[step.curr] : "null"} /><Stat label="operation result" value={step.result ?? "–"} /><Stat label="list length" value={step.finalValues?.length ?? displayValues.length} /></>
            : algorithmId === "floyd-cycle-detection" ? <><Stat label="slow" value={Number.isInteger(step.slow) ? values[step.slow] ?? "null" : "–"} /><Stat label="fast" value={Number.isInteger(step.fast) ? values[step.fast] ?? "null" : "–"} /><Stat label="cycle" value={step.result === undefined ? "–" : step.result ? "Yes" : "No"} /></>
            : algorithmId === "reverse-linked-list" ? <><Stat label="prev" value={Number.isInteger(step.prev) && step.prev >= 0 ? values[step.prev] : "null"} /><Stat label="curr" value={Number.isInteger(step.curr) && step.curr < values.length ? values[step.curr] : "null"} /><Stat label="next" value={Number.isInteger(step.nextPtr) && step.nextPtr < values.length ? values[step.nextPtr] : step.nextPtr === values.length ? "null" : "–"} /></>
              : algorithmId === "merge-two-sorted-lists" ? <><Stat label="merged nodes" value={step.order?.length ?? 0} /><Stat label="A / B sizes" value={modeData?.sourceLengths?.join(" / ") ?? "–"} /></>
              : algorithmId === "doubly-linked-list" ? <><Stat label="current" value={Number.isInteger(step.curr) ? values[step.curr] : "–"} /><Stat label="previous" value={Number.isInteger(step.curr) && step.curr > 0 ? values[step.curr - 1] : "null"} /><Stat label="next" value={Number.isInteger(step.curr) && step.curr + 1 < values.length ? values[step.curr + 1] : "null"} /></>
                : <Stat label="visited" value={step.visited?.length ?? 0} />}
        </>
      }
    >
      <LinkedListView key={runKey} values={displayValues} next={next} previous={previous} stateOf={stateOf} edgeStateOf={(i) => (step.linkChangedFrom === i ? "swap" : step.curr === i ? "active" : step.order?.includes(i) || step.visited?.includes(i) ? "visited" : "default")} pointers={pointers} />
    </VisualizerLayout>
  );
}
