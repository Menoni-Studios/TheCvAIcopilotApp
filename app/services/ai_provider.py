import os
import time

from google import genai
from dotenv import load_dotenv

load_dotenv()

# Change 14 — Primary model is now gemini-3.6-flash.
# It worked end-to-end on 2026-12-08 (200, score 88/100) while
# gemini-4-hydrogen, gemini-3.8-flash and gemini-3.1-flash-lite
# were all 503 at the same moment.
# Change it in .env with GEMINI_MODEL=... — no code change needed.
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")

# Change 14 — Cascade: if the first model fails, try the second,
# then the third, and so on, through every other free model.
# Order is lightest / most reliable first, then the rest.
# You can change the order in .env with GEMINI_FALLBACK_MODELS=...
# (comma-separated, no spaces).
FALLBACK_MODELS = [
    m.strip()
    for m in os.getenv(
        "GEMINI_FALLBACK_MODELS",
        "gemini-3.5-flash-lite,gemini-4-hydrogen,gemini-3.8-flash,gemini-3.1-flash-lite",
    ).split(",")
    if m.strip()
]


def _get_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not set. "
            "Create a .env file with GEMINI_API_KEY=your-key "
            "or set it in your environment."
        )
    return genai.Client(api_key=api_key)


def _is_busy(error):
    # Gemini returns 503 UNAVAILABLE when a model is overloaded.
    # That is temporary, not a broken key or a broken app.
    text = str(error)
    return (
        "503" in text
        or "UNAVAILABLE" in text
        or "high demand" in text
        or "429" in text
        or "RESOURCE_EXHAUSTED" in text
        or "Server disconnected" in text
        or "500" in text
    )


def _is_retired(error):
    # A model that is no longer available will never work,
    # so skip it and try the next model instead of stopping.
    text = str(error)
    return "404" in text or "NOT_FOUND" in text or "no longer available" in text


def ask_ai(prompt: str):
    client = _get_client()

    # Change 14 — full cascade, in order:
    #   1. gemini-3.6-flash (primary)
    #   2. gemini-3.5-flash-lite
    #   3. gemini-4-hydrogen
    #   4. gemini-3.8-flash
    #   5. gemini-3.1-flash-lite
    # For each one, try twice, waiting 5 seconds before the second try.
    # Different free models are busy at different times, so trying
    # all five is much more likely to get through than one or two.
    models = [GEMINI_MODEL]
    for fallback in FALLBACK_MODELS:
        if fallback not in models:
            models.append(fallback)

    last_error = None
    for model in models:
        for attempt in (1, 2):
            try:
                response = client.models.generate_content(
                    model=model,
                    contents=prompt
                )
                return response.text
            except Exception as exc:
                last_error = exc
                # Retired model: do not retry it, move to the next one.
                if _is_retired(exc):
                    break
                # Only retry when Gemini says it is busy / overloaded.
                # A bad key or a bad prompt will not get better by
                # trying again, so those still fail straight away.
                if not _is_busy(exc):
                    raise
                if attempt == 1:
                    time.sleep(5)
                # otherwise, fall through to the next model

    # If we get here, every model was busy.
    raise RuntimeError(
        "Gemini is busy right now (503, high demand) on all models tried. "
        "Please try again in a minute. "
        "Last error: " + str(last_error)
    )
