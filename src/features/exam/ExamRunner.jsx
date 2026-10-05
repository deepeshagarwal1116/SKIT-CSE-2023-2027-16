import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Loader2, Send } from "lucide-react";
import { submitExam } from "./api";
import { useCountdown } from "./useCountdown";
import { ErrorMessage } from "../../shared/components/Status";

const saved = (attemptId) => {
  try {
    return JSON.parse(localStorage.getItem(`examAnswers:${attemptId}`) || "{}");
  } catch {
    return {};
  }
};

// One exam sitting: timer, question navigator, answers. Submits automatically at 0:00.
// Answers are kept in this browser while the exam runs, so a refresh resumes where you were.
export default function ExamRunner({ paper, onFinished, onClosed }) {
  const { attemptId, questions, expiresAt, serverTime, exam } = paper;
  const [answers, setAnswers] = useState(() => saved(attemptId)); // questionId -> shown option index
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const submitted = useRef(false);
  const seconds = useCountdown(expiresAt, serverTime);

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const q = questions[index];

  useEffect(() => {
    try {
      localStorage.setItem(`examAnswers:${attemptId}`, JSON.stringify(answers));
    } catch {
      /* resuming after a refresh is a convenience only */
    }
  }, [attemptId, answers]);

  // Warn before closing the tab or reloading during the exam.
  useEffect(() => {
    const warn = (e) => {
      if (!submitted.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const submit = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true;
    setBusy(true);
    setConfirming(false);
    setError(null);
    try {
      const payload = questions.map((x) => ({ questionId: x.id, selectedIndex: answers[x.id] ?? null }));
      const review = await submitExam(attemptId, payload);
      try {
        localStorage.removeItem(`examAnswers:${attemptId}`);
      } catch {
        /* ignore */
      }
      onFinished(review);
    } catch (err) {
      if (err.status === 409) return onClosed(err.message); // time ran out on the server
      submitted.current = false;
      setError(err);
      setBusy(false);
    }
  }, [answers, attemptId, questions, onFinished, onClosed]);

  useEffect(() => {
    if (seconds === 0) submit();
  }, [seconds, submit]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const low = seconds <= 300;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="exam-bar sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-800 bg-gray-950/95 px-5 py-3 backdrop-blur">
        <div>
          <p className="font-bold text-gray-200">{exam.title} exam</p>
          <p className="text-xs text-gray-400">
            {answeredCount}/{questions.length} answered
          </p>
        </div>
        <div
          role="timer"
          aria-live={low ? "polite" : "off"}
          className={`exam-timer flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-lg font-bold ${low ? "exam-timer-low bg-rose-500/15 text-rose-300" : "bg-gray-800 text-gray-200"}`}
        >
          <Clock className="h-5 w-5" aria-hidden="true" /> {mm}:{ss}
        </div>
        <button
          onClick={() => (answeredCount < questions.length ? setConfirming(true) : submit())}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-60 cursor-pointer"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          Submit
        </button>
      </div>

      {confirming && (
        <div role="alertdialog" aria-label="Submit the exam?" className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          <p>
            You have <strong>{questions.length - answeredCount}</strong> unanswered question
            {questions.length - answeredCount === 1 ? "" : "s"}. They will count as incorrect. Submit anyway?
          </p>
          <div className="mt-3 flex gap-2">
            <button onClick={submit} className="rounded-lg bg-violet-600 px-3 py-1.5 font-semibold text-white hover:bg-violet-700 cursor-pointer">
              Submit now
            </button>
            <button onClick={() => setConfirming(false)} className="rounded-lg border border-gray-700 px-3 py-1.5 font-semibold text-gray-300 hover:bg-gray-800 cursor-pointer">
              Keep answering
            </button>
          </div>
        </div>
      )}
      {error && <ErrorMessage error={error} onRetry={submit} />}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_220px]">
        <fieldset className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
          <legend className="sr-only">Question {index + 1}</legend>
          <p className="text-xs font-mono uppercase tracking-wider text-gray-500">
            Question {index + 1} of {questions.length}
          </p>
          <p className="mt-1 font-semibold leading-relaxed text-gray-200">{q.prompt}</p>
          <div className="mt-4 space-y-2">
            {q.options.map((option, i) => {
              const chosen = answers[q.id] === i;
              return (
                <label
                  key={i}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-sm transition ${
                    chosen ? "border-violet-500 bg-violet-500/10 text-gray-100" : "border-gray-800 text-gray-300 hover:border-gray-600"
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    checked={chosen}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                    className="accent-violet-500"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => setIndex((i) => i - 1)}
              disabled={index === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-800 px-3 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            {answers[q.id] !== undefined && (
              <button
                onClick={() =>
                  setAnswers((a) => {
                    const next = { ...a };
                    delete next[q.id];
                    return next;
                  })
                }
                className="text-xs text-gray-500 hover:text-gray-300 cursor-pointer"
              >
                Clear answer
              </button>
            )}
            <button
              onClick={() => setIndex((i) => i + 1)}
              disabled={index === questions.length - 1}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-800 px-3 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </fieldset>

        <nav aria-label="Questions" className="rounded-3xl border border-gray-800 bg-gray-900/60 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Questions</p>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((x, i) => {
              const answered = answers[x.id] !== undefined;
              return (
                <button
                  key={x.id}
                  onClick={() => setIndex(i)}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`Question ${i + 1}${answered ? ", answered" : ""}`}
                  className={`exam-cell h-9 rounded-lg text-xs font-bold transition cursor-pointer ${
                    answered ? "exam-cell-answered bg-violet-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                  } ${i === index ? "ring-2 ring-violet-300" : ""}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-gray-500">Purple = answered</p>
        </nav>
      </div>
    </div>
  );
}
