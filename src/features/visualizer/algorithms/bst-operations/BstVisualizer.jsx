import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseInteger, parseNumbers } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, MODES, bstSteps } from "./bstSteps";

// Example of the TreeView kit when the tree itself changes: each step carries its own snapshot.
const DEFAULT_KEY = { search: "60", insert: "65", delete: "50" };

export default function BstVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("50, 30, 70, 20, 40, 60, 80");
  const [mode, setMode] = useState("search");
  const [key, setKey] = useState(DEFAULT_KEY.search);
  const [ranMode, setRanMode] = useState("search");
  const [error, setError] = useState("");

  const chooseMode = (m) => {
    setMode(m);
    setKey(DEFAULT_KEY[m]);
  };

  const run = async () => {
    setError("");
    let nums;
    let k;
    try {
      nums = parseNumbers(input, { min: 0, max: 99, maxCount: 10 });
      if (new Set(nums).size !== nums.length) throw new Error("Use different values: this binary search tree has no duplicates.");
      k = parseInteger(key, { min: 0, max: 99, name: "a key" });
    } catch (e) {
      setError(e.message);
      return;
    }
    const { steps } = bstSteps(nums, mode, k);
    const prepared = await narration.prepare(steps);
    setRanMode(mode);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const nodes = step.nodes ?? {};
  const onPath = new Set((step.path ?? []).map(String));
  const stateOf = (id) => step.marks?.[id] ?? "default";

  return (
    <VisualizerLayout
      title="BST Insert, Search & Delete"
      description="A binary search tree keeps smaller keys on the left and larger keys on the right. Watch how each operation uses that rule."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Values inserted into a BST (up to 10)" value={input} onChange={setInput} />
          <SelectField label="Operation" value={mode} onChange={chooseMode} options={Object.entries(MODES).map(([value, m]) => ({ value, label: m.label }))} />
          <Field label="Key (0–99)" value={key} onChange={setKey} width="w-24" />
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE[ranMode]}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter some values, choose an operation and a key, then press Run."
      statsSection={
        <>
          <Stat label="looking at" value={step.current !== null && step.current !== undefined ? nodes[step.current]?.value : "–"} />
          <Stat label="comparisons" value={step.path?.length ?? 0} />
          <Stat label="nodes" value={Object.keys(nodes).length} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-4">
        <TreeView
          nodes={nodes}
          root={step.root ?? null}
          stateOf={stateOf}
          edgeStateOf={(parent, child) => (onPath.has(String(parent)) && onPath.has(String(child)) ? "active" : "default")}
        />
        <div className="flex flex-wrap items-center justify-center gap-2" aria-label="In-order">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">In-order (always sorted)</span>
          {(step.inorder ?? []).map((value) => (
            <span key={value} data-kit-state="done" className={`rounded-lg border-2 px-2.5 py-1 font-mono text-sm font-bold ${CELL.done}`}>
              {value}
            </span>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
