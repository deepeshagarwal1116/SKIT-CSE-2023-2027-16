import React from "react";
import { Award } from "lucide-react";

const GRADIENTS = [
  "from-amber-400 to-yellow-600",
  "from-emerald-400 to-teal-600",
  "from-sky-400 to-indigo-600",
  "from-fuchsia-400 to-purple-600",
];

export default function BadgesCard({ badges }) {
  const earned = badges.filter((b) => b.earned);
  const next = badges.find((b) => !b.earned);

  return (
    <div className="flex h-full flex-col rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
      <p className="text-sm text-gray-400">Badges</p>
      <p className="text-2xl font-bold text-gray-200">{earned.length}</p>

      <div className="my-4 flex flex-1 flex-wrap items-center justify-center gap-4">
        {earned.length === 0 && <p className="text-sm text-gray-500">Take quizzes to earn your first badge.</p>}
        {earned.slice(-4).map((b, i) => (
          <div key={b.id} title={`${b.title}: ${b.description}`} className="flex flex-col items-center gap-1">
            <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br shadow-lg ${GRADIENTS[i % GRADIENTS.length]}`}>
              <Award className="h-7 w-7 text-white" aria-hidden="true" />
            </div>
            <span className="text-[11px] text-gray-400">{b.title}</span>
          </div>
        ))}
      </div>

      {earned.length > 0 && (
        <>
          <p className="text-xs text-gray-500">Most Recent Badge</p>
          <p className="font-semibold text-gray-200">{earned.at(-1).title}</p>
        </>
      )}
      {next && (
        <p className="mt-2 text-xs text-gray-500">
          Next: <span className="text-gray-300">{next.title}</span> · {next.description}
        </p>
      )}
    </div>
  );
}
