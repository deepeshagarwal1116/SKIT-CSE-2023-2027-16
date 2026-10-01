import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckSquare, ListChecks } from "lucide-react";
import { getAlgorithm } from "../../topics/topics";
import { MASTERY_SCORE, timeAgo } from "../mastery";

const TABS = [
  { id: "recent", label: "Recent Quizzes", icon: ListChecks },
  { id: "mastered", label: "Mastered", icon: CheckSquare },
];

export default function RecentQuizzes({ recent, algorithms }) {
  const [tab, setTab] = useState("recent");

  const rows =
    tab === "recent"
      ? recent.map((a) => ({ key: a.id, algorithmId: a.algorithmId, score: a.score, at: a.createdAt }))
      : algorithms
          .filter((a) => a.bestScore >= MASTERY_SCORE)
          .sort((x, y) => new Date(y.lastAttemptAt) - new Date(x.lastAttemptAt))
          .map((a) => ({ key: a.algorithmId, algorithmId: a.algorithmId, score: a.bestScore, at: a.lastAttemptAt }));

  return (
    <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-4 sm:p-6">
      <div role="tablist" className="mb-4 flex gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              tab === id ? "bg-gray-800 text-gray-200" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-gray-500">
          {tab === "recent" ? "No quizzes yet." : `Score ${MASTERY_SCORE}% or more on a quiz to master an algorithm.`}
        </p>
      ) : (
        <ul>
          {rows.map((r, i) => {
            const algorithm = getAlgorithm(r.algorithmId);
            const name = algorithm?.name ?? r.algorithmId;
            return (
              <li key={r.key} className={`rounded-xl ${i % 2 === 0 ? "bg-gray-800/40" : ""}`}>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  {algorithm ? (
                    <Link to={`/topics/${algorithm.topicId}/${algorithm.id}?tab=quiz`} className="truncate font-medium text-gray-200 hover:underline">
                      {name}
                    </Link>
                  ) : (
                    <span className="truncate font-medium text-gray-200">{name}</span>
                  )}
                  <div className="flex shrink-0 items-center gap-4 text-sm">
                    <span className={r.score >= MASTERY_SCORE ? "text-emerald-400" : "text-gray-400"}>{r.score}%</span>
                    <span className="w-28 text-right text-gray-500">{timeAgo(r.at)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
