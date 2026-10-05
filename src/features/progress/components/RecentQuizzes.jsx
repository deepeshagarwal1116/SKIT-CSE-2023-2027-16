import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckSquare, ListChecks } from "lucide-react";
import { getQuizItem } from "../../topics/topics";
import { MASTERY_SCORE, masteryStats, timeAgo } from "../mastery";

const TABS = [
  { id: "history", label: "Quiz & Exam History", icon: ListChecks },
  { id: "mastered", label: "Mastered", icon: CheckSquare },
];

// History of quiz and exam attempts (exams open a full review), and what is mastered.
// Shown for reference only: quizzes and exams do not count towards the streak.
export default function RecentQuizzes({ analytics }) {
  const [tab, setTab] = useState("history");

  const rows =
    tab === "history"
      ? analytics.recent.map((a) => ({
          key: `${a.kind}-${a.id}`,
          itemId: a.itemId,
          kind: a.kind,
          score: a.score,
          at: a.createdAt,
          review: a.kind === "exam" ? `/topics/${a.itemId}/exam/${a.id}` : null,
        }))
      : masteryStats(analytics)
          .filter((a) => a.bestScore >= MASTERY_SCORE)
          .sort((x, y) => new Date(y.lastAttemptAt) - new Date(x.lastAttemptAt))
          .map((a) => ({ key: a.quizId, itemId: a.quizId, score: a.bestScore, at: a.lastAttemptAt }));

  return (
    <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-4 sm:p-6">
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`recent-quiz-tab flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              tab === id ? "bg-gray-800 text-gray-200" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-gray-500">
          {tab === "history" ? "No quizzes or exams yet." : `Score ${MASTERY_SCORE}% or more on a quiz or exam to master it.`}
        </p>
      ) : (
        <ul>
          {rows.map((r, i) => {
            const item = getQuizItem(r.itemId);
            const name = item?.name ?? r.itemId;
            const link = r.review ?? (item ? `${item.to}?tab=quiz` : null);
            return (
              <li key={r.key} className={`recent-quiz-row rounded-xl ${i % 2 === 0 ? "bg-gray-800/40" : ""}`}>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <div className="min-w-0">
                    {link ? (
                      <Link to={link} className="block truncate font-medium text-gray-200 hover:underline">
                        {name}
                      </Link>
                    ) : (
                      <span className="block truncate font-medium text-gray-200">{name}</span>
                    )}
                    {r.kind && <span className="text-xs text-gray-500">{r.kind === "exam" ? "Topic exam · review answers" : "Algorithm quiz"}</span>}
                  </div>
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
