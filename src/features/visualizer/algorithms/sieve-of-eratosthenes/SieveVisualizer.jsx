import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, RunButton, Stat, parseInteger } from "../../kits";
import { CODE, sieveSteps } from "./sieveSteps";

export default function SieveVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 700 });
  const narration = useNarration(visualizer);
  const [input, setInput] = useState("30");
  const [error, setError] = useState("");

  const run = async () => {
    setError("");

    let n;
    try {
      n = parseInteger(input, { min: 0, max: 100, name: "n" });
      const steps = await narration.prepare(sieveSteps(n));
      visualizer.load(steps);
    } catch (e) {
      setError(e.message || "Unable to generate sieve steps.");
    }
  };

  const step = visualizer.currentState;
  const values = step.isPrime?.map((_, value) => value) ?? [];
  const stateOf = (index) => {
    if (index < 2) return "dim";
    if (index === step.currentMultiple) return "swap";
    if (index === step.currentPrime) return step.isPrime[index] ? "active" : "visited";
    if (step.line === 7) return step.isPrime[index] ? "done" : "dim";
    if (!step.isPrime[index]) return "visited";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Sieve of Eratosthenes"
      description="Find all primes up to n by repeatedly crossing out multiples of each prime."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field label="n (0–100)" value={input} onChange={setInput} width="w-24" inputMode="numeric" />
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
      placeholderText="Enter an upper limit from 0 to 100, then press Run."
      statsSection={
        <>
          <Stat label="Current prime" value={step.currentPrime ?? "—"} />
          <Stat label="Current multiple" value={step.currentMultiple ?? "—"} />
          <Stat label="Primes found" value={step.primes?.length ?? "—"} />
        </>
      }
    >
      <ArrayBoxes id="sieve-values" values={values} stateOf={stateOf} />
    </VisualizerLayout>
  );
}
