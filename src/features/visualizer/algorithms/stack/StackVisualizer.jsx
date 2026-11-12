import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ErrorText, Field, RunButton, Stat, parseNumbers } from "../../kits";
import {
  STACK_CODE,
  balancedParenthesesSteps,
  infixToPostfixSteps,
  monotonicStackSteps,
  stackOperationsSteps,
  stackUsingQueuesSteps,
} from "./stackSteps";

const CONFIG = {
  "stack-operations": { title: "Stack Operations", description: "Use push, pop, peek, and the empty check while watching the top of a LIFO stack." },
  "balanced-parentheses": { title: "Balanced Parentheses", description: "Scan brackets left to right and use a stack to match each closing bracket." },
  "stack-using-queues": { title: "Stack Using Queues", description: "Simulate last-in-first-out behavior with two first-in-first-out queues." },
  "monotonic-stack": { title: "Next Greater Element", description: "Keep candidate indices in a decreasing stack until a larger value resolves them." },
  "infix-to-postfix": { title: "Infix to Postfix", description: "Convert an infix expression using an operator stack and precedence rules." },
};

const GENERATORS = {
  "stack-operations": (input) => stackOperationsSteps(parseNumbers(input, { min: -99, max: 99, maxCount: 10 })),
  "balanced-parentheses": (input) => balancedParenthesesSteps(input),
  "stack-using-queues": (input) => stackUsingQueuesSteps(parseNumbers(input, { min: -99, max: 99, maxCount: 10 })),
  "monotonic-stack": (input) => monotonicStackSteps(parseNumbers(input, { min: -99, max: 99, maxCount: 10 })),
  "infix-to-postfix": (input) => infixToPostfixSteps(input),
};

const INPUTS = {
  "stack-operations": { label: "Values (comma-separated)", value: "4, 7, 2" },
  "balanced-parentheses": { label: "Bracket expression", value: "{[()]}" },
  "stack-using-queues": { label: "Values (comma-separated)", value: "3, 8, 5" },
  "monotonic-stack": { label: "Numbers (comma-separated)", value: "2, 1, 2, 4, 3" },
  "infix-to-postfix": { label: "Infix expression", value: "A + B * (C - D)" },
};

function CellList({ title, values, topFirst = false }) {
  const cells = topFirst ? values.slice().reverse() : values;
  return (
    <div className="min-w-28">
      <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">{title}</p>
      <div className="flex min-h-14 flex-col items-center justify-end gap-1 rounded-xl border border-dashed border-gray-700 p-2">
        {!cells.length && <span className="text-xs text-gray-600">empty</span>}
        {cells.map((value, i) => (
          <div key={`${i}-${value}`} className="w-full rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2 py-1 text-center font-mono text-sm font-bold text-cyan-200">
            {value}
          </div>
        ))}
      </div>
      {title === "Stack" && values.length > 0 && <p className="mt-1 text-center text-[10px] text-gray-500">top</p>}
    </div>
  );
}

function StackCanvas({ step, algorithmId }) {
  const state = step ?? {};
  if (algorithmId === "stack-using-queues") {
    return (
      <div className="flex w-full flex-wrap items-start justify-center gap-6">
        <CellList title="Main queue (front first)" values={state.queue ?? []} />
        <CellList title="Helper queue" values={state.helper ?? []} />
      </div>
    );
  }
  if (algorithmId === "monotonic-stack") {
    return (
      <div className="flex w-full flex-col items-center gap-5">
        <div className="flex flex-wrap justify-center gap-2">
          {(state.input ?? []).map((value, i) => (
            <span key={i} className={`rounded border px-2 py-1 font-mono text-sm ${i === state.index ? "border-cyan-400 bg-cyan-500/20 text-cyan-200" : "border-gray-700 text-gray-400"}`}>
              {i}: {value}
            </span>
          ))}
        </div>
        <CellList title="Candidate indices (top first)" values={state.stack ?? []} topFirst />
        <div className="flex flex-wrap justify-center gap-2">
          {(state.answer ?? []).map((value, i) => (
            <div key={i} className="rounded-lg border border-gray-700 px-3 py-2 text-center font-mono">
              <span className="block text-[10px] text-gray-500">index {i}</span>
              <span className="text-sm text-cyan-200">{value ?? "?"}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (algorithmId === "infix-to-postfix") {
    return (
      <div className="flex w-full flex-wrap items-start justify-center gap-5">
        <CellList title="Operators" values={state.stack ?? []} topFirst />
        <div className="min-w-32">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">Postfix output</p>
          <div className="flex min-h-14 flex-wrap items-center justify-center gap-1 rounded-xl border border-dashed border-gray-700 p-2">
            {(state.output ?? []).map((token, i) => <span key={i} className="rounded bg-violet-500/10 px-2 py-1 font-mono text-sm text-violet-200">{token}</span>)}
            {!state.output?.length && <span className="text-xs text-gray-600">empty</span>}
          </div>
        </div>
        <div className="min-w-24 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Current token</p>
          <span className="font-mono text-xl font-bold text-cyan-200">{state.current ?? "–"}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="flex w-full flex-col items-center gap-5">
      {algorithmId === "balanced-parentheses" && (
        <div className="flex flex-wrap justify-center gap-1" aria-label="Bracket expression">
          {(state.input ?? []).map((character, i) => (
            <span key={i} className={`rounded border px-2 py-1 font-mono text-lg ${i === state.index ? "border-cyan-400 bg-cyan-500/20 text-cyan-200" : "border-gray-700 text-gray-400"}`}>{character}</span>
          ))}
        </div>
      )}
      <CellList title="Stack" values={state.stack ?? []} topFirst />
      {algorithmId === "balanced-parentheses" && step?.event === "done" && <span className="text-sm font-semibold text-emerald-300">Balanced</span>}
      {algorithmId === "balanced-parentheses" && step?.event === "mismatch" && <span className="text-sm font-semibold text-rose-300">Not balanced</span>}
    </div>
  );
}

export default function StackVisualizer({ algorithmId }) {
  const config = CONFIG[algorithmId];
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState(INPUTS[algorithmId]?.value ?? "");
  const [error, setError] = useState("");
  const run = async () => {
    setError("");
    let result;
    try {
      result = GENERATORS[algorithmId](input);
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.stopPlayback();
    visualizer.load(await narration.prepare(result.steps));
  };
  const step = visualizer.currentState;

  return (
    <VisualizerLayout
      title={config.title}
      description={config.description}
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          {INPUTS[algorithmId] && <Field label={INPUTS[algorithmId].label} value={input} onChange={setInput} width="w-72" />}
          <RunButton onRun={run} busy={narration.preparing} />
          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={STACK_CODE[algorithmId]}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Run the stack algorithm to step through its operations."
      statsSection={
        <>
          <Stat label="stack size" value={step.stack?.length ?? 0} />
          <Stat label="current item" value={step.current ?? "–"} />
          <Stat label={algorithmId === "infix-to-postfix" ? "output tokens" : "step"} value={step.output?.length ?? visualizer.currentStep + 1} />
        </>
      }
    >
      <StackCanvas step={step} algorithmId={algorithmId} />
    </VisualizerLayout>
  );
}
