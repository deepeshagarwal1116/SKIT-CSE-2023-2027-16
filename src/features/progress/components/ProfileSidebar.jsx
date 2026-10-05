import React from "react";
import { Link } from "react-router-dom";
import { BarChart3, CheckCircle2, ClipboardList, Flame } from "lucide-react";
import { TOPICS } from "../../topics/topics";

const CATEGORY_ORDER = ["Fundamentals", "Data Structures", "Techniques", "Advanced"];

// Left column: who you are, practice and quiz stats, and topic-wise mastery ("skills").
export default function ProfileSidebar({ user, analytics, practice, mastery }) {
  const name = user?.name || "Learner";
  const streak = practice.activity.currentStreak;
  const stats = [
    { icon: CheckCircle2, label: "Questions solved", value: `${practice.totalSolved} / ${practice.totalProblems}` },
    { icon: Flame, label: "Current streak", value: `${streak} day${streak === 1 ? "" : "s"}` },
    { icon: ClipboardList, label: "Quizzes & exams taken", value: analytics.totals.attempts },
    { icon: BarChart3, label: "Quiz accuracy", value: `${analytics.totals.accuracy}%` },
  ];

  return (
    <aside className="space-y-6 rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
      <div className="flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-400 to-purple-500 text-2xl font-bold text-slate-950">
          {name.trim()[0]?.toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-gray-200">{name}</p>
          <p className="truncate text-sm text-gray-500">{user?.email}</p>
          {user?.createdAt && (
            <p className="text-xs text-gray-500">Joined {new Date(user.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</p>
          )}
        </div>
      </div>

      <section className="border-t border-gray-800 pt-5">
        <h2 className="mb-3 font-semibold text-gray-200">Stats</h2>
        <ul className="space-y-3">
          {stats.map(({ icon: Icon, label, value }) => (
            <li key={label} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-400">
                <Icon className="h-4 w-4 text-blue-400" aria-hidden="true" /> {label}
              </span>
              <span className="font-semibold text-gray-200">{value}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-gray-800 pt-5">
        <h2 className="mb-3 font-semibold text-gray-200">Skills</h2>
        {CATEGORY_ORDER.map((category) => {
          const topics = TOPICS.filter((t) => t.category === category);
          return (
            <div key={category} className="mb-4">
              <p className="mb-2 text-sm font-medium text-gray-300">• {category}</p>
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => {
                  const m = mastery.byTopic[t.id];
                  return (
                    <Link
                      key={t.id}
                      to={`/topics/${t.id}`}
                      className="skill-chip rounded-full bg-gray-800/70 px-3 py-1 text-xs text-gray-300 hover:bg-gray-700"
                      title={`${m.mastered} of ${m.total} mastered (topic exam + algorithm quizzes)`}
                    >
                      {t.name} <span className="text-gray-500">{m.mastered}/{m.total}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </aside>
  );
}
