import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, Stat, TreeView } from "../../kits";
import { CELL } from "../../kits/theme";
import { CODE, serializeSteps, deserializeSteps } from "./binaryTreeSerializationSteps";

const INITIAL_STATE = {
  phase: "idle",
  mode: "serialize",
  current: null,
  currentToken: null,
  queue: [],
  parentQueue: [],
  output: [],
  serialized: "",
  tokens: [],
  nodes: {},
  root: null,
  result: "",
  line: 1,
  message: "Enter a tree or serialized input, choose a phase, and press Run.",
  narration: "Enter a tree or serialized input, choose a phase, and press Run.",
  authored: {},
};

export default function BinaryTreeSerializationVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 850, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [mode, setMode] = useState("serialize");
  const [treeInput, setTreeInput] = useState("1,2,3,null,null,4,5");
  const [serializedInput, setSerializedInput] = useState("1,2,3,null,null,4,5");
  const [tree, setTree] = useState({ nodes: {}, root: null });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    try {
      const result = mode === "serialize"
        ? serializeSteps(treeInput)
        : deserializeSteps(serializedInput);
      const prepared = await narration.prepare(result.steps);
      setTree({ nodes: result.nodes, root: result.root });
      visualizer.load(prepared);
    } catch (e) {
      setError(e.message || "Unable to generate serialization steps.");
    }
  };

  const step = visualizer.currentState;
  const stateOf = (id) => {
    if (step.current === id || step.child === id) return "active";
    if (step.processed?.includes(id)) return "visited";
    return "default";
  };
  const queue = mode === "serialize" ? (step.queue ?? []) : (step.parentQueue ?? []);

  return (
    <VisualizerLayout
      title="Serialize & Deserialize Binary Tree"
      description="Use level-order BFS with null markers to encode a tree, then reconstruct the same structure by consuming tokens and attaching children through a parent queue."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <div className="flex flex-wrap gap-2" aria-label="Serialization phase">
            {["serialize", "deserialize"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                className={`rounded-lg border px-3 py-2 text-sm capitalize ${mode === option ? "border-cyan-500 bg-cyan-950/50 text-cyan-200" : "border-gray-700 bg-gray-950 text-gray-300"}`}
              >
                {option}
              </button>
            ))}
          </div>
          {mode === "serialize" ? (
            <Field label="Level-order tree (use null for missing children)" value={treeInput} onChange={setTreeInput} width="w-[30rem]" />
          ) : (
            <Field label="Serialized BFS input (use null for missing children)" value={serializedInput} onChange={setSerializedInput} width="w-[30rem]" />
          )}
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
      placeholderText="Choose serialize or deserialize, enter input, then press Run."
      statsSection={
        <>
          <Stat label="Phase" value={step.mode ?? mode} />
          <Stat label="Current" value={step.current === null ? (step.currentToken === null ? "—" : step.tokens?.[step.currentToken] ?? "—") : tree.nodes[step.current]?.value ?? "—"} />
          <Stat label="Queue length" value={queue.length} />
          <Stat label="Tokens / output" value={mode === "serialize" ? (step.output?.length ?? 0) : (step.tokens?.length ?? 0)} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <div className="flex w-full flex-wrap items-start justify-center gap-5">
          <TreeView nodes={tree.nodes} root={tree.root} stateOf={stateOf} />
          <section className="min-w-52 rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label={mode === "serialize" ? "BFS queue" : "Parent queue"}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
              {mode === "serialize" ? "BFS queue (front → back)" : "Parent queue (front → back)"}
            </h3>
            <div className="flex min-h-8 flex-wrap gap-2">
              {queue.length ? queue.map((item, index) => (
                <span key={item.id} className={`rounded border px-2 py-1 font-mono text-xs ${index === 0 ? CELL.active : CELL.queued}`}>
                  {item.value ?? tree.nodes[item.id]?.value ?? item.id}
                </span>
              )) : <span className="text-sm text-gray-500">Empty</span>}
            </div>
          </section>
        </div>

        {mode === "serialize" ? (
          <section className="w-full rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label="Serialized output">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Progressive serialized output</h3>
            <div className="flex min-h-10 flex-wrap items-center justify-center gap-2 font-mono">
              {(step.output ?? []).length ? step.output.map((token, index) => (
                <span key={`${token}-${index}`} className={`rounded border px-2 py-1 ${token === "null" ? "border-amber-700 bg-amber-950/40 text-amber-300" : CELL.done}`}>
                  {token}
                </span>
              )) : <span className="text-sm text-gray-500">No output yet</span>}
            </div>
          </section>
        ) : (
          <section className="w-full rounded-xl border border-gray-800 bg-gray-950/50 p-3" aria-label="Serialized input">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Serialized input tokens</h3>
            <div className="flex min-h-10 flex-wrap items-center justify-center gap-2 font-mono">
              {(step.tokens ?? []).map((token, index) => (
                <span
                  key={`${token}-${index}`}
                  className={`rounded border px-2 py-1 ${index === step.currentToken ? "border-cyan-400 bg-cyan-950/60 text-cyan-100" : token === "null" ? "border-amber-700 bg-amber-950/40 text-amber-300" : "border-gray-700 bg-gray-900 text-gray-300"}`}
                >
                  {token}
                </span>
              ))}
            </div>
          </section>
        )}

        {step.phase?.endsWith("done") && (
          <section className="w-full rounded-xl border border-emerald-800 bg-emerald-950/30 p-3 text-center" aria-live="polite">
            <h3 className="text-xs font-semibold uppercase text-emerald-300">
              {mode === "serialize" ? "Final serialized representation" : "Final reconstructed tree"}
            </h3>
            <p className="mt-2 font-mono text-lg font-bold text-emerald-100">{step.result}</p>
          </section>
        )}
        <p className="text-center text-xs text-gray-500">
          Serialize and deserialize both process n nodes in O(n) time and O(n) space. BFS queues and the reconstructed tree/output require linear storage.
        </p>
      </div>
    </VisualizerLayout>
  );
}