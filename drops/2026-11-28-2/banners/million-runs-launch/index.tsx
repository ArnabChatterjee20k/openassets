import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Million Runs Launch',
  description:
    'Coldrun launch banner: a frosted simulation-report panel (a grid of a million passing runs with one orange failure flagged by its seed, plus a replay scrubber) beside a bold headline, with a giant Monoton wordmark as texture.',
  tags: ['launch', 'hero', 'social', 'devtools', 'simulation', 'testing'],
};

export const schema = z.object({
  eyebrow: text().default('Coldrun · Now generally available'),
  headline: text().default('Break it a million times before prod does.'),
  highlight: text('Highlighted word').default('million'),
  body: textarea().default('Deterministic simulation for distributed systems. Every fault is seeded, so every bug replays exactly.'),
  cta: text('Button (empty to hide)').default('Start free at coldrun.dev'),
  chip1: text('Chip 1').default('1,204,388 runs · 0 flaky'),
  chip2: text('Chip 2').default('Replay seed 0x5F3A'),
  seedTag: text('Failure tag').default('SEED 0x5F3A · PARTITION @ 03:12.441'),
  wordmark: text('Background wordmark').default('COLDRUN'),
  font: font('Headline font').default('syne'),
  background: color().default('#E9EEF1'),
  surface: color('Panel').default('#F6F9FB'),
  ink: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Passing runs').default('#A7C4D4'),
  pop: color('Failure').default('#E4572E'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#17242E', surface: '#1F3240', ink: '#E9EEF1', accent: '#7FC4E4', accent2: '#2F6F8F', pop: '#FF6B3D' },
  blueprint: { background: '#0F3B8C', surface: '#134AA8', ink: '#EAF2FF', accent: '#FFFFFF', accent2: '#7FB2FF', pop: '#FFDD00', font: 'unbounded' },
  riso: { background: '#F4EFE6', surface: '#FBF8F2', ink: '#1F2A6B', accent: '#0078BF', accent2: '#9CC8E6', pop: '#FF48B0', headline: 'Find the one-in-a-million bug today.', highlight: 'one-in-a-million' },
  minimal: { chip1: '', chip2: '', cta: '', wordmark: '', eyebrow: 'Coldrun' },
};

type P = z.infer<typeof schema> & BannerSize;

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** The simulation report panel: header, run grid with one failure, replay scrubber. */
function Panel({ x, y, w, h, p, compact }: { x: number; y: number; w: number; h: number; p: P; compact: boolean }) {
  const W = p.width;
  const dark = lum(p.background) < 120;
  const pad = w * 0.05;
  const label = Math.max(11, w * 0.03);
  const headerH = compact ? 0 : label * 2.6;
  const scrubH = compact ? 0 : label * 3.2;
  const gridH = h - pad * 2 - headerH - scrubH;
  const gridW = w - pad * 2;
  const cols = compact ? 22 : 16;
  const cell = gridW / cols;
  const rows = Math.max(3, Math.floor(gridH / cell));
  const failC = Math.round(cols * 0.62);
  const failR = Math.min(rows - 1, Math.floor(rows * 0.4));
  const shades = [p.accent2, hexA(p.accent2, 0.7), hexA(p.accent2, 0.45), hexA(p.accent, 0.55)];
  const gx = x + pad;
  const gy = y + pad + headerH + (gridH - rows * cell) / 2;
  const fx = gx + failC * cell + cell / 2;
  const fy = gy + failR * cell + cell / 2;
  const tagSize = Math.max(10, label * 0.85);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: w * 0.035,
          background: `linear-gradient(160deg, ${p.surface} 0%, ${hexA(p.surface, 0.86)} 100%)`,
          border: `1px solid ${hexA(dark ? '#FFFFFF' : p.ink, dark ? 0.12 : 0.1)}`,
          boxShadow: `0 ${w * 0.04}px ${w * 0.1}px ${hexA(dark ? '#000000' : p.accent, dark ? 0.45 : 0.18)}, 0 2px 0 ${hexA('#FFFFFF', dark ? 0.06 : 0.8)} inset`,
        }}
      />
      {!compact && (
        <div style={{ position: 'absolute', left: gx, top: y + pad * 0.8, width: gridW, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONTS.spacemono, fontSize: label, color: p.ink, letterSpacing: '0.08em' }}>
          <span style={{ fontWeight: 700 }}>SIM #48213 · SEED SWEEP</span>
          <span style={{ opacity: 0.6 }}>1.2M RUNS</span>
        </div>
      )}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {Array.from({ length: rows * cols }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const fail = c === failC && r === failR;
          const s = shades[Math.floor(rand(i * 3.7 + 1) * (rand(i * 1.3) > 0.88 ? 4 : 3))];
          return <rect key={i} x={gx + c * cell + cell * 0.1} y={gy + r * cell + cell * 0.1} width={cell * 0.8} height={cell * 0.8} rx={cell * 0.16} fill={fail ? p.pop : s} />;
        })}
        {/* ring + pulse around the failing run */}
        <circle cx={fx} cy={fy} r={cell * 0.95} fill="none" stroke={p.pop} strokeWidth={Math.max(1.5, cell * 0.08)} />
        <circle cx={fx} cy={fy} r={cell * 1.6} fill="none" stroke={p.pop} strokeWidth={1} opacity={0.4} />
        <circle cx={fx} cy={fy} r={cell * 2.4} fill={hexA(p.pop, 0.1)} />
      </svg>
      {!compact && (
        <div
          style={{
            position: 'absolute',
            // A callout above the failing cell, right edge just past it, with a leader tick down to the ring.
            right: W - (fx + cell * 0.6),
            top: fy - cell * 1.25 - tagSize * 2.1,
            padding: `${tagSize * 0.45}px ${tagSize * 0.8}px`,
            borderRadius: tagSize * 0.4,
            background: p.ink,
            color: lum(p.ink) > 140 ? '#17242E' : '#F6F9FB',
            fontFamily: FONTS.spacemono,
            fontSize: tagSize,
            fontWeight: 700,
            letterSpacing: '0.04em',
            whiteSpace: 'nowrap',
            boxShadow: `0 ${tagSize * 0.4}px ${tagSize * 1.4}px ${hexA('#000000', 0.2)}`,
          }}
        >
          <span style={{ color: p.pop }}>● </span>
          {p.seedTag}
        </div>
      )}
      {!compact && (
        <div style={{ position: 'absolute', left: gx, top: y + h - pad - scrubH * 0.72, width: gridW, height: scrubH * 0.6, display: 'flex', alignItems: 'center', gap: label * 0.8, fontFamily: FONTS.spacemono, fontSize: label * 0.9, color: p.ink }}>
          <span style={{ width: label * 1.9, height: label * 1.9, flex: 'none', borderRadius: '50%', background: p.accent, display: 'grid', placeItems: 'center' }}>
            <svg viewBox="0 0 10 10" width={label * 0.8} height={label * 0.8}>
              <path d="M2 1 L9 5 L2 9 Z" fill={lum(p.accent) > 160 ? p.background : '#F6F9FB'} />
            </svg>
          </span>
          <span style={{ opacity: 0.6 }}>00:00</span>
          <span style={{ position: 'relative', flex: 1, height: label * 0.35, borderRadius: 99, background: hexA(p.accent2, 0.55) }}>
            <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '64%', borderRadius: 99, background: p.accent }} />
            <span style={{ position: 'absolute', left: '64%', top: '50%', width: label * 0.9, height: label * 0.9, translate: '-50% -50%', borderRadius: '50%', background: p.pop, boxShadow: `0 0 0 ${label * 0.25}px ${hexA(p.pop, 0.25)}` }} />
          </span>
          <span style={{ fontWeight: 700 }}>03:12.441</span>
        </div>
      )}
    </>
  );
}

