import React from "react";
import { Link } from "react-router-dom";
import { LayoutGrid, Sparkles, Star } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { TOPICS, getAlgorithm, getTopic } from "../topics/topics";
import TopicCard from "../topics/TopicCard";
import TopicSearch from "../search/TopicSearch";
import ProgressSnapshot from "../progress/ProgressSnapshot";
import { useBookmarks } from "../progress/useBookmarks";
import { useProgress } from "../progress/useProgress";

// The dashboard only composes pieces owned by other features; keep feature logic out of it.
export default function DashboardPage() {
  const { user } = useAuth();
  const { bookmarks, isBookmarked, toggle } = useBookmarks();
  const { analytics, practice, mastery } = useProgress();

  // Bookmarks can be topics or algorithms; ids are unique across both.
  const starred = bookmarks
    .map((id) => {
      const topic = getTopic(id);
      if (topic) return { id, label: topic.name, to: `/topics/${id}` };
      const algorithm = getAlgorithm(id);
      if (algorithm) return { id, label: algorithm.name, to: `/topics/${algorithm.topicId}/${id}` };
      return null;
    })
    .filter(Boolean);

  return (
    <div className="dashboard-page space-y-14">
      <header className="dashboard-hero relative mt-4 text-center sm:mt-8">
        <div className="mb-6 flex items-center justify-center gap-x-4 sm:gap-x-6">
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 animated-icon animate-color-shift" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                <path d="M11.5 6C7.022 6 4.782 6 3.391 7.172S2 10.229 2 14s0 5.657 1.391 6.828S7.021 22 11.5 22c4.478 0 6.718 0 8.109-1.172S21 17.771 21 14c0-1.17 0-2.158-.041-3M18.5 2l.258.697c.338.914.507 1.371.84 1.704c.334.334.791.503 1.705.841L22 5.5l-.697.258c-.914.338-1.371.507-1.704.84c-.334.334-.503.791-.841 1.705L18.5 9l-.258-.697c-.338-.914-.507-1.371-.84-1.704c-.334-.334-.791-.503-.841 1.705L15 5.5l.697-.258c.914-.338.791-.503 1.704-.84c.334-.334.503-.791.841-1.705z" />
                <path d="m15.5 12l1.227 1.057c.515.445.773.667.773.943s-.258.498-.773.943L15.5 16m-8-4l-1.227 1.057c-.515.445-.773.667-.773.943s.258.498.773.943L7.5 16m5-5l-2 6" />
              </g>
            </svg>
            <Sparkles className="dashboard-sparkle absolute -right-2 -top-2 h-4 w-4 text-white sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <h1 className="dashboard-greeting animated-gradient bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text pb-1 text-4xl font-black leading-[1.15] tracking-tighter text-transparent sm:text-5xl md:text-7xl">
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

      <ProgressSnapshot analytics={analytics} practice={practice} mastery={mastery} />

      {starred.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-200">
            <Star className="h-5 w-5 text-yellow-400" aria-hidden="true" /> Starred
          </h2>
          <div className="flex flex-wrap gap-2">
            {starred.map((s) => (
              <Link key={s.id} to={s.to} className="dashboard-starred-link rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1.5 text-sm text-yellow-200 hover:bg-yellow-400/20">
                {s.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Section icon={LayoutGrid} title="Topics" subtitle="Pick a topic, then an algorithm: visualize it, take its quiz, and practice.">
        {TOPICS.map((topic) => (
          <TopicCard
            key={topic.id}
            topic={topic}
            progress={mastery.byTopic[topic.id]}
            starred={isBookmarked(topic.id)}
            onToggleStar={() => toggle(topic.id)}
          />
        ))}
      </Section>
    </div>
  );
}

function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <section>
      <div className="mb-5">
        <h2 className="dashboard-section-title flex items-center gap-2 text-2xl font-bold text-gray-200">
          <Icon className="h-6 w-6 text-blue-400" aria-hidden="true" /> {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-gray-400">{subtitle}</p>}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>
    </section>
  );
}
