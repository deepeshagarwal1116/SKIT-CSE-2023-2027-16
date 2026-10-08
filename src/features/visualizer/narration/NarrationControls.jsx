import React from "react";
import { Languages, Loader2, Volume2, VolumeX } from "lucide-react";
import { ENGLISH, LANGUAGES } from "../../translation/languages";

// Voice on/off and language picker, shown in the visualizer's explanation panel.
export default function NarrationControls({ narration }) {
  const { supported, enabled, setEnabled, language, setLanguage, preparing, serviceAvailable, serviceChecked } = narration;

  return (
    <div className="flex items-center gap-2">
      {preparing && (
        <span className="flex items-center gap-1 text-xs text-gray-400" role="status">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Translating…
        </span>
      )}
      <label className="flex items-center gap-1 rounded-lg border border-gray-800 bg-gray-950 px-2 py-1 text-xs text-gray-300">
        <Languages className="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
        <span className="sr-only">Explanation language</span>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="cursor-pointer bg-transparent outline-none"
        >
          {LANGUAGES.map((l) => {
            // English and hand-written languages (Hinglish) work without the translator.
            const offline = l.code !== ENGLISH && !l.authored && serviceChecked && !serviceAvailable;
            return (
              <option key={l.code} value={l.code} disabled={offline} className="bg-gray-900">
                {l.code === ENGLISH || l.native === l.label ? l.label : `${l.native} (${l.label})`}
                {offline ? " – translator offline" : ""}
              </option>
            );
          })}
        </select>
      </label>
      <button
        type="button"
        onClick={() => setEnabled(!enabled)}
        disabled={!supported}
        aria-pressed={enabled}
        title={supported ? (enabled ? "Stop reading the explanation aloud" : "Read the explanation aloud") : "This browser cannot speak"}
        className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
          enabled ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-300" : "border-gray-800 bg-gray-950 text-gray-400 hover:text-gray-200"
        }`}
      >
        {enabled ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
        {enabled ? "Voice on" : "Voice off"}
      </button>
    </div>
  );
}
