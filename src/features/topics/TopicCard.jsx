import React from "react";
import { Link } from "react-router-dom";
import { accentOf } from "./topics";
import StarButton from "../progress/StarButton";

// Card used on the dashboard. `badge` is a short status such as "Visualizer" or "15 questions".
export default function TopicCard({ topic, to, badge, muted = false, starred, onToggleStar }) {
  const accent = accentOf(topic);
  const Icon = topic.icon;

  return (
    <Link
      id={`topic-${topic.id}`}
      to={to}
      className={`group relative block h-full rounded-3xl transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${muted ? "opacity-70" : ""}`}
    >
      <div className={`absolute -inset-1 rounded-3xl bg-gradient-to-br ${accent.gradient} opacity-0 blur-md transition duration-300 group-hover:opacity-25`} />
      <div className={`relative flex h-full flex-col rounded-3xl border bg-gray-900/95 p-5 ${accent.border}`}>
        <div className="flex items-start gap-3">
          <div className={`rounded-2xl p-3 ${accent.iconBg} transition group-hover:scale-110`}>
            <Icon className={`h-7 w-7 ${accent.iconColor}`} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold leading-tight text-gray-200">{topic.name}</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              {topic.category} · {topic.difficulty}
            </p>
          </div>
          {onToggleStar && <StarButton starred={starred} onToggle={onToggleStar} label={topic.name} />}
        </div>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-gray-500">{topic.description}</p>
        {badge && (
          <span className="mt-4 self-start rounded-md border border-gray-700 bg-gray-800/50 px-2 py-0.5 text-xs font-medium text-gray-300">
            {badge}
          </span>
        )}
      </div>
    </Link>
  );
}
