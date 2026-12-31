import { api } from "../../shared/api/client";
import { createBatchTranslator } from "./batches";

// Client for server/src/routes/translate.js (English -> Indian languages via IndicTrans2).

let statusPromise = null;

/** { available, languages }. Checked once per page load. */
export const getTranslationStatus = () => {
  statusPromise ??= api("/api/translate/status").catch(() => ({ available: false, languages: {} }));
  return statusPromise;
};

/** translateTexts(texts, lang): any number of texts, translations in the same order. See batches.js. */
export const translateTexts = createBatchTranslator(async (texts, lang) => {
  const { translations } = await api("/api/translate", { method: "POST", body: { texts, lang } });
  return translations;
});
