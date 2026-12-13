import React, { useState } from "react";
import VisualizerLayout from "../../components/VisualizerLayout";
import { useVisualizer } from "../../engine/useVisualizer";
import { spokenText, useNarration } from "../../narration/useNarration";
import NarrationControls from "../../narration/NarrationControls";
import { ArrayBoxes, ErrorText, Field, GraphView, RunButton, SelectField, Stat } from "../../kits";
import { CODE, forestLayout, parseOps, unionFindSteps } from "./unionFindSteps";

const EXAMPLES = {
  basic: {
    label: "Build and merge components",
    n: "8",
    ops: "union 0 1, union 2 3, union 0 2, union 4 5, union 6 7, union 4 6, union 0 4, find 7",
  },
  compress: {
    label: "Find with path compression",
    n: "6",
    ops: "union 0 1, union 2 3, union 0 2, union 4 5, union 0 4, find 5, find 3",
  },
  size: { label: "Union by size", n: "6", ops: "union 0 1, union 2 3, union 0 2, union 4 5, union 0 4" },
  makeSet: { label: "Add elements with MakeSet", n: "4", ops: "union 0 1, makeSet 4, union 2 4, find 4" },
  same: { label: "Repeated union changes nothing", n: "5", ops: "union 0 1, union 1 2, union 0 2, find 2" },
  custom: { label: "My own operations", n: "6", ops: "" },
};

const EDUCATION = [
  {
    title: "Problem statement",
    body: "Maintain a collection of non-overlapping sets while elements are added and sets are merged. Answer whether two elements belong to the same set without rescanning every connection.",
  },
  {
    title: "What is Disjoint Set Union?",
    body: "Disjoint Set Union (DSU), also called Union-Find, stores each set as a rooted tree. parent[x] points one step toward the representative. A root is the unique element whose parent is itself; all elements that reach it belong to the same set.",
  },
  {
    title: "MakeSet, Find, and Union",
    body: "MakeSet(x) creates a new singleton with parent[x] = x, rank[x] = 0, and size[x] = 1. Find(x) follows parent pointers to the representative. Union(a,b) finds both roots and links them only when the roots differ; every successful union decreases the component count by one.",
  },
  {
    title: "Path compression",
    body: "During Find, first follow the entire path to the root. Then redirect each visited non-root node directly to that root. The traversal and the resulting parent updates appear as separate playback steps; compression never changes the represented sets.",
  },
  {
    title: "Union by rank",
    body: "Attach the root with smaller rank below the one with larger rank. If both root ranks are equal, choose one root and increment its rank by one. Rank is a height bound accumulated by the linking process, not the current component size.",
  },
  {
    title: "Union by size and rank vs size",
    body: "Union by size attaches the smaller component below the larger and adds its size to the surviving root. Rank estimates tree height; size counts elements. They are different heuristics, so a DSU uses either root metric to decide the attachment. Non-root rank/size slots are historical; only root entries are used.",
  },
  {
    title: "Complete dry run",
    body: "Start with {0}, {1}, {2}, {3}. Union(0,1) links 1 under 0 and raises rank[0] to 1. Union(2,3) links 3 under 2 and raises rank[2] to 1. Union(0,2) joins equal-rank roots, links 2 under 0, raises rank[0] to 2, and leaves 3 → 2 → 0. Find(3) returns 0 and compresses 3 → 0. The final components are {0,1,2,3}.",
  },
  {
    title: "Pseudocode",
    body: "makeSet(x): parent[x] = x; rank[x] = 0; size[x] = 1. find(x): if parent[x] != x, parent[x] = find(parent[x]); return parent[x]. union(a,b): ra = find(a); rb = find(b); if ra == rb return; attach by rank or size; update root metadata; components--.",
  },
  {
    title: "Complexity",
    body: "With path compression and union by rank or size, m operations on n elements take O(m α(n)) amortized time, with O(n) storage. α(n), the inverse Ackermann function, grows so slowly that it is at most a tiny single-digit value for any practical input. Without the balancing heuristics, a Find can take O(n).",
  },
  {
    title: "Applications",
    body: "Use DSU for cycle detection in undirected graphs, Kruskal's Minimum Spanning Tree, maintaining connected components, network connectivity, and insertion-only (monotonic) dynamic connectivity.",
  },
  {
    title: "Common interview mistakes",
    body: "Compare roots, not direct parents; decrement component count only when two distinct roots are joined; increment rank only on an equal-rank merge; update size only at the surviving root; and remember that a Find may mutate parent pointers when compression is enabled.",
  },
  {
    title: "Limitations",
    body: "Standard DSU efficiently supports additions and merges, not arbitrary deletions or splitting a component. Removing one edge may split a component in a way that cannot be repaired from just the parent forest; use a different or fully dynamic connectivity structure when deletions are required.",
  },
];

