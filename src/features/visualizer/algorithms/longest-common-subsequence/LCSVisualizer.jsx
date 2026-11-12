import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, GridTable, RunButton, Stat } from "../../kits";
import { CODE, lcsSteps } from "./lcsSteps";

const MAX_CHARACTERS = 10;

const displayCharacter = (character) => (character === " " ? "␠" : character);

const INITIAL_STATE = {
  dp: [[0]],
  text1: "",
  text2: "",
  text1Chars: [],
  text2Chars: [],
  phase: "idle",
  i: null,
  j: null,
  char1: null,
  char2: null,
  currentCell: null,
  transition: null,
  sources: [],
  backtrackPath: [],
  collected: [],
  length: null,
  subsequence: null,
  line: 1,
  message: "Enter two strings and run the algorithm.",
  narration: "Enter two strings and run the algorithm.",
  authored: {},
};

export default function LCSVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000, initialState: INITIAL_STATE });
  const narration = useNarration(visualizer);
  const [text1, setText1] = useState("ABCBDAB");
  const [text2, setText2] = useState("BDCABA");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");
    if (Array.from(text1).length > MAX_CHARACTERS || Array.from(text2).length > MAX_CHARACTERS) {
      setError(`Use ${MAX_CHARACTERS} Unicode code points or fewer in each string so the DP table fits.`);
      return;
    }

    try {
      const steps = await narration.prepare(lcsSteps(text1, text2));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate LCS steps.");
    }
  };

  const step = visualizer.currentState;
  const currentCell = step.currentCell;
  const currentPair = step.char1 === null || step.char2 === null
    ? "—"
    : `${JSON.stringify(step.char1)} / ${JSON.stringify(step.char2)}`;
  const cellState = (row, column) => {
    if (currentCell?.i === row && currentCell?.j === column) return "active";
    if (step.phase === "backtrack" && step.backtrackPath.some((cell) => cell.i === row && cell.j === column)) return "visited";
    const source = step.sources.find((cell) => cell.i === row && cell.j === column);
    if (source) return source.selected ? "done" : "compare";
    if (step.phase === "initialize" && step.dp[row]?.[column] !== null) return "done";
    return "default";
  };
  const columns = step.text2Chars.map((character, index) => `${index + 1} · ${displayCharacter(character)}`);
  columns.unshift("0 · ∅");
  const rows = step.dp.map((cells, index) => ({
    label: index === 0 ? "0 · ∅" : `${index} · ${displayCharacter(step.text1Chars[index - 1])}`,
    cells,
  }));
  const phaseLabel = {
    start: "Setup",
    initialize: "Initialize",
    compute: "Fill table",
    backtrack: "Backtracking",
    done: "Complete",
  }[step.phase] ?? "Ready";

  return (
    <VisualizerLayout
      title="Longest Common Subsequence"
      description="Build dp[i][j] for the first i and j Unicode code points, then trace backward to reconstruct an LCS. Matching is exact and case-sensitive; spaces and punctuation count. Time and auxiliary space are O(n × m)."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="Text 1 (up to 10 code points)" value={text1} onChange={setText1} width="w-56" />
          <Field label="Text 2 (up to 10 code points)" value={text2} onChange={setText2} width="w-56" />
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
      placeholderText="Enter two strings (either may be empty), then press Run."
      statsSection={
        <>
          <Stat label="Phase" value={phaseLabel} />
          <Stat label="Current character pair" value={currentPair} />
          <Stat label="LCS length" value={step.length ?? "—"} />
        </>
      }
    >
      <div className="w-full space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <section aria-label="Text 1 characters">
            <p className="text-center text-xs font-semibold text-gray-400">Text 1 characters</p>
            {step.text1Chars.length ? (
              <ArrayBoxes
                id="lcs-text1"
                values={step.text1Chars.map(displayCharacter)}
                stateOf={(index) => step.phase === "compute" && step.i === index + 1 ? "active" : "default"}
              />
            ) : <p className="py-2 text-center text-xs text-gray-500">(empty)</p>}
          </section>
          <section aria-label="Text 2 characters">
            <p className="text-center text-xs font-semibold text-gray-400">Text 2 characters</p>
            {step.text2Chars.length ? (
              <ArrayBoxes
                id="lcs-text2"
                values={step.text2Chars.map(displayCharacter)}
                stateOf={(index) => step.phase === "compute" && step.j === index + 1 ? "active" : "default"}
              />
            ) : <p className="py-2 text-center text-xs text-gray-500">(empty)</p>}
          </section>
        </div>
        <section aria-label="Longest common subsequence dynamic programming table">
          <p className="mb-1 text-center text-xs font-semibold text-gray-400">
            DP table: row prefixes of Text 1 × column prefixes of Text 2
          </p>
          <GridTable columns={columns} rows={rows} stateOf={cellState} cellSize={40} />
        </section>
        {step.phase === "done" && (
          <div className="rounded-xl border border-cyan-800 bg-cyan-950/30 p-3 text-center" aria-live="polite">
            <p className="text-xs font-semibold text-cyan-300">One longest common subsequence</p>
            <p className="mt-1 font-mono text-lg font-bold text-white">
              {step.subsequence === "" ? "(empty)" : JSON.stringify(step.subsequence)}
            </p>
            <p className="text-xs text-gray-400">Length: {step.length}</p>
          </div>
        )}
        <p className="text-center text-xs text-gray-500">
          Complexity: O(n × m) time and O(n × m) auxiliary space for the table, excluding input storage.
        </p>
      </div>
    </VisualizerLayout>
  );
}
