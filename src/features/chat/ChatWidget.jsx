import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, Send, X } from "lucide-react";
import { askTutor, getChatStatus } from "./api";
import { useScreenContext } from "./screenContext";

const MAX_HISTORY = 6;
const SUGGESTIONS = ["Explain this step", "Why did that happen?", "What is the time complexity?"];

// Floating AI tutor. It sends the algorithm and the visualizer step on screen with each
// question, so "why did these two swap?" is answered about what the student is looking at.
export default function ChatWidget({ algorithmTitle, topicTitle }) {
  const screen = useScreenContext();
  const [open, setOpen] = useState(false);
  const [available, setAvailable] = useState(true);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    let active = true;
    getChatStatus().then((s) => active && setAvailable(s.available));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy, open]);

  const send = async (text) => {
    const message = text.trim();
    if (!message || busy) return;
    const history = messages
      .filter((m) => !m.error)
      .slice(-MAX_HISTORY)
      .map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { role: "user", content: message }]);
    setDraft("");
    setBusy(true);
    try {
      const reply = await askTutor({ message, history, context: { algorithmTitle, topicTitle, ...screen } });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", content: err.message, error: true }]);
    } finally {
      setBusy(false);
    }
  };

  // Rendered into <body>: a page wrapper with a CSS transform would otherwise become the
  // containing block of "fixed" and push the widget to the bottom of the page.
  return createPortal(
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="AI tutor"
          className="chat-panel flex h-[28rem] max-h-[75vh] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-gray-800 px-4 py-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-gray-200">
                <Bot className="h-4 w-4 text-violet-400" aria-hidden="true" /> AI Tutor
              </h2>
              <p className="text-xs text-gray-500">
                {screen?.totalSteps ? `Step ${screen.currentStep + 1} of ${screen.totalSteps}` : algorithmTitle}
              </p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="cursor-pointer rounded-lg p-1 text-gray-400 hover:text-gray-200">
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm" aria-live="polite">
            {!available && (
              <p className="rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">The AI tutor is not set up on this server yet (no Gemini key).</p>
            )}
            {messages.length === 0 && available && (
              <div>
                <p className="text-gray-400">Ask me anything about {algorithmTitle}. I can see the step you are on.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="cursor-pointer rounded-full border border-gray-700 px-3 py-1 text-xs text-gray-300 hover:border-violet-400 hover:text-violet-300"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <p
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 leading-relaxed ${
                    m.role === "user" ? "bg-violet-500/25 text-violet-100" : m.error ? "bg-rose-500/10 text-rose-300" : "bg-gray-800 text-gray-200"
                  }`}
                >
                  {m.content}
                </p>
              </div>
            ))}
            {busy && <p className="text-xs text-gray-500">Thinking…</p>}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
            className="flex gap-2 border-t border-gray-800 p-3"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={600}
              placeholder="Ask a question…"
              disabled={!available}
              aria-label="Your question"
              className="min-w-0 flex-1 rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-gray-200 outline-none focus:border-violet-400"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim() || !available}
              aria-label="Send"
              className="cursor-pointer rounded-xl bg-violet-500 px-3 text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close AI tutor" : "Open AI tutor"}
        className="flex cursor-pointer items-center gap-2 rounded-full bg-violet-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-violet-400"
      >
        <Bot className="h-5 w-5" aria-hidden="true" /> AI Tutor
      </button>
    </div>,
    document.body
  );
}
