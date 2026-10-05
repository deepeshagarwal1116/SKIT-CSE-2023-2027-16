import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Code2, Eye, HelpCircle } from "lucide-react";
import StarButton from "../progress/StarButton";
import { DIFFICULTY_COLORS } from "../progress/mastery";

const STATUS = {
  mastered: { label: "Mastered", className: "text-emerald-400" },
  attempted: { label: "Attempted", className: "text-yellow-400" },
  new: { label: "Not started", className: "text-gray-500" },
};

// One algorithm inside a topic page, with what is available for it.
export default function AlgorithmCard({ topicId, algorithm, features, status, bestScore, starred, onToggleStar }) {
  const s = STATUS[status];
  const chip = (on, Icon, label) => (
    <span className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs ${on ? "border-gray-700 text-gray-300" : "border-gray-800 text-gray-600"}`}>
      <Icon className="h-3 w-3" aria-hidden="true" /> {label}
    </span>
  );

  return (
    <Link
      to={`/topics/${topicId}/${algorithm.id}`}
      className="flex h-full flex-col rounded-2xl border border-gray-800 bg-gray-900/70 p-5 transition hover:-translate-y-0.5 hover:border-gray-600"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-200">{algorithm.name}</h3>
          <p className={`text-xs font-semibold ${DIFFICULTY_COLORS[algorithm.difficulty].text}`}>{algorithm.difficulty}</p>
        </div>
        <StarButton starred={starred} onToggle={onToggleStar} label={algorithm.name} />
      </div>
      <p className="mt-2 flex-1 text-sm text-gray-500">{algorithm.description}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {chip(features.visualizer, Eye, "Visualize")}
        {chip(features.quiz, HelpCircle, "Quiz")}
        {chip(features.practice > 0, Code2, `Questions${features.practice ? ` (${features.practice})` : ""}`)}
        <span className={`ml-auto flex items-center gap-1 text-xs font-medium ${s.className}`}>
          {status === "mastered" && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {s.label}
          {bestScore != null && ` · best ${bestScore}%`}
        </span>
      </div>
    </Link>
  );
}
