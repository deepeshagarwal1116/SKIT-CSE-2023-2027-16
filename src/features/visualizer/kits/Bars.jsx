import React from "react";
import { BAR, POINTER_TEXT, pick } from "./theme";

/**
 * Vertical bars whose height is the value. Use for: every sorting algorithm.
 *
 *   <Bars
 *     values={[5, 2, 9]}
 *     stateOf={(i) => (i === j || i === j + 1 ? "compare" : "default")}
 *     labels={[{ index: j, label: "j", color: "amber" }]}   // shown under the bars
 *   />
 */
export default function Bars({ values, stateOf = () => "default", labels = [], height = 220 }) {
  const max = Math.max(1, ...values.map((v) => Math.abs(v)));
  const labelsAt = (i) => labels.filter((l) => l.index === i);

  return (
    <div className="w-full">
      <div className="flex items-end justify-center gap-2" style={{ height }}>
        {values.map((value, i) => {
          const state = stateOf(i);
          return (
            <div key={i} className="flex w-10 flex-col items-center justify-end gap-1" style={{ height: "100%" }}>
              <span className="font-mono text-xs font-bold text-gray-300">{value}</span>
              <div
                data-kit-state={state}
                className={`w-full rounded-t-md transition-all duration-300 ${pick(BAR, state)}`}
                style={{ height: `${Math.max(4, (Math.abs(value) / max) * 100)}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex justify-center gap-2">
        {values.map((_, i) => (
          <div key={i} className="flex w-10 flex-col items-center">
            <span className="text-[10px] text-gray-500">{i}</span>
            {labelsAt(i).map((l) => (
              <span key={l.label} className={`font-mono text-sm font-bold ${POINTER_TEXT[l.color] ?? POINTER_TEXT.gray}`}>
                ↑{l.label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
