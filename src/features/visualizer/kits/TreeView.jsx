import React from "react";
import { SVG_EDGE, SVG_NODE, pick } from "./theme";
import { layoutTree } from "./treeLayout";

const R = 19;

/**
 * A binary tree. Use for: tree traversals, BST operations, heaps, recursion trees.
 *
 *   <TreeView nodes={nodes} root={rootId} stateOf={(id) => ...} badgeOf={(id) => visitOrder[id]} />
 *
 * `badgeOf` puts a small number or text above a node (e.g. the order it was visited in).
 */
export default function TreeView({ nodes, root, stateOf = () => "default", edgeStateOf = () => "default", badgeOf = () => null }) {
  if (root === null || root === undefined) return <p className="text-sm text-gray-500">Empty tree</p>;
  const { positions, width, height } = layoutTree(nodes, root);
  const ids = Object.keys(positions);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: width * 1.4, maxHeight: 360 }} role="img" aria-label="Binary tree">
      {ids.flatMap((id) =>
        ["left", "right"]
          .filter((side) => nodes[id][side] !== null && nodes[id][side] !== undefined)
          .map((side) => {
            const child = nodes[id][side];
            return (
              <line
                key={`${id}-${child}`}
                x1={positions[id].x}
                y1={positions[id].y}
                x2={positions[child].x}
                y2={positions[child].y}
                strokeWidth="2"
                className={`${pick(SVG_EDGE, edgeStateOf(id, child))} transition-colors duration-300`}
              />
            );
          })
      )}
      {ids.map((id) => {
        const state = stateOf(id);
        const c = pick(SVG_NODE, state);
        const { x, y } = positions[id];
        const badge = badgeOf(id);
        return (
          <g key={id} data-kit-state={state}>
            <circle cx={x} cy={y} r={R} strokeWidth="2" className={`${c.shape} transition-all duration-300`} />
            <text x={x} y={y + 5} textAnchor="middle" className={`fill-current font-mono text-sm font-bold ${c.text}`}>
              {nodes[id].value}
            </text>
            {badge !== null && badge !== undefined && (
              <text x={x + R} y={y - R + 2} textAnchor="middle" className="fill-current text-[10px] font-bold text-violet-300">
                {badge}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
