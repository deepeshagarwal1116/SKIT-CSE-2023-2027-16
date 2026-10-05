import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getExamReview } from "./api";
import ExamReview from "./ExamReview";
import { getTopic } from "../topics/topics";
import { useApi } from "../../shared/hooks/useApi";
import { ErrorMessage, Loading } from "../../shared/components/Status";

// /topics/:topicId/exam/:attemptId: review a past exam attempt from history.
export default function ExamReviewPage() {
  const { topicId, attemptId } = useParams();
  const topic = getTopic(topicId);
  const review = useApi(() => getExamReview(attemptId), [attemptId]);

  if (!topic) return <Navigate to="/" replace />;

  return (
    <div className="animate-fade-in-up space-y-6">
      <Link to={`/topics/${topic.id}?tab=quiz`} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-200">
        <ArrowLeft className="h-4 w-4" /> {topic.name} exam
      </Link>
      <h1 className="text-3xl font-extrabold text-gray-200">{topic.name} exam review</h1>
      {review.loading && <Loading />}
      {review.error && <ErrorMessage error={review.error} />}
      {review.data && <ExamReview review={review.data} />}
    </div>
  );
}
