import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import {
  ArrayBoxes,
  ErrorText,
  Field,
  RunButton,
  Stat,
} from "../../kits";
import {
  CODE,
  minStackSteps,
  parseOperationsInput,
} from "./minStackSteps";

export default function MinStackVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 900 });
  const narration = useNarration(visualizer);

  const [operationsText, setOperationsText] = useState(
    "push(5), push(3), push(7), push(2), getMin(), pop(), getMin()",
  );

  const [operations, setOperations] = useState([]);
  const [error, setError] = useState("");

  const run = async () => {
    setError("");

    let parsedOperations;

    try {
      parsedOperations = parseOperationsInput(operationsText);
    } catch (e) {
      setError(e.message);
      return;
    }

    const steps = await narration.prepare(
      minStackSteps(parsedOperations),
    );

    setOperations(parsedOperations);
    visualizer.load(steps);
  };

  const step = visualizer.currentState;

  const stack = step.stack ?? [];
  const minStack = step.minStack ?? [];

  const topIndex = step.topIndex ?? -1;
  const minIndex = step.minIndex ?? -1;

  const stateOfStack = (index) => {
    if (index === step.highlightedTop) return "active";
    if (index === topIndex) return "active";
    return "default";
  };

  const stateOfMinStack = (index) => {
    if (index === step.highlightedMin) return "active";
    if (index === minIndex) return "done";
    return "default";
  };

  return (
    <VisualizerLayout
      title="Min Stack"
      description="Support push, pop, top, and getMin in O(1) using an auxiliary minimum stack."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <Field
            label="Operations"
            value={operationsText}
            onChange={setOperationsText}
          />

          <RunButton
            onRun={run}
            busy={narration.preparing}
          />

          <ErrorText>{error}</ErrorText>
        </>
      }
      codeContent={CODE}
      activeLine={step.line}
      message={spokenText(step)}
      explanationDetail={step.message}
      explanationActions={
        <NarrationControls narration={narration} />
      }
      explanationNotice={narration.notice}
      visualizerState={visualizer}
      placeholderText="Enter operations such as push(5), push(3), getMin(), pop()."
      statsSection={
        <>
          <Stat
            label="Top"
            value={step.top ?? "—"}
          />

          <Stat
            label="Minimum"
            value={step.minimum ?? "—"}
          />

          <Stat
            label="Stack Size"
            value={stack.length}
          />

          <Stat
            label="Operations"
            value={operations.length}
          />
        </>
      }
    >
      <div className="space-y-8">
        <div>
          <div className="mb-2 text-center text-sm font-semibold text-gray-500">
            Main Stack
          </div>

          <ArrayBoxes
            id="min-stack-main"
            values={stack}
            stateOf={stateOfStack}
            pointers={[
              {
                index: topIndex >= 0 ? topIndex : null,
                label: "top",
                color: "cyan",
                position: "above",
              },
            ]}
          />
        </div>

        <div>
          <div className="mb-2 text-center text-sm font-semibold text-gray-500">
            Minimum Stack
          </div>

          <ArrayBoxes
            id="min-stack-min"
            values={minStack}
            stateOf={stateOfMinStack}
            pointers={[
              {
                index: minIndex >= 0 ? minIndex : null,
                label: "min",
                color: "purple",
                position: "above",
              },
            ]}
          />
        </div>
      </div>
    </VisualizerLayout>
  );
}