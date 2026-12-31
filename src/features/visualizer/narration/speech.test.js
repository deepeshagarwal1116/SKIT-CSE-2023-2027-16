import test from "node:test";
import assert from "node:assert/strict";

import { hinglishSpeechText, pauseSpeaking, speak, speechRateForSpeed, stopSpeaking } from "./speech.js";
import { playbackSpeedMultiplier } from "../speed.js";

test("playback speed has a consistent multiplier and a slower normal pace", () => {
  assert.equal(playbackSpeedMultiplier(100), 0.4);
  assert.equal(playbackSpeedMultiplier(1000), 1);
  assert.equal(playbackSpeedMultiplier(1500), 1.5);
  assert.equal(playbackSpeedMultiplier(0), 0.4);
  assert.equal(playbackSpeedMultiplier(2000), 1.5);
  assert.equal(speechRateForSpeed(1000), 0.9);
  assert.ok(speechRateForSpeed(1500) > speechRateForSpeed(1000));
});

test("Hinglish numeric values are spoken as English words in one continuous sentence", () => {
  assert.equal(hinglishSpeechText("इंडेक्स 12 se 3.5 tak"), "इंडेक्स twelve se three point five tak");
  assert.equal(hinglishSpeechText("5, 1 aur 4"), "five one aur four");
  assert.equal(hinglishSpeechText("value 1,234"), "value one thousand two hundred thirty four");
  assert.equal(hinglishSpeechText("comma, हटाओ।"), "comma हटाओ।");
});

test("stopSpeaking immediately cancels browser speech", () => {
  const originalWindow = globalThis.window;
  let cancelled = false;
  globalThis.window = { speechSynthesis: { cancel: () => { cancelled = true; } } };

  try {
    stopSpeaking();
    assert.equal(cancelled, true);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test("pauseSpeaking pauses the active browser utterance", () => {
  const originalWindow = globalThis.window;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;
  let paused = false;
  globalThis.window = {
    speechSynthesis: {
      cancel: () => {},
      pause: () => { paused = true; },
      speak: () => {},
    },
  };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };

  try {
    speak("Current explanation", null);
    pauseSpeaking();
    assert.equal(paused, true);
    stopSpeaking();
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalUtterance === undefined) delete globalThis.SpeechSynthesisUtterance;
    else globalThis.SpeechSynthesisUtterance = originalUtterance;
  }
});
