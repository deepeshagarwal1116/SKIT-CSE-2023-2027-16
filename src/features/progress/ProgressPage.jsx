import React, { useMemo } from "react";
import { useAuth } from "../auth/AuthContext";
import { useProgress } from "./useProgress";
import { computeBadges } from "./mastery";
import ProfileSidebar from "./components/ProfileSidebar";
import MasteryRing from "./components/MasteryRing";
import BadgesCard from "./components/BadgesCard";
import ActivityHeatmap from "./components/ActivityHeatmap";
import RecentQuizzes from "./components/RecentQuizzes";
import { ErrorMessage, Loading } from "../../shared/components/Status";

// Learning profile in the style of a LeetCode profile, driven by quiz results only.
export default function ProgressPage() {
  const { user } = useAuth();
  const { analytics, mastery, error, loading, reload } = useProgress();
  const badges = useMemo(() => (analytics ? computeBadges(mastery, analytics) : []), [analytics, mastery]);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  return (
    <div className="grid grid-cols-1 gap-6 animate-fade-in-up lg:grid-cols-[300px_1fr]">
      <ProfileSidebar user={user} analytics={analytics} mastery={mastery} />

      <div className="min-w-0 space-y-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <MasteryRing mastery={mastery} />
          <BadgesCard badges={badges} />
        </div>
        <ActivityHeatmap activity={analytics.activity} />
        <RecentQuizzes recent={analytics.recent} algorithms={analytics.algorithms} />
      </div>
    </div>
  );
}
