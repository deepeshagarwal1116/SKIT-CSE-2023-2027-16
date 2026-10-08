"""
Local translation service for AlgoVisualizer: English -> Indian languages with IndicTrans2.

Runs next to the Express API, which calls it (see server/src/routes/translate.js). The
browser never talks to this service directly.

    POST /translate  {"texts": ["..."], "lang": "hin_Deva"}  ->  {"translations": ["..."]}
    GET  /health                                              ->  {"ok": true, "model": "...", "languages": [...]}

Run:  python translator/app.py            (see translator/README.md for setup)
"""

import json
import os
import sys
import time
from http.server import BaseHTTPRequestHandler, HTTPServer

# Anaconda's PyTorch build can load two OpenMP runtimes on Windows and abort at import.
# This only affects this standalone service.
os.environ.setdefault("KMP_DUPLICATE_LIB_OK", "TRUE")

import torch  # noqa: E402
from indictrans_processor import IndicProcessor  # noqa: E402
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer  # noqa: E402

MODEL_NAME = os.environ.get("TRANSLATOR_MODEL", "ai4bharat/indictrans2-en-indic-dist-200M")
# The model ships its own Python code (trust_remote_code), so pin the reviewed version.
MODEL_REVISION = os.environ.get("TRANSLATOR_MODEL_REVISION", "173b94239f7c38886b2747b8d4a5db771a7e1232")
PORT = int(os.environ.get("TRANSLATOR_PORT", "8001"))
SRC_LANG = "eng_Latn"

# Languages the platform offers. IndicTrans2 supports more; add them here when needed.
LANGUAGES = {
    "hin_Deva": "Hindi",
    "ben_Beng": "Bengali",
    "mar_Deva": "Marathi",
    "guj_Gujr": "Gujarati",
    "pan_Guru": "Punjabi",
    "tam_Taml": "Tamil",
    "tel_Telu": "Telugu",
    "kan_Knda": "Kannada",
    "mal_Mlym": "Malayalam",
}

# 1 = greedy decoding: about 4x faster than beam search on CPU with near-identical output
# for short explanation sentences. Raise it for higher quality on a GPU.
NUM_BEAMS = int(os.environ.get("TRANSLATOR_BEAMS", "1"))

MAX_TEXTS = 50
MAX_CHARS = 500

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

print(f"[translator] loading {MODEL_NAME} on {DEVICE} ...", flush=True)
started = time.time()
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, revision=MODEL_REVISION, trust_remote_code=True)
model = AutoModelForSeq2SeqLM.from_pretrained(
    MODEL_NAME,
    revision=MODEL_REVISION,
    trust_remote_code=True,
    # float16 is only worth it on a GPU; CPUs are faster (and safer) in float32.
    torch_dtype=torch.float16 if DEVICE == "cuda" else torch.float32,
).to(DEVICE)
model.eval()
processor = IndicProcessor(inference=True)
print(f"[translator] ready in {time.time() - started:.1f}s", flush=True)

def translate(texts, lang):
    batch = processor.preprocess_batch(texts, src_lang=SRC_LANG, tgt_lang=lang)
    inputs = tokenizer(batch, truncation=True, padding="longest", return_tensors="pt").to(DEVICE)
    with torch.inference_mode():
        # use_cache=False: the model's own code breaks with the key/value cache of recent
        # transformers versions ("'NoneType' object has no attribute 'shape'").
        generated = model.generate(**inputs, max_length=256, num_beams=NUM_BEAMS, num_return_sequences=1, use_cache=False)
    decoded = tokenizer.batch_decode(generated, skip_special_tokens=True, clean_up_tokenization_spaces=True)
    return processor.postprocess_batch(decoded, lang=lang)


class Handler(BaseHTTPRequestHandler):
    def _send(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/health":
            return self._send(200, {"ok": True, "model": MODEL_NAME, "device": DEVICE, "languages": LANGUAGES})
        self._send(404, {"error": "Not found."})

    def do_POST(self):
        if self.path != "/translate":
            return self._send(404, {"error": "Not found."})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            payload = json.loads(self.rfile.read(min(length, 200_000)) or b"{}")
        except (ValueError, json.JSONDecodeError):
            return self._send(400, {"error": "Invalid JSON."})

        texts, lang = payload.get("texts"), payload.get("lang")
        if lang not in LANGUAGES:
            return self._send(400, {"error": f"Unsupported language: {lang}"})
        if (
            not isinstance(texts, list)
            or not 1 <= len(texts) <= MAX_TEXTS
            or not all(isinstance(t, str) and 0 < len(t) <= MAX_CHARS for t in texts)
        ):
            return self._send(400, {"error": f"Send 1-{MAX_TEXTS} texts of up to {MAX_CHARS} characters."})

        started = time.time()
        try:
            translations = translate(texts, lang)
        except Exception as err:  # keep the service alive and report the problem
            print(f"[translator] error: {err}", file=sys.stderr, flush=True)
            return self._send(500, {"error": "Translation failed."})
        print(f"[translator] {len(texts)} text(s) -> {lang} in {time.time() - started:.2f}s", flush=True)
        self._send(200, {"translations": translations})

    def log_message(self, *args):  # silence the default per-request access log
        pass


if __name__ == "__main__":
    # Only listen on this machine; the Express API is the public entry point.
    # Single-threaded on purpose: the model handles one batch at a time anyway, and PyTorch's
    # CPU thread pool runs about 3x slower when called from a new thread per request.
    server = HTTPServer(("127.0.0.1", PORT), Handler)
    print(f"[translator] listening on http://127.0.0.1:{PORT}", flush=True)
    server.serve_forever()
