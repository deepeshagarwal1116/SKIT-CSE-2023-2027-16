import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ENGLISH, getLanguage } from "../../translation/languages";
import { getTranslationStatus, translateTexts } from "../../translation/api";
import { loadVoices, pickVoice, speak, speechSupported, stopSpeaking } from "./speech";

const PREFS_KEY = "algoVisualizerNarration";

const readPrefs = () => {
  try {
    return { enabled: false, language: ENGLISH, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
  } catch {
    return { enabled: false, language: ENGLISH };
  }
};

/** What a step says out loud: its translation, else its English narration, else the message. */
export const spokenText = (step) => step?.spoken ?? step?.narration ?? step?.message ?? "";

/**
 * Reads each visualizer step aloud, in English or an Indian language, and keeps autoplay in
 * sync: while a step is being spoken the visualizer holds before moving to the next one.
 *
 *   const visualizer = useVisualizer();
 *   const narration = useNarration(visualizer);
 *   visualizer.load(await narration.prepare(steps));   // translates when needed
 *
 * Steps should carry `narration` (plain English sentence written to be spoken).
 */
export function useNarration(visualizer) {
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
    return stopSpeaking;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* preferences are a convenience only */
    }
  }, [prefs]);

  /** Attach `spoken` translations to the steps for the chosen language. */
  const prepare = useCallback(
    async (steps, targetLanguage = language) => {
      const plain = steps.map(({ spoken: _ignored, ...step }) => step);
      if (targetLanguage === ENGLISH) return plain;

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

  const { history, isLoaded, currentStep, setHold, replaceHistory } = visualizer;
  const currentStepData = history[currentStep];

  // Re-translate what is on screen when the language changes.
  const previousLanguage = useRef(language);
  useEffect(() => {
    if (previousLanguage.current === language) return;
    previousLanguage.current = language;
    if (isLoaded && history.length) prepare(history, language).then(replaceHistory);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run only when the language changes
  }, [language]);

  // Speak each step as it appears. useLayoutEffect sets the hold before autoplay can move on.
  const text = spokenText(currentStepData);
  const canSpeak = enabled && supported && isLoaded && Boolean(text) && (voice || language === ENGLISH);
  useLayoutEffect(() => {
    if (!canSpeak) {
      setHold(false);
      return undefined;
    }
    let active = true;
    setHold(true);
    speak(text, voice).then(() => {
      if (active) setHold(false);
    });
    return () => {
      active = false;
    };
  }, [canSpeak, text, currentStep, voice, setHold]);

  useEffect(() => {
    if (!enabled || !isLoaded) stopSpeaking();
  }, [enabled, isLoaded]);

  const missingVoice = enabled && supported && voices.length > 0 && !voice && language !== ENGLISH;

  return {
    supported,
    enabled,
    language,
    languageInfo: lang,
    preparing,
    serviceAvailable: service.available,
    serviceChecked: service.checked,
    notice: missingVoice
      ? `This browser has no ${lang.label} voice, so the explanation is shown as text only. Chrome and Edge include Hindi voices.`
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
