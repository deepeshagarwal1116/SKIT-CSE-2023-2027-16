export const SVG_NODE = {
  default: { shape: "fill-gray-900 stroke-gray-600", text: "text-gray-200" },
  active: { shape: "fill-cyan-950 stroke-cyan-400", text: "text-cyan-200" },
  visited: { shape: "fill-violet-950 stroke-violet-500", text: "text-violet-200" },
  done: { shape: "fill-emerald-950 stroke-emerald-400", text: "text-emerald-200" },
};

export const SVG_EDGE = {
  default: "stroke-gray-500",
  active: "stroke-cyan-400",
  visited: "stroke-violet-400",
  done: "stroke-emerald-400",
};

export const POINTER_TEXT = {
  cyan: "text-cyan-300",
  amber: "text-amber-300",
  purple: "text-purple-300",
  emerald: "text-emerald-300",
  gray: "text-gray-400",
};

export const pick = (palette, state) => palette[state] ?? palette.default;
