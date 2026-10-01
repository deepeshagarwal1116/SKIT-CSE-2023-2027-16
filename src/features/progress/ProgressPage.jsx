import React from "react";
import { Link } from "react-router-dom";
import { TrendingUp } from "lucide-react";
import { getQuizAnalytics } from "./api";
import { getTopic } from "../topics/topics";
import { useApi } from "../../shared/hooks/useApi";
import { EmptyState, ErrorMessage, Loading } from "../../shared/components/Status";

// Learning progress, based on quiz performance rather than pages visited.
export default function ProgressPage() {
  const { data, error, loading, reload } = useApi(getQuizAnalytics, []);

  return (
    <div className="space-y-8 animate-fade-in-up">
      <header>
        <h1 className="bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-3xl font-extrabold text-transparent sm:text-4xl">
          Learning Progress
        </h1>
        <p className="mt-1 text-sm text-gray-400">Measured by your quiz results, topic by topic.</p>
      </header>

      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}
      {data && data.totals.attempts === 0 && (
        <EmptyState icon={TrendingUp} title="No quiz attempts yet">
          Open a topic from the <Link to="/" className="font-semibold text-blue-400 hover:underline">dashboard</Link> and take its quiz.
          Your scores will appear here.
        </EmptyState>
      )}
      {data && data.totals.attempts > 0 && <ProgressDetails data={data} />}
    </div>
  );
}

function ProgressDetails({ data }) {
  const { totals, topics, recent } = data;
  const nameOf = (id) => getTopic(id)?.name ?? id;

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Quiz attempts" value={totals.attempts} />
        <Stat label="Answers correct" value={`${totals.averageScore}%`} />
        <Stat label="Questions answered" value={totals.questionsAnswered} />
        <Stat label="Topics practised" value={topics.length} />
      </div>

      <section className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
        <h2 className="mb-4 font-bold text-gray-200">Topic-wise performance</h2>
        <ul className="space-y-4">
          {topics.map((t) => (
            <li key={t.topicId}>
              <div className="mb-1 flex flex-wrap justify-between gap-2 text-sm">
                <Link to={`/topics/${t.topicId}?tab=quiz`} className="font-semibold text-gray-200 hover:underline">
                  {nameOf(t.topicId)}
                </Link>
                <span className="text-gray-400">
                  avg {t.averageScore}% · best {t.bestScore}% · {t.attempts} attempt{t.attempts === 1 ? "" : "s"}
                </span>
              </div>
              <div className="relative h-3 overflow-hidden rounded-full border border-gray-800 bg-gray-950" aria-hidden="true">
                <div className="absolute inset-y-0 left-0 rounded-full bg-violet-500/30" style={{ width: `${t.bestScore}%` }} />
                <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-500 to-pink-500" style={{ width: `${t.averageScore}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-gray-500">Solid bar: average score. Faded bar: best score.</p>
      </section>

      <section className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
        <h2 className="mb-4 font-bold text-gray-200">Recent attempts</h2>
        {/* Oldest on the left so the bars read as performance over time. */}
        <div className="flex h-40 items-end gap-1.5 overflow-x-auto">
          {[...recent].reverse().map((a, i) => (
            <div
              key={i}
              title={`${nameOf(a.topicId)}: ${a.score}% on ${new Date(a.createdAt).toLocaleDateString()}`}
              className="w-6 shrink-0 rounded-t-md bg-gradient-to-t from-violet-600 to-pink-500"
              style={{ height: `${Math.max(a.score, 3)}%` }}
            />
          ))}
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-black text-white">{value}</p>
    </div>
  );
}
