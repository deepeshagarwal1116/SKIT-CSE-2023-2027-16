import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, OPERATIONS, trieOperationSteps } from "./trieSteps";

const OPERATION_OPTIONS = Object.entries(OPERATIONS).map(([value, label]) => ({ value, label }));
const EMPTY_GRAPH = {
  nodes: [{ id: "root", label: "R", x: 50, y: 0, terminal: false }],
  edges: [],
};

export default function TrieVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [operation, setOperation] = useState("insert");
  const [input, setInput] = useState("cat");
  const [words, setWords] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const { steps, words: nextWords } = trieOperationSteps(words, operation, input);
      const prepared = await narration.prepare(steps);
      setWords(nextWords);
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate Trie operation steps.");
    }
  };

  const step = visualizer.currentState;
  const graph = step.graph ?? EMPTY_GRAPH;
  const path = new Set(step.path ?? []);
  const stateOf = (id) => {
    if (id === step.current) return "active";
    if (step.checking && id === `${step.current}/${step.checking}`) return "compare";
    if (path.has(id)) return "visited";
    return "default";
  };
  const edgeStateOf = (edge) => {
    if (edge.from === step.current && edge.weight === step.checking) return "compare";
    if (path.has(edge.from) && path.has(edge.to)) return "active";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Trie (Prefix Tree)"
      description="Insert, search, prefix-match, and delete words while following one character edge at a time."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Operation" value={operation} onChange={setOperation} options={OPERATION_OPTIONS} />
          <Field
            label={operation === "prefix" ? "Prefix (empty matches all)" : "Word"}
            value={input}
            onChange={setInput}
            width="w-40"
            maxLength={8}
            autoComplete="off"
          />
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
      placeholderText="Choose an operation and enter a lowercase word (a-z, up to 8 characters), then press Run."
      statsSection={
        <>
          <Stat label="Current node" value={graph.nodes.find((node) => node.id === step.current)?.label ?? "—"} />
          <Stat label="Traversed path" value={step.path?.length > 1 ? step.path.slice(1).map((id) => id.split("/").at(-1)).join("") : "—"} />
          <Stat label="Operation result" value={step.result ?? "—"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-3">
        <GraphView
          nodes={graph.nodes}
          edges={graph.edges}
          directed
          stateOf={stateOf}
          edgeStateOf={edgeStateOf}
          captionOf={(id) => (graph.nodes.find((node) => node.id === id)?.terminal ? "*" : null)}
        />
        <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Matching words">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Matches</span>
          {(step.matchedWords ?? []).length
            ? step.matchedWords.map((word) => (
              <span key={word} data-kit-state="done" className={`rounded-lg border-2 px-2.5 py-1 font-mono text-sm font-bold ${CELL.done}`}>
                {word}
              </span>
            ))
            : <span className="font-mono text-sm text-gray-500">—</span>}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Stored words">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Stored words</span>
          {(step.words ?? []).length
            ? step.words.map((word) => (
              <span key={word} data-kit-state="queued" className={`rounded-lg border-2 px-2.5 py-1 font-mono text-sm font-bold ${CELL.queued}`}>
                {word}
              </span>
            ))
            : <span className="font-mono text-sm text-gray-500">—</span>}
        </div>
      </div>
    </VisualizerLayout>
  );
}
