import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ClipboardList, Clock, Loader2, Play } from "lucide-react";
import { formatDuration, getExam, startExam } from "./api";
import ExamRunner from "./ExamRunner";
import ExamReview from "./ExamReview";
import { useApi } from "../../shared/hooks/useApi";
import { EmptyState, ErrorMessage, Loading } from "../../shared/components/Status";

// The topic's Quiz tab: a timed exam covering the whole topic.
// intro (rules + history) -> running -> result (full review).
export default function ExamPanel({ topicId, name }) {
  const info = useApi(() => getExam(topicId), [topicId]);
  const [paper, setPaper] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState("");

  const begin = async () => {
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      setPaper(await startExam(topicId));
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  const backToIntro = (message = "") => {
    setPaper(null);
    setResult(null);
    setNotice(message);
    info.reload();
  };

  if (paper) {
    return (
      <ExamRunner
        paper={paper}
        onFinished={(review) => {
          setPaper(null);
          setResult(review);
          window.scrollTo(0, 0);
        }}
        onClosed={backToIntro}
      />
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <ExamReview review={result} />
        <div className="text-center">
          <button onClick={() => backToIntro()} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700 cursor-pointer">
            Back to exam
          </button>
        </div>
      </div>
    );
  }

  if (info.loading) return <Loading />;
  if (info.error?.status === 404) {
    return (
      <EmptyState icon={ClipboardList} title="No exam yet">
        The {name} exam has not been written yet.
      </EmptyState>
    );
  }
  if (info.error) return <ErrorMessage error={info.error} onRetry={info.reload} />;

  const { exam, inProgress, attempts } = info.data;
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
  const draft = exam.questionCount < exam.targetQuestions;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-8 text-center">
        <ClipboardList className="mx-auto h-10 w-10 text-violet-400" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-bold text-gray-200">{exam.title} exam</h3>
        <p className="mt-1 flex items-center justify-center gap-3 text-sm text-gray-400">
          <span>{exam.questionCount} questions</span>·
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" aria-hidden="true" /> {exam.durationMinutes} minutes
          </span>
        </p>
        {draft && (
          <p className="mx-auto mt-3 flex max-w-md items-center justify-center gap-1 text-xs text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            This exam is still being written ({exam.questionCount} of {exam.targetQuestions} questions).
          </p>
        )}
        <ul className="mx-auto mt-5 max-w-md space-y-1 text-left text-sm text-gray-400">
          <li>• Questions and options appear in a new order on every attempt.</li>
          <li>• Move freely between questions; unanswered ones count as incorrect.</li>
          <li>• The exam submits itself when the time runs out.</li>
          <li>• After submitting you can review every answer with explanations.</li>
        </ul>
        {best !== null && (
          <p className="mt-4 text-sm text-gray-300">
            Best score <strong className="text-emerald-400">{best}%</strong> in {attempts.length} attempt{attempts.length === 1 ? "" : "s"}
          </p>
        )}
        {notice && <p className="mt-4 text-sm text-amber-300">{notice}</p>}
        {error && (
          <div className="mt-4">
            <ErrorMessage error={error} />
          </div>
        )}
        <button
          onClick={begin}
          disabled={busy}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-bold text-white transition hover:bg-violet-700 disabled:opacity-60 cursor-pointer"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {inProgress ? "Resume exam" : attempts.length ? "Start a new attempt" : "Start exam"}
        </button>
      </div>

      <section className="rounded-3xl border border-gray-800 bg-gray-900/60 p-4 sm:p-6">
        <h3 className="mb-3 font-bold text-gray-200">Your attempts</h3>
        {attempts.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">No attempts yet.</p>
        ) : (
          <ul>
            {attempts.map((a, i) => (
              <li key={a.id} className={`recent-quiz-row flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 ${i % 2 === 0 ? "bg-gray-800/40" : ""}`}>
                <div className="text-sm">
                  <p className="font-medium text-gray-200">{new Date(a.startedAt).toLocaleString()}</p>
                  <p className="text-xs text-gray-500">
                    {a.correctCount}/{a.totalQuestions} correct · {formatDuration(a.timeTakenSeconds)}
                    {a.status === "expired" && " · time ran out"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`font-bold ${a.score >= 80 ? "text-emerald-400" : "text-gray-300"}`}>{a.score}%</span>
                  <Link to={`/topics/${topicId}/exam/${a.id}`} className="text-sm font-semibold text-violet-300 hover:underline">
                    Review
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
