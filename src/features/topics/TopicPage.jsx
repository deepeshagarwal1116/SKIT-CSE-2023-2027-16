import React from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Code2, HelpCircle, ListTree } from "lucide-react";
import { accentOf, getTopic } from "./topics";
import AlgorithmCard from "./AlgorithmCard";
import { hasVisualizer } from "../visualizer/registry";
import { getPracticeProblems } from "../practice/practiceProblems";
import PracticeList from "../practice/PracticeList";
import QuizPanel from "../quiz/QuizPanel";
import { listQuizzes } from "../quiz/api";
import StarButton from "../progress/StarButton";
import { DIFFICULTY_COLORS } from "../progress/mastery";
import { useBookmarks } from "../progress/useBookmarks";
import { useProgress } from "../progress/useProgress";
import { useApi } from "../../shared/hooks/useApi";
import { EmptyState } from "../../shared/components/Status";

const TABS = [
  { id: "algorithms", label: "Algorithms", icon: ListTree },
  { id: "quiz", label: "Topic Quiz", icon: HelpCircle },
  { id: "practice", label: "Practice", icon: Code2 },
];

// A topic (e.g. Sorting): its algorithms, plus a quiz and practice problems for the topic itself.
export default function TopicPage() {
  const { topicId } = useParams();
  const [params, setParams] = useSearchParams();
  const { isBookmarked, toggle } = useBookmarks();
  const { mastery } = useProgress();
  const quizzes = useApi(listQuizzes, []);
  const topic = getTopic(topicId);

  if (!topic) return <Navigate to="/" replace />;

  const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "algorithms";
  const accent = accentOf(topic);
  const Icon = topic.icon;
  const quizIds = new Set((quizzes.data ?? []).map((q) => q.quizId));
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
          <p className="mt-1 text-xs">
            <span className={DIFFICULTY_COLORS[topic.difficulty].text}>{topic.difficulty}</span>
            <span className="text-gray-500">
              {" "}· {topic.category} · {progress.mastered}/{progress.total} mastered
            </span>
          </p>
        </div>
        <StarButton starred={isBookmarked(topic.id)} onToggle={() => toggle(topic.id)} label={topic.name} />
      </header>

      <div role="tablist" aria-label={`${topic.name} sections`} className="mt-6 flex gap-4 overflow-x-auto border-b border-gray-800">
        {TABS.map(({ id, label, icon: TabIcon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setParams({ tab: id }, { replace: true })}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition cursor-pointer ${
              tab === id ? "border-violet-400 text-violet-300" : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <TabIcon className="h-4 w-4" aria-hidden="true" /> {label}
            {id === "algorithms" && <span className="text-xs text-gray-500">({topic.algorithms.length})</span>}
          </button>
        ))}
      </div>

      <section role="tabpanel" className="mt-6">
        {tab === "algorithms" &&
          (topic.algorithms.length === 0 ? (
            <EmptyState icon={ListTree} title="Algorithms coming soon">
              <p>The {topic.name} algorithms have not been added yet.</p>
              <button
                type="button"
                onClick={() => setParams({ tab: "quiz" })}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                Try the topic quiz
              </button>
            </EmptyState>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
          ))}
        {tab === "quiz" && <QuizPanel quizId={topic.id} name={topic.name} />}
        {tab === "practice" && <PracticeList itemId={topic.id} name={topic.name} />}
      </section>
    </div>
  );
}
