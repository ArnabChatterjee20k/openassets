// The openfeed daily reel: 1080×1920, one scene per voice clip, word-synced captions.
// Palette and type follow openfeed's site (cream, ink, burnt orange; chunky serif + clean sans).
import type { CSSProperties } from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, Grain, prog, springAt } from '@/kit';
import { FONTS } from '@/lib/fonts';
import type { ReelProps, ReelSegment, Word } from '../types';
import { FPS, W, layout } from './timing';

const C = {
  bg: '#f5ead8',
  surface: '#ebddc5',
  ink: '#201e1d',
  accent: '#c67139',
  muted: 'rgba(32,30,29,0.55)',
};
const HEAD = FONTS.youngserif; // closest bundled face to openfeed's Caprasimo
const BODY = FONTS.outfit; // stands in for Figtree

// Instagram covers the top ~200px (header) and bottom ~400px (caption, buttons) and the right
// ~140px (like/comment rail); keep text inside.
const SAFE = { top: 210, bottom: 1540, left: 72, right: W - 150 };

export function Reel({ title, date, segments, music }: ReelProps) {
  const frame = useCurrentFrame();
  const spans = layout(segments);
  const items = segments.filter((s) => s.kind === 'item');

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <Backdrop frame={frame} />

      {spans.map(({ seg, from, frames }) => (
        <Sequence key={seg.id} from={from} durationInFrames={frames} name={seg.id}>
          <Html5Audio src={staticFile(seg.file)} />
          {seg.kind === 'intro' && <Intro title={title} items={items} frames={frames} />}
          {seg.kind === 'item' && <Item seg={seg} index={items.indexOf(seg)} total={items.length} frames={frames} />}
          {seg.kind === 'outro' && <Outro frames={frames} />}
          <Captions words={seg.words} />
        </Sequence>
      ))}

      {music ? <Html5Audio src={staticFile(music)} volume={0.12} loop /> : null}

      <Header date={date} spans={spans} frame={frame} />
      <Grain opacity={0.07} frame={frame} />
    </AbsoluteFill>
  );
}

/* ───────────────────────── chrome ───────────────────────── */

function Backdrop({ frame }: { frame: number }) {
  const drift = Math.sin(frame / 90) * 40;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          width: 1300,
          height: 1300,
          left: -380 + drift,
          top: 260,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.accent}2e 0%, transparent 62%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1000,
          height: 1000,
          right: -420,
          top: 1050 - drift,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.surface} 0%, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
}

