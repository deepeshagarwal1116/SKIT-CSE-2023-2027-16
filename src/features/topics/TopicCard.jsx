import React from "react";
import { Link } from "react-router-dom";
import { accentOf } from "./topics";
import StarButton from "../progress/StarButton";

// Dashboard card for a topic. "Mastered" counts the topic quiz plus its algorithms' quizzes.
export default function TopicCard({ topic, progress, starred, onToggleStar }) {
  const accent = accentOf(topic);
  const Icon = topic.icon;
  const algorithmCount = topic.algorithms.length;
  const total = progress?.total ?? 1;
  const mastered = progress?.mastered ?? 0;

  return (
    <Link
      id={`topic-${topic.id}`}
      to={`/topics/${topic.id}`}
      className="group relative block h-full rounded-3xl transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
    >
      <div className={`absolute -inset-1 rounded-3xl bg-gradient-to-br ${accent.gradient} opacity-0 blur-md transition duration-300 group-hover:opacity-25`} />
      <div data-accent={topic.accent} className={`topic-card-surface relative flex h-full flex-col rounded-3xl border bg-gray-900/95 p-5 ${accent.border}`}>
        <div className="flex items-start gap-3">
          <div className={`rounded-2xl p-3 ${accent.iconBg} transition group-hover:scale-110`}>
            <Icon className={`h-7 w-7 ${accent.iconColor}`} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold leading-tight text-gray-200">{topic.name}</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              {topic.category} · {algorithmCount ? `${algorithmCount} algorithm${algorithmCount === 1 ? "" : "s"}` : "algorithms coming soon"}
            </p>
          </div>
          {onToggleStar && <StarButton starred={starred} onToggle={onToggleStar} label={topic.name} />}
        </div>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-gray-400">{topic.description}</p>
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-gray-400">
            <span>Mastered</span>
            <span>
              {mastered}/{total}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-gray-800" aria-hidden="true">
            <div className={`h-full rounded-full bg-gradient-to-r ${accent.gradient}`} style={{ width: `${(mastered / total) * 100}%` }} />
          </div>
        </div>
      </div>
    </Link>
  );
}
