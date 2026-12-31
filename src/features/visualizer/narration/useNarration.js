import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ENGLISH, LANGUAGES, getLanguage } from "../../translation/languages";
import { getTranslationStatus, translateTexts } from "../../translation/api";
import { loadVoices, pauseSpeaking, pickVoice, speak, speechRateForSpeed, speechSupported, stopSpeaking } from "./speech";

const PREFS_KEY = "algoVisualizerNarration";

const readPrefs = () => {
  try {
    return { enabled: false, language: ENGLISH, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
  } catch {
    return { enabled: false, language: ENGLISH };
  }
};

/** The explanation shown for a step: its translation, else its English narration, else the message. */
export const spokenText = (step) => step?.spoken ?? step?.narration ?? step?.message ?? "";

/** What the voice reads: a separate speech version when there is one (Hinglish in Devanagari). */
export const speechText = (step) => step?.speech ?? spokenText(step);

/**
 * Reads each visualizer step aloud, in English or an Indian language, and keeps autoplay in
 * sync: while a step is being spoken the visualizer holds before moving to the next one.
 *
 *   const visualizer = useVisualizer();
 *   const narration = useNarration(visualizer);
 *   visualizer.load(await narration.prepare(steps));   // translates when needed
 *
 * Steps should carry `narration` (plain English sentence written to be spoken) and may
 * carry `authored[languageCode]` = { text, speech } for hand-written languages (Hinglish).
 */
export function useNarration(visualizer) {
  const { pathname } = useLocation();
  const [prefs, setPrefs] = useState(readPrefs);
  const [voices, setVoices] = useState([]);
  const [service, setService] = useState({ available: false, checked: false });
  const [preparing, setPreparing] = useState(false);
  const [notice, setNotice] = useState("");
  const latestRequest = useRef(0);

  const { enabled, language } = prefs;
  const lang = getLanguage(language);
  const voice = pickVoice(voices, lang.speech);
  const supported = speechSupported();

  useEffect(() => {
    loadVoices().then(setVoices);
    getTranslationStatus().then((s) => setService({ available: s.available, checked: true }));
  }, []);

  useLayoutEffect(() => {
    const stopWhenHidden = () => {
      if (document.visibilityState === "hidden") stopSpeaking();
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    window.addEventListener("pagehide", stopSpeaking);
    return () => {
      document.removeEventListener("visibilitychange", stopWhenHidden);
      window.removeEventListener("pagehide", stopSpeaking);
      stopSpeaking();
    };
  }, [pathname]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* preferences are a convenience only */
    }
  }, [prefs]);

  /** Attach the chosen language to the steps: `spoken` (shown) and optionally `speech` (read). */
  const prepare = useCallback(
    async (steps, targetLanguage = language) => {
      const plain = steps.map(({ spoken: _spoken, speech: _speech, ...step }) => step);
      if (targetLanguage === ENGLISH) return plain;

      // Hand-written languages come with the steps; no translation service needed.
      if (getLanguage(targetLanguage).authored) {
        setNotice("");
        if (!plain.every((s) => s.authored?.[targetLanguage])) {
          setNotice(`${getLanguage(targetLanguage).label} is not written for this visualizer yet. Showing English.`);
          return plain;
        }
        return plain.map((s) => ({ ...s, spoken: s.authored[targetLanguage].text, speech: s.authored[targetLanguage].speech }));
      }

      const request = ++latestRequest.current;
      setPreparing(true);
      setNotice("");
      try {
        const translations = await translateTexts(plain.map((s) => s.narration ?? s.message), targetLanguage);
        return plain.map((step, i) => ({ ...step, spoken: translations[i] }));
      } catch (err) {
        setNotice(`${err.message} Showing and narrating in English.`);
        return plain;
      } finally {
        if (request === latestRequest.current) setPreparing(false);
      }
    },
    [language]
  );

  const { history, isLoaded, currentStep, speed, isPaused, setHold, replaceHistory } = visualizer;
  const currentStepData = history[currentStep];

  // Re-translate what is on screen when the language changes.
  const previousLanguage = useRef(language);
  useEffect(() => {
    if (previousLanguage.current === language) return undefined;
    previousLanguage.current = language;
    if (!isLoaded || !history.length) return undefined;
    // A long lesson can take a while: drop the answer if the language has changed again.
    let latest = true;
    prepare(history, language).then((steps) => {
      if (latest) replaceHistory(steps);
    });
    return () => {
      latest = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run only when the language changes
  }, [language]);

  // Speak each step as it appears. useLayoutEffect sets the hold before autoplay can move on.
  const text = speechText(currentStepData);
  const canSpeak = enabled && supported && isLoaded && Boolean(text) && (voice || language === ENGLISH);
  const playbackRate = speechRateForSpeed(speed);
  useLayoutEffect(() => {
    if (isPaused) {
      pauseSpeaking();
      return undefined;
    }
    if (!canSpeak) {
      setHold(false);
      return undefined;
    }
    let active = true;
    setHold(true);
    speak(text, voice, {
      rate: playbackRate,
      englishNumbers: language === "hinglish",
    }).then(() => {
      if (active) setHold(false);
    });
    return () => {
      active = false;
    };
  }, [canSpeak, text, currentStep, voice, playbackRate, language, isPaused, setHold]);

  useEffect(() => {
    if (!enabled || !isLoaded) stopSpeaking();
  }, [enabled, isLoaded]);

  const missingVoice = enabled && supported && voices.length > 0 && !voice && language !== ENGLISH;
  // Hinglish is spoken by a Hindi voice, so name the voice language, not the display language.
  const voiceLanguage = LANGUAGES.find((l) => l.speech === lang.speech && !l.authored)?.label ?? lang.label;

  return {
    supported,
    enabled,
    language,
    languageInfo: lang,
    preparing,
    serviceAvailable: service.available,
    serviceChecked: service.checked,
    notice: missingVoice
      ? `This browser has no ${voiceLanguage} voice, so the explanation is shown as text only. Chrome and Edge include Hindi voices.`
      : notice,
    voiceName: voice?.name ?? null,
    setEnabled: (on) => setPrefs((p) => ({ ...p, enabled: on })),
    setLanguage: (code) => {
      setNotice("");
      setPrefs((p) => ({ ...p, language: code }));
    },
    prepare,
  };
}
