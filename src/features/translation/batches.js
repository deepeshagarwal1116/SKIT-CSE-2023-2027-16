// Splits a lesson's explanations into requests the server accepts, and remembers the answers.
// No React and no network here, so it is easy to test; api.js passes in the function that sends.

/** The most texts one request may hold. Same limit as server/src/routes/translate.js. */
export const MAX_TEXTS = 50;

/**
 * Returns translate(texts, lang), which resolves with the translations in the same order.
 * - Repeated texts are sent once, and texts translated earlier are not sent again, so coming
 *   back to a language or replaying a lesson needs no request.
 * - Long lessons go out in batches, one after another: the translation service handles one
 *   request at a time, so sending them together would only make the later ones time out.
 *
 * @param send (texts, lang) => Promise<string[]>, called with at most MAX_TEXTS texts
 */
export function createBatchTranslator(send, { limit = 5000 } = {}) {
  const known = new Map();

  return async function translate(texts, lang) {
    const key = (text) => `${lang}\u0000${text}`;
    const answers = new Map();
    for (const text of texts) if (known.has(key(text))) answers.set(text, known.get(key(text)));

    const missing = [...new Set(texts)].filter((text) => !answers.has(text));
    for (let i = 0; i < missing.length; i += MAX_TEXTS) {
      const batch = missing.slice(i, i + MAX_TEXTS);
      const translations = await send(batch, lang);
      batch.forEach((text, n) => {
        answers.set(text, translations[n]);
        if (known.size >= limit) known.delete(known.keys().next().value); // drop the oldest
        known.set(key(text), translations[n]);
      });
    }
    return texts.map((text) => answers.get(text));
  };
}
