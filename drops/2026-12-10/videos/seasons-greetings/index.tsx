import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { Backdrop, FilmOverlay, SweepReveal, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo, typed } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: "Season's Greetings",
  category: 'greeting',
  description:
    'A holiday thank-you story the support team sends to customers: a gift-tag ticket swings in on its string and tears on the downbeat, "Thank you." lands in heavy type with a burst of matcha leaves, the year\'s ticket count ticks up and a hanko seal signs it off. Optional team photo inside the tag.',
  tags: ['greeting', 'holiday', 'thank you', 'customers', 'story', 'support'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1080, height: 1920, fps: FPS, durationInFrames: T.bars(4) };

export const schema = z.object({
  eyebrow: text().default("Season's greetings"),
  ticketLabel: text('Tag title').default('Ticket #2026'),
  status: text('Tag status').default('Status: resolved, together'),
  title1: text('Title line 1').default('Thank'),
  title2: text('Title line 2 (accent)').default('you.'),
  stat: text('Stat number').default('1,284'),
  statLabel: text('Stat label').default('tickets solved together this year'),
  message: textarea().default('For every bug report, feature idea and kind word: thank you. See you in 2027.'),
  signature: text().default('Mika, Jonah & the Chasen support crew'),
  seal: text('Hanko seal').default('2026'),
  background: color().default('#EEF1E6'),
  surface: color().default('#DCE3CC'),
  ink: color('Text').default('#1E2A1A'),
  accent: color().default('#6A8D3A'),
  accent2: color('Second accent').default('#C9A227'),
  pop: color('Seal').default('#E85D3F'),
  paper: color('Tag paper').default('#FAFBF4'),
  photo: image('Team photo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'forest-night': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#B5E550', accent2: '#4E8A5B', pop: '#FF9F43', paper: '#EAF2DC' },
  candy: { background: '#FDF3F8', surface: '#F7DDEB', ink: '#3A1F4A', accent: '#FF7EB6', accent2: '#8A7BFF', pop: '#4FD1C5', paper: '#FFFAFD' },
  'new-year': {
    eyebrow: 'New year, fewer bugs', title1: 'Happy', title2: '2027!', seal: '2027', ticketLabel: 'Ticket #2027', status: 'Status: opening soon',
    message: 'Thanks for building with us. Here is to faster fixes and friendlier replies in the year ahead.',
    background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', paper: '#FFF8EC',
  },
};

type P = z.infer<typeof schema>;

const TEAR = T.bars(1); // 120
const STATS = T.bars(2); // 240
const STAMP = T.bars(2) + T.beats(3); // 330
const END = video.durationInFrames;

// Tag geometry (frame px)
const TX = 190;
const TW = 700;
const TOP = 300;
const PERF = 790;
const BOTTOM = 960;
const PIN: [number, number] = [540, -40];
const NR = 26;
const R = 28;
const CH = 70; // chamfer

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

// Upper tag (chamfered top, notches at the perforation) and the stub below it, in frame coords.
const L = TX, Rr = TX + TW;
const upperPath = `M${L + CH},${TOP} H${Rr - CH} L${Rr},${TOP + CH} V${PERF - NR} A${NR},${NR} 0 0 0 ${Rr},${PERF + 0.01} L${L},${PERF + 0.01} A${NR},${NR} 0 0 0 ${L},${PERF - NR} V${TOP + CH} Z`;
const stubPath = `M${L},${PERF} A${NR},${NR} 0 0 0 ${L},${PERF + NR} V${BOTTOM - R} A${R},${R} 0 0 0 ${L + R},${BOTTOM} H${Rr - R} A${R},${R} 0 0 0 ${Rr},${BOTTOM - R} V${PERF + NR} A${NR},${NR} 0 0 0 ${Rr},${PERF} Z`;

/** Damped swing in degrees after a kick at `at`. */
const swing = (frame: number, at: number, amp: number, period = 70) => {
  const t = frame - at;
  if (t < 0) return 0;
  return amp * Math.exp(-t / 70) * Math.sin((t / period) * Math.PI * 2);
};

/** Seigaiha (overlapping wave) pattern for the photo window when there's no photo. */
function Seigaiha({ w, h, p }: { w: number; h: number; p: P }) {
  const r = 46;
  const rows: ReactNode[] = [];
  for (let row = 0; row * r * 0.5 < h + r; row++) {
    for (let col = -1; col * r * 2 < w + r * 2; col++) {
      const cx = col * r * 2 + (row % 2 ? r : 0);
      const cy = row * r * 0.5;
      rows.push(
        <g key={`${row}-${col}`}>
          {[1, 0.72, 0.44].map((k, i) => (
            <circle key={i} cx={cx} cy={cy} r={r * k} fill={i === 0 ? p.surface : 'none'} stroke={i === 0 ? p.accent : hexA(p.accent, 0.7)} strokeWidth={i === 0 ? 3 : 2} />
          ))}
        </g>,
      );
    }
  }
  return (
    <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
      <rect width={w} height={h} fill={p.surface} />
      {rows}
    </svg>
  );
}

/** A leaf: an eye shape, centre-veined. */
function Leaf({ x, y, s, rot, c, o }: { x: number; y: number; s: number; rot: number; c: string; o: number }) {
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 4, width: s, height: s / 2, rotate: `${rot}deg`, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, background: c, borderRadius: '0 100% 0 100%' }} />
      <div style={{ position: 'absolute', left: '8%', right: '8%', top: '48%', height: 2, background: hexA('#000000', 0.18), rotate: '14deg' }} />
    </div>
  );
}

