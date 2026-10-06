import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, TrendingUp } from "lucide-react";

// Compact summary for the dashboard. The full view is ProgressPage.
export default function ProgressSnapshot({ analytics, practice, mastery }) {
  const streak = practice?.activity.currentStreak ?? 0;
  const solved = practice?.totalSolved ?? 0;

  return (
    <Link
      to="/progress"
      className="progress-snapshot flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-violet-500/20 bg-gray-900/60 p-5 transition hover:border-violet-500/40"
    >
      <div className="flex items-center gap-3">
        <div className="progress-icon rounded-2xl border border-violet-500/30 bg-violet-500/20 p-3">
          <TrendingUp className="h-6 w-6 text-violet-400" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-bold text-gray-200">Learning progress</h2>
          <p className="text-sm text-gray-400">
            {analytics?.totals.attempts || solved
              ? `${solved} question${solved === 1 ? "" : "s"} solved · ${streak}-day streak · ${mastery.mastered}/${mastery.total} mastered`
              : "Solve questions and take quizzes to start tracking what you have learned."}
          </p>
        </div>
      </div>
      <span className="flex items-center gap-1 text-sm font-semibold text-violet-300">
        View progress <ChevronRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
