# Translator service (IndicTrans2)

Translates visualizer explanations from English into Indian languages so the narration can
be read and heard in the learner's language. Uses AI4Bharat's
[IndicTrans2](https://huggingface.co/ai4bharat/indictrans2-en-indic-dist-200M) (MIT licence),
the distilled 200M English→Indic model, which runs on a normal laptop CPU.

```
Browser ──/api/translate──► Express API (server/) ──► this service (127.0.0.1:8001) ──► IndicTrans2
```

The browser never calls this service directly, and the service only listens on this machine.
If it is not running, the app keeps working and narrates in English.

## One-time setup

1. **Python 3.10+ with PyTorch.** CPU build is enough:
   `pip install torch --index-url https://download.pytorch.org/whl/cpu`
2. **Packages:** `pip install -r translator/requirements.txt` (no C++ compiler needed: the
   IndicTransToolkit processor is included as `indictrans_processor.py`)
3. **Model access (the model is gated):**
   - Sign in at huggingface.co, open the model page above and accept the conditions.
   - Create a *read* token under Settings → Access Tokens.
   - Run `huggingface-cli login` (or `hf auth login`) and paste the token. Never commit it.
4. The first start downloads the model (about 1 GB) into `~/.cache/huggingface`.

## Run

```bash
python translator/app.py
```

Wait for `[translator] listening on http://127.0.0.1:8001`, then start the app as usual
(`npm run dev:all`). The Express API finds it through `TRANSLATOR_URL` (default
`http://127.0.0.1:8001`).

Quick check: `curl http://127.0.0.1:8001/health`

## Languages

Hindi, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam
(`LANGUAGES` in `app.py`, `server/src/routes/translate.js` and
`src/features/translation/languages.js`; keep the three lists in sync).

Speaking a language needs a voice for it in the browser. Chrome ("Google हिन्दी") and Edge
("Microsoft Swara") include Hindi; other languages depend on the browser and operating
system. Without a voice the translated text is still shown.

## Notes

- Translations are cached by the Express API, so replaying a visualization is instant.
- `TRANSLATOR_MODEL=ai4bharat/indictrans2-en-indic-1B` gives better quality but is slower
  on CPU and about 4 GB.
- For production without hosting a model, the same `/api/translate` route can call the
  Bhashini or Sarvam APIs instead; the frontend does not change.
