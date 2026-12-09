#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = [
#   "qwen-tts==0.1.1",
#   "torch",
#   "torchaudio",
#   "soundfile",
#   "numpy",
#   "faster-whisper",
# ]
#
# # CPU-only torch: the default Linux wheel drags in ~3 GB of CUDA libraries.
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# torchaudio = { index = "pytorch-cpu" }
#
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# ///
"""Voiceover with Qwen3-TTS (0.6B CustomVoice, Apache-2.0) on CPU, plus faster-whisper word timings.

    uv run --script reels/tts_qwen.py --script reels/fixtures/narration-sample.json --out out/qwen
    uv run --script reels/tts_qwen.py --feed reels/fixtures/2026-07-26.json --out out/qwen --speaker Aiden

Same outputs as tts.py (per-segment WAVs, voiceover.wav, timings.json, perf.json, run summary).
Qwen3-TTS returns no timings, so each clip is transcribed with Whisper to get word times for
captions. The transcript also tells us whether the model dropped or invented words: `match` is the
share of the script's words that Whisper heard, in order.
"""
import argparse, difflib, os, pathlib, platform, re, time, warnings

T0 = time.perf_counter()
warnings.filterwarnings("ignore")
import librosa
import numpy as np
import soundfile as sf
import torch
from faster_whisper import WhisperModel
from qwen_tts import Qwen3TTSModel

from narration import add_source_args, align_caption_words, load_segments, write_report

T_IMPORT = time.perf_counter() - T0
GAP = 0.35

ap = argparse.ArgumentParser()
add_source_args(ap)
ap.add_argument("--model", default="Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice")
ap.add_argument("--speaker", default="Ryan", help="English speakers: Ryan, Aiden")
ap.add_argument("--instruct", default="Warm, relaxed and conversational, like a friend sharing something interesting.")
ap.add_argument("--whisper", default="base.en")
args = ap.parse_args()

segments = load_segments(args)
out = pathlib.Path(args.out)
out.mkdir(parents=True, exist_ok=True)

t = time.perf_counter()
model = Qwen3TTSModel.from_pretrained(args.model, device_map="cpu", dtype=torch.float32, attn_implementation="sdpa")
T_LOAD = time.perf_counter() - t
t = time.perf_counter()
whisper = WhisperModel(args.whisper, device="cpu", compute_type="int8")
T_WHISPER_LOAD = time.perf_counter() - t


def synth(text: str):
    kw = dict(text=text, language="English", speaker=args.speaker)
    try:
        return model.generate_custom_voice(**kw, instruct=args.instruct)
    except TypeError:  # in case this checkpoint takes no style instruction
        return model.generate_custom_voice(**kw)


def norm(s: str) -> list[str]:
    return re.findall(r"[a-z0-9']+", s.lower())


result, joined, synth_total, align_total, sr = [], [], 0.0, 0.0, 24000
for seg in segments:
    # `speak` is what the voice reads (spoken spellings like "My S Q L"); `text` is what captions show.
    text = (seg.get("speak") or seg["text"]).replace("\n", " ")
    t = time.perf_counter()
    wavs, sr = synth(text)
    audio = np.asarray(wavs[0], dtype=np.float32)
    elapsed = time.perf_counter() - t
    synth_total += elapsed

    file = f"{seg['id']}.wav"
    sf.write(out / file, audio, sr)
    joined += [audio, np.zeros(int(GAP * sr), dtype=np.float32)]

    t = time.perf_counter()
    # Hand Whisper the samples (16 kHz) rather than the file: its PyAV decoder clashes with the av
    # version qwen-tts pulls in.
    pcm16k = librosa.resample(audio, orig_sr=sr, target_sr=16000)
    parts, _ = whisper.transcribe(pcm16k, language="en", word_timestamps=True, beam_size=1)
    heard_words = [{"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for p in parts for w in p.words]
    words = align_caption_words(seg["text"].replace("\n", " "), heard_words)
    align_total += time.perf_counter() - t
    heard = norm(" ".join(w["text"] for w in heard_words))
    # Whisper writes normal spellings ("HTML"), so score against both the spoken and the caption text.
    def overlap(want: list[str]) -> float:
        return sum(b.size for b in difflib.SequenceMatcher(None, want, heard).get_matching_blocks()) / max(len(want), 1)
    match = max(overlap(norm(text)), overlap(norm(seg["text"])))

    dur = len(audio) / sr
    result.append({"id": seg["id"], "text": seg["text"], "file": file, "duration": round(dur, 3), "words": words, "heard": heard_words,
                   "synthSeconds": round(elapsed, 3), "match": round(match, 3)})
    print(f"  {seg['id']:>8}: {dur:5.1f}s audio in {elapsed:6.2f}s, {len(words)} timed words, {match:.0%} as written")

sf.write(out / "voiceover.wav", np.concatenate(joined), sr)
audio_total = sum(s["duration"] for s in result)
perf = {
    "engine": "qwen3-tts",
    "model": args.model,
    "machine": f"{platform.system()} {platform.machine()}, {os.cpu_count()} CPUs, torch {torch.__version__} ({torch.get_num_threads()} threads)",
    "voice": args.speaker,
    "segments": len(result),
    "importSeconds": round(T_IMPORT, 2),
    "modelLoadSeconds": round(T_LOAD, 2),
    "synthSeconds": round(synth_total, 2),
    "audioSeconds": round(audio_total, 2),
    "realTimeFactor": round(synth_total / audio_total, 3) if audio_total else None,
    "whisperLoadSeconds": round(T_WHISPER_LOAD, 2),
    "whisperAlignSeconds": round(align_total, 2),
    "timedWords": sum(len(s["words"]) for s in result),
    "wordsAsWritten": round(sum(s["match"] for s in result) / max(len(result), 1), 3),
    "totalSeconds": round(time.perf_counter() - T0, 2),
}
write_report(out, f"Qwen3-TTS 0.6B · {args.speaker}", sr, result, perf, {
    "Whisper word timings": f"{perf['whisperAlignSeconds']}s (+{perf['whisperLoadSeconds']}s load)",
    "Words spoken as written": f"{perf['wordsAsWritten']:.0%}",
})
