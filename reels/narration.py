"""Shared by the TTS engines in this folder: build the narration, and write timings/perf/summary.

Pure standard library, so every uv script here can import it (Python puts the script's own
directory on sys.path).
"""
import json, os, pathlib, re

ORDINALS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"]


def clean_title(title: str) -> tuple[str, str]:
    """'Deadlocks and downtime — PlanetScale' -> ('Deadlocks and downtime', 'PlanetScale')."""
    parts = re.split(r"\s+[—|–-]\s+", title.strip(), maxsplit=1)
    return (parts[0], parts[1]) if len(parts) == 2 else (title.strip(), "")


def feed_segments(feed: dict, n: int) -> list[dict]:
    """A plain narration straight from an openfeed day (top n items by score)."""
    items = sorted(feed["items"], key=lambda i: -i.get("score", 0))[:n]
    segs = [{"id": "intro", "text": f"Here are {len(items)} reads worth your time today, from openfeed."}]
    for k, item in enumerate(items):
        title, source = clean_title(item["title"])
        lead = f"{ORDINALS[k]}. {title}" + (f", from {source}." if source and source != title else ".")
        segs.append({"id": f"item-{k + 1}", "text": f"{lead}\n{item['summary'].strip()}"})
    segs.append({"id": "outro", "text": "That's the feed for today. Read them all on openfeed."})
    return segs


def add_source_args(ap) -> None:
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--feed", help="openfeed day JSON")
    src.add_argument("--script", help='narration JSON: { "segments": [{ "id", "text" }] }')
    ap.add_argument("--items", type=int, default=5, help="with --feed: how many items")
    ap.add_argument("--out", required=True)


def load_segments(args) -> list[dict]:
    if args.feed:
        return feed_segments(json.loads(pathlib.Path(args.feed).read_text()), args.items)
    return json.loads(pathlib.Path(args.script).read_text())["segments"]


def write_report(out: pathlib.Path, title: str, sample_rate: int, result: list[dict], perf: dict, extra_rows: dict | None = None) -> None:
    """timings.json + perf.json, a console dump, and a table on the GitHub Actions run summary."""
    (out / "timings.json").write_text(json.dumps({"sampleRate": sample_rate, "segments": result}, indent=2))
    (out / "perf.json").write_text(json.dumps(perf, indent=2))
    print(json.dumps(perf, indent=2))
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if not summary:
        return
    extra = "".join(f"| {k} | {v} |\n" for k, v in (extra_rows or {}).items())
    has_match = any("match" in s for s in result)
    rows = "\n".join(
        f"| `{s['id']}` | {s['duration']:.1f}s | {s['synthSeconds']:.2f}s | {len(s['words'])} |"
        + (f" {s.get('match', 0):.0%} |" if has_match else "")
        for s in result
    )
    with open(summary, "a") as f:
        f.write(f"""## {title}

_{perf['machine']}_

| | |
|---|---|
| Python imports | {perf['importSeconds']}s |
| Model load | {perf['modelLoadSeconds']}s |
| Synthesis | {perf['synthSeconds']}s for {perf['audioSeconds']}s of audio |
| **Real-time factor** | **{perf['realTimeFactor']}** (lower is faster; &lt;1 = faster than real time) |
{extra}| Script total | {perf['totalSeconds']}s |

| Segment | Audio | Synth | Timed words |{' Words spoken as written |' if has_match else ''}
|---|---|---|---|{'---|' if has_match else ''}
{rows}
""")
