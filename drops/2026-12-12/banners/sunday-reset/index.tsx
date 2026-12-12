import { z } from 'zod';
import { color, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, hexA, rand } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Sunday Reset Banner',
  description: 'Social/header banner for a Housecall “Sunday Reset” session: headline beside a party line of friends joined by coiled phone cords around a shared sprint timer.',
  tags: ['banner', 'social', 'event', 'call', 'cleaning', 'mid-century'],
};

export const schema = z.object({
  eyebrow: text('Eyebrow').default('Sunday Reset · 7 pm'),
  headline: text('Headline').default('Clean together,'),
  headline2: text('Headline (accent line)').default('done by eight.'),
  body: textarea('Body').default('Ring two friends, pick a chore each and race one 25-minute sprint. Housecall keeps the line open while you scrub.'),
  cta: text('Button (empty to hide)').default('Start a Housecall'),
  note: text('Handwritten note (empty to hide)').default('me + Priya, every Sunday!'),
  timer: text('Timer').default('18:42'),
  timerLabel: text('Timer label').default('sprint 2 of 3'),
  friend1: text('Friend 1 · chore').default('Priya · dishes'),
  friend2: text('Friend 2 · chore').default('Theo · laundry'),
  friend3: text('Friend 3 · chore').default('You · floors'),
  background: color('Background').default('#F4E9D8'),
  surface: color('Surface').default('#E6D3B3'),
  ink: color('Ink').default('#2E2A24'),
  accent: color('Accent').default('#D96C3D'),
  accent2: color('Cord / timer').default('#2C7873'),
  pop: color('Pop').default('#E9B44C'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'late-night': {
    background: '#2B1B2E', surface: '#45293F', ink: '#FFE9D6', accent: '#FF8E5E', accent2: '#5FB8AE', pop: '#FFD27F',
    eyebrow: 'Late-night clean · 11 pm', headline: 'Can’t sleep?', headline2: 'Fold with friends.', note: 'Theo always picks up', timer: '07:15',
  },
  terracotta: { background: '#F1E4D3', surface: '#E5CDB2', ink: '#3B1F14', accent: '#C8553D', accent2: '#4F6D58', pop: '#F2A541', eyebrow: 'Move-out week', headline: 'Deep clean,', headline2: 'not alone.' },
  'nordic-frost': { background: '#E9EEF1', surface: '#D3DDE3', ink: '#17242E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#F2B90F', eyebrow: 'Roommates plan', headline: 'Four flatmates,', headline2: 'one clean flat.', friend3: 'Ines · bathroom' },
  minimal: { body: '', note: '', cta: '', eyebrow: 'Housecall' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** A coiled phone cord between two points, as an SVG polyline path. */
function coil(x1: number, y1: number, x2: number, y2: number, loops: number, r: number) {
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const N = loops * 18;
  let d = '';
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * loops * Math.PI * 2;
    // Taper the coil at both ends so it plugs in cleanly.
    const k = Math.min(1, t * 8, (1 - t) * 8);
    const sag = Math.sin(t * Math.PI) * L * 0.06;
    const along = -Math.sin(a) * r * 0.6 * k;
    const across = Math.cos(a) * r * k - r * k + sag;
    const x = x1 + dx * t + ux * along + nx * across;
    const y = y1 + dy * t + uy * along + ny * across;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return d;
}

/** Eight-point atomic starburst path. */
function starburst(cx: number, cy: number, R: number, r: number, n = 8, rot = -Math.PI / 2) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * k).toFixed(1)},${(cy + Math.sin(a) * k).toFixed(1)}`;
  }
  return d + 'Z';
}

function Chip({ label, x, y, size, p, anchor }: { label: string; x: number; y: number; size: number; p: P; anchor: 'center' | 'left' | 'right' }) {
  if (!label) return null;
  const [name, chore] = label.split('·').map((s) => s.trim());
  const dark = isDark(p.background);
  const shift = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        translate: `${shift} 0`,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.45,
        padding: `${size * 0.42}px ${size * 0.8}px`,
        borderRadius: 999,
        background: dark ? hexA('#FFFFFF', 0.08) : p.background,
        border: `${Math.max(1.5, size * 0.09)}px solid ${p.ink}`,
        boxShadow: `${size * 0.22}px ${size * 0.22}px 0 ${p.ink}`,
        fontFamily: FONTS.familjen,
        fontSize: size,
        fontWeight: 700,
        color: p.ink,
        whiteSpace: 'nowrap',
      }}
    >
      {name}
      {chore && <span style={{ fontWeight: 400, opacity: 0.75 }}>{chore}</span>}
    </div>
  );
}

/** The hero: a shared sprint ring with three friends on coiled cords. */
function PartyLine({ cx, cy, R, p, chips, small }: { cx: number; cy: number; R: number; p: P; chips: boolean; small: number }) {
  const dark = isDark(p.background);
  const friends = [
    { label: p.friend1, a: (-150 * Math.PI) / 180, c: p.accent },
    { label: p.friend2, a: (-30 * Math.PI) / 180, c: p.accent2 },
    { label: p.friend3, a: Math.PI / 2, c: p.pop },
  ];
  const D = R * 1.95;
  const ar = R * 0.36;
  const progress = 0.62;
  const C = 2 * Math.PI * R * 0.82;
  const sw = Math.max(2, R * 0.035);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {/* kraft disc + starburst behind */}
        <circle cx={cx + R * 0.15} cy={cy + R * 0.1} r={R * 1.95} fill={p.surface} />
        <path d={starburst(cx - R * 1.55, cy + R * 1.35, R * 0.66, R * 0.17)} fill={p.pop} stroke={p.ink} strokeWidth={sw * 0.7} strokeLinejoin="round" />
        <circle cx={cx - R * 1.55} cy={cy + R * 1.35} r={R * 0.1} fill={p.accent} stroke={p.ink} strokeWidth={sw * 0.6} />
        {/* Girard dots around the disc */}
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + 0.2;
          const rr = R * (2.2 + rand(i * 3.3) * 0.25);
          return <circle key={i} cx={cx + R * 0.15 + Math.cos(a) * rr} cy={cy + R * 0.1 + Math.sin(a) * rr} r={R * (0.03 + rand(i * 1.7) * 0.03)} fill={i % 3 === 0 ? p.accent : p.accent2} opacity={0.75} />;
        })}
        {/* cords from the ring to each friend */}
        {friends.map((f, i) => {
          const x1 = cx + Math.cos(f.a) * R * 1.02, y1 = cy + Math.sin(f.a) * R * 1.02;
          const x2 = cx + Math.cos(f.a) * (D - ar), y2 = cy + Math.sin(f.a) * (D - ar);
          return <path key={i} d={coil(x1, y1, x2, y2, 5, R * 0.1)} fill="none" stroke={p.accent2} strokeWidth={sw * 1.1} strokeLinecap="round" strokeLinejoin="round" />;
        })}
        {/* sprint ring */}
        <circle cx={cx + sw * 2} cy={cy + sw * 2} r={R} fill={p.ink} />
        <circle cx={cx} cy={cy} r={R} fill={dark ? p.surface : '#FBF5EA'} stroke={p.ink} strokeWidth={sw} />
        <circle cx={cx} cy={cy} r={R * 0.82} fill="none" stroke={hexA(p.accent2, 0.18)} strokeWidth={R * 0.09} />
        <circle
          cx={cx}
          cy={cy}
          r={R * 0.82}
          fill="none"
          stroke={p.accent}
          strokeWidth={R * 0.09}
          strokeLinecap="round"
          strokeDasharray={`${C * progress} ${C}`}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={cx + Math.cos(a) * R * 0.64} y1={cy + Math.sin(a) * R * 0.64} x2={cx + Math.cos(a) * R * (i % 3 ? 0.68 : 0.71)} y2={cy + Math.sin(a) * R * (i % 3 ? 0.68 : 0.71)} stroke={p.ink} strokeWidth={sw * 0.6} strokeLinecap="round" />;
        })}
        {/* friend discs */}
        {friends.map((f, i) => {
          const x = cx + Math.cos(f.a) * D, y = cy + Math.sin(f.a) * D;
          return (
            <g key={i}>
              <circle cx={x + sw * 1.6} cy={y + sw * 1.6} r={ar} fill={p.ink} />
              <circle cx={x} cy={y} r={ar} fill={f.c} stroke={p.ink} strokeWidth={sw} />
              <text x={x} y={y + ar * 0.36} textAnchor="middle" fontFamily={FONTS.youngserif} fontSize={ar * 1.05} fill={i === 2 ? p.ink : '#FBF5EA'}>
                {(f.label.trim()[0] ?? '?').toUpperCase()}
              </text>
              {/* live dot */}
              <circle cx={x + ar * 0.72} cy={y - ar * 0.72} r={ar * 0.2} fill={i === 2 ? p.accent2 : p.pop} stroke={p.ink} strokeWidth={sw * 0.7} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: cx - R, width: R * 2, top: cy - R * 0.36, textAlign: 'center', fontFamily: FONTS.youngserif, fontSize: R * 0.46, lineHeight: 1, color: p.ink, letterSpacing: '-0.02em' }}>
        {p.timer}
      </div>
      <div style={{ position: 'absolute', left: cx - R, width: R * 2, top: cy + R * 0.18, textAlign: 'center', fontFamily: FONTS.caveat, fontSize: R * 0.2, fontWeight: 700, color: p.accent2 }}>{p.timerLabel}</div>
      {chips &&
        friends.map((f, i) => {
          const x = cx + Math.cos(f.a) * D, y = cy + Math.sin(f.a) * D;
          const anchor = i === 0 ? 'right' : i === 1 ? 'left' : 'center';
          const px = i === 0 ? x + ar * 0.4 : i === 1 ? x - ar * 0.4 : x;
          const py = i === 2 ? y + ar * 1.15 : y + ar * 1.1;
          return <Chip key={i} label={f.label} x={px} y={py} size={Math.max(R * 0.15, small * 0.8)} p={p} anchor={anchor} />;
        })}
    </>
  );
}

export default function SundayReset(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const dark = isDark(p.background);

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const R = stacked ? Math.min(W, H) * 0.1 : strip ? H * 0.19 : Math.min(H * 0.16, W * 0.1);
  const cx = stacked ? W * 0.5 : W - pad - R * (strip ? 2.6 : 2.5);
  // The copy column stops short of the hero's left-most chip.
  const colW = stacked ? W - pad * 2 : Math.min(W * 0.5, cx - R * (strip ? 2.9 : 3.4) - pad);
  const head = Math.min(stacked ? W * 0.085 : H * (strip ? 0.17 : 0.105), colW * 0.13);
  const small = Math.max(head * 0.3, H * (strip ? 0.035 : 0.027), 14);

  const cy = stacked ? H * 0.255 : strip ? H * 0.47 : H * 0.46;
  const noteTop = Math.max(cy - R * 2.45, H * 0.05);

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: p.ink, fontFamily: FONTS.familjen }}>
      {/* paper lift + dot grid */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 70% at 30% 40%, ${hexA('#FFFFFF', dark ? 0.04 : 0.45)} 0%, transparent 70%)` }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle, ${hexA(p.ink, dark ? 0.12 : 0.1)} 1.2px, transparent 1.8px)`,
          backgroundSize: `${Math.round(H / 20)}px ${Math.round(H / 20)}px`,
        }}
      />
      {/* boomerang swoosh behind the copy */}
      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H}>
        <path
          d={`M${-W * 0.05},${H * 1.02} C${W * 0.2},${H * 0.72} ${W * 0.35},${H * 0.92} ${W * 0.55},${H * 1.08} Z`}
          fill={hexA(p.accent, 0.12)}
        />
      </svg>

      <PartyLine cx={cx} cy={cy} R={R} p={p} chips={!strip} small={small} />

      {p.note && !strip && (
        <div
          style={{
            position: 'absolute',
            left: cx - R * 2.6,
            top: noteTop,
            fontFamily: FONTS.caveat,
            fontWeight: 700,
            fontSize: small * 1.5,
            color: p.accent,
            rotate: '-6deg',
            whiteSpace: 'nowrap',
          }}
        >
          {p.note}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { top: H * 0.565, textAlign: 'center' as const } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2.2, marginBottom: small, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: small * 0.5,
              fontSize: small * 0.82,
              fontWeight: 700,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: p.ink,
            }}
          >
            <span style={{ width: small * 0.55, height: small * 0.55, borderRadius: '50%', background: p.pop, border: `2px solid ${p.ink}` }} />
            {p.eyebrow}
          </span>
        </div>
        <div style={{ fontFamily: FONTS.youngserif, fontSize: head, lineHeight: 1.02, letterSpacing: '-0.03em', marginTop: small * 0.7 }}>
          <div style={{ color: p.ink }}>{p.headline}</div>
          <div style={{ color: p.accent }}>{p.headline2}</div>
        </div>
        {p.body && !strip && <div style={{ fontSize: small * 1.08, lineHeight: 1.45, marginTop: small * 0.8, maxWidth: colW * 0.88, marginInline: stacked ? 'auto' : undefined }}>{p.body}</div>}
        {p.cta && (
          <div style={{ display: 'flex', justifyContent: stacked ? 'center' : 'flex-start', marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                padding: `${small * 0.6}px ${small * 1.25}px`,
                borderRadius: 999,
                fontWeight: 700,
                fontSize: small * 0.95,
                color: '#FBF5EA',
                background: p.accent,
                border: `${Math.max(2, small * 0.1)}px solid ${p.ink}`,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.ink}`,
                whiteSpace: 'nowrap',
              }}
            >
              {p.cta} →
            </span>
          </div>
        )}
      </div>
      <FilmOverlay grain={0.05} vignette={dark ? 0.35 : 0.08} />
    </div>
  );
}
