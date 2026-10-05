import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, MinusCircle, XCircle } from "lucide-react";
import { formatDuration } from "./api";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "wrong", label: "Incorrect" },
  { id: "skipped", label: "Unanswered" },
];

// Score summary plus every question with the student's answer, the correct answer and the
// explanation. Used right after submitting and when reopening an attempt from history.
export default function ExamReview({ review }) {
  const { attempt, questions } = review;
  const [filter, setFilter] = useState("all");

  const unanswered = questions.filter((q) => !q.missing && q.selectedIndex === null).length;
  const shown = questions.filter((q) => {
    if (q.missing) return filter === "all";
    if (filter === "wrong") return !q.isCorrect && q.selectedIndex !== null;
    if (filter === "skipped") return q.selectedIndex === null;
    return true;
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl border border-violet-500/30 bg-violet-500/10 p-6 text-center">
        <p className="text-sm uppercase tracking-wider text-violet-300">Score</p>
        <p className="mt-1 text-5xl font-black text-white">{attempt.score}%</p>
        <div className="mt-3 flex flex-wrap justify-center gap-4 text-sm text-gray-300">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" /> {attempt.correctCount} correct
          </span>
          <span className="flex items-center gap-1">
            <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" /> {attempt.incorrectCount - unanswered} incorrect
          </span>
          <span className="flex items-center gap-1">
            <MinusCircle className="h-4 w-4 text-gray-400" aria-hidden="true" /> {unanswered} unanswered
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-blue-400" aria-hidden="true" /> {formatDuration(attempt.timeTakenSeconds)}
          </span>
        </div>
        {attempt.status === "expired" && (
          <p className="mt-3 flex items-center justify-center gap-1 text-sm text-amber-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Time ran out before this attempt was submitted.
          </p>
        )}
        <p className="mt-2 text-xs text-gray-500">{new Date(attempt.startedAt).toLocaleString()}</p>
      </div>

      <div role="tablist" className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`recent-quiz-tab rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              filter === f.id ? "bg-gray-800 text-gray-200" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="text-center text-sm text-gray-500">Nothing here.</p>}

      {shown.map((q) =>
        q.missing ? (
          <div key={q.id} className="rounded-3xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
            Question {q.position} has since been removed from the exam.
          </div>
        ) : (
          <div key={q.id} className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-mono uppercase tracking-wider text-gray-500">Question {q.position}</p>
              {q.selectedIndex === null ? (
                <span className="text-xs font-semibold text-gray-400">Unanswered</span>
              ) : q.isCorrect ? (
                <span className="text-xs font-semibold text-emerald-400">Correct</span>
              ) : (
                <span className="text-xs font-semibold text-rose-400">Incorrect</span>
              )}
            </div>
            <p className="mt-1 font-semibold leading-relaxed text-gray-200">{q.prompt}</p>
            <ul className="mt-4 space-y-2">
              {q.options.map((option, i) => {
                let style = "border-gray-800 text-gray-500";
                if (i === q.correctIndex) style = "border-emerald-500 bg-emerald-500/10 text-emerald-300";
                else if (i === q.selectedIndex) style = "border-rose-500 bg-rose-500/10 text-rose-300";
                return (
                  <li key={i} className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-sm ${style}`}>
                    <span>{option}</span>
                    {i === q.selectedIndex && <span className="shrink-0 text-xs font-semibold">Your answer</span>}
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 rounded-2xl border border-gray-800 bg-gray-950 p-4 text-sm leading-relaxed text-gray-400">{q.explanation}</p>
          </div>
        )
      )}
    </div>
  );
}
