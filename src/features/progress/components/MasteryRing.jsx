import React from "react";
import { DIFFICULTIES, DIFFICULTY_COLORS, MASTERY_SCORE } from "../mastery";

// LeetCode-style gauge: one arc segment per difficulty, sized by how many topics and
// algorithms it has,
// filled by how many are mastered.

const R = 70;
const CIRCUMFERENCE = 2 * Math.PI * R;
const ARC = CIRCUMFERENCE * (300 / 360); // leave a gap at the bottom
const GAP = 6;

export default function MasteryRing({ mastery }) {
  const { total, mastered, attempting, byDifficulty } = mastery;

  let offset = 0;
  const segments = DIFFICULTIES.map((d) => {
    const length = total ? (ARC * byDifficulty[d].total) / total : 0;
    const segment = { d, start: offset, track: Math.max(length - GAP, 0) };
    segment.fill = byDifficulty[d].total ? (segment.track * byDifficulty[d].mastered) / byDifficulty[d].total : 0;
    offset += length;
    return segment;
  });

  return (
    <div className="flex flex-col items-center gap-6 rounded-3xl border border-gray-800 bg-gray-900/60 p-6 sm:flex-row sm:justify-around">
      <div className="relative h-44 w-44">
        <svg viewBox="0 0 180 180" className="h-full w-full" role="img" aria-label={`${mastered} of ${total} mastered`}>
          {/* Start at 120° (bottom-left) and sweep clockwise, leaving the bottom open. */}
          <g transform="rotate(120 90 90)" fill="none" strokeWidth="7" strokeLinecap="round">
            {segments.map((s) => (
              <g key={s.d}>
                <circle cx="90" cy="90" r={R} stroke={DIFFICULTY_COLORS[s.d].stroke} strokeOpacity="0.2"
                  strokeDasharray={`${s.track} ${CIRCUMFERENCE}`} strokeDashoffset={-s.start} />
                {s.fill > 0 && (
                  <circle cx="90" cy="90" r={R} stroke={DIFFICULTY_COLORS[s.d].stroke}
                    strokeDasharray={`${s.fill} ${CIRCUMFERENCE}`} strokeDashoffset={-s.start} />
                )}
              </g>
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-gray-200">
            <span className="text-4xl font-bold">{mastered}</span>
            <span className="text-sm text-gray-500">/{total}</span>
          </p>
          <p className="text-sm text-gray-400" title={`Best quiz score of at least ${MASTERY_SCORE}%`}>✓ Mastered</p>
          <p className="mt-3 text-xs text-gray-500">{attempting} Attempting</p>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-32">
        {DIFFICULTIES.map((d) => (
          <div key={d} className="mastery-difficulty rounded-xl bg-gray-800/60 px-3 py-2 text-center">
            <p className={`text-xs font-semibold ${DIFFICULTY_COLORS[d].text}`}>{d === "Medium" ? "Med." : d}</p>
            <p className="text-sm font-semibold text-gray-200">
              {byDifficulty[d].mastered}/{byDifficulty[d].total}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
