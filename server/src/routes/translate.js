import { Router } from "express";
import { z } from "zod";
import { HttpError, parse } from "../utils/httpError.js";

// Translation of explanation text into Indian languages. The work is done by the local
// IndicTrans2 service in /translator; this route validates, caches and forwards, so the
// provider can be swapped (e.g. Bhashini or Sarvam) without changing the frontend.
//
// GET  /api/translate/status   -> { available, languages: { hin_Deva: "Hindi", ... } }
// POST /api/translate          { texts: string[], lang: "hin_Deva" } -> { translations: string[] }

export const LANGUAGES = {
  hin_Deva: "Hindi",
  ben_Beng: "Bengali",
  mar_Deva: "Marathi",
  guj_Gujr: "Gujarati",
  pan_Guru: "Punjabi",
  tam_Taml: "Tamil",
  tel_Telu: "Telugu",
  kan_Knda: "Kannada",
  mal_Mlym: "Malayalam",
};

const translateSchema = z.object({
  lang: z.enum(Object.keys(LANGUAGES), { errorMap: () => ({ message: "Unsupported language." }) }),
  texts: z.array(z.string().trim().min(1).max(500)).min(1).max(50),
});

/** Small in-memory cache, so replaying a visualization does not translate again. */
export function createCache(limit = 5000) {
  const map = new Map();
  return {
    get: (key) => map.get(key),
    set(key, value) {
      if (map.size >= limit) map.delete(map.keys().next().value); // drop the oldest entry
      map.set(key, value);
    },
  };
}

export function translateRouter(config, requireAuthMw, { fetchImpl = fetch } = {}) {
  const router = Router();
  const cache = createCache();
  router.use(requireAuthMw);

  const callService = async (path, init) => {
    let res;
    try {
      res = await fetchImpl(config.translatorUrl + path, { ...init, signal: AbortSignal.timeout(60_000) });
    } catch {
      throw new HttpError(503, "The translation service is not running.");
    }
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new HttpError(502, body?.error || "The translation service failed.");
    return body;
  };

  router.get("/status", async (_req, res) => {
    try {
      await callService("/health");
      res.json({ available: true, languages: LANGUAGES });
    } catch {
      res.json({ available: false, languages: LANGUAGES });
    }
  });

  router.post("/", async (req, res) => {
    const { texts, lang } = parse(translateSchema, req.body);
    const key = (text) => `${lang}\u0000${text}`;

    const missing = [...new Set(texts.filter((t) => cache.get(key(t)) === undefined))];
    if (missing.length) {
      const { translations } = await callService("/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: missing, lang }),
      });
      if (!Array.isArray(translations) || translations.length !== missing.length) {
        throw new HttpError(502, "The translation service returned an unexpected answer.");
      }
      missing.forEach((text, i) => cache.set(key(text), translations[i]));
    }

    res.json({ translations: texts.map((t) => cache.get(key(t))) });
  });

  return router;
}
