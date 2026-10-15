import React from "react";
import { CELL, pick } from "./theme";

/**
 * The call stack of a recursive algorithm, drawn like a real stack: newest call on top.
 * Use for: tree traversals, DFS, recursion, backtracking, divide and conquer.
 *
 *   <CallStack
 *     frames={[                                  // bottom of the stack first
 *       { label: "traverse(50)", parts: [{ name: "left", state: "done" }, { name: "node", state: "active" }] },
 *     ]}
 *   />
 *
 * `parts` is optional: small chips that show how far each call has got (use the shared
 * state names from theme.js: "done", "active", "dim").
 */
export default function CallStack({ frames, title = "Call stack", emptyText = "empty" }) {
  const topFirst = [...frames].reverse();
  return (
    <div className="w-48 shrink-0" aria-label={title}>
      <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">{title}</p>
      <div className="flex min-h-[3rem] flex-col gap-1.5 rounded-xl border border-dashed border-gray-700 p-2">
        {topFirst.length === 0 && <p className="py-2 text-center text-sm text-gray-500">{emptyText}</p>}
        {topFirst.map((frame, i) => (
          <div
            key={frames.length - 1 - i}
            data-kit-state={i === 0 ? "active" : "default"}
            className={`rounded-lg border-2 px-2 py-1.5 transition-all duration-300 ${pick(CELL, i === 0 ? "active" : "default")}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm font-bold">{frame.label}</span>
              {i === 0 && <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">top</span>}
            </div>
            {frame.parts && (
              <div className="mt-1 flex gap-1">
                {frame.parts.map((part) => (
                  <span
                    key={part.name}
                    data-kit-state={part.state}
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${pick(CELL, part.state)}`}
                  >
                    {part.state === "done" ? "✓ " : ""}
                    {part.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
