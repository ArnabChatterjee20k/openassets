// Render the openfeed reel MP4 from a narration and its voice clips.
//
//   pnpm exec tsx reels/render.ts --narration out/reel/narration.json --audio out/reel/audio \
//     --out out/reel/reel.mp4 [--stills out/reel/stills] [--music path/to/bed.mp3]
//
// --audio is the --out dir of reels/tts_qwen.py (WAVs + timings.json). It becomes the bundle's
// public dir, so the composition loads clips with staticFile(). --stills also writes a few PNG
// frames per scene for review.
import { appendFileSync, copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { narrationSchema, type ReelProps, type ReelSegment } from './types';
import { FPS, layout } from './remotion/timing';

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const narrationPath = arg('narration');
const audioDir = arg('audio');
const out = arg('out');
if (!narrationPath || !audioDir || !out) {
  console.error('usage: tsx reels/render.ts --narration <json> --audio <dir> --out <mp4> [--stills <dir>] [--music <file>]');
  process.exit(1);
}

const narration = narrationSchema.parse(JSON.parse(readFileSync(narrationPath, 'utf8')));
const timings = JSON.parse(readFileSync(path.join(audioDir, 'timings.json'), 'utf8')) as {
  segments: { id: string; file: string; duration: number; words: ReelSegment['words'] }[];
};
const byId = new Map(timings.segments.map((t) => [t.id, t]));
const segments: ReelSegment[] = narration.segments.map((s) => {
  const t = byId.get(s.id);
  if (!t) throw new Error(`no voice clip for segment ${s.id}`);
  return { ...s, file: t.file, duration: t.duration, words: t.words };
});

let music: string | undefined;
const musicPath = arg('music');
if (musicPath) {
  music = `music${path.extname(musicPath)}`;
  copyFileSync(musicPath, path.join(audioDir, music));
}

const props: ReelProps = { date: narration.date ?? '', title: narration.title, segments, music };
const root = path.resolve(import.meta.dirname, '..');

console.log('Bundling…');
let t = performance.now();
const serveUrl = await bundle({
  entryPoint: path.join(import.meta.dirname, 'remotion', 'index.tsx'),
  publicDir: path.resolve(audioDir),
  webpackOverride: (config) => ({
    ...config,
    resolve: { ...config.resolve, alias: { ...(config.resolve?.alias as object), '@': path.join(root, 'src') } },
  }),
});
const bundleSeconds = (performance.now() - t) / 1000;

const composition = await selectComposition({ serveUrl, id: 'OpenfeedReel', inputProps: props });
console.log(`Rendering ${composition.durationInFrames} frames (${(composition.durationInFrames / FPS).toFixed(1)}s)…`);
mkdirSync(path.dirname(out), { recursive: true });
t = performance.now();
let lastPct = -10;
await renderMedia({
  composition,
  serveUrl,
  codec: 'h264',
  outputLocation: out,
  inputProps: props,
  // Instagram wants AAC audio and yuv420p; Remotion's h264 defaults give both.
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 100);
    if (pct >= lastPct + 10) {
      lastPct = pct;
      console.log(`  ${pct}%`);
    }
  },
});
const renderSeconds = (performance.now() - t) / 1000;

const stillsDir = arg('stills');
if (stillsDir) {
  mkdirSync(stillsDir, { recursive: true });
  for (const { seg, from, frames } of layout(segments)) {
    for (const [label, at] of [['a', 0.25], ['b', 0.7]] as const) {
      const frame = from + Math.floor(frames * at);
      await renderStill({ composition, serveUrl, frame, inputProps: props, output: path.join(stillsDir, `${seg.id}-${label}.png`), scale: 0.5 });
    }
  }
}

const mb = statSync(out).size / 1e6;
const summary = {
  out,
  seconds: +(composition.durationInFrames / FPS).toFixed(1),
  sizeMB: +mb.toFixed(1),
  bundleSeconds: +bundleSeconds.toFixed(1),
  renderSeconds: +renderSeconds.toFixed(1),
};
console.log(JSON.stringify(summary, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `## Reel render\n\n| | |\n|---|---|\n| Length | ${summary.seconds}s (${composition.durationInFrames} frames) |\n| File | ${summary.sizeMB} MB |\n| Bundle | ${summary.bundleSeconds}s |\n| Render | ${summary.renderSeconds}s |\n\n`,
  );
}
