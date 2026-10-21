import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, Stat, TreeView, parseInteger, parseNumbers } from "../../kits";
import { CODE, lcaSteps } from "./lcaSteps";

// TreeView kit: two keys are marked p and q, and the walk down stops where their paths split.
export default function LcaVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("50, 30, 70, 20, 40, 60, 80");
  const [p, setP] = useState("20");
  const [q, setQ] = useState("40");
  const [tree, setTree] = useState({ nodes: {}, root: null, pId: null, qId: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let result;
    try {
      const nums = parseNumbers(input, { min: 0, max: 99, maxCount: 10 });
      if (new Set(nums).size !== nums.length) throw new Error("Use different values: this binary search tree has no duplicates.");
      const pk = parseInteger(p, { min: 0, max: 99, name: "p" });
      const qk = parseInteger(q, { min: 0, max: 99, name: "q" });
      if (!nums.includes(pk) || !nums.includes(qk)) throw new Error("p and q must both be values from the tree.");
      result = lcaSteps(nums, pk, qk);
    } catch (e) {
      setError(e.message);
      return;
    }
    const prepared = await narration.prepare(result.steps);
    setTree({ nodes: result.nodes, root: result.root, pId: result.pId, qId: result.qId });
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const onPath = new Set((step.path ?? []).map(String));
  const stateOf = (id) => step.marks?.[id] ?? "default";
  const badgeOf = (id) => {
    const labels = [id === tree.pId && "p", id === tree.qId && "q"].filter(Boolean);
    return labels.length ? labels.join(" = ") : null;
  };

  return (
    <VisualizerLayout
      title="Lowest Common Ancestor"
      description="Find the deepest node that has both p and q below it. In a binary search tree, the first node where p and q fall on different sides is the answer."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Values inserted into a BST (up to 10)" value={input} onChange={setInput} />
          <Field label="p" value={p} onChange={setP} width="w-20" />
          <Field label="q" value={q} onChange={setQ} width="w-20" />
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
      placeholderText="Enter some values and two of them as p and q, then press Run."
      statsSection={
        <>
          <Stat label="looking at" value={step.current !== null && step.current !== undefined ? tree.nodes[step.current]?.value : "–"} />
          <Stat label="nodes visited" value={step.path?.length ?? 0} />
          <Stat label="p and q" value={`${p} & ${q}`} />
        </>
      }
    >
      <TreeView
        nodes={tree.nodes}
        root={tree.root}
        stateOf={stateOf}
        badgeOf={badgeOf}
        edgeStateOf={(parent, child) => (onPath.has(String(parent)) && onPath.has(String(child)) ? "active" : "default")}
      />
    </VisualizerLayout>
  );
}
