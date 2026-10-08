import React from "react";
import { POINTER_TEXT, SVG_EDGE, SVG_NODE, pick } from "./theme";

const GAP = 96; // distance between node centres
const W = 52;
const H = 38;
const TOP = 30;

/**
 * Nodes in a row with their `next` arrows. Use for: linked lists, and stacks/queues drawn
 * as linked lists.
 *
 *   <LinkedListView
 *     values={[1, 2, 3]}
 *     next={[1, 2, 3]}          // index of the next node; -1 = null on the left, values.length = null on the right
 *     stateOf={(i) => ...}
 *     pointers={[{ index: curr, label: "curr", color: "cyan" }]}   // -1 / values.length point at the null boxes
 *   />
 *
 * Nodes keep their positions; only the arrows change, so a reversal is easy to follow.
 * Arrows to the right are drawn above the centre line and arrows to the left below it.
 */
export default function LinkedListView({ values, next, previous, stateOf = () => "default", pointers = [], edgeStateOf = () => "default" }) {
  const n = values.length;
  const x = (slot) => (slot + 1) * GAP + 20; // slot -1 is the left null box, n the right one
  const width = x(n) + GAP / 2 + 10;
  const cy = TOP + H / 2;
  const usedSlots = new Set([...next, ...(previous ?? []), ...pointers.map((p) => p.index)]);

  const halfWidth = (slot) => (slot === -1 || slot === n ? 20 : W / 2);
  const arrow = (from, to, key, state) => {
    if (to === from) return null;
    const right = to > from;
    const y = cy + (right ? -7 : 7);
    const x1 = x(from) + (right ? W / 2 : -W / 2);
    const x2 = x(to) + (right ? -halfWidth(to) - 4 : halfWidth(to) + 4);
    return (
      <line key={key} x1={x1} y1={y} x2={x2} y2={y} strokeWidth="2.5" markerEnd="url(#ll-arrow)" className={`${pick(SVG_EDGE, state)} transition-all duration-300`} />
    );
  };

  const nullBox = (slot) =>
    usedSlots.has(slot) && (
      <g key={`null-${slot}`}>
        <rect x={x(slot) - 20} y={TOP + 6} width="40" height={H - 12} rx="6" className="fill-transparent stroke-gray-700" strokeDasharray="4 3" />
        <text x={x(slot)} y={cy + 4} textAnchor="middle" className="fill-current text-gray-500 text-[11px] font-mono">
          null
        </text>
      </g>
    );

  const labelsAt = (slot) => pointers.filter((p) => p.index === slot);

  return (
    <svg viewBox={`0 0 ${width} 130`} className="w-full max-w-3xl" role="img" aria-label="Linked list">
      <defs>
        <marker id="ll-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-gray-400" />
        </marker>
      </defs>

      {nullBox(-1)}
      {nullBox(n)}
      {previous?.map((to, i) => to >= 0 && arrow(i, to, `p-${i}`, edgeStateOf(i)))}
      {next.map((to, i) => arrow(i, to, `e-${i}`, edgeStateOf(i)))}

      {values.map((value, i) => {
        const state = stateOf(i);
        const c = pick(SVG_NODE, state);
        return (
          <g key={i} data-kit-state={state}>
            <rect x={x(i) - W / 2} y={TOP} width={W} height={H} rx="9" strokeWidth="2" className={`${c.shape} transition-all duration-300`} />
            <text x={x(i)} y={cy + 5} textAnchor="middle" className={`fill-current font-mono text-sm font-bold ${c.text}`}>
              {value}
            </text>
          </g>
        );
      })}

      {[-1, ...values.map((_, i) => i), n].map((slot) =>
        labelsAt(slot).map((p, k) => (
          <text
            key={`${slot}-${p.label}`}
            x={x(slot)}
            y={TOP + H + 22 + k * 16}
            textAnchor="middle"
            className={`fill-current font-mono text-[13px] font-bold ${POINTER_TEXT[p.color] ?? POINTER_TEXT.gray}`}
          >
            ↑{p.label}
          </text>
        ))
      )}
    </svg>
  );
}
