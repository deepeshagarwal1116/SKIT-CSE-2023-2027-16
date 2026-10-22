import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat, TreeView } from "../../kits";
import { CODE, generateSubsetsSteps } from "./generateSubsetsSteps";

export default function GenerateSubsetsVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("A, B, C");
  const [runData, setRunData] = useState({ nodes: {}, root: null, items: [] });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    const items = input.split(",").map((item) => item.trim());
    let result;
    try {
      result = generateSubsetsSteps(items);
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.stopPlayback();
    const prepared = await narration.prepare(result.steps);
    setRunData(result);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const onPath = new Set((step.path ?? []).map(String));
  const completed = new Set(step.completed ?? []);
  const frames = (step.stack ?? []).map(({ index, chosen }) => ({
    label: `subsets(${index})`,
    parts: [{ name: chosen.length ? `{${chosen.join(",")}}` : "empty", state: "active" }],
  }));

  return (
    <VisualizerLayout
      title="Generate Subsets"
      description="At each item, recursively choose to include it or leave it out. The leaves of the decision tree are all possible subsets."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Items, comma-separated (1–4; labels up to 3 characters)" value={input} onChange={setInput} />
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
      placeholderText="Enter distinct items, then press Run."
      statsSection={
        <>
          <Stat label="current subset" value={step.selected?.length ? step.selected.join(", ") : "∅"} />
          <Stat label="call depth" value={step.stack?.length ?? 0} />
          <Stat label="subsets found" value={`${step.outputs?.length ?? 0}/${2 ** runData.items.length}`} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-4">
        <TreeView
          nodes={step.nodes ?? {}}
          root={runData.root}
          stateOf={(id) => {
            if (String(step.current) === id) return "active";
            if (completed.has(Number(id))) return "done";
            if (onPath.has(id)) return "queued";
            return "default";
          }}
          edgeStateOf={(parent, child) => (onPath.has(String(parent)) && onPath.has(String(child)) ? "active" : "default")}
          badgeOf={(id) => step.nodes?.[id]?.subset ?? null}
        />
        <p className="text-center text-xs text-gray-500">Left branch: include · Right branch: exclude · Leaf badge: subset</p>
        <CallStack frames={frames} title="Recursive calls" />
        <div className="flex max-w-full flex-wrap items-center justify-center gap-2" aria-label="Generated subsets">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Output</span>
          {(step.outputs ?? []).map((subset, i) => (
            <span key={i} className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 font-mono text-xs text-indigo-200">
              {subset.length ? `{${subset.join(", ")}}` : "∅"}
            </span>
          ))}
        </div>
      </div>
    </VisualizerLayout>
  );
}
