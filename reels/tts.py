#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = [
#   "kokoro>=0.9.4",
#   "torch",
#   "soundfile",
#   "pip",
#   "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl",
# ]
#
# # CPU-only torch: the default Linux wheel drags in ~3 GB of CUDA libraries.
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
#
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# ///
"""Local voiceover for openfeed reels with Kokoro TTS (offline after the first model download).

    uv run --script reels/tts.py --feed reels/fixtures/2026-07-26.json --out out/reel-audio
    uv run --script reels/tts.py --script narration.json --out out/reel-audio

--feed builds a narration from an openfeed day (top --items by score).
--script takes { "segments": [{ "id": "intro", "text": "..." }, ...] } directly.

Writes to --out:
  <id>.wav        one clip per segment (24 kHz mono)
  voiceover.wav   all clips joined with short pauses, for listening
  timings.json    { sampleRate, segments: [{ id, text, file, duration, words: [{ text, start, end }] }] }
  perf.json       load / synthesis times and real-time factor
and appends a perf table to $GITHUB_STEP_SUMMARY when running in GitHub Actions.
"""
import argparse, os, pathlib, platform, time, warnings

T0 = time.perf_counter()
warnings.filterwarnings("ignore")
import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

from narration import add_source_args, load_segments, write_report

T_IMPORT = time.perf_counter() - T0
SR = 24000
GAP = 0.35  # seconds of silence between segments in voiceover.wav


ap = argparse.ArgumentParser()
add_source_args(ap)
ap.add_argument("--voice", default="af_heart")
ap.add_argument("--speed", type=float, default=1.05)
args = ap.parse_args()

segments = load_segments(args)

out = pathlib.Path(args.out)
out.mkdir(parents=True, exist_ok=True)

t = time.perf_counter()
pipe = KPipeline(lang_code=args.voice[0], repo_id="hexgrad/Kokoro-82M")
pipe.load_voice(args.voice)
T_LOAD = time.perf_counter() - t

result, joined, synth_total = [], [], 0.0
for seg in segments:
    t = time.perf_counter()
    chunks, words, offset = [], [], 0.0
    for r in pipe(seg["text"], voice=args.voice, speed=args.speed, split_pattern=r"\n+"):
        audio = r.audio.numpy() if r.audio is not None else np.zeros(0, dtype=np.float32)
        for tok in r.tokens or []:
            if tok.start_ts is None or tok.end_ts is None or not tok.text.strip():
                continue
            # Glue punctuation onto the previous word so captions read naturally.
            if words and not any(c.isalnum() for c in tok.text):
                words[-1]["text"] += tok.text
                words[-1]["end"] = round(offset + tok.end_ts, 3)
                continue
            words.append({"text": tok.text, "start": round(offset + tok.start_ts, 3), "end": round(offset + tok.end_ts, 3)})
        chunks.append(audio)
        offset += len(audio) / SR
    audio = np.concatenate(chunks) if chunks else np.zeros(0, dtype=np.float32)
    elapsed = time.perf_counter() - t
    synth_total += elapsed

    file = f"{seg['id']}.wav"
    sf.write(out / file, audio, SR)
    joined += [audio, np.zeros(int(GAP * SR), dtype=np.float32)]
    dur = len(audio) / SR
    result.append({"id": seg["id"], "text": seg["text"], "file": file, "duration": round(dur, 3), "words": words,
                   "synthSeconds": round(elapsed, 3)})
    print(f"  {seg['id']:>8}: {dur:5.1f}s audio in {elapsed:5.2f}s, {len(words)} timed words")

sf.write(out / "voiceover.wav", np.concatenate(joined), SR)
audio_total = sum(s["duration"] for s in result)
perf = {
    "engine": "kokoro",
    "machine": f"{platform.system()} {platform.machine()}, {os.cpu_count()} CPUs, torch {torch.__version__} ({torch.get_num_threads()} threads)",
    "voice": args.voice,
    "segments": len(result),
    "importSeconds": round(T_IMPORT, 2),
    "modelLoadSeconds": round(T_LOAD, 2),
    "synthSeconds": round(synth_total, 2),
    "audioSeconds": round(audio_total, 2),
    "realTimeFactor": round(synth_total / audio_total, 3) if audio_total else None,
    "timedWords": sum(len(s["words"]) for s in result),
    "totalSeconds": round(time.perf_counter() - T0, 2),
}
write_report(out, f"Kokoro-82M · {args.voice}", SR, result, perf)
