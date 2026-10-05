import React from "react";
import { Check, ExternalLink } from "lucide-react";

const DIFFICULTY_STYLE = {
  Easy: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  Medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  Hard: "text-rose-400 bg-rose-400/10 border-rose-400/30",
};

// One practice question: a "Solved" checkbox, the title, platform and difficulty, and a
// "Solve" button that opens the problem on LeetCode / GfG in a new tab.
export default function ProblemRow({ problem, onToggle }) {
  const { id, title, platform, url, difficulty, solved } = problem;

  return (
    <li className="practice-row flex items-center gap-4 px-5 py-3.5 transition hover:bg-gray-800/40">
      <label className="relative flex shrink-0 cursor-pointer items-center" title={solved ? "Mark as not solved" : "Mark as solved"}>
        <input
          type="checkbox"
          checked={solved}
          onChange={(e) => onToggle(id, e.target.checked)}
          className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-gray-600 transition checked:border-emerald-500 checked:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          aria-label={`${title}: solved`}
        />
        <Check className="pointer-events-none absolute left-0.5 top-0.5 hidden h-4 w-4 text-white peer-checked:block" aria-hidden="true" />
      </label>

      <a href={url} target="_blank" rel="noopener noreferrer" className="group min-w-0 flex-1">
        <p className={`truncate font-semibold group-hover:underline ${solved ? "text-gray-400" : "text-gray-200"}`}>{title}</p>
        <p className="text-xs text-gray-500">{platform}</p>
      </a>

      <span className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${DIFFICULTY_STYLE[difficulty] ?? "border-gray-700 text-gray-400"}`}>
        {difficulty}
      </span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Solve ${title} on ${platform} (opens in a new tab)`}
        className="practice-solve inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-violet-700"
      >
        Solve <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </li>
  );
}
