import React from "react";
import { SVG_EDGE, SVG_NODE, pick } from "../../kits/theme";

const WIDTH = 960;
const ROW_HEIGHT = 66;
const NODE_HEIGHT = 46;

function makeTree(lo, hi, depth, values, rangeValues, visible, sorted) {
  const id = `${lo}-${hi}`;
  const mid = lo + Math.floor((hi - lo) / 2);
  const left = lo < hi ? makeTree(lo, mid, depth + 1, values, rangeValues, visible, sorted) : null;
  const right = lo < hi ? makeTree(mid + 1, hi, depth + 1, values, rangeValues, visible, sorted) : null;
  const leafWidth = WIDTH / values.length;

  return {
    id,
    lo,
    mid: lo < hi ? mid : null,
    hi,
    depth,
    x: ((lo + hi + 1) / 2) * leafWidth,
    y: 36 + depth * ROW_HEIGHT,
    left,
    right,
    visible: visible.has(id),
    sorted: sorted.has(id),
    values: rangeValues[id] ?? values.slice(lo, hi + 1),
  };
}

function flattenTree(node) {
  if (!node) return [];
  return [node, ...flattenTree(node.left), ...flattenTree(node.right)];
}

export default function MergeSortTree({ values, rangeValues = {}, visibleRanges = [], sortedRanges = [], activeRange, activeLine }) {
  if (!values.length) return null;

  const visible = new Set(visibleRanges);
  const sorted = new Set(sortedRanges);
  const root = makeTree(0, values.length - 1, 0, values, rangeValues, visible, sorted);
  const nodes = flattenTree(root);
  const maxDepth = Math.max(...nodes.map((node) => node.depth));
  const height = 62 + maxDepth * ROW_HEIGHT;
  const isMergeLine = activeLine === 6 || (activeLine >= 8 && activeLine <= 18);
  const isSplitLine = activeLine === 3 || activeLine === 4 || activeLine === 5;

  const nodeState = (node) => {
    if (!node.visible) return "dim";
    if (node.sorted) return "done";
    if (node.id === activeRange) {
      if (isMergeLine) return activeLine === 11 ? "compare" : "active";
      return "active";
    }
    return "default";
  };

  const edgeState = (node, child, side) => {
    if (!node.visible || !child.visible) return "dim";
    if (isMergeLine && node.id === activeRange) return "compare";
    if (isSplitLine && node.id === activeRange && ((activeLine === 4 && side === "left") || (activeLine === 5 && side === "right"))) {
      return "active";
    }
    if (node.sorted && child.sorted) return "done";
    return "default";
  };

  return (
    <div className="w-full" aria-label="Merge Sort recursion tree">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Split top-down · merge bottom-up</p>
        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
          <span><span className="text-cyan-300">●</span> active range</span>
          <span><span className="text-emerald-300">●</span> sorted range</span>
          <span><span className="text-cyan-300">↓</span> split</span>
          <span><span className="text-amber-300">↑</span> merge</span>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="w-full"
        role="img"
        aria-label="Merge Sort recursion tree: ranges split from the root into single values, then merge back into sorted ranges"
      >
        <defs>
          <marker id="merge-sort-split-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" className="fill-cyan-400" />
          </marker>
          <marker id="merge-sort-merge-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" className="fill-amber-400" />
          </marker>
        </defs>
        {nodes.flatMap((node) =>
          [node.left, node.right]
            .filter((child) => child && node.visible && child.visible)
            .map((child) => {
              const side = child === node.left ? "left" : "right";
              const isActiveSplitEdge =
                isSplitLine &&
                node.id === activeRange &&
                ((activeLine === 4 && side === "left") || (activeLine === 5 && side === "right"));
              const isActiveMergeEdge = isMergeLine && node.id === activeRange;
              return (
                <line
                  key={`${node.id}-${child.id}`}
                  x1={isActiveMergeEdge ? child.x : node.x}
                  y1={isActiveMergeEdge ? child.y - NODE_HEIGHT / 2 : node.y + NODE_HEIGHT / 2}
                  x2={isActiveMergeEdge ? node.x : child.x}
                  y2={isActiveMergeEdge ? node.y + NODE_HEIGHT / 2 : child.y - NODE_HEIGHT / 2}
                  strokeWidth="2.5"
                  markerEnd={
                    isActiveSplitEdge
                      ? "url(#merge-sort-split-arrow)"
                      : isActiveMergeEdge
                        ? "url(#merge-sort-merge-arrow)"
                        : undefined
                  }
                  className={`${pick(SVG_EDGE, edgeState(node, child, side))} transition-colors duration-300`}
                />
              );
            }),
        )}
        {nodes.filter((node) => node.visible).map((node) => {
          const state = nodeState(node);
          const colors = pick(SVG_NODE, state);
          const rangeLabel = `[${node.lo}..${node.hi}]`;
          const valuesLabel = node.values.join(" ");
          const spanWidth = ((node.hi - node.lo + 1) / values.length) * WIDTH * 0.88;
          const nodeWidth = Math.min(spanWidth, Math.max(74, valuesLabel.length * 9 + 28));
          const valueFontSize = node.values.length > 7 ? 12 : node.values.length > 4 ? 14 : 16;

          return (
            <g key={node.id} data-kit-state={state}>
              <rect
                x={node.x - nodeWidth / 2}
                y={node.y - NODE_HEIGHT / 2}
                width={nodeWidth}
                height={NODE_HEIGHT}
                rx="9"
                strokeWidth="2"
                className={`${colors.shape} transition-all duration-300`}
              />
              <text x={node.x} y={node.y - 6} textAnchor="middle" className={`fill-current font-mono text-[13px] ${colors.text}`}>
                {rangeLabel}
              </text>
              <text
                x={node.x}
                y={node.y + 13}
                textAnchor="middle"
                style={{ fontSize: valueFontSize }}
                className={`fill-current font-mono font-bold ${colors.text}`}
              >
                {valuesLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
