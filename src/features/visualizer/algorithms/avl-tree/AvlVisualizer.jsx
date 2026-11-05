import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, SelectField, Stat, TreeView, parseInteger, parseNumbers } from "../../kits";
import { CODE, MODES, avlSteps } from "./avlSteps";

// TreeView with a snapshot per step (rotations move nodes) and the balance factor as a badge.
// The examples are picked so that each rotation case shows up at least once.
const EXAMPLES = {
  "rr-rl": { label: "RR and RL: 10, 20, 30, 40, 50, 25", mode: "build", values: "10, 20, 30, 40, 50, 25" },
  "ll-lr": { label: "LL and LR: 50, 40, 30, 10, 20, 5", mode: "build", values: "50, 40, 30, 10, 20, 5" },
  sorted: { label: "Sorted input: 1 to 10", mode: "build", values: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10" },
  delete: { label: "Delete 80 (LL rotation)", mode: "delete", values: "50, 30, 70, 20, 40, 80, 10", key: "80" },
  custom: { label: "My own values" },
};

const signed = (b) => (b === undefined ? null : b > 0 ? `+${b}` : `${b}`);

export default function AvlVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("rr-rl");
  const [input, setInput] = useState(EXAMPLES["rr-rl"].values);
  const [mode, setMode] = useState("build");
  const [key, setKey] = useState("80");
  const [ranMode, setRanMode] = useState("build");
  const [error, setError] = useState("");

  const chooseExample = (id) => {
    setExample(id);
    const e = EXAMPLES[id];
    if (!e.values) return;
    setInput(e.values);
    setMode(e.mode);
    if (e.key) setKey(e.key);
  };
  const edit = (setter) => (value) => {
    setter(value);
    setExample("custom");
  };

  const run = async () => {
    setError("");
    let nums;
    let k;
    try {
      nums = parseNumbers(input, { min: 0, max: 99, maxCount: 10 });
      if (new Set(nums).size !== nums.length) throw new Error("Use different values: this AVL tree has no duplicates.");
      if (mode === "delete") k = parseInteger(key, { min: 0, max: 99, name: "a key" });
    } catch (e) {
      setError(e.message);
      return;
    }
    const { steps } = avlSteps(nums, mode, k);
    const prepared = await narration.prepare(steps);
    setRanMode(mode);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const nodes = step.nodes ?? {};
  const onPath = new Set((step.path ?? []).map(String));

  return (
    <VisualizerLayout
      title="AVL Tree Rotations"
      description="An AVL tree is a binary search tree that rebalances itself. After every insert or delete it checks each node's balance factor and fixes any node that is off by 2 with one or two rotations."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Example" value={example} onChange={chooseExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          <Field label="Values, inserted in this order (up to 10)" value={input} onChange={edit(setInput)} />
          <SelectField label="Operation" value={mode} onChange={edit(setMode)} options={Object.entries(MODES).map(([value, m]) => ({ value, label: m.label }))} />
          {mode === "delete" && <Field label="Key to delete (0–99)" value={key} onChange={edit(setKey)} width="w-24" />}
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
      placeholderText="Pick an example or type your own values, then press Run."
      statsSection={
        <>
          <Stat label="tree height" value={step.height ?? 0} />
          <Stat label="rotations" value={step.rotations ?? 0} />
          <Stat label="last fix" value={step.lastCase ?? "–"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-3">
        <TreeView
          nodes={nodes}
          root={step.root ?? null}
          stateOf={(id) => step.marks?.[id] ?? "default"}
          edgeStateOf={(parent, child) => (onPath.has(String(parent)) && onPath.has(String(child)) ? "active" : "default")}
          badgeOf={(id) => signed(step.bf?.[id])}
        />
        <p className="text-center text-xs text-gray-500">
          The number above each node is its balance factor: left height minus right height. AVL allows −1, 0 and +1.
        </p>
      </div>
    </VisualizerLayout>
  );
}
