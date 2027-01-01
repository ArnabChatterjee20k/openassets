// Write a reel's voiceover script from one openfeed day with `claude -p`.
//
//   pnpm exec tsx reels/narrate.ts --feed feeds/2026-07-26.json --out out/reel/narration.json [--items 3]
//
// Env: CLAUDE_MODEL (default claude-opus-5-5). The output is the narration format read by
// reels/tts_qwen.py (--script) and reels/render.ts; see reels/types.ts.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { narrationSchema, type Narration } from './types';

const arg = (name: string, fallback?: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};

const feedPath = arg('feed');
const outPath = arg('out');
if (!feedPath || !outPath) {
  console.error('usage: tsx reels/narrate.ts --feed <day.json> --out <narration.json> [--items 3]');
  process.exit(1);
}
const items = Number(arg('items', '3'));
const model = process.env.CLAUDE_MODEL ?? 'claude-opus-5-5';

const feed = JSON.parse(readFileSync(feedPath, 'utf8')) as {
  date: string;
  items: { title: string; summary: string; url: string; tags?: string[]; score?: number }[];
};
// Only the fields the script needs, to keep the prompt small.
const slim = feed.items.map(({ title, summary, url, tags, score }) => ({ title, summary, url, tags, score }));
const prompt = readFileSync(path.join(import.meta.dirname, 'prompts', 'narrate.md'), 'utf8')
  .replaceAll('{{DATE}}', feed.date)
  .replaceAll('{{ITEMS}}', String(Math.min(items, slim.length)))
  .replace('{{FEED}}', JSON.stringify(slim, null, 2));

function ask(extra = ''): string {
  const res = spawnSync('claude', ['-p', '--model', model, '--output-format', 'text'], {
    input: prompt + extra,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  if (res.status !== 0) throw new Error(`claude exited ${res.status}: ${res.stderr}`);
  return res.stdout;
}

function parse(raw: string): Narration {
  const json = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
  const data = narrationSchema.parse(JSON.parse(json));
  const urls = new Set(feed.items.map((i) => i.url));
  for (const s of data.segments) {
    if (s.kind === 'item' && s.url && !urls.has(s.url)) throw new Error(`${s.id}: url ${s.url} is not in the feed`);
  }
  return { ...data, date: feed.date };
}

let narration: Narration;
try {
  narration = parse(ask());
} catch (err) {
  console.warn(`First attempt unusable (${(err as Error).message}); retrying once.`);
  narration = parse(ask(`\n\nYour previous reply was rejected: ${(err as Error).message}. Reply with only the JSON.`));
}

mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(narration, null, 2));
const words = narration.segments.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
console.log(`✓ ${outPath}: "${narration.title}", ${narration.segments.length} segments, ${words} words`);
for (const s of narration.segments) console.log(`  ${s.id.padEnd(7)} ${s.text}${s.speak ? `\n          (speak: ${s.speak})` : ''}`);