function Header({ date, spans, frame }: { date: string; spans: ReturnType<typeof layout>; frame: number }) {
  const label = formatDate(date);
  return (
    <>
      {/* Story-style progress: one bar per segment. */}
      <div style={{ position: 'absolute', top: 96, left: SAFE.left, right: W - SAFE.right + 78, display: 'flex', gap: 10 }}>
        {spans.map(({ seg, from, frames }) => (
          <div key={seg.id} style={{ flex: seg.kind === 'item' ? 3 : 1, height: 8, borderRadius: 4, background: 'rgba(32,30,29,0.14)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${clamp((frame - from) / frames) * 100}%`, background: C.ink, borderRadius: 4 }} />
          </div>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 134,
          left: SAFE.left,
          right: W - SAFE.right + 78,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Wordmark size={50} />
        <div
          style={{
            fontFamily: BODY,
            fontWeight: 500,
            fontSize: 28,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: C.ink,
            border: `2px solid ${C.ink}`,
            borderRadius: 999,
            padding: '8px 22px',
          }}
        >
          {label}
        </div>
      </div>
    </>
  );
}

function Wordmark({ size }: { size: number }) {
  return (
    <div style={{ fontFamily: HEAD, fontSize: size, color: C.ink, lineHeight: 1, display: 'flex', alignItems: 'baseline' }}>
      openfeed
      <span style={{ display: 'inline-block', width: size * 0.22, height: size * 0.22, borderRadius: '50%', background: C.accent, marginLeft: size * 0.08 }} />
    </div>
  );
}

/* ───────────────────────── scenes ───────────────────────── */

/** Fade + lift out over the last few frames of a scene. */
const exitStyle = (frame: number, frames: number): CSSProperties => {
  const t = prog(frame, frames - 9, 9, ease.in);
  return { opacity: 1 - t, translate: `0 ${-40 * t}px` };
};

function Intro({ title, items, frames }: { title: string; items: ReelSegment[]; frames: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = title.split(' ');
  return (
    <AbsoluteFill style={{ ...exitStyle(frame, frames) }}>
      <div style={{ position: 'absolute', top: 330, left: SAFE.left, right: W - SAFE.right }}>
        <div
          style={{
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: 34,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: C.accent,
            opacity: prog(frame, 2, 14),
          }}
        >
          Today's feed · {items.length} reads
        </div>
        <div style={{ fontFamily: HEAD, fontSize: 150, lineHeight: 0.98, color: C.ink, marginTop: 28, display: 'flex', flexWrap: 'wrap', columnGap: '0.24em' }}>
          {words.map((w, i) => {
            const t = springAt(frame, 6 + i * 5, fps, { damping: 14, stiffness: 140 });
            return (
              <span key={i} style={{ display: 'inline-block', opacity: clamp(t * 1.5), translate: `0 ${(1 - t) * 70}px`, rotate: `${(1 - t) * -6}deg` }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>

      {/* The day's sources as a fanned stack of cards. */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 930, height: 420 }}>
        {items.map((it, i) => {
          const t = springAt(frame, 16 + i * 6, fps, { damping: 13, stiffness: 120 });
          const spread = i - (items.length - 1) / 2;
          return (
            <div
              key={it.id}
              style={{
                position: 'absolute',
                left: W / 2 - 300 + spread * 150,
                top: 40 + Math.abs(spread) * 30,
                width: 600,
                height: 330,
                borderRadius: 36,
                background: i % 2 ? C.surface : '#fbf4e8',
                border: `3px solid ${C.ink}`,
                boxShadow: '0 18px 40px rgba(46,43,37,0.18)',
                padding: 40,
                rotate: `${spread * 7 * t}deg`,
                translate: `0 ${(1 - t) * 500}px`,
                opacity: clamp(t * 2),
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ fontFamily: HEAD, fontSize: 64, color: C.accent }}>{String(i + 1).padStart(2, '0')}</div>
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 36, color: C.ink }}>{it.source ?? ''}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function Item({ seg, index, total, frames }: { seg: ReelSegment; index: number; total: number; frames: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = springAt(frame, 0, fps, { damping: 15, stiffness: 120 });
  const num = springAt(frame, 2, fps, { damping: 11, stiffness: 150 });
  const float = Math.sin(frame / 22) * 6;
  const headline = seg.headline ?? seg.text;
  const domain = seg.url ? hostname(seg.url) : '';

  return (
    <AbsoluteFill style={{ ...exitStyle(frame, frames) }}>
      <div style={{ position: 'absolute', top: 280, left: SAFE.left, display: 'flex', alignItems: 'baseline', gap: 22 }}>
        <div style={{ fontFamily: HEAD, fontSize: 230, lineHeight: 1, color: C.accent, scale: `${0.6 + 0.4 * num}`, rotate: `${(1 - num) * -12}deg`, transformOrigin: 'left bottom', opacity: clamp(num * 2) }}>
          {String(index + 1).padStart(2, '0')}
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 34, color: C.muted, opacity: prog(frame, 8, 12) }}>/ {String(total).padStart(2, '0')}</div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 560,
          left: SAFE.left,
          width: SAFE.right - SAFE.left + 60,
          borderRadius: 44,
          background: '#fbf4e8',
          border: `3px solid ${C.ink}`,
          boxShadow: `14px 14px 0 ${C.ink}`,
          padding: '56px 56px 48px',
          translate: `0 ${(1 - enter) * 260 + float}px`,
          rotate: `${(1 - enter) * 5}deg`,
          opacity: clamp(enter * 2),
        }}
      >
        {seg.source ? (
          <div
            style={{
              display: 'inline-block',
              fontFamily: BODY,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: C.bg,
              background: C.ink,
              borderRadius: 999,
              padding: '10px 26px',
            }}
          >
            {seg.source}
          </div>
        ) : null}

        <div style={{ fontFamily: HEAD, fontSize: fitHeadline(headline), lineHeight: 1.06, color: C.ink, marginTop: 34, display: 'flex', flexWrap: 'wrap', columnGap: '0.26em' }}>
          {headline.split(' ').map((w, i) => {
            const t = prog(frame, 6 + i * 3, 18, ease.out);
            return (
              <span key={i} style={{ display: 'inline-block', opacity: clamp(t * 1.4), translate: `0 ${(1 - t) * 28}px`, filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined }}>
                {w}
              </span>
            );
          })}
        </div>

        {seg.tags?.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 36 }}>
            {seg.tags.slice(0, 3).map((tag, i) => (
              <div
                key={tag}
                style={{
                  fontFamily: BODY,
                  fontWeight: 500,
                  fontSize: 28,
                  color: C.ink,
                  background: C.surface,
                  borderRadius: 999,
                  padding: '8px 22px',
                  opacity: prog(frame, 18 + i * 4, 12),
                }}
              >
                #{tag.replace(/\s+/g, '')}
              </div>
            ))}
          </div>
        ) : null}

        {domain ? (
          <div style={{ marginTop: 40, paddingTop: 28, borderTop: '2px dashed rgba(32,30,29,0.25)', fontFamily: BODY, fontWeight: 500, fontSize: 30, color: C.muted, opacity: prog(frame, 24, 14) }}>
            {domain} ↗
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}

function Outro({ frames }: { frames: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = springAt(frame, 0, fps, { damping: 14, stiffness: 130 });
  const b = springAt(frame, 8, fps, { damping: 14, stiffness: 130 });
  return (
    <AbsoluteFill style={{ alignItems: 'center', opacity: 1 - prog(frame, frames - 6, 6, ease.in) }}>
      <div style={{ position: 'absolute', top: 470, textAlign: 'center', left: SAFE.left, right: W - SAFE.right + 78 }}>
        <div style={{ fontFamily: HEAD, fontSize: 140, lineHeight: 1, color: C.ink, opacity: clamp(a * 1.5), translate: `0 ${(1 - a) * 60}px` }}>
          That's the feed.
        </div>
        <div
          style={{
            display: 'inline-block',
            marginTop: 60,
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: 44,
            color: C.bg,
            background: C.accent,
            borderRadius: 999,
            padding: '22px 46px',
            opacity: clamp(b * 1.5),
            scale: `${0.85 + 0.15 * b}`,
          }}
        >
          Follow for tomorrow's →
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 120, opacity: prog(frame, 14, 14) }}>
          <Wordmark size={84} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ───────────────────────── captions ───────────────────────── */

/** Group words into short caption pages: ≤4 words, breaking at punctuation and pauses. */
export function pages(words: Word[]): Word[][] {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const pause = next ? next.start - w.end > 0.3 : true;
    if (cur.length >= 4 || /[.,!?;:]$/.test(w.text) || pause) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
}

function Captions({ words }: { words: Word[] }) {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const ps = pages(words);
  const idx = ps.findIndex((p, i) => t >= p[0].start - 0.05 && t < (ps[i + 1]?.[0].start ?? p[p.length - 1].end + 0.5) - 0.05);
  if (idx < 0) return null;
  const page = ps[idx];
  const shownAt = Math.round((page[0].start - 0.05) * FPS);
  const pop = prog(frame, shownAt, 5, ease.backOut);

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.left - 10,
        right: W - SAFE.right - 10,
        top: SAFE.bottom - 240,
        height: 240,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '6px 14px',
          scale: `${0.9 + 0.1 * pop}`,
          opacity: clamp(pop * 2),
        }}
      >
        {page.map((w, i) => {
          const active = t >= w.start && t < w.end + 0.08;
          const said = t >= w.end;
          return (
            <span
              key={i}
              style={{
                fontFamily: BODY,
                fontWeight: 800,
                fontSize: 74,
                lineHeight: 1.15,
                padding: '2px 16px',
                borderRadius: 18,
                color: active ? C.bg : C.ink,
                background: active ? C.accent : 'transparent',
                opacity: active || said ? 1 : 0.4,
                scale: active ? '1.06' : '1',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── helpers ───────────────────────── */

const fitHeadline = (s: string) => (s.length > 44 ? 76 : s.length > 30 ? 88 : 104);

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function formatDate(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}
