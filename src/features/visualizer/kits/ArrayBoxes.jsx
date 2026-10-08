import React from "react";
import VisualizerPointer from "../components/VisualizerPointer";
import { CELL, pick } from "./theme";

/**
 * A row of boxes with optional pointer arrows above or below them.
 * Use for: searching, two pointers, sliding window, prefix sums, anything on an array.
 *
 *   <ArrayBoxes
 *     id="bs-array"
 *     values={[1, 3, 5]}
 *     stateOf={(i) => (i === mid ? "active" : "default")}      // see kits/theme.js
 *     pointers={[{ index: mid, label: "mid", color: "cyan", position: "above" }]}
 *   />
 *
 * Pointers on the same box and side are merged ("lo=hi"). An index of null hides a pointer.
 * Keep arrays to about 12 values so they fit on one row.
 */
export default function ArrayBoxes({ id, values, stateOf = () => "default", pointers = [], showIndex = true }) {
  const groups = new Map();
  for (const p of pointers) {
    if (p.index === null || p.index === undefined || p.index < 0 || p.index >= values.length) continue;
    const key = `${p.position ?? "above"}:${p.index}`;
    const g = groups.get(key);
    if (g) g.label += `=${p.label}`;
    else groups.set(key, { ...p, position: p.position ?? "above" });
  }

  return (
    // The vertical margin leaves room for pointers above and below the boxes.
    <div id={id} className="relative my-16 flex flex-wrap justify-center gap-2">
      {values.map((value, i) => {
        const state = stateOf(i);
        return (
          <div
            key={i}
            id={`${id}-element-${i}`}
            data-kit-state={state}
            className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl border-2 font-mono text-sm font-bold transition-colors duration-300 ${pick(CELL, state)}`}
          >
            {value}
            {showIndex && <span className="text-[9px] font-normal text-gray-500">{i}</span>}
          </div>
        );
      })}
      {[...groups.values()].map((p) => (
        <VisualizerPointer
          key={`${p.position}-${p.label}`}
          containerId={id}
          index={p.index}
          color={p.color}
          label={p.label}
          direction={p.position === "below" ? "up" : "down"}
        />
      ))}
    </div>
  );
}
