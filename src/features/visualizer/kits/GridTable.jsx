import React from "react";
import { CELL, pick } from "./theme";

/**
 * A table of cells with optional row and column headers. Use for: dynamic programming
 * tables (1-D or 2-D), matrices, grids for pathfinding.
 *
 *   <GridTable
 *     columns={["0", "1", "2"]}                    // header above each column (optional)
 *     rows={[{ label: "dp", cells: [0, 1, null] }]} // null = empty cell
 *     stateOf={(r, c) => ...}
 *   />
 */
export default function GridTable({ columns, rows, stateOf = () => "default", cellSize = 44 }) {
  const style = { width: cellSize, height: cellSize };

  return (
    <div className="max-w-full overflow-x-auto py-4">
      <table className="mx-auto border-separate" style={{ borderSpacing: 6 }}>
        {columns && (
          <thead>
            <tr>
              {rows.some((r) => r.label !== undefined) && <th />}
              {columns.map((c, i) => (
                <th key={i} className="text-[11px] font-semibold text-gray-500">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.label !== undefined && <th className="pr-2 text-right font-mono text-xs font-semibold text-gray-400">{row.label}</th>}
              {row.cells.map((value, c) => {
                const state = value === null || value === undefined ? "dim" : stateOf(r, c);
                return (
                  <td key={c} className="p-0">
                    <div
                      data-kit-state={state}
                      style={style}
                      className={`flex items-center justify-center rounded-lg border-2 font-mono text-sm font-bold transition-colors duration-300 ${pick(CELL, state)}`}
                    >
                      {value ?? ""}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
