import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Factory Launch',
  description:
    'Launch post for Millrun: a warm Fraunces headline beside a toy assembly line of agent stations (Spec → Build → Test → Ship) with crates riding a green belt, a merged-PR counter and a handwritten note.',
  tags: ['launch', 'hero', 'social', 'saas', 'agents', 'factory'],
};

export const schema = z.object({
  eyebrow: text().default('Now on Product Hunt'),
  headline: text().default('Build your dream'),
  highlight: text('Headline (italic, accent)').default('software factory.'),
  body: textarea().default('Line up AI agents that spec, build, test and ship. Tickets go in, merged pull requests come out.'),
  cta: text('Button (empty to hide)').default('Start your line, free'),
  stations: text('Stations (comma separated)').default('Spec, Build, Test, Ship'),
  stat: text('Counter chip').default('142 PRs merged this week'),
  note: text('Handwritten note').default('6 agents on the line!'),
  font: font('Headline font').default('fraunces'),
  background: color().default('#FFF8E1'),
  surface: color('Panel').default('#FFE9A8'),
  ink: color('Ink').default('#1C2B1A'),
  accent: color('Accent (crates)').default('#FF7A00'),
  accent2: color('Belt').default('#2BB24C'),
  pop: color('Pop').default('#FF3D7F'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'mid-century': { background: '#F4E9D8', surface: '#E6D3B3', ink: '#2E2A24', accent: '#D96C3D', accent2: '#2C7873', pop: '#E9B44C', font: 'youngserif' },
  bauhaus: { background: '#F2EBDD', surface: '#E4D9C4', ink: '#111111', accent: '#D9381E', accent2: '#1D4E9E', pop: '#F2B90F', headline: 'Ship like a', highlight: 'well-run factory.' },
  'night-shift': { background: '#0E1A14', surface: '#18291F', ink: '#EAF2DC', accent: '#FF9F43', accent2: '#B5E550', pop: '#FF3D7F', eyebrow: 'Runs while you sleep', note: 'still shipping at 3am' },
  memphis: { background: '#FFF6E9', surface: '#FFE3D3', ink: '#1A1A2E', accent: '#FF6F91', accent2: '#00B3A4', pop: '#FFC93C', font: 'shrikhand', headline: 'Your very own', highlight: 'code factory.' },
  minimal: { body: '', note: '', stat: '', eyebrow: 'Millrun' },
};

type P = z.infer<typeof schema> & BannerSize;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

/** The assembly line: one SVG in its own 1000 × 600 space, scaled into whatever box it gets. */
function Line({ p, w, h }: { p: P; w: number; h: number }) {
  const names = p.stations.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5);
  const n = Math.max(1, names.length);
  const ink = p.ink;
  const stroke = { stroke: ink, strokeWidth: 5, strokeLinejoin: 'round' as const };
  const x0 = 90;
  const x1 = 910;
  const slot = (x1 - x0) / n;
  const beltY = 400;
  const bw = Math.min(150, slot - 40);
  const bh = 130;
  const dark = isDark(p.background);
  const paper = dark ? p.surface : p.background;
  return (
    <svg viewBox="0 0 1000 600" width={w} height={h} style={{ display: 'block', overflow: 'visible' }}>
      {/* panel with a hard offset shadow */}
      <rect x="22" y="62" width="960" height="500" rx="44" fill={ink} />
      <rect x="10" y="48" width="960" height="500" rx="44" fill={p.surface} {...stroke} />
      {/* soft sun behind the line */}
      <circle cx="760" cy="200" r="120" fill={p.accent} opacity="0.16" />
      <circle cx="760" cy="200" r="70" fill={p.accent} opacity="0.18" />

      {/* stations */}
      {names.map((name, i) => {
        const cx = x0 + slot * (i + 0.5);
        const bx = cx - bw / 2;
        const by = beltY - 26 - bh;
        const teeth = 3;
        const tw = bw / teeth;
        return (
          <g key={i}>
            {/* sawtooth roof */}
            {Array.from({ length: teeth }, (_, k) => (
              <polygon key={k} points={`${bx + k * tw},${by} ${bx + (k + 1) * tw},${by} ${bx + (k + 1) * tw},${by - 34} `} fill={i === n - 1 ? p.accent2 : p.accent} {...stroke} />
            ))}
            <rect x={bx} y={by} width={bw} height={bh} rx="10" fill={paper} {...stroke} />
            {/* window glow + door */}
            <rect x={bx + 16} y={by + 18} width={bw * 0.3} height="26" rx="6" fill={p.pop} opacity={i === 1 ? 1 : 0} {...stroke} />
            <rect x={bx + 16} y={by + 18} width={bw * 0.3} height="26" rx="6" fill="none" {...stroke} />
            <rect x={bx + bw - 16 - bw * 0.3} y={by + 18} width={bw * 0.3} height="26" rx="6" fill={hexA(p.accent, 0.35)} {...stroke} />
            <rect x={cx - bw * 0.18} y={by + bh - 36} width={bw * 0.36} height="36" rx="5" fill={ink} />
            <text x={cx} y={by + 80} textAnchor="middle" fontFamily={FONTS.outfit} fontWeight={800} fontSize={Math.min(30, bw * 0.2)} fill={ink} letterSpacing="0.02em">
              {name.toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* the belt */}
      <rect x={x0 - 40} y={beltY - 26} width={x1 - x0 + 80} height="44" rx="22" fill={p.accent2} {...stroke} />
      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} cx={x0 - 20 + i * ((x1 - x0 + 40) / 21)} cy={beltY - 4} r="5" fill={ink} opacity="0.55" />
      ))}
      {/* legs */}
      {[x0, (x0 + x1) / 2, x1].map((x) => (
        <rect key={x} x={x - 6} y={beltY + 18} width="12" height="60" rx="4" fill={ink} />
      ))}

      {/* crates riding between stations (the first is still a raw ticket) */}
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + slot * (i + 1) - (i === n - 1 ? -slot * 0.08 : 0);
        const s = 54;
        const done = i === n - 1;
        const cxx = Math.min(cx, x1 + 30);
        return (
          <g key={i} transform={`translate(${cxx - s / 2} ${beltY - 26 - s}) rotate(${i % 2 ? -4 : 3} ${s / 2} ${s})`}>
            <rect width={s} height={s} rx="9" fill={i === 0 ? paper : p.accent} {...stroke} />
            {i === 0 ? (
              <g stroke={ink} strokeWidth="4" strokeLinecap="round">
                <line x1="13" y1="18" x2="41" y2="18" />
                <line x1="13" y1="29" x2="36" y2="29" />
                <line x1="13" y1="40" x2="30" y2="40" />
              </g>
            ) : (
              <rect x={s / 2 - 7} y="0" width="14" height={s} fill={paper} opacity="0.9" stroke={ink} strokeWidth="4" />
            )}
            {done && (
              <g transform={`translate(${s - 8} -8)`}>
                <circle r="20" fill={p.accent2} {...stroke} />
                <path d="M-9 0 L-2 7 L10 -7" fill="none" stroke={paper} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}

      {/* counter chip, right-anchored */}
      {p.stat && (
        <g transform="translate(930 130)">
          <foreignObject x={-560} y={-36} width={560} height={72}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 22px',
                  borderRadius: 999,
                  background: paper,
                  border: `5px solid ${ink}`,
                  boxShadow: `6px 6px 0 ${ink}`,
                  fontFamily: FONTS.outfit,
                  fontWeight: 800,
                  fontSize: 28,
                  color: ink,
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ width: 16, height: 16, borderRadius: 99, background: p.pop }} />
                {p.stat}
              </span>
            </div>
          </foreignObject>
        </g>
      )}

      {/* handwritten note with a drawn arrow pointing at the belt */}
      {p.note && (
        <g>
          <text x="120" y="530" fontFamily={FONTS.caveat} fontWeight={700} fontSize="46" fill={ink} transform="rotate(-3 120 530)">
            {p.note}
          </text>
          <path d="M 96 512 C 60 500 58 470 84 446" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 70 452 L 86 442 L 92 462" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

export default function FactoryLaunch(p: P) {
  const { width: W, height: H } = p;
  const ar = W / H;
  const stacked = ar < 1.3;
  const strip = ar > 3;
  const dark = isDark(p.background);

  // Hero box (keeps the 1000:600 art ratio)
  const ART = 600 / 1000;
  let hw: number, hh: number, hx: number, hy: number;
  if (stacked) {
    hw = W * 0.84;
    hh = hw * ART;
    if (hh > H * 0.46) {
      hh = H * 0.46;
      hw = hh / ART;
    }
    hx = (W - hw) / 2;
    hy = H * 0.06;
  } else {
    hh = H * (strip ? 0.84 : 0.72);
    hw = hh / ART;
    const maxW = W * (strip ? 0.42 : 0.44);
    if (hw > maxW) {
      hw = maxW;
      hh = hw * ART;
    }
    hx = W - hw - W * (strip ? 0.03 : 0.05);
    hy = (H - hh) / 2;
  }

  const pad = stacked ? W * 0.08 : Math.max(W * 0.055, H * 0.1);
  const colW = stacked ? W - pad * 2 : hx - pad - W * 0.03;
  const longest = Math.max(p.headline.length, p.highlight.length);
  // Wide layouts may wrap each headline part onto two lines; the strip and square keep one line each.
  const headCap = stacked ? W * 0.092 : strip ? H * 0.17 : Math.min(H * 0.13, H / (p.body ? 8.2 : 6.4));
  const head = Math.min(headCap, (colW / Math.max(8, longest)) * (stacked || strip ? 1.85 : 2.2));
  const small = Math.max(head * 0.3, 14);
  const ctaBg = dark ? p.accent : p.ink;
  const ctaFg = dark ? p.ink === '#EAF2DC' ? '#1C2B1A' : p.background : p.background;

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.ink, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        grid={{ opacity: dark ? 0.08 : 0.16, size: Math.round(Math.min(W, H) / 24), color: dark ? '234,242,220' : '28,43,26' }}
        lift={dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.55)'}
        glows={[
          { x: hx + hw * 0.6, y: hy + hh * 0.4, size: Math.max(hw, hh) * 1.6, color: hexA(p.accent, dark ? 0.3 : 0.22), opacity: 0.9 },
          { x: W * 0.05, y: H * 1.05, size: Math.max(W, H) * 0.7, color: hexA(p.accent2, dark ? 0.2 : 0.16), opacity: 0.8 },
        ]}
        grain={dark ? 0.06 : 0.04}
        vignette={dark ? 0.5 : 0.06}
      />

      <div style={{ position: 'absolute', left: hx, top: hy }}>
        <Line p={p} w={hw} h={hh} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked
            ? { top: hy + hh + H * 0.04, bottom: H * 0.05, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center', alignItems: 'center', textAlign: 'center' as const }
            : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        {p.logo && <img src={p.logo} alt="" style={{ height: small * 2, marginBottom: small * 0.8, objectFit: 'contain', alignSelf: stacked ? 'center' : 'flex-start' }} />}
        {p.eyebrow && (
          <div>
            <span
              style={{
                display: 'inline-block',
                padding: `${small * 0.1}px ${small * 0.7}px ${small * 0.2}px`,
                borderRadius: small * 0.4,
                background: p.surface,
                border: `${Math.max(2, small * 0.1)}px solid ${p.ink}`,
                fontFamily: FONTS.caveat,
                fontWeight: 700,
                fontSize: small * 1.25,
                rotate: '-2deg',
                color: p.ink,
              }}
            >
              {p.eyebrow}
            </span>
          </div>
        )}
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: 0.98, letterSpacing: '-0.03em', marginTop: small * 0.7 }}>
          <div>{p.headline}</div>
          <div style={{ ...displayFace(p.font, { italic: true }), fontStyle: 'italic', color: p.accent, textShadow: `${head * 0.035}px ${head * 0.035}px 0 ${p.ink}` }}>{p.highlight}</div>
        </div>
        {!strip && p.body && <div style={{ fontSize: small * 1.1, lineHeight: 1.45, marginTop: small * 0.8, maxWidth: colW * 0.92, opacity: 0.86 }}>{p.body}</div>}
        {p.cta && (
          <div style={{ marginTop: small * (strip ? 0.7 : 1.3) }}>
            <span
              style={{
                display: 'inline-block',
                padding: `${small * 0.6}px ${small * 1.3}px`,
                borderRadius: 999,
                fontWeight: 800,
                fontSize: small * 0.95,
                color: ctaFg,
                background: ctaBg,
                border: `${Math.max(2, small * 0.1)}px solid ${p.ink}`,
                boxShadow: `${small * 0.25}px ${small * 0.25}px 0 ${p.accent}`,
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
