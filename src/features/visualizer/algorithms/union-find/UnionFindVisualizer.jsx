import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, forestLayout, parseOps, unionFindSteps } from "./unionFindSteps";

// The parent forest drawn with GraphView (positions recomputed every step: roots on top,
// arrows from child to parent), plus the parent[] and rank[] arrays underneath.
const EXAMPLES = {
  basic: { label: "Build two sets, then join them", n: "8", ops: "union 0 1, union 2 3, union 0 2, union 4 5, union 6 7, union 4 6, union 0 4, find 7" },
  compress: { label: "Path compression on a find", n: "6", ops: "union 0 1, union 2 3, union 0 2, union 4 5, union 0 4, find 5, find 3" },
  same: { label: "Union inside one set does nothing", n: "5", ops: "union 0 1, union 1 2, union 0 2, find 2" },
  custom: { label: "My own operations" },
};

export default function UnionFindVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("basic");
  const [n, setN] = useState(EXAMPLES.basic.n);
  const [ops, setOps] = useState(EXAMPLES.basic.ops);
  const [error, setError] = useState("");

  const chooseExample = (id) => {
    setExample(id);
    const e = EXAMPLES[id];
    if (!e.ops) return;
    setN(e.n);
    setOps(e.ops);
  };
  const edit = (setter) => (value) => {
    setter(value);
    setExample("custom");
  };

  const run = async () => {
    setError("");
    let parsed;
    try {
      parsed = parseOps(ops, Number(n));
    } catch (e) {
      setError(e.message);
      return;
    }
    visualizer.load(await narration.prepare(unionFindSteps(Number(n), parsed)));
  };

  const step = visualizer.currentState;
  const parent = step.parent ?? [];
  const rank = step.rank ?? [];
  const pos = forestLayout(parent);
  const nodes = parent.map((_, i) => ({ id: String(i), ...pos[i] }));
  const edges = parent.flatMap((p, i) => (p === i ? [] : [{ from: String(i), to: String(p) }]));
  const walk = step.walk ?? [];
  const onWalk = (a, b) => walk.some((id, k) => k > 0 && String(walk[k - 1]) === a && String(id) === b);
  const stateOf = (i) => step.marks?.[i] ?? (parent[i] === i ? "queued" : "default");
  const sets = parent.filter((p, i) => p === i).length;

  return (
    <VisualizerLayout
      title="Union-Find (Disjoint Set)"
      description="Keep track of which elements are connected. Each set is a tree; find follows parent arrows to the root, and union joins two roots. Union by rank and path compression make both almost O(1)."
      isLoaded={visualizer.isLoaded}
      inputSection={
        <>
          <SelectField label="Example" value={example} onChange={chooseExample} options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))} />
          <SelectField label="Elements" value={n} onChange={edit(setN)} options={["4", "5", "6", "7", "8"].map((v) => ({ value: v, label: `0 to ${Number(v) - 1}` }))} />
          <Field label="Operations (union a b, find x; up to 10)" value={ops} onChange={edit(setOps)} width="w-96" />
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
      placeholderText="Pick an example or type your own operations, then press Run."
      statsSection={
        <>
          <Stat label="sets" value={parent.length ? sets : "–"} />
          <Stat label="tallest rank" value={rank.length ? Math.max(...rank) : "–"} />
        </>
      }
    >
      <div className="flex w-full flex-col items-center gap-4">
        <p className="text-center text-xs text-gray-500">Arrows point from each element to its parent. Roots (amber outline) stand for their whole set.</p>
        <GraphView
          nodes={nodes}
          edges={edges}
          directed
          stateOf={(id) => stateOf(Number(id))}
          edgeStateOf={(e) => (onWalk(e.from, e.to) ? "active" : "default")}
          captionOf={(id) => (parent[Number(id)] === Number(id) ? `rank ${rank[Number(id)]}` : null)}
        />
        <div className="flex w-full flex-col items-center">
          <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">parent[ ]</h3>
          <ArrayBoxes id="uf-parent" values={parent} stateOf={stateOf} />
        </div>
      </div>
    </VisualizerLayout>
  );
}
