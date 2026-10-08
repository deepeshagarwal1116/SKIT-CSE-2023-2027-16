import React, { Suspense } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Code2, Eye, HelpCircle } from "lucide-react";
import { accentOf, getAlgorithm, getTopic } from "./topics";
import { getVisualizer } from "../visualizer/registry";
import QuizPanel from "../quiz/QuizPanel";
import PracticeQuestions from "../practice/PracticeQuestions";
import { useTopicPractice } from "../practice/useTopicPractice";
import ChatWidget from "../chat/ChatWidget";
import StarButton from "../progress/StarButton";
import { useBookmarks } from "../progress/useBookmarks";
import { DIFFICULTY_COLORS } from "../progress/mastery";
import { EmptyState, Loading } from "../../shared/components/Status";

const TABS = [
  { id: "visualize", label: "Visualize", icon: Eye },
  { id: "quiz", label: "Quiz", icon: HelpCircle },
  { id: "questions", label: "Questions", icon: Code2 },
];

// One algorithm = learn (visualize) -> test (quiz: 5 of ~15) -> practice questions.
export default function AlgorithmPage() {
  const { topicId, algorithmId } = useParams();
  const [params, setParams] = useSearchParams();
  const { isBookmarked, toggle } = useBookmarks();
  const topic = getTopic(topicId);
  const algorithm = getAlgorithm(algorithmId);
  // The algorithm's questions are one section of its topic's list, so ticks stay in sync.
  const practice = useTopicPractice(topicId);

  if (!topic) return <Navigate to="/" replace />;
  if (!algorithm || algorithm.topicId !== topic.id) return <Navigate to={`/topics/${topic.id}`} replace />;

  const requested = params.get("tab") === "practice" ? "questions" : params.get("tab");
  const tab = TABS.some((t) => t.id === requested) ? requested : "visualize";
  const accent = accentOf(topic);
  const Icon = topic.icon;
  const Visualizer = getVisualizer(algorithm.id);

  return (
    <div className="animate-fade-in-up">
      <nav className="flex items-center gap-1 text-sm text-gray-400" aria-label="Breadcrumb">
        <Link to="/" className="inline-flex items-center gap-1 hover:text-gray-200">
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>
        <span>/</span>
        <Link to={`/topics/${topic.id}`} className="hover:text-gray-200">
          {topic.name}
        </Link>
      </nav>

      <header className="mt-4 flex flex-wrap items-start gap-4">
        <div className={`rounded-2xl p-3 ${accent.iconBg}`}>
          <Icon className={`h-8 w-8 ${accent.iconColor}`} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold text-gray-200 sm:text-4xl">{algorithm.name}</h1>
          <p className="mt-1 text-gray-400">{algorithm.description}</p>
          <p className="mt-1 text-xs">
            <span className={DIFFICULTY_COLORS[algorithm.difficulty].text}>{algorithm.difficulty}</span>
            <span className="text-gray-500"> · {topic.name}</span>
          </p>
        </div>
        <StarButton starred={isBookmarked(algorithm.id)} onToggle={() => toggle(algorithm.id)} label={algorithm.name} />
      </header>

      <div role="tablist" aria-label={`${algorithm.name} sections`} className="mt-6 flex gap-4 overflow-x-auto border-b border-gray-800">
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
              The {algorithm.name} visualizer is not built yet. You can still take the quiz or solve its questions.
            </EmptyState>
          ))}
        {tab === "quiz" && <QuizPanel quizId={algorithm.id} name={algorithm.name} />}
        {tab === "questions" && <PracticeQuestions practice={practice} name={algorithm.name} algorithmId={algorithm.id} />}
      </section>

      <ChatWidget algorithmTitle={algorithm.name} topicTitle={topic.name} />
    </div>
  );
}
