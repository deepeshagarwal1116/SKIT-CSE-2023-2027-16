import React from "react";
import { Code2, ExternalLink } from "lucide-react";
import { getPracticeProblems } from "./practiceProblems";
import { EmptyState } from "../../shared/components/Status";

const DIFFICULTY_STYLE = {
  Easy: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  Medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  Hard: "text-rose-400 bg-rose-400/10 border-rose-400/30",
};

export default function PracticeList({ algorithmId, algorithmName }) {
  const problems = getPracticeProblems(algorithmId);

  if (!problems.length) {
    return (
      <EmptyState icon={Code2} title="No practice problems yet">
        Practice problems for {algorithmName} will be added soon.
      </EmptyState>
    );
  }

  return (
    <ul className="mx-auto max-w-3xl divide-y divide-gray-800 overflow-hidden rounded-3xl border border-gray-800 bg-gray-900/60">
      {problems.map((p) => (
        <li key={p.id}>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-gray-800/50"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-gray-200">{p.title}</p>
              <p className="text-xs text-gray-500">{p.platform}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${DIFFICULTY_STYLE[p.difficulty] ?? "text-gray-400 border-gray-700"}`}>
                {p.difficulty}
              </span>
              <ExternalLink className="h-4 w-4 text-gray-500" aria-label="Opens in a new tab" />
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
