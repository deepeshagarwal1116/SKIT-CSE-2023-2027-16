// One colour language for every visualizer, so a state means the same thing everywhere:
//
//   default  untouched            dim      out of range / ignored
//   active   being looked at      compare  being compared
//   swap     being changed        done     finished / found / sorted
//   visited  already processed    queued   waiting (e.g. in a queue)
//
// Each kit sets data-kit-state on its elements, so light mode can adjust colours in
// src/index.css without touching the kits.

export const STATES = ["default", "dim", "active", "compare", "swap", "done", "visited", "queued"];

/** Boxes and table cells (HTML). */
export const CELL = {
  default: "border-gray-700 bg-gray-950 text-gray-200",
  dim: "border-gray-900 bg-gray-950/40 text-gray-600",
  active: "border-cyan-400 bg-cyan-500/20 text-cyan-200",
  compare: "border-amber-400 bg-amber-500/20 text-amber-200",
  swap: "border-rose-400 bg-rose-500/20 text-rose-200",
  done: "border-emerald-400 bg-emerald-500/20 text-emerald-200",
  visited: "border-violet-400 bg-violet-500/20 text-violet-200",
  queued: "border-amber-400/70 bg-amber-500/10 text-amber-200",
};

/** Bars (HTML). */
export const BAR = {
  default: "bg-blue-500/60",
  dim: "bg-gray-700",
  active: "bg-cyan-400",
  compare: "bg-amber-400",
  swap: "bg-rose-400",
  done: "bg-emerald-400",
  visited: "bg-violet-400",
  queued: "bg-amber-300/70",
};

/** Circles and boxes drawn in SVG (trees, graphs, linked lists). */
export const SVG_NODE = {
  default: { shape: "fill-gray-900 stroke-gray-500", text: "text-gray-200" },
  dim: { shape: "fill-gray-900 stroke-gray-700", text: "text-gray-600" },
  active: { shape: "fill-cyan-500/25 stroke-cyan-400", text: "text-cyan-200" },
  compare: { shape: "fill-amber-500/25 stroke-amber-400", text: "text-amber-200" },
  swap: { shape: "fill-rose-500/25 stroke-rose-400", text: "text-rose-200" },
  done: { shape: "fill-emerald-500/25 stroke-emerald-400", text: "text-emerald-200" },
  visited: { shape: "fill-violet-500/25 stroke-violet-400", text: "text-violet-200" },
  queued: { shape: "fill-amber-500/10 stroke-amber-300", text: "text-amber-200" },
};

/** Lines between SVG nodes. */
export const SVG_EDGE = {
  default: "stroke-gray-600",
  dim: "stroke-gray-800",
  active: "stroke-cyan-400",
  compare: "stroke-amber-400",
  swap: "stroke-rose-400",
  done: "stroke-emerald-400",
  visited: "stroke-violet-400",
  queued: "stroke-amber-300",
};

/** Text colour for pointer labels such as "lo", "mid", "i". */
export const POINTER_TEXT = {
  cyan: "text-cyan-400",
  amber: "text-amber-400",
  purple: "text-purple-400",
  rose: "text-rose-400",
  emerald: "text-emerald-400",
  blue: "text-blue-400",
  gray: "text-gray-400",
};

export const pick = (map, state) => map[state] ?? map.default;
