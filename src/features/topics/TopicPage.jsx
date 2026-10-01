import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { accentOf, getTopic } from "./topics";
import AlgorithmCard from "./AlgorithmCard";
import { hasVisualizer } from "../visualizer/registry";
import { getPracticeProblems } from "../practice/practiceProblems";
import { listQuizzes } from "../quiz/api";
import StarButton from "../progress/StarButton";
import { useBookmarks } from "../progress/useBookmarks";
import { useProgress } from "../progress/useProgress";
import { useApi } from "../../shared/hooks/useApi";

// A topic (e.g. Sorting) and the algorithms inside it.
export default function TopicPage() {
  const { topicId } = useParams();
  const { isBookmarked, toggle } = useBookmarks();
  const { mastery } = useProgress();
  const quizzes = useApi(listQuizzes, []);
  const topic = getTopic(topicId);

  if (!topic) return <Navigate to="/" replace />;

  const accent = accentOf(topic);
  const Icon = topic.icon;
  const quizIds = new Set((quizzes.data ?? []).map((q) => q.algorithmId));
  const progress = mastery.byTopic[topic.id];

  return (
    <div className="animate-fade-in-up">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-200">
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      <header className="mt-4 flex flex-wrap items-start gap-4">
        <div className={`rounded-2xl p-3 ${accent.iconBg}`}>
          <Icon className={`h-8 w-8 ${accent.iconColor}`} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold text-gray-200 sm:text-4xl">{topic.name}</h1>
          <p className="mt-1 text-gray-400">{topic.description}</p>
          <p className="mt-1 text-xs text-gray-500">
            {topic.category} · {topic.algorithms.length} algorithms · {progress.mastered} mastered
          </p>
        </div>
        <StarButton starred={isBookmarked(topic.id)} onToggle={() => toggle(topic.id)} label={topic.name} />
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topic.algorithms.map((algorithm) => (
          <AlgorithmCard
            key={algorithm.id}
            topicId={topic.id}
            algorithm={algorithm}
            features={{
              visualizer: hasVisualizer(algorithm.id),
              quiz: quizIds.has(algorithm.id),
              practice: getPracticeProblems(algorithm.id).length,
            }}
            status={mastery.statusOf(algorithm.id)}
            bestScore={mastery.stat(algorithm.id)?.bestScore ?? null}
            starred={isBookmarked(algorithm.id)}
            onToggleStar={() => toggle(algorithm.id)}
          />
        ))}
      </div>
    </div>
  );
}