export default function SeasonsGreetings(p: P) {
  const frame = useCurrentFrame();
  const dark = isDark(p.background);
  const shadow = dark ? p.accent2 : p.ink;
  const label: CSSProperties = { fontFamily: FONTS.chakra, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' };

  // Tag drops in on its string, swings, gets kicked by the tear, then rides up a little.
  const drop = prog(frame, 0, 34, ease.out);
  const angle = swing(frame, 0, 9, 80) + swing(frame, TEAR, 5, 64) + Math.sin(frame / 50) * 0.6;
  const rise = prog(frame, TEAR + 10, 50, ease.inOutSoft);
  const tagY = mix(-1100, 0, drop) + mix(0, -30, rise);
  const tagScale = mix(1, 0.86, rise);

  // Stub falls away after the tear.
  const fall = Math.max(0, frame - TEAR);
  const stubY = fall * fall * 0.06 + fall * 1.2;
  const stubRot = fall * 0.5;

  const flash = keys(frame, [TEAR - 1, TEAR + 2, TEAR + 24], [0, 1, 0], [ease.out, ease.outSoft]);
  const shake = keys(frame, [TEAR, TEAR + 2, TEAR + 18], [0, 1, 0]) + 0.6 * keys(frame, [STAMP, STAMP + 2, STAMP + 14], [0, 1, 0]);
  const sx = (rand(Math.floor(frame / 2)) - 0.5) * 16 * shake;
  const sy = (rand(Math.floor(frame / 2) + 9) - 0.5) * 12 * shake;
  const exit = prog(frame, END - 30, 30, ease.inOut);

  // Title
  const longest = Math.max(p.title1.length, p.title2.length, 4);
  const TITLE = Math.min(230, 900 / (longest * 0.82));
  const titleTop = 930;

  // Stat count-up
  const target = parseInt(p.stat.replace(/[^0-9]/g, ''), 10);
  const counted = Number.isFinite(target)
    ? Math.round(target * prog(frame, STATS + 4, 50, ease.out)).toLocaleString('en-US')
    : p.stat;
  const statIn = prog(frame, STATS, 24, ease.out);
  const stampT = prog(frame, STAMP, 14, ease.backOut);
  const ring = prog(frame, STAMP, 40, ease.out);

  // Leaves: a burst from the tear, then a slow ambient fall.
  const burst = Array.from({ length: 34 }, (_, i) => {
    const age = frame - TEAR;
    if (age < 0) return null;
    const a = -Math.PI / 2 + (rand(i * 2.1) - 0.5) * Math.PI * 1.5;
    const v = 18 + rand(i * 4.7) * 26;
    let x = 540 + (rand(i * 8.3) - 0.5) * 300;
    let y = PERF - 60;
    let vx = Math.cos(a) * v;
    let vy = Math.sin(a) * v;
    for (let k = 0; k < Math.min(age, 360); k++) {
      vx *= 0.93;
      vy = Math.min(vy * 0.93 + 0.5, 2.4); // drag + low terminal velocity: they hang, then drift down
      x += vx + Math.sin((k + i * 20) / 22) * 0.9;
      y += vy;
    }
    const c = [p.accent, p.accent, p.accent2, hexA(p.accent, 0.7), p.pop][i % 5];
    return <Leaf key={`b${i}`} x={x} y={y} s={26 + rand(i * 3.9) * 30} rot={age * (rand(i * 6.1) * 6 - 3) + i * 40} c={c} o={1 - prog(frame, END - 40, 40)} />;
  });
  const ambient = Array.from({ length: 14 }, (_, i) => {
    const speed = 1.4 + rand(i * 1.3) * 1.4;
    const y = ((rand(i * 5.5) * 2200 + frame * speed) % 2200) - 140;
    const x = rand(i * 7.7) * 1080 + Math.sin(frame / 40 + i) * 30;
    return <Leaf key={`a${i}`} x={x} y={y} s={18 + rand(i * 2.2) * 18} rot={frame * (rand(i) * 2 - 1) + i * 30} c={i % 3 ? hexA(p.accent, 0.5) : hexA(p.accent2, 0.5)} o={0.8} />;
  });

  const winX = TX + 70;
  const winY = TOP + 100;
  const winW = TW - 140;
  const winH = 215;

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      <Backdrop
        base={p.background}
        frame={frame}
        grid={{ opacity: dark ? 0.08 : 0.15, size: 40, y: -frame * 0.15, color: dark ? '234,242,220' : '30,42,26' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'}
        glows={dark ? [{ x: 540, y: 700, size: 1400, color: hexA(p.accent, 0.3), opacity: 0.6 + 0.2 * Math.sin(frame / 40) }] : []}
        grain={0}
        vignette={dark ? 0.5 : 0.1}
      />
      <div
        style={{
          position: 'absolute',
          left: 540 - 520,
          top: 620 - 520,
          width: 1040,
          height: 1040,
          borderRadius: '50%',
          background: p.surface,
          scale: String(mix(0.8, 1, prog(frame, 0, 50)) * (1 + 0.015 * Math.sin(frame / 32))),
        }}
      />
      {ambient}

      <AbsoluteFill style={{ translate: `${sx}px ${sy}px`, opacity: 1 - exit }}>
        {/* eyebrow */}
        {/* eyebrow, split either side of the tag's string */}
        {(() => {
          const words = p.eyebrow.split(' ');
          const cut = Math.ceil(words.length / 2);
          const o = prog(frame, 20, 24);
          const dy = mix(16, 0, prog(frame, 20, 30));
          const s: CSSProperties = { position: 'absolute', top: 120, ...label, fontSize: 30, color: p.ink, opacity: o, translate: `0 ${dy}px`, whiteSpace: 'nowrap' };
          return (
            <>
              <div style={{ ...s, right: 1080 - 500, textAlign: 'right' }}>
                <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 99, background: p.pop, marginRight: 16, verticalAlign: 'middle' }} />
                {words.slice(0, cut).join(' ')}
              </div>
              <div style={{ ...s, left: 580 }}>{words.slice(cut).join(' ')}</div>
            </>
          );
        })()}

        {/* ── stub: falls away after the tear ── */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${PIN[0]}px ${PIN[1]}px`, rotate: `${angle}deg`, translate: `0 ${tagY}px`, scale: String(frame < TEAR ? 1 : tagScale) }}>
          <div style={{ position: 'absolute', inset: 0, translate: `${fall * 1.6}px ${stubY}px`, rotate: `${stubRot}deg`, transformOrigin: '540px 910px', opacity: 1 - prog(frame, TEAR + 40, 30) }}>
            <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <path d={stubPath} transform="translate(12 14)" fill={shadow} />
              <path d={stubPath} fill={p.paper} stroke={dark ? p.background : p.ink} strokeWidth={4} />
              {Array.from({ length: 26 }, (_, i) => (
                <rect key={i} x={TX + 70 + i * 13} y={PERF + 48} width={[3, 7, 2, 10][i % 4]} height={84} fill={dark ? p.background : p.ink} />
              ))}
            </svg>
            <div style={{ position: 'absolute', left: TX + 440, top: PERF + 56, ...label, fontSize: 24, lineHeight: 1.5, color: dark ? p.background : p.ink }}>
              Admit all
              <br />
              {p.seal}
            </div>
          </div>
        </div>

        {/* ── the tag ── */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${PIN[0]}px ${PIN[1]}px`, rotate: `${angle}deg`, translate: `0 ${tagY}px`, scale: String(tagScale) }}>
          <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <line x1={PIN[0]} y1={PIN[1]} x2={540} y2={TOP + 50} stroke={dark ? p.accent2 : p.ink} strokeWidth={4} />
            <path d={upperPath} transform="translate(12 14)" fill={shadow} />
            <path d={upperPath} fill={p.paper} stroke={dark ? p.background : p.ink} strokeWidth={4} />
            {/* perforation line (until it tears) */}
            {frame < TEAR && <line x1={L + NR + 10} y1={PERF} x2={Rr - NR - 10} y2={PERF} stroke={dark ? p.background : p.ink} strokeWidth={4} strokeDasharray="10 12" />}
            <circle cx={540} cy={TOP + 50} r={20} fill={p.background} stroke={dark ? p.background : p.ink} strokeWidth={4} />
            <circle cx={540} cy={TOP + 50} r={28} fill="none" stroke={p.accent2} strokeWidth={6} />
          </svg>
          {/* photo window */}
          <div style={{ position: 'absolute', left: winX, top: winY, width: winW, height: winH, borderRadius: 18, overflow: 'hidden', border: `4px solid ${dark ? p.background : p.ink}` }}>
            {p.photo ? (
              <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(1.06 - 0.06 * prog(frame, 0, END)) }} />
            ) : (
              <>
                <Seigaiha w={winW} h={winH} p={p} />
                <div style={{ position: 'absolute', left: winW / 2 - 70, top: winH / 2 - 70, width: 140, height: 140, borderRadius: '50%', background: p.pop, scale: String(1 + 0.03 * Math.sin(frame / 20)) }} />
              </>
            )}
          </div>
          <div style={{ position: 'absolute', left: winX, top: winY + winH + 22, width: winW, color: dark ? p.background : p.ink }}>
            <div style={{ ...displayFace('dela'), fontSize: 58, letterSpacing: '-0.01em' }}>{p.ticketLabel}</div>
            <div style={{ ...label, fontSize: 24, letterSpacing: '0.12em', marginTop: 8, minHeight: 32, whiteSpace: 'nowrap' }}>
              {typed(frame, T.beats(2), FPS, 34, p.status)}
              {frame > T.beats(2) + (p.status.length / 34) * FPS && <span style={{ color: p.accent, marginLeft: 12 }}>✓</span>}
            </div>
          </div>
        </div>

        {/* ── title ── */}
        {frame >= TEAR && (
          <div style={{ position: 'absolute', left: 0, width: 1080, top: titleTop, textAlign: 'center' }}>
            <SweepReveal frame={frame} start={TEAR + 2} dur={30} style={{ ...displayFace('dela'), fontSize: TITLE, lineHeight: 0.98, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>
              <div>{p.title1}</div>
              <div style={{ color: p.accent, textShadow: `${TITLE * 0.04}px ${TITLE * 0.05}px 0 ${shadow}` }}>{p.title2}</div>
            </SweepReveal>
          </div>
        )}

        {/* ── stat + message + signature ── */}
        <div style={{ position: 'absolute', left: 90, width: 900, top: titleTop + TITLE * 2 + 50, textAlign: 'center' }}>
          <div style={{ opacity: statIn, translate: `0 ${mix(30, 0, statIn)}px` }}>
            <span style={{ ...displayFace('dela'), fontSize: 96, color: p.ink }}>{counted}</span>
            <div style={{ ...label, fontSize: 28, marginTop: 4 }}>{p.statLabel}</div>
          </div>
          <WordsIn text={p.message} frame={frame} start={STATS + T.beats(1)} stagger={3} style={{ justifyContent: 'center', fontSize: 46, lineHeight: 1.3, marginTop: 40 }} />
          <div style={{ fontFamily: FONTS.familjen, fontStyle: 'italic', fontSize: 38, marginTop: 30, opacity: prog(frame, STATS + T.beats(2.5), 24), color: dark ? p.accent : p.accent }}>— {p.signature}</div>
        </div>

        {burst}

        {/* ── hanko seal ── */}
        {frame >= STAMP - 1 && p.seal && (
          <div style={{ position: 'absolute', left: 800, top: titleTop + TITLE * 2 - 30, width: 200, height: 200 }}>
            <svg width={200} height={200} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <circle cx={100} cy={100} r={92 + ring * 120} fill="none" stroke={p.pop} strokeWidth={mix(8, 1, ring)} opacity={(1 - ring) * 0.7} />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                border: `9px solid ${p.pop}`,
                boxShadow: `inset 0 0 0 14px ${hexA(p.pop, 0)}, inset 0 0 0 18px ${p.pop}`,
                background: hexA(p.pop, 0.12),
                display: 'grid',
                placeItems: 'center',
                ...displayFace('dela'),
                fontSize: p.seal.length > 5 ? 30 : 44,
                color: p.pop,
                rotate: '-12deg',
                scale: String(mix(1.7, 1, stampT)),
                opacity: clamp(stampT * 2),
              }}
            >
              {p.seal}
            </div>
          </div>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${PERF / 19.2}%, ${hexA(p.paper, flash * 0.9)} 0%, transparent 55%)`, pointerEvents: 'none' }} />
      <AbsoluteFill style={{ background: p.background, opacity: exit }} />
      <FilmOverlay grain={0.05} vignette={dark ? 0.35 : 0.12} frame={frame} />
    </AbsoluteFill>
  );
}
