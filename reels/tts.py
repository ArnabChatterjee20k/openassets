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
import argparse, json, os, pathlib, platform, re, time, warnings

T0 = time.perf_counter()
warnings.filterwarnings("ignore")
import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

torch.set_num_threads(os.cpu_count() or 1)  # torch defaults to physical cores; runners report 2 of 4
T_IMPORT = time.perf_counter() - T0
SR = 24000
GAP = 0.35  # seconds of silence between segments in voiceover.wav


def clean_title(title: str) -> tuple[str, str]:
    """'Deadlocks and downtime — PlanetScale' -> ('Deadlocks and downtime', 'PlanetScale')."""
    parts = re.split(r"\s+[—|–-]\s+", title.strip(), maxsplit=1)
    return (parts[0], parts[1]) if len(parts) == 2 else (title.strip(), "")


def feed_segments(feed: dict, n: int) -> list[dict]:
    items = sorted(feed["items"], key=lambda i: -i.get("score", 0))[:n]
    ordinals = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"]
    segs = [{"id": "intro", "text": f"Here are {len(items)} reads worth your time today, from openfeed."}]
    for k, item in enumerate(items):
        title, source = clean_title(item["title"])
        lead = f"{ordinals[k]}. {title}" + (f", from {source}." if source and source != title else ".")
        segs.append({"id": f"item-{k + 1}", "text": f"{lead}\n{item['summary'].strip()}"})
    segs.append({"id": "outro", "text": "That's the feed for today. Read them all on openfeed."})
    return segs


ap = argparse.ArgumentParser()
src = ap.add_mutually_exclusive_group(required=True)
src.add_argument("--feed", help="openfeed day JSON")
src.add_argument("--script", help="narration JSON with segments")
ap.add_argument("--out", required=True)
ap.add_argument("--items", type=int, default=5)
ap.add_argument("--voice", default="af_heart")
ap.add_argument("--speed", type=float, default=1.05)
args = ap.parse_args()

if args.feed:
    segments = feed_segments(json.loads(pathlib.Path(args.feed).read_text()), args.items)
else:
    segments = json.loads(pathlib.Path(args.script).read_text())["segments"]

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
(out / "timings.json").write_text(json.dumps({"sampleRate": SR, "segments": result}, indent=2))

audio_total = sum(s["duration"] for s in result)
words_total = sum(len(s["words"]) for s in result)
perf = {
    "machine": f"{platform.system()} {platform.machine()}, {os.cpu_count()} CPUs, torch {torch.__version__} ({torch.get_num_threads()} threads)",
    "voice": args.voice,
    "segments": len(result),
    "importSeconds": round(T_IMPORT, 2),
    "modelLoadSeconds": round(T_LOAD, 2),
    "synthSeconds": round(synth_total, 2),
    "audioSeconds": round(audio_total, 2),
    "realTimeFactor": round(synth_total / audio_total, 3) if audio_total else None,
    "timedWords": words_total,
    "totalSeconds": round(time.perf_counter() - T0, 2),
}
(out / "perf.json").write_text(json.dumps(perf, indent=2))
print(json.dumps(perf, indent=2))

if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
    rows = "\n".join(f"| `{s['id']}` | {s['duration']:.1f}s | {s['synthSeconds']:.2f}s | {len(s['words'])} |" for s in result)
    with open(summary, "a") as f:
        f.write(f"""## Kokoro TTS on {perf['machine']}

| | |
|---|---|
| Python imports | {perf['importSeconds']}s |
| Model + voice load | {perf['modelLoadSeconds']}s |
| Synthesis | {perf['synthSeconds']}s for {perf['audioSeconds']}s of audio |
| **Real-time factor** | **{perf['realTimeFactor']}** (lower is faster; &lt;1 = faster than real time) |
| Timed words (for captions) | {perf['timedWords']} |
| Script total | {perf['totalSeconds']}s |

| Segment | Audio | Synth | Words |
|---|---|---|---|
{rows}
""")
