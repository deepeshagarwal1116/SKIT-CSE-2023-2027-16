import React from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, BookOpen, ClipboardList, Code2, ListTree } from "lucide-react";
import { accentOf, getTopic } from "./topics";
import AlgorithmCard from "./AlgorithmCard";
import { hasVisualizer } from "../visualizer/registry";
import PracticeQuestions from "../practice/PracticeQuestions";
import { useTopicPractice } from "../practice/useTopicPractice";
import ExamPanel from "../exam/ExamPanel";
import { listQuizzes } from "../quiz/api";
import StarButton from "../progress/StarButton";
import { DIFFICULTY_COLORS } from "../progress/mastery";
import { useBookmarks } from "../progress/useBookmarks";
import { useProgress } from "../progress/useProgress";
import { useApi } from "../../shared/hooks/useApi";
import { EmptyState } from "../../shared/components/Status";
import RecursionRevision from "./RecursionRevision";
import StackRevision from "./StackRevision";
import BacktrackingRevision from "./BacktrackingRevision";
import DynamicProgrammingRevision from "./DynamicProgrammingRevision";

const BASE_TABS = [
  { id: "algorithms", label: "Algorithms", icon: ListTree },
  { id: "quiz", label: "Quiz", icon: ClipboardList },
  { id: "questions", label: "Questions", icon: Code2 },
];

// A topic (e.g. Binary Search): its algorithms, a timed exam covering the whole topic, and
// practice questions (Important list + each algorithm's questions) with "Solved" ticks.
export default function TopicPage() {
  const { topicId } = useParams();
  const [params, setParams] = useSearchParams();
  const { isBookmarked, toggle } = useBookmarks();
  const { mastery } = useProgress();
  const quizzes = useApi(listQuizzes, []);
  const practice = useTopicPractice(topicId);
  const topic = getTopic(topicId);

  if (!topic) return <Navigate to="/" replace />;

  const tabs = ["recursion", "stack", "backtracking", "dynamic-programming"].includes(topic.id)
    ? [...BASE_TABS, { id: "revision", label: "Revision", icon: BookOpen }]
    : BASE_TABS;
  // Old links used ?tab=practice; treat them as the Questions tab.
  const requested = params.get("tab") === "practice" ? "questions" : params.get("tab");
  const tab = tabs.some((t) => t.id === requested) ? requested : "algorithms";
  const questionStats = (algorithmId) => {
    const problems = practice.data?.sections.find((s) => s.algorithmId === algorithmId)?.problems ?? [];
    return { total: problems.length, solved: problems.filter((p) => p.solved).length };
  };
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
        {tabs.map(({ id, label, icon: TabIcon }) => (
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
            {id === "questions" && practice.data && (
              <span className="text-xs text-gray-500">
                ({practice.data.solvedCount}/{practice.data.total})
              </span>
            )}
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
                Take the topic exam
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
                    questions: questionStats(algorithm.id),
                  }}
                  status={mastery.statusOf(algorithm.id)}
                  bestScore={mastery.stat(algorithm.id)?.bestScore ?? null}
                  starred={isBookmarked(algorithm.id)}
                  onToggleStar={() => toggle(algorithm.id)}
                />
              ))}
            </div>
          ))}
        {tab === "quiz" && <ExamPanel topicId={topic.id} name={topic.name} />}
        {tab === "questions" && <PracticeQuestions practice={practice} name={topic.name} />}
        {tab === "revision" && topic.id === "recursion" && <RecursionRevision />}
        {tab === "revision" && topic.id === "stack" && <StackRevision />}
        {tab === "revision" && topic.id === "backtracking" && <BacktrackingRevision />}
        {tab === "revision" && topic.id === "dynamic-programming" && <DynamicProgrammingRevision />}
      </section>
    </div>
  );
}
