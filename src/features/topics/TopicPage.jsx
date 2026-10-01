import React, { Suspense } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Code2, Eye, HelpCircle } from "lucide-react";
import { accentOf, getTopic } from "./topics";
import { getVisualizer } from "../visualizer/registry";
import QuizPanel from "../quiz/QuizPanel";
import PracticeList from "../practice/PracticeList";
import StarButton from "../progress/StarButton";
import { useBookmarks } from "../progress/useBookmarks";
import { EmptyState, Loading } from "../../shared/components/Status";

const TABS = [
  { id: "visualize", label: "Visualize", icon: Eye },
  { id: "quiz", label: "Quiz", icon: HelpCircle },
  { id: "practice", label: "Practice", icon: Code2 },
];

// One topic = learn (visualize) -> test (quiz) -> practice. Each tab is owned by its feature.
export default function TopicPage() {
  const { topicId } = useParams();
  const [params, setParams] = useSearchParams();
  const { isBookmarked, toggle } = useBookmarks();
  const topic = getTopic(topicId);

  if (!topic) return <Navigate to="/" replace />;

  const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "visualize";
  const accent = accentOf(topic);
  const Icon = topic.icon;
  const Visualizer = getVisualizer(topic.id);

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
            {topic.category} · {topic.difficulty}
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
          </button>
        ))}
      </div>

      <section role="tabpanel" className="mt-6">
        {tab === "visualize" &&
          (Visualizer ? (
            <Suspense fallback={<Loading label="Loading visualizer…" />}>
              <Visualizer />
            </Suspense>
          ) : (
            <EmptyState icon={Eye} title="Visualization coming soon">
              The {topic.name} visualizer is not built yet. You can still take the quiz or practice problems.
            </EmptyState>
          ))}
        {tab === "quiz" && <QuizPanel topicId={topic.id} topicName={topic.name} />}
        {tab === "practice" && <PracticeList topicId={topic.id} topicName={topic.name} />}
      </section>
    </div>
  );
}
