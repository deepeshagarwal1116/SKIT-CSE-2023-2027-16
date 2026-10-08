import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, HelpCircle, Loader2, RotateCw, XCircle } from "lucide-react";
import { getQuizAttempts, listQuizzes, startQuiz, submitQuizAttempt } from "./api";
import { useApi } from "../../shared/hooks/useApi";
import { EmptyState, ErrorMessage, Loading } from "../../shared/components/Status";

// Quiz for one topic or algorithm: intro -> answering -> results. Every submitted attempt is stored on
// the server and feeds the Progress page.
export default function QuizPanel({ quizId, name }) {
  const history = useApi(() => getQuizAttempts(quizId), [quizId]);
  const quizList = useApi(listQuizzes, []);
  const metadata = quizList.data?.find((item) => item.quizId === quizId);
  const [quiz, setQuiz] = useState(null); // { questions }
  const [answers, setAnswers] = useState({}); // questionId -> option index
  const [result, setResult] = useState(null); // { attempt, results }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const deadline = useRef(null);
  const submitted = useRef(false);

  const begin = async () => {
    setBusy(true);
    setError(null);
    try {
      const nextQuiz = await startQuiz(quizId);
      setQuiz(nextQuiz);
      setAnswers({});
      setResult(null);
      submitted.current = false;
      deadline.current = nextQuiz.durationMinutes ? Date.now() + nextQuiz.durationMinutes * 60_000 : null;
      setTimeLeft(nextQuiz.durationMinutes ? nextQuiz.durationMinutes * 60 : null);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (!quiz || submitted.current) return;
    submitted.current = true;
    setBusy(true);
    setError(null);
    try {
      const payload = quiz.questions.map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] ?? null }));
      setResult(await submitQuizAttempt(quizId, payload));
      history.reload();
    } catch (e) {
      submitted.current = false;
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  const submitRef = useRef(submit);
  submitRef.current = submit;

  useEffect(() => {
    if (!quiz?.durationMinutes || result || !deadline.current) return undefined;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        submitRef.current();
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [quiz, result]);

  if (history.loading && !quiz) return <Loading />;
  if (history.error?.status === 404) {
    return (
      <EmptyState icon={HelpCircle} title="No quiz here yet">
        Quiz questions for {name} have not been written yet.
      </EmptyState>
    );
  }

  const attempts = history.data ?? [];
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;

  // Intro
  if (!quiz) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-gray-800 bg-gray-900/60 p-8 text-center">
        <HelpCircle className="mx-auto h-10 w-10 text-violet-400" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-bold text-gray-200">{name} {metadata?.durationMinutes ? "timed exam" : "quiz"}</h3>
        <p className="mt-2 text-sm text-gray-400">
          {metadata?.durationMinutes
            ? `${metadata.questionCount} questions · ${metadata.durationMinutes} minutes. The exam submits automatically when time runs out.`
            : "Each attempt picks a new set of questions from the question bank. Your score is saved to your progress."}
        </p>
        {attempts.length > 0 && (
          <p className="mt-4 text-sm text-gray-300">
            {attempts.length} attempt{attempts.length === 1 ? "" : "s"} so far · best score{" "}
            <strong className="text-emerald-400">{best}%</strong>
          </p>
        )}
        {(error || history.error) && (
          <div className="mt-4">
            <ErrorMessage error={error || history.error} />
          </div>
        )}
        <button
          onClick={begin}
          disabled={busy}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-bold text-white transition hover:bg-violet-700 disabled:opacity-60 cursor-pointer"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {metadata?.durationMinutes ? "Start exam" : "Start quiz"}
        </button>
      </div>
    );
  }

  const graded = result ? new Map(result.results.map((r) => [r.questionId, r])) : null;
  const answeredAll = quiz.questions.every((q) => answers[q.id] !== undefined);

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-6">
      {quiz.durationMinutes && !result && (
        <div role="timer" aria-live="polite" className={`sticky top-2 z-20 rounded-xl border px-4 py-3 text-center font-mono font-bold ${timeLeft !== null && timeLeft <= 60 ? "border-rose-500 bg-rose-950 text-rose-200" : "border-violet-500/40 bg-gray-900 text-violet-200"}`}>
          Time remaining: {String(Math.floor((timeLeft ?? quiz.durationMinutes * 60) / 60)).padStart(2, "0")}:{String((timeLeft ?? quiz.durationMinutes * 60) % 60).padStart(2, "0")}
        </div>
      )}
      {result && (
        <div className="rounded-3xl border border-violet-500/30 bg-violet-500/10 p-6 text-center">
          <p className="text-sm uppercase tracking-wider text-violet-300">Your score</p>
          <p className="mt-1 text-5xl font-black text-white">{result.attempt.score}%</p>
          <p className="mt-2 text-sm text-gray-300">
            {result.attempt.correctCount} correct · {result.attempt.incorrectCount} incorrect
          </p>
        </div>
      )}

      {quiz.questions.map((q, qi) => {
        const r = graded?.get(q.id);
        return (
          <fieldset key={q.id} className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
            <legend className="sr-only">Question {qi + 1}</legend>
            <p className="text-xs font-mono uppercase tracking-wider text-gray-500">
              Question {qi + 1} of {quiz.questions.length}
            </p>
            <p className="mt-1 font-semibold leading-relaxed text-gray-200">{q.prompt}</p>
            <div className="mt-4 space-y-2">
              {q.options.map((option, oi) => {
                const chosen = answers[q.id] === oi;
                let style = chosen ? "border-violet-500 bg-violet-500/10 text-gray-100" : "border-gray-800 text-gray-300 hover:border-gray-600";
                if (r) {
                  if (oi === r.correctIndex) style = "border-emerald-500 bg-emerald-500/10 text-emerald-300";
                  else if (oi === r.selectedIndex) style = "border-rose-500 bg-rose-500/10 text-rose-300";
                  else style = "border-gray-800 text-gray-500";
                }
                return (
                  <label key={oi} className={`flex items-center gap-3 rounded-2xl border p-3 text-sm transition ${style} ${r ? "" : "cursor-pointer"}`}>
                    <input
                      type="radio"
                      name={q.id}
                      checked={chosen}
                      disabled={Boolean(r)}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                      className="accent-violet-500"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {r && (
              <div className="mt-4 flex gap-2 rounded-2xl border border-gray-800 bg-gray-950 p-4 text-sm">
                {r.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-label="Correct" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" aria-label="Incorrect" />
                )}
                <p className="leading-relaxed text-gray-400">{r.explanation}</p>
              </div>
            )}
          </fieldset>
        );
      })}

      {error && <ErrorMessage error={error} />}

      <div className="flex justify-end">
        {result ? (
          <button
            type="button"
            onClick={begin}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
            Try a new set
          </button>
        ) : (
          <button
            type="submit"
            disabled={busy || !answeredAll}
            className="quiz-submit inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit answers
          </button>
        )}
      </div>
    </form>
  );
}
