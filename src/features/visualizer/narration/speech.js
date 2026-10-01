// Thin wrapper over the browser's Web Speech API (speechSynthesis).

export const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Voices load asynchronously in Chrome; resolve once they are available. */
export function loadVoices() {
  if (!speechSupported()) return Promise.resolve([]);
  const now = window.speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500); // some browsers never fire the event
  });
}

/** Best voice for a BCP-47 tag such as "hi-IN": exact match, then same language. Null if none. */
export function pickVoice(voices, tag) {
  const lang = tag.split("-")[0];
  const norm = (v) => v.lang.replace("_", "-").toLowerCase();
  const exact = voices.filter((v) => norm(v) === tag.toLowerCase());
  const sameLang = voices.filter((v) => norm(v).split("-")[0] === lang);
  const pool = exact.length ? exact : sameLang;
  // Prefer natural/online voices, which sound much better than the legacy ones.
  return pool.find((v) => /natural|online|google/i.test(v.name)) ?? pool[0] ?? null;
}

let current = null;

/** Speak `text`; resolves when finished or interrupted. Any earlier speech is cancelled. */
export function speak(text, voice, { rate = 1 } = {}) {
  stopSpeaking();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = rate;
    u.onend = u.onerror = () => {
      if (current === u) current = null;
      resolve();
    };
    current = u;
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (!speechSupported()) return;
  current = null;
  window.speechSynthesis.cancel();
}
