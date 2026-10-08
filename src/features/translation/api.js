import { api } from "../../shared/api/client";

// Client for server/src/routes/translate.js (English -> Indian languages via IndicTrans2).

let statusPromise = null;

/** { available, languages }. Checked once per page load. */
export const getTranslationStatus = () => {
  statusPromise ??= api("/api/translate/status").catch(() => ({ available: false, languages: {} }));
  return statusPromise;
};

/** Translate up to 50 short texts. Resolves with translations in the same order. */
export async function translateTexts(texts, lang) {
  const unique = [...new Set(texts)];
  const { translations } = await api("/api/translate", { method: "POST", body: { texts: unique, lang } });
  const byText = new Map(unique.map((t, i) => [t, translations[i]]));
  return texts.map((t) => byText.get(t));
}
