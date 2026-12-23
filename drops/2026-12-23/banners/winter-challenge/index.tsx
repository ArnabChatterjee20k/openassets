import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, displayFace, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Winter Challenge',
  description: 'Challenge announcement banner for Fjell’s 30-Day Frost Challenge: a big streak ring of day segments with today glowing ember, layered Nordic ridges and a handwritten note.',
  tags: ['challenge', 'fitness', 'social', 'hero', 'streak'],
};

export const schema = z.object({
  eyebrow: text().default('Fjell · January 2027'),
  headline: text().default('The 30-Day Frost Challenge'),
  highlight: text('Highlighted word').default('Frost'),
  body: textarea().default('Twenty minutes a day, every day, from 1 January. Any workout counts. Finish all 30 and earn the Frost medal.'),
  cta: text('Button (empty to hide)').default('Join the challenge'),
  note: text('Handwritten note').default('48,210 people already in!'),
  chip1: text('Chip 1').default('20 min a day'),
  chip2: text('Chip 2').default('Starts Jan 1'),
  days: num(7, 60, 1, 'Days in challenge').default(30),
  done: num(0, 60, 1, 'Days completed').default(12),
  font: font('Headline font').default('youngserif'),
  background: color().default('#E9EEF1'),
  surface: color().default('#D3DDE3'),
  ink: color('Text').default('#17242E'),
  accent: color().default('#2F6F8F'),
  accent2: color('Ice').default('#A7C4D4'),
  pop: color('Today / ember').default('#E4572E'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'polar-night': { background: '#0F1D26', surface: '#1B2E3A', ink: '#E9EEF1', accent: '#7FB7D3', accent2: '#2F5468', pop: '#E4572E' },
  matcha: { background: '#EEF1E6', surface: '#DCE3CC', ink: '#1E2A1A', accent: '#6A8D3A', accent2: '#C9D5AE', pop: '#E85D3F', headline: 'The 21-Day Spring Reset', highlight: 'Reset', days: 21, done: 8, eyebrow: 'Fjell · March 2027', chip2: 'Starts Mar 1', body: 'Ten gentle minutes of mobility a day for three weeks. Any stretch counts.' },
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', accent: '#C8553D', accent2: '#E8C3A6', pop: '#4F6D58', font: 'fraunces' },
  'day-one': { done: 0, note: 'see you on day one', cta: 'Remind me' },
  minimal: { chip1: '', chip2: '', note: '', body: '' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** Point on a circle, angle 0 = top, clockwise. */
const at = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + Math.sin(a) * r, cy - Math.cos(a) * r];

function StreakRing({ cx, cy, r, p, compact }: { cx: number; cy: number; r: number; p: P; compact: boolean }) {
  const n = p.days;
  const done = Math.min(p.done, n);
  const gap = ((Math.PI * 2) / n) * 0.3;
  const sw = r * 0.16;
  const seg = (i: number) => {
    const a0 = (i / n) * Math.PI * 2 + gap / 2;
    const a1 = ((i + 1) / n) * Math.PI * 2 - gap / 2;
    const [x0, y0] = at(cx, cy, r, a0);
    const [x1, y1] = at(cx, cy, r, a1);
    return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
  };
  const today = done < n ? done : n - 1;
  const [tx, ty] = at(cx, cy, r, ((today + 0.5) / n) * Math.PI * 2);
  const dark = isDark(p.background);
  const big = r * (String(done).length > 1 ? 0.62 : 0.72);
  return (
    <>
      {/* soft disc + inner ring give the dial depth */}
      <div style={{ position: 'absolute', left: cx - r * 1.45, top: cy - r * 1.45, width: r * 2.9, height: r * 2.9, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.accent2, dark ? 0.35 : 0.55)} 0%, transparent 65%)` }} />
      <div
        style={{
          position: 'absolute',
          left: cx - r * 0.8,
          top: cy - r * 0.8,
          width: r * 1.6,
          height: r * 1.6,
          borderRadius: '50%',
          background: dark ? hexA('#FFFFFF', 0.05) : hexA('#FFFFFF', 0.55),
          boxShadow: `0 ${r * 0.08}px ${r * 0.3}px ${hexA(p.ink, dark ? 0.4 : 0.1)}, inset 0 0 0 ${Math.max(1, r * 0.012)}px ${hexA(p.ink, 0.08)}`,
        }}
      />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <defs>
          <filter id="wc-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation={r * 0.06} />
          </filter>
        </defs>
        {Array.from({ length: n }, (_, i) => (
          <path
            key={i}
            d={seg(i)}
            fill="none"
            strokeLinecap="butt"
            stroke={i < done ? p.accent : i === today ? p.pop : hexA(p.ink, dark ? 0.18 : 0.12)}
            strokeWidth={i < done || i === today ? sw : sw * 0.55}
          />
        ))}
        {/* today's segment glows ember, with a dot riding the ring */}
        <circle cx={tx} cy={ty} r={sw * 1.2} fill={p.pop} opacity={0.45} filter="url(#wc-glow)" />
        <circle cx={tx} cy={ty} r={sw * 0.62} fill={p.pop} stroke={p.background} strokeWidth={Math.max(2, sw * 0.18)} />
      </svg>
      <div style={{ position: 'absolute', left: cx - r, top: cy - big * 0.72, width: r * 2, textAlign: 'center', color: p.ink }}>
        <div style={{ ...displayFace(p.font), fontSize: big, lineHeight: 1, letterSpacing: '-0.04em', color: p.accent }}>{done}</div>
        <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: Math.max(11, r * 0.11), letterSpacing: '0.22em', textTransform: 'uppercase', marginTop: r * 0.04, opacity: 0.8 }}>
          of {n} days
        </div>
        {!compact && <div style={{ fontFamily: FONTS.caveat, fontWeight: 700, fontSize: r * 0.17, lineHeight: 1, color: p.pop, marginTop: r * 0.07, rotate: '-4deg' }}>{done === 0 ? 'day one awaits' : 'keep it going!'}</div>}
      </div>
    </>
  );
}

/** Three layered ridges along the bottom edge. */
function Ridges({ W, H, p, h }: { W: number; H: number; p: P; h: number }) {
  const ridge = (seed: number, base: number, amp: number, n: number) => {
    const pts: string[] = [`0,${H}`];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * W;
      const y = H - base - (i % 2 ? amp * (0.55 + rand(seed + i) * 0.45) : amp * 0.15 * rand(seed + i * 3));
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    pts.push(`${W},${H}`);
    return pts.join(' ');
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={W} height={H}>
      <polygon points={ridge(3, h * 0.55, h * 0.75, 9)} fill={p.accent2} opacity={0.55} />
      <polygon points={ridge(11, h * 0.3, h * 0.6, 13)} fill={p.surface} />
      <polygon points={ridge(21, 0, h * 0.42, 7)} fill={p.accent} opacity={0.22} />
    </svg>
  );
}

function Chip({ label, size, p }: { label: string; size: number; p: P }) {
  if (!label) return null;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.5,
        padding: `${size * 0.45}px ${size * 0.9}px`,
        borderRadius: 999,
        fontFamily: FONTS.familjen,
        fontWeight: 500,
        fontSize: size,
        whiteSpace: 'nowrap',
        color: p.ink,
        background: hexA(p.surface, 0.9),
        border: `1px solid ${hexA(p.ink, 0.1)}`,
      }}
    >
      <span style={{ width: size * 0.45, height: size * 0.45, borderRadius: '50%', background: p.accent }} />
      {label}
    </span>
  );
}

export default function WinterChallenge(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);
  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.56 : 0.5);
  const head = Math.min(stacked ? W * 0.082 : H * (strip ? 0.17 : 0.105), colW * (strip ? 0.075 : 0.12));
  const small = Math.max(head * 0.34, 13);

  const r = stacked ? Math.min(W, H) * 0.2 : Math.min(H * (strip ? 0.34 : 0.27), W * 0.17);
  const cx = stacked ? W / 2 : W - pad - r * (strip ? 1.3 : 1.35);
  const cy = stacked ? H * 0.255 : H * (strip ? 0.5 : 0.47);

  // Split headline around the highlighted word.
  const hl = p.highlight.trim();
  const idx = hl ? p.headline.indexOf(hl) : -1;
  const parts = idx >= 0 ? [p.headline.slice(0, idx), hl, p.headline.slice(idx + hl.length)] : [p.headline, '', ''];

  const snow = Array.from({ length: 60 }, (_, i) => ({ x: rand(i * 4.1) * W, y: rand(i * 9.3) * H * 0.85, s: 1 + rand(i * 2.7) * Math.max(2, H * 0.004) }));

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      {/* sky: a pale lift toward the top and a cold glow behind the ring */}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${dark ? hexA('#FFFFFF', 0.03) : hexA('#FFFFFF', 0.6)} 0%, transparent 55%)` }} />
      <div style={{ position: 'absolute', left: cx - r * 3, top: cy - r * 3, width: r * 6, height: r * 6, borderRadius: '50%', background: `radial-gradient(circle, ${hexA(p.accent2, 0.35)} 0%, transparent 60%)` }} />
      {snow.map((f, i) => (
        <div key={i} style={{ position: 'absolute', left: f.x, top: f.y, width: f.s, height: f.s, borderRadius: '50%', background: dark ? '#E9EEF1' : '#FFFFFF', opacity: dark ? 0.35 : 0.9, boxShadow: dark ? undefined : `0 0 0 0.5px ${hexA(p.ink, 0.08)}` }} />
      ))}
      <Ridges W={W} H={H} p={p} h={stacked ? H * 0.12 : H * (strip ? 0.22 : 0.16)} />

      <StreakRing cx={cx} cy={cy} r={r} p={p} compact={strip} />

      {/* handwritten note with an arrow pointing at the ring */}
      {p.note && !strip && (
        <div
          style={{
            position: 'absolute',
            ...(stacked ? { right: W - cx + r * 0.85, top: cy + r * 0.9 } : { right: W - cx + r * 0.25, top: cy + r * 1.12 }),
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: small * 1.35,
            color: p.ink,
            rotate: '-5deg',
            whiteSpace: 'nowrap',
            display: 'flex',
            alignItems: 'center',
            gap: small * 0.3,
          }}
        >
          {!stacked && (
            <svg width={small * 2.2} height={small * 1.6} viewBox="0 0 44 32" style={{ overflow: 'visible' }}>
              <path d="M2 28 C 12 26, 26 20, 38 6" fill="none" stroke={p.pop} strokeWidth={2.6} strokeLinecap="round" />
              <path d="M30 6 L38 6 L37 14" fill="none" stroke={p.pop} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          <span style={{ order: -1 }}>{p.note}</span>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.5, textAlign: 'center' as const } : { top: 0, bottom: strip ? 0 : H * 0.08, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ fontFamily: FONTS.familjen, fontWeight: 700, fontSize: small * 0.78, letterSpacing: '0.28em', textTransform: 'uppercase', color: p.accent }}>{p.eyebrow}</div>
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 1.02, letterSpacing: '-0.03em', marginTop: small * 0.55, color: p.ink }}>
          {parts[0]}
          {parts[1] && <span style={{ color: p.accent }}>{parts[1]}</span>}
          {parts[2]}
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.05, lineHeight: 1.45, opacity: 0.82, marginTop: small * 0.7, maxWidth: colW * 0.92, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {!strip && (p.chip1 || p.chip2) && (
          <div style={{ display: 'flex', gap: small * 0.5, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * 0.9 }}>
            <Chip label={p.chip1} size={small * 0.8} p={p} />
            <Chip label={p.chip2} size={small * 0.8} p={p} />
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.6, justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.1) }}>
          {p.cta && (
            <span
              style={{
                padding: `${small * 0.62}px ${small * 1.25}px`,
                borderRadius: 999,
                fontWeight: 700,
                fontSize: small * 0.95,
                color: dark ? p.background : '#F7FAFB',
                background: dark ? p.accent : p.ink,
                boxShadow: `${small * 0.22}px ${small * 0.22}px 0 ${p.pop}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          )}
          {strip && <Chip label={p.chip2} size={small * 0.82} p={p} />}
        </div>
      </div>
      <FilmOverlay grain={dark ? 0.06 : 0.04} vignette={dark ? 0.45 : 0.08} />
    </div>
  );
}
