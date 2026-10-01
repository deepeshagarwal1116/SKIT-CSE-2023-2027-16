import React from "react";
import { Eye, HelpCircle, Sparkles, Star } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { TOPICS, getTopic } from "../topics/topics";
import TopicCard from "../topics/TopicCard";
import TopicSearch from "../search/TopicSearch";
import { hasVisualizer } from "../visualizer/registry";
import { listQuizzes } from "../quiz/api";
import ProgressSnapshot from "../progress/ProgressSnapshot";
import { useBookmarks } from "../progress/useBookmarks";
import { useApi } from "../../shared/hooks/useApi";
import { ErrorMessage, Loading } from "../../shared/components/Status";

// The dashboard only composes pieces owned by other features; keep feature logic out of it.
export default function DashboardPage() {
  const { user } = useAuth();
  const { bookmarks, isBookmarked, toggle } = useBookmarks();
  const quizzes = useApi(listQuizzes, []);

  const starredTopics = bookmarks.map(getTopic).filter(Boolean);
  const quizTopics = (quizzes.data ?? []).map((q) => ({ quiz: q, topic: getTopic(q.topicId) })).filter((x) => x.topic);

  const card = (topic, extra) => (
    <TopicCard
      key={topic.id}
      topic={topic}
      starred={isBookmarked(topic.id)}
      onToggleStar={() => toggle(topic.id)}
      {...extra}
    />
  );

  return (
    <div className="space-y-14">
      <header className="relative mt-4 text-center sm:mt-8">
        <div className="mb-6 flex items-center justify-center gap-x-4 sm:gap-x-6">
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 animated-icon animate-color-shift" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                <path d="M11.5 6C7.022 6 4.782 6 3.391 7.172S2 10.229 2 14s0 5.657 1.391 6.828S7.021 22 11.5 22c4.478 0 6.718 0 8.109-1.172S21 17.771 21 14c0-1.17 0-2.158-.041-3M18.5 2l.258.697c.338.914.507 1.371.84 1.704c.334.334.791.503 1.705.841L22 5.5l-.697.258c-.914.338-1.371.507-1.704.84c-.334.334-.503.791-.841 1.705L18.5 9l-.258-.697c-.338-.914-.507-1.371-.84-1.704c-.334-.334-.791-.503-.841 1.705L15 5.5l.697-.258c.914-.338.791-.503 1.704-.84c.334-.334.503-.791.841-1.705z" />
                <path d="m15.5 12l1.227 1.057c.515.445.773.667.773.943s-.258.498-.773.943L15.5 16m-8-4l-1.227 1.057c-.515.445-.773.667-.773.943s.258.498.773.943L7.5 16m5-5l-2 6" />
              </g>
            </svg>
            <Sparkles className="absolute -right-2 -top-2 h-4 w-4 text-white sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <h1 className="animated-gradient bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text pb-1 text-4xl font-black leading-[1.15] tracking-tighter text-transparent sm:text-5xl md:text-7xl">
            Hi, {user?.name || "there"} 👋
          </h1>
        </div>
        <p className="mx-auto max-w-5xl px-4 text-lg font-light leading-tight text-gray-100 sm:text-xl md:text-2xl">
          Master algorithms through{" "}
          <span className="animate-text-shimmer bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text font-bold text-transparent">
            interactive visualizations
          </span>
        </p>
        <div className="mx-auto mt-6 max-w-2xl px-4">
          <TopicSearch />
        </div>
      </header>

      <ProgressSnapshot />

      {starredTopics.length > 0 && (
        <Section icon={Star} title="Starred topics">
          {starredTopics.map((topic) => card(topic, { to: `/topics/${topic.id}` }))}
        </Section>
      )}

      <Section icon={Eye} title="Algorithm Visualization" subtitle="Watch each algorithm run step by step with your own input.">
        {TOPICS.map((topic) => {
          const ready = hasVisualizer(topic.id);
          return card(topic, {
            to: `/topics/${topic.id}?tab=visualize`,
            badge: ready ? "Interactive visualizer" : "Visualizer coming soon",
            muted: !ready,
          });
        })}
      </Section>

      <Section icon={HelpCircle} title="Algorithm Quiz" subtitle="Test what you learned. Your scores build your progress graph.">
        {quizzes.loading && <Loading label="Loading quizzes…" />}
        {quizzes.error && <ErrorMessage error={quizzes.error} onRetry={quizzes.reload} />}
        {quizTopics.map(({ quiz, topic }) =>
          card(topic, {
            to: `/topics/${topic.id}?tab=quiz`,
            badge: `${quiz.questionsPerAttempt} of ${quiz.questionCount} questions per attempt`,
          })
        )}
      </Section>
    </div>
  );
}

function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <section>
      <div className="mb-5">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-200">
          <Icon className="h-6 w-6 text-blue-400" aria-hidden="true" /> {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-gray-400">{subtitle}</p>}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>
    </section>
  );
}
