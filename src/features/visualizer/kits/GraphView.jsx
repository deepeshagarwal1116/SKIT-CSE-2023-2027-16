import React from "react";
import { SVG_EDGE, SVG_NODE, pick } from "./theme";

const R = 20;
const SCALE_X = 5; // node x/y are given on a 0–100 grid
const SCALE_Y = 3;

/**
 * Circles joined by edges. Use for: BFS, DFS, topological sort, shortest paths, MST.
 *
 *   <GraphView
 *     nodes={[{ id: "A", x: 10, y: 20 }, ...]}       // x and y on a 0–100 grid
 *     edges={[{ from: "A", to: "B", weight: 4 }]}    // weight is optional
 *     directed={false}
 *     stateOf={(id) => ...}
 *     edgeStateOf={(edge) => ...}
 *     captionOf={(id) => distance[id]}               // small text under a node (optional)
 *   />
 */
export default function GraphView({
  nodes,
  edges,
  directed = false,
  stateOf = () => "default",
  edgeStateOf = () => "default",
  captionOf = () => null,
  nodeStyleOf = () => null,
  edgeStyleOf = () => null,
}) {
  const pos = Object.fromEntries(nodes.map((n) => [n.id, { x: 30 + n.x * SCALE_X, y: 30 + n.y * SCALE_Y }]));

  return (
    <svg viewBox="0 0 560 360" className="w-full max-w-2xl" role="img" aria-label="Graph">
      <defs>
        <marker id="graph-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" className="fill-gray-400" />
        </marker>
      </defs>

      {edges.map((e) => {
        const a = pos[e.from];
        const b = pos[e.to];
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const ux = (b.x - a.x) / len;
        const uy = (b.y - a.y) / len;
        const state = edgeStateOf(e);
        return (
          <g key={`${e.from}-${e.to}`}>
            <line
              x1={a.x + ux * R}
              y1={a.y + uy * R}
              x2={b.x - ux * (R + (directed ? 4 : 0))}
              y2={b.y - uy * (R + (directed ? 4 : 0))}
              strokeWidth={state === "default" ? 2 : 3.5}
              markerEnd={directed ? "url(#graph-arrow)" : undefined}
              className={`${edgeStyleOf(e) ?? pick(SVG_EDGE, state)} transition-all duration-300`}
            />
            {e.weight !== undefined && (
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" className="fill-current text-[12px] font-bold text-gray-400">
                {e.weight}
              </text>
            )}
          </g>
        );
      })}

      {nodes.map((n) => {
        const state = stateOf(n.id);
        const c = pick(SVG_NODE, state);
        const { x, y } = pos[n.id];
        const caption = captionOf(n.id);
        const customStyle = nodeStyleOf(n.id);
        return (
          <g key={n.id} data-kit-state={state}>
            <circle cx={x} cy={y} r={R} strokeWidth="2.5" className={`${customStyle ?? c.shape} transition-all duration-300`} />
            <text x={x} y={y + 5} textAnchor="middle" className={`fill-current text-sm font-bold ${customStyle ? "text-gray-950" : c.text}`}>
              {n.label ?? n.id}
            </text>
            {caption !== null && caption !== undefined && (
              <text x={x} y={y + R + 15} textAnchor="middle" className="fill-current text-[11px] font-semibold text-gray-400">
                {caption}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