function Chip({ x, right, y, size, label, p, dot }: { x?: number; right?: number; y: number; size: number; label: string; p: P; dot: string }) {
  if (!label) return null;
  const dark = lum(p.background) < 120;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        right,
        top: y,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.6,
        padding: `${size * 0.65}px ${size * 1.05}px`,
        borderRadius: 999,
        fontFamily: FONTS.spacemono,
        fontWeight: 700,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: p.ink,
        background: dark ? hexA(p.surface, 0.92) : '#FBFDFE',
        border: `1px solid ${hexA(p.ink, 0.12)}`,
        boxShadow: `0 ${size * 0.8}px ${size * 2.4}px ${hexA(dark ? '#000000' : p.accent, dark ? 0.4 : 0.16)}`,
      }}
    >
      <span style={{ width: size * 0.6, height: size * 0.6, borderRadius: '50%', background: dot }} />
      {label}
    </div>
  );
}

export default function MillionRunsLaunch(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = lum(p.background) < 120;

  const pad = stacked ? W * 0.08 : strip ? H * 0.16 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.5 : 0.47);
  const head = stacked ? W * 0.062 : strip ? Math.min(H * 0.17, colW * 0.075) : Math.min(H * 0.085, colW * 0.095);
  const small = Math.max(head * 0.3, 13);

  // Panel geometry per layout.
  const panel = stacked
    ? { x: pad, y: H * 0.08, w: W - pad * 2, h: H * 0.4 }
    : strip
      ? { x: W * 0.58, y: H * 0.16, w: W * 0.42 - pad, h: H * 0.68 }
      : { x: W * 0.56, y: H * 0.17, w: W * 0.44 - pad, h: H * 0.62 };

  // Headline with one highlighted word.
  const hl = p.highlight.trim();
  const idx = hl ? p.headline.toLowerCase().indexOf(hl.toLowerCase()) : -1;
  const headlineNode =
    idx >= 0 ? (
      <>
        {p.headline.slice(0, idx)}
        <span style={{ color: p.accent }}>{p.headline.slice(idx, idx + hl.length)}</span>
        {p.headline.slice(idx + hl.length)}
      </>
    ) : (
      p.headline
    );

  const wmSize = stacked ? W * 0.2 : strip ? H * 0.9 : H * 0.34;
  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.syne }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.14, size: Math.round(Math.min(W, H) / 22), color: dark ? '255,255,255' : '23,36,46' }}
        lift={dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)'}
        glows={[
          { x: panel.x + panel.w / 2, y: panel.y + panel.h / 2, size: Math.max(panel.w, panel.h) * 2, color: hexA(p.accent2, dark ? 0.4 : 0.55), opacity: 0.9 },
          { x: W * 0.1, y: H, size: Math.max(W, H) * 0.7, color: hexA(p.accent, 0.18), opacity: 0.7 },
        ]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.06}
      />

      {/* Giant Monoton wordmark as texture, cropped off the bottom edge */}
      {p.wordmark && (
        <div
          style={{
            position: 'absolute',
            left: stacked ? -W * 0.02 : -wmSize * 0.06,
            bottom: -wmSize * (strip ? 0.42 : 0.28),
            fontFamily: FONTS.monoton,
            fontSize: wmSize,
            lineHeight: 1,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
            color: hexA(p.accent, dark ? 0.22 : 0.14),
          }}
        >
          {p.wordmark}
        </div>
      )}

      <Panel {...panel} p={p} compact={strip} />
      {!strip && <Chip right={W - (panel.x + panel.w) + panel.w * 0.04} y={panel.y - small * 1.3} size={small * 0.82} label={p.chip1} p={p} dot={p.accent} />}
      {!strip && <Chip x={panel.x - (stacked ? 0 : small * 1.6)} y={panel.y + panel.h - small * 0.9} size={small * 0.82} label={p.chip2} p={p} dot={p.pop} />}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.55 } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.spacemono, fontWeight: 700, fontSize: small * 0.78, letterSpacing: '0.26em', textTransform: 'uppercase', color: dark ? p.accent : p.accent, display: 'flex', alignItems: 'center', gap: small * 0.6 }}>
          <span style={{ width: small * 1.6, height: 2, background: p.pop }} />
          {p.eyebrow}
        </div>
        <div
          style={{
            ...displayFace(p.font),
            fontSize: head,
            lineHeight: 1.02,
            letterSpacing: p.font === 'syne' ? '-0.035em' : '-0.03em',
            marginTop: small * 0.7,
            color: p.ink,
            textWrap: 'balance',
          }}
        >
          {headlineNode}
        </div>
        {!strip && <div style={{ fontSize: small * 1.05, lineHeight: 1.45, marginTop: small * 0.75, maxWidth: colW * 0.92, color: p.ink, opacity: 0.8 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.2}px`,
                borderRadius: 999,
                fontWeight: 700,
                fontSize: small * 0.92,
                color: dark ? p.background : '#F6F9FB',
                background: dark ? p.accent : p.ink,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.pop}`,
              }}
            >
              {p.cta} →
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
