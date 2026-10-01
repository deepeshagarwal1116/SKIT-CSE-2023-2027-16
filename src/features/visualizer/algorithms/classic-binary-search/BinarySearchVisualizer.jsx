import React, { useState } from "react";
import { Loader2, Play } from "lucide-react";
import VisualizerLayout from "../../components/VisualizerLayout";
import VisualizerPointer from "../../components/VisualizerPointer";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CODE, binarySearchSteps, parseArrayInput } from "./binarySearchSteps";

const CONTAINER_ID = "bs-array";

// Reference implementation for visualizers: inputs + Run, a pure step generator, the
// shared VisualizerLayout (code panel, controls, explanation, stats) and narration
// (explanations read aloud, optionally translated into Indian languages). Copy this folder to
// add a new algorithm, then register it in ../../registry.js.
export default function BinarySearchVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);
  const [arrayText, setArrayText] = useState("1, 3, 5, 7, 9, 11, 13, 15, 17");
  const [targetText, setTargetText] = useState("13");
  const [array, setArray] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let nums, target;
    try {
      nums = parseArrayInput(arrayText);
      target = Number(targetText);
      if (targetText.trim() === "" || !Number.isFinite(target)) throw new Error("Enter a number to search for.");
    } catch (e) {
      setError(e.message);
      return;
    }
    const steps = await narration.prepare(binarySearchSteps(nums, target));
    setArray(nums);
    visualizer.load(steps);
  };

  const step = visualizer.currentState;
  const inRange = (i) => i >= step.lo && i <= step.hi;

  const inputSection = (
    <>
      <label className="flex flex-col text-xs text-gray-400">
        Sorted array
        <input
          value={arrayText}
          onChange={(e) => setArrayText(e.target.value)}
          className="mt-1 w-64 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200 outline-none focus:border-cyan-500"
        />
      </label>
      <label className="flex flex-col text-xs text-gray-400">
        Target
        <input
          value={targetText}
          onChange={(e) => setTargetText(e.target.value)}
          inputMode="numeric"
          className="mt-1 w-24 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200 outline-none focus:border-cyan-500"
        />
      </label>
      <button
        onClick={run}
        disabled={narration.preparing}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-700 cursor-pointer disabled:cursor-progress disabled:opacity-70"
      >
        {narration.preparing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} Run
      </button>
      {error && (
        <p role="alert" className="mt-5 text-sm text-rose-400">
          {error}
        </p>
      )}
    </>
  );

  const stat = (label, value) => (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-4 text-center">
      <p className="text-xs uppercase tracking-wider text-gray-500">{label}</p>
      <p className="mt-1 font-mono text-2xl font-bold text-gray-200">{value ?? "–"}</p>
    </div>
  );

  return (
    <VisualizerLayout
      title="Binary Search"
      description="Repeatedly halve a sorted range until the target is found or the range is empty."
      isLoaded={visualizer.isLoaded}
      inputSection={inputSection}
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={<NarrationControls narration={narration} />}
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter a sorted array and a target, then press Run."
      statsSection={
        <>
          {stat("lo", step.lo)}
          {stat("mid", step.mid)}
          {stat("hi", step.hi)}
        </>
      }
    >
      {/* Margin leaves room for the pointers drawn above (mid) and below (lo, hi) the cells. */}
      <div id={CONTAINER_ID} className="relative my-16 flex flex-wrap justify-center gap-2">
        {array.map((value, i) => {
          let style = "border-gray-700 bg-gray-950 text-gray-200";
          if (!inRange(i)) style = "border-gray-900 bg-gray-950/40 text-gray-600";
          if (i === step.mid) style = "border-cyan-400 bg-cyan-500/20 text-cyan-200";
          if (i === step.found) style = "border-emerald-400 bg-emerald-500/20 text-emerald-200";
          return (
            <div
              key={i}
              id={`${CONTAINER_ID}-element-${i}`}
              className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl border-2 font-mono text-sm font-bold transition-colors duration-300 ${style}`}
            >
              {value}
              <span className="text-[9px] font-normal text-gray-500">{i}</span>
            </div>
          );
        })}
        <VisualizerPointer containerId={CONTAINER_ID} index={step.mid ?? null} color="cyan" label="mid" />
        {step.lo === step.hi ? (
          <VisualizerPointer containerId={CONTAINER_ID} index={inRange(step.lo) ? step.lo : null} color="amber" label="lo=hi" direction="up" />
        ) : (
          <>
            <VisualizerPointer containerId={CONTAINER_ID} index={step.lo < array.length ? step.lo : null} color="amber" label="lo" direction="up" />
            <VisualizerPointer containerId={CONTAINER_ID} index={step.hi >= 0 ? step.hi : null} color="purple" label="hi" direction="up" />
          </>
        )}
      </div>
    </VisualizerLayout>
  );
}
