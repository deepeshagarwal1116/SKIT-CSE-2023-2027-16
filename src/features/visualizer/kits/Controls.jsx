import React from "react";
import { Loader2, Play, Shuffle } from "lucide-react";

// Small building blocks for a visualizer's input row and stats, so every visualizer looks
// the same: <Field>, <SelectField>, <RunButton>, <ErrorText>, <Stat>.

const inputClass =
  "theme-input mt-1 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-200 outline-none focus:border-cyan-500";

export function Field({ label, value, onChange, width = "w-64", ...props }) {
  return (
    <label className="flex flex-col text-xs text-gray-400">
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} ${width}`} {...props} />
    </label>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="flex flex-col text-xs text-gray-400">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} cursor-pointer`} aria-label={label}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-gray-900">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** "Run" (and an optional "Random" input button). `busy` while narration is being translated. */
export function RunButton({ onRun, busy, onRandom }) {
  return (
    <div className="mt-5 flex gap-2">
      <button
        onClick={onRun}
        disabled={busy}
        aria-busy={busy || undefined}
        className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-700 cursor-pointer disabled:cursor-progress disabled:opacity-70"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />} Run
      </button>
      {onRandom && (
        <button
          onClick={onRandom}
          title="Random input"
          className="inline-flex items-center gap-2 rounded-xl border border-gray-700 px-3 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-800 cursor-pointer"
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" /> Random
        </button>
      )}
    </div>
  );
}

export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-5 text-sm text-rose-400">
      {children}
    </p>
  );
}

/** One value in the stats row under the explanation (VisualizerLayout shows up to 3 per row). */
export function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/50 p-4 text-center">
      <p className="text-xs uppercase tracking-wider text-gray-500">{label}</p>
      <p className="mt-1 font-mono text-2xl font-bold text-gray-200">{value ?? "–"}</p>
    </div>
  );
}
