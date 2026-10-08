import { api } from "../../shared/api/client";

// Client for server/src/routes/chat.js (AI tutor answered by Gemini on the server).

let statusPromise = null;

/** { available }: false when the server has no Gemini key. Checked once per page load. */
export const getChatStatus = () => {
  statusPromise ??= api("/api/chat/status").catch(() => ({ available: false }));
  return statusPromise;
};

/** Ask the tutor. `history` is [{ role: "user" | "assistant", content }]; resolves with the reply text. */
export async function askTutor({ message, history, context }) {
  const { reply } = await api("/api/chat", { method: "POST", body: { message, history, context } });
  return reply;
}
