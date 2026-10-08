import React from "react";
import { Code2, Star } from "lucide-react";
import ProblemRow from "./ProblemRow";
import { getAlgorithm } from "../topics/topics";
import { EmptyState, ErrorMessage, Loading } from "../../shared/components/Status";

function Section({ icon: Icon, title, subtitle, problems, onToggle }) {
  const done = problems.filter((p) => p.solved).length;
  return (
    <section className="overflow-hidden rounded-3xl border border-gray-800 bg-gray-900/60">
      <header className="flex items-center justify-between gap-3 border-b border-gray-800 px-5 py-3">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4 text-yellow-400" aria-hidden="true" />}
          <h3 className="font-bold text-gray-200">{title}</h3>
          {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
        </div>
        <span className="text-xs text-gray-400">
          {done}/{problems.length} solved
        </span>
      </header>
      <ul className="divide-y divide-gray-800">
        {problems.map((p) => (
          <ProblemRow key={p.id} problem={p} onToggle={onToggle} />
        ))}
      </ul>
    </section>
  );
}

/**
 * Practice questions for a topic (Important list + every section), or for one algorithm
 * (`algorithmId`: only that algorithm's section). `practice` comes from useTopicPractice,
 * so a tick shows up everywhere the same question is listed.
 */
export default function PracticeQuestions({ practice, name, algorithmId }) {
  const { data, error, loading, saveError, toggle } = practice;

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} />;

  const sections = algorithmId ? data.sections.filter((s) => s.algorithmId === algorithmId) : data.sections;
  const important = algorithmId ? [] : data.important;

  if (!important.length && !sections.some((s) => s.problems.length)) {
    return (
      <EmptyState icon={Code2} title="No questions yet">
        Practice questions for {name} will be added soon.
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {!algorithmId && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-400">
          <span>Tick a question when you solve it. Solving questions builds your daily streak.</span>
          <span className="font-semibold text-emerald-400">
            {data.solvedCount}/{data.total} solved
          </span>
        </div>
      )}
      {saveError && <ErrorMessage error={saveError} />}

      {important.length > 0 && <Section icon={Star} title="Important Questions" subtitle="must-do" problems={important} onToggle={toggle} />}

      {sections.map((s) => (
        <Section
          key={s.algorithmId ?? s.title}
          title={s.algorithmId ? getAlgorithm(s.algorithmId)?.name ?? s.algorithmId : s.title}
          problems={s.problems}
          onToggle={toggle}
        />
      ))}
    </div>
  );
}
