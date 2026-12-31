// Thin wrapper over the browser's Web Speech API (speechSynthesis).
import { playbackSpeedMultiplier } from "../speed.js";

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

export const speechRateForSpeed = (speed) => {
  return playbackSpeedMultiplier(speed) * 0.9;
};

const SMALL_NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = ["", "thousand", "million", "billion", "trillion", "quadrillion"];

function underThousand(value) {
  const parts = [];
  if (value >= 100) {
    parts.push(SMALL_NUMBERS[Math.floor(value / 100)], "hundred");
    value %= 100;
  }
  if (value >= 20) {
    parts.push(TENS[Math.floor(value / 10)]);
    value %= 10;
  }
  if (value > 0) parts.push(SMALL_NUMBERS[value]);
  return parts;
}

function integerInEnglish(digits) {
  const value = BigInt(digits);
  if (value === 0n) return "zero";

  const parts = [];
  let remaining = value;
  let scale = 0;
  while (remaining > 0n && scale < SCALES.length) {
    const group = Number(remaining % 1000n);
    if (group) parts.unshift(...underThousand(group), ...(SCALES[scale] ? [SCALES[scale]] : []));
    remaining /= 1000n;
    scale++;
  }
  if (remaining > 0n) return [...digits].map((digit) => SMALL_NUMBERS[Number(digit)]).join(" ");
  return parts.join(" ");
}

function numberInEnglish(value) {
  const negative = value.startsWith("-");
  const unsigned = negative ? value.slice(1) : value;
  const [integer, fraction] = unsigned.replaceAll(",", "").split(".");
  const words = [integerInEnglish(integer)];
  if (fraction) words.push("point", ...[...fraction].map((digit) => SMALL_NUMBERS[Number(digit)]));
  return `${negative ? "minus " : ""}${words.join(" ")}`;
}

/** Use English number words inside Hinglish speech without switching utterances or voices. */
export function hinglishSpeechText(text) {
  return text
    .replace(/-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/g, numberInEnglish)
    .replace(/[,،，]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Speak one continuous utterance; optionally spell Hinglish numbers in English. */
export function speak(text, voice, { rate = 1, englishNumbers = false } = {}) {
  stopSpeaking();
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(englishNumbers ? hinglishSpeechText(text) : text);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = rate;
    utterance.onend = utterance.onerror = () => {
      if (current === utterance) current = null;
      resolve();
    };
    current = utterance;
    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking() {
  if (!speechSupported()) return;
  current = null;
  window.speechSynthesis.cancel();
}

export function pauseSpeaking() {
  if (speechSupported() && current) window.speechSynthesis.pause();
}