export default function UnionFindVisualizer() {
  const visualizer = useVisualizer({ defaultSpeed: 1000 });
  const narration = useNarration(visualizer);
  const [example, setExample] = useState("basic");
  const [n, setN] = useState(EXAMPLES.basic.n);
  const [ops, setOps] = useState(EXAMPLES.basic.ops);
  const [strategy, setStrategy] = useState("rank");
  const [pathCompression, setPathCompression] = useState(true);
  const [operation, setOperation] = useState("union");
  const [first, setFirst] = useState("0");
  const [second, setSecond] = useState("1");
  const [error, setError] = useState("");

  const chooseExample = (id) => {
    setExample(id);
    setN(EXAMPLES[id].n);
    setOps(EXAMPLES[id].ops);
    if (id === "size") setStrategy("size");
  };
  const editOps = (value) => {
    setOps(value);
    setExample("custom");
  };
  const appendOperation = () => {
    const text = operation === "union"
      ? `union ${first} ${second}`
      : `${operation === "makeSet" ? "makeSet" : "find"} ${first}`;
    setOps((current) => [current.trim(), text].filter(Boolean).join(", "));
    setExample("custom");
    setError("");
  };
  const run = async () => {
    setError("");
    try {
      const parsed = parseOps(ops, Number(n));
      const steps = unionFindSteps(Number(n), parsed, { strategy, pathCompression });
      visualizer.load(await narration.prepare(steps));
    } catch (e) {
      setError(e.message);
    }
  };

  const step = visualizer.currentState;
  const parent = step.parent ?? [];
  const rank = step.rank ?? [];
  const size = step.size ?? [];
  const representatives = step.representatives ?? [];
  const pos = forestLayout(parent);
  const nodes = parent.map((_, i) => ({ id: String(i), ...pos[i] }));
  const edges = parent.flatMap((p, i) => (p === i ? [] : [{ from: String(i), to: String(p) }]));
  const walk = step.walk ?? [];
  const onWalk = (a, b) => walk.some((id, index) => index > 0 && String(walk[index - 1]) === a && String(id) === b);
  const stateOf = (i) => step.marks?.[i] ?? (parent[i] === i ? "queued" : "default");

  return (
    <>
      <VisualizerLayout
        title="Union-Find (Disjoint Set)"
        description="Build and explore a disjoint-set forest. Watch Find traverse and compress paths, then compare union by rank and union by size."
        isLoaded={visualizer.isLoaded}
        inputSection={
          <>
            <SelectField label="Predefined sequence" value={example} onChange={chooseExample} options={Object.entries(EXAMPLES).map(([value, item]) => ({ value, label: item.label }))} />
            <SelectField label="Initial elements" value={n} onChange={(value) => { setN(value); setExample("custom"); }} options={Array.from({ length: 12 }, (_, i) => String(i + 1)).map((value) => ({ value, label: `0 to ${Number(value) - 1}` }))} />
            <SelectField label="Union heuristic" value={strategy} onChange={setStrategy} options={[{ value: "rank", label: "Union by Rank" }, { value: "size", label: "Union by Size" }]} />
            <label className="flex items-center gap-2 self-end pb-2 text-xs text-gray-300">
              <input type="checkbox" checked={pathCompression} onChange={(event) => setPathCompression(event.target.checked)} className="accent-cyan-500" />
              Path compression
            </label>
            <div className="flex flex-wrap items-end gap-2">
              <SelectField label="Add operation" value={operation} onChange={setOperation} options={[
                { value: "makeSet", label: "MakeSet" },
                { value: "find", label: "Find" },
                { value: "union", label: "Union" },
              ]} />
              <Field label={operation === "union" ? "Element a" : "Element"} value={first} onChange={setFirst} width="w-24" inputMode="numeric" />
              {operation === "union" && <Field label="Element b" value={second} onChange={setSecond} width="w-24" inputMode="numeric" />}
              <button type="button" onClick={appendOperation} className="mb-0.5 rounded-xl border border-gray-700 px-3 py-2 text-sm font-semibold text-gray-200 hover:bg-gray-800">
                Add operation
              </button>
            </div>
            <Field label="Sequence (max 30; makeSet adds the next element)" value={ops} onChange={editOps} width="w-96" />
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
        placeholderText="Choose an example or build a sequence, then run it. The initial elements are singleton sets."
        statsSection={
          <>
            <Stat label="connected components" value={step.componentCount ?? "–"} />
            <Stat label="elements" value={parent.length || "–"} />
            <Stat label={`root ${strategy}`} value={parent.length ? Math.max(...(strategy === "rank" ? rank : size).filter((value, i) => parent[i] === i), 0) : "–"} />
          </>
        }
      >
        <div className="flex w-full flex-col items-center gap-4">
          <p className="text-center text-xs text-gray-500">Arrows point from child to parent. Root nodes are representatives; captions show each element's representative.</p>
          <GraphView
            nodes={nodes}
            edges={edges}
            directed
            stateOf={(id) => stateOf(Number(id))}
            edgeStateOf={(edge) => (onWalk(edge.from, edge.to) ? "active" : step.changed?.includes(Number(edge.from)) ? "swap" : "default")}
            captionOf={(id) => {
              const element = Number(id);
              const root = parent[element] === element;
              return root ? `root · rank ${rank[element]} · size ${size[element]}` : `rep ${representatives[element]}`;
            }}
          />
          <div className="flex w-full flex-col items-center">
            <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Parent pointers</h3>
            <ArrayBoxes id="uf-parent" values={parent} stateOf={stateOf} />
          </div>
          <div className="grid w-full gap-3 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col items-center">
              <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Rank (root metadata)</h3>
              <ArrayBoxes id="uf-rank" values={rank} stateOf={stateOf} />
            </div>
            <div className="flex min-w-0 flex-col items-center">
              <h3 className="text-center text-xs font-semibold uppercase tracking-wide text-gray-400">Size (root metadata)</h3>
              <ArrayBoxes id="uf-size" values={size} stateOf={stateOf} />
            </div>
          </div>
          <p className="text-center text-xs text-gray-500">Representatives by element: [{representatives.join(", ")}] · root size/rank values are authoritative; non-root metadata is not consulted.</p>
          {step.groups && (
            <p className="text-center text-sm font-semibold text-emerald-300" aria-live="polite">
              {step.componentCount} component{step.componentCount === 1 ? "" : "s"}: {step.groups.map((group) => `{${group.join(", ")}}`).join(" ")}
            </p>
          )}
        </div>
      </VisualizerLayout>
      <section aria-label="Disjoint Set Union learning guide" className="mx-auto mb-12 mt-8 grid max-w-7xl gap-4 px-4 sm:grid-cols-2">
        {EDUCATION.map(({ title, body }) => (
          <article key={title} className="rounded-2xl border border-gray-800 bg-gray-900/40 p-5">
            <h2 className="text-base font-bold text-cyan-300">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-300">{body}</p>
          </article>
        ))}
      </section>
    </>
  );
}
