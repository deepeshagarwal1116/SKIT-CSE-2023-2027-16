import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Code2, Eye, HelpCircle } from "lucide-react";
import StarButton from "../progress/StarButton";
import { DIFFICULTY_COLORS } from "../progress/mastery";

// One algorithm inside a topic page. The card opens the algorithm; each chip opens that
// tab directly (Visualize, Quiz, Questions). The chips sit above the card's link so they
// stay clickable on their own.
export default function AlgorithmCard({ topicId, algorithm, features, status, bestScore, starred, onToggleStar }) {
  const base = `/topics/${topicId}/${algorithm.id}`;
  const { total, solved } = features.questions;

  const chip = (available, tab, Icon, label, extraClass = "") =>
    available ? (
      <Link
        to={`${base}?tab=${tab}`}
        className={`relative z-10 flex items-center gap-1 rounded-md border border-gray-700 px-2 py-0.5 text-xs text-gray-300 transition hover:border-violet-400 hover:text-violet-300 ${extraClass}`}
      >
        <Icon className="h-3 w-3" aria-hidden="true" /> {label}
      </Link>
    ) : (
      <span className="flex items-center gap-1 rounded-md border border-gray-800 px-2 py-0.5 text-xs text-gray-600" title="Coming soon">
        <Icon className="h-3 w-3" aria-hidden="true" /> {label}
      </span>
    );

  return (
    <div className="algorithm-card-surface relative flex h-full flex-col rounded-2xl border border-gray-800 bg-gray-900/70 p-5 transition hover:-translate-y-0.5 hover:border-gray-600">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-200">
            {/* Stretched link: the whole card opens the algorithm page. */}
            <Link to={base} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
              {algorithm.name}
            </Link>
          </h3>
          <p className={`text-xs font-semibold ${DIFFICULTY_COLORS[algorithm.difficulty].text}`}>{algorithm.difficulty}</p>
        </div>
        <div className="relative z-10">
          <StarButton starred={starred} onToggle={onToggleStar} label={algorithm.name} />
        </div>
      </div>
      <p className="mt-2 flex-1 text-sm text-gray-500">{algorithm.description}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {chip(features.visualizer, "visualize", Eye, "Visualize")}
        {chip(features.quiz, "quiz", HelpCircle, "Quiz")}
        {chip(
          total > 0,
          "questions",
          Code2,
          total > 0 ? `Questions ${solved}/${total}` : "Questions",
          total > 0 && solved === total ? "border-emerald-500/50 text-emerald-300" : ""
        )}
        {/* Only shown once the quiz has been taken. */}
        {status !== "new" && (
          <span className={`ml-auto flex items-center gap-1 text-xs font-medium ${status === "mastered" ? "text-emerald-400" : "text-yellow-400"}`}>
            {status === "mastered" && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {status === "mastered" ? "Mastered" : `Quiz best ${bestScore}%`}
          </span>
        )}
      </div>
    </div>
  );
}
