import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { CallStack, ErrorText, Field, RunButton, Stat, parseInteger } from "../../kits";
import { CODE, towerOfHanoiSteps } from "./towerOfHanoiSteps";

const PEG_NAMES = ["A", "B", "C"];

export default function TowerOfHanoiVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("3");
  const [runData, setRunData] = useState({ n: 0, pegs: { A: [], B: [], C: [] }, moves: [] });
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    let n;
    try {
      n = parseInteger(input, { min: 1, max: 5, name: "disks" });
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.stopPlayback();
    const result = towerOfHanoiSteps(n);
    const prepared = await narration.prepare(result.steps);
    setRunData(result);
    visualizer.load(prepared);
  };

  const step = visualizer.currentState;
  const frames = (step.stack ?? []).map(({ n, source, target }) => ({
    label: `hanoi(${n}, ${source}→${target})`,
  }));
  return (
    <VisualizerLayout
      title="Tower of Hanoi"
      description="Follow the recursive plan, watch the call stack, and move disks between three pegs without placing a larger disk on a smaller one."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Disks (1–5)" value={input} onChange={setInput} width="w-24" inputMode="numeric" />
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
      placeholderText="Choose a disk count, then press Run."
      statsSection={
        <>
          <Stat label="moves" value={step.moves?.length ?? 0} />
          <Stat label="call depth" value={step.stack?.length ?? 0} />
          <Stat label="disks on target" value={`${step.pegs?.C?.length ?? 0}/${runData.n}`} />
        </>
      }
    >
      <div className="w-full space-y-6">
        <div className="grid grid-cols-3 gap-3" aria-label="Tower of Hanoi pegs">
          {PEG_NAMES.map((peg) => {
            const disks = step.pegs?.[peg] ?? [];
            return (
              <div key={peg} className="flex min-w-0 flex-col items-center">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Peg {peg}</p>
                <div className="relative flex h-40 w-full flex-col-reverse items-center justify-start border-b-4 border-gray-600 pb-1">
                  <div className="absolute bottom-0 left-1/2 h-full w-1.5 -translate-x-1/2 rounded-t bg-gray-600" />
                  {disks.map((disk) => (
                    <div
                      key={disk}
                      className="relative z-10 h-5 shrink-0 rounded-md border border-cyan-200/40 bg-cyan-500/80 text-center font-mono text-xs font-bold leading-5 text-white transition-all"
                      style={{ width: `${35 + (disk / Math.max(runData.n, 1)) * 55}%` }}
                      aria-label={`Disk ${disk}`}
                    >
                      {disk}
                    </div>
                  ))}
                </div>
                <span className="mt-2 text-xs text-gray-500">{disks.length} disks</span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col items-center gap-3">
          <CallStack frames={frames} title="Recursive calls" />
          {step.lastMove && (
            <p className="text-center font-mono text-sm text-cyan-200" aria-live="polite">
              Last move: disk {step.lastMove.disk}, {step.lastMove.source} → {step.lastMove.target}
            </p>
          )}
        </div>
      </div>
    </VisualizerLayout>
  );
}
