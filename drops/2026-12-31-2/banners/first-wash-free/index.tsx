import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { FilmOverlay, bezierPoint, displayFace, mix, rand, shade } from '@/kit';
import { Bubble, Cloth, HOLE, Washer, type ClothKind, type Look } from './washer';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'First Wash Free',
  description: 'Opening-offer banner: stacked shop-sign lettering on launderette tile, and a washer flinging its door open and throwing clean laundry across the frame.',
  tags: ['opening offer', 'launderette', 'laundry', 'promo', 'local business', 'social'],
};

export const schema = z.object({
  brand: text('Shop sign').default('Late Load'),
  line1: text('Line 1').default('First'),
  line2: text('Line 2').default('wash'),
  line3: text('Line 3 (highlighted)').default('free.'),
  detail: text('Detail').default('Opening weekend, 15 to 17 January. 41\u00a0Carver Street, open all night.'),
  cta: text('Button (empty to hide)').default('Find a free machine'),
  display: text('Washer display').default('0.00'),
  font: font('Headline font').default('bungee'),
  background: color('Tiles').default('#E9E3F5'),
  ink: color('Ink').default('#231942'),
  accent: color('Highlight').default('#5E4AE3'),
  machine: color('Machine').default('#B9A9F0'),
  ring: color('Door ring').default('#FBF9FF'),
  cloth1: color('Laundry 1').default('#F49CBB'),
  cloth2: color('Laundry 2').default('#FFF4DE'),
  pop: color('Odd sock and display').default('#2EC4B6'),
  logo: image('Logo (replaces the sign)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-shift': { background: '#1C1240', ink: '#0D0722', accent: '#FF7FB0', machine: '#6A55E8', ring: '#E9E3F5', cloth1: '#F49CBB', cloth2: '#FFE9B8', pop: '#4FF0DF', line1: 'Half', line2: 'price', line3: 'nights', detail: 'Every wash from 22:00 to 06:00 is £2.25. 41 Carver Street.', cta: 'See night rates', display: '2.25' },
  'citrus-refill': { background: '#FFF3CF', ink: '#23210F', accent: '#F0520A', machine: '#FFC23D', ring: '#FFFDF4', cloth1: '#FF7FA8', cloth2: '#FFFFFF', pop: '#2BB24C', line1: 'Bring', line2: 'your', line3: 'bottle', detail: 'Refill any detergent bottle for £3 at the Soap Club tap.', cta: 'Join Soap Club', display: '3.00' },
  'cherry-hotel': { background: '#F9DDD2', ink: '#3A0B16', accent: '#D3123A', machine: '#F08A7A', ring: '#FFF7F2', cloth1: '#FFFFFF', cloth2: '#F7B32B', pop: '#2C8C84', font: 'dela', brand: 'Hotel Linen Co.', line1: 'Sheets', line2: 'back by', line3: 'noon', detail: 'Collected at seven, pressed and returned the same day.', cta: 'Book a pickup', display: '12.00' },
  'matcha-quiet': { background: '#E6EDD6', ink: '#1E2A1A', accent: '#4C7A2E', machine: '#B4CC8E', ring: '#FBFDF4', cloth1: '#F2C14E', cloth2: '#FFFFFF', pop: '#E85D3F', font: 'rubikmono', line1: 'Cold', line2: 'wash', line3: 'week', detail: 'Wash at 20° this week and the dryer is on us.', cta: '', display: '20' },
};

type P = z.infer<typeof schema> & BannerSize;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

// The throw: out of the drum, up and round over the lid. Washer units.
const ARCS: Record<'wide' | 'strip' | 'stacked', [number, number][]> = {
  wide: [[HOLE.x, HOLE.y], [-190, 350], [-170, -40], [120, -72]],
  strip: [[HOLE.x, HOLE.y], [-90, 340], [-200, 120], [-400, 190]],
  stacked: [[HOLE.x, HOLE.y], [-200, 380], [-330, 200], [-180, 92]],
};
const PIECES: { t: number; kind: ClothKind; c: 0 | 1 | 2 | 3; s: number; r: number }[] = [
  { t: 0.12, kind: 'towel', c: 1, s: 1.05, r: 30 },
  { t: 0.33, kind: 'tee', c: 0, s: 1.5, r: -28 },
  { t: 0.53, kind: 'sock', c: 3, s: 1.55, r: 24 },
  { t: 0.74, kind: 'pants', c: 2, s: 1.65, r: 52 },
  { t: 0.97, kind: 'tee', c: 1, s: 1.6, r: 14 },
];

export default function FirstWashFree(p: P) {
  const { width: W, height: H } = p;
  const strip = W / H > 3;
  const stacked = W / H < 1.3;
  const mode = strip ? 'strip' : stacked ? 'stacked' : 'wide';
  const dark = luma(p.background) < 120;
  const words = dark ? '#F4EFFF' : p.ink;
  const look: Look = { body: p.machine, ring: p.ring, panel: p.accent, glass: dark ? '#0D0722' : p.ink, ink: p.ink, led: p.pop, knob: p.cloth1, cloth: [p.cloth1, p.cloth2, p.accent], sock: p.pop };

  const pad = stacked ? W * 0.075 : strip ? H * 0.16 : W * 0.05;
  // Washer placement: scale and top-left corner of its 400 x 520 box.
  const k = strip ? (H * 1.02) / 520 : stacked ? (H * 0.52) / 520 : (H * 0.8) / 520;
  const wx = strip ? W - pad - 400 * k - H * 0.1 : stacked ? W - 400 * k - W * 0.06 : W - 400 * k - W * 0.04;
  const wy = strip ? H * 0.1 : stacked ? H * 0.5 : H * 0.225;

  const colW = strip ? W * 0.45 : stacked ? W - pad * 2 : W * 0.445;
  const lines = strip ? [`${p.line1} ${p.line2}`, p.line3] : stacked ? [`${p.line1} ${p.line2}`, p.line3] : [p.line1, p.line2, p.line3];
  const longest = Math.max(...lines.map((l) => l.length));
  const head = Math.min(strip ? H * 0.29 : stacked ? H * 0.106 : H * 0.148, colW / (longest * (p.font === 'bungee' ? 0.72 : 0.92)));
  const small = Math.max(13, strip ? H * 0.066 : stacked ? W * 0.032 : H * 0.043);
  const drop = Math.max(3, head * 0.055);
  const tile = strip ? H / 5 : Math.round((stacked ? W : H) / 9);
  const floorY = strip ? H * 0.94 : stacked ? H * 0.9 : H * 0.9;
  const grout = dark ? shade(p.background, 0.1) : shade(p.background, -0.075);

  const arc = ARCS[mode];
  const at = (t: number) => bezierPoint(t, arc[0], arc[1], arc[2], arc[3]);
  // The splash of suds the laundry rides on: a ribbon that widens as it leaves the drum.
  const N = 40;
  const edge = (s: number) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N;
      const [x, y] = at(t);
      const [a, b] = at(Math.min(1, t + 0.01));
      const [c, d] = at(Math.max(0, t - 0.01));
      const L = Math.hypot(a - c, b - d) || 1;
      const half = mix(4, 96, t ** 0.6) * Math.max(0, Math.sin(Math.PI * Math.min(1, 0.3 + t * 0.72))) ** 0.5;
      return [x + (-(b - d) / L) * half * s, y + ((a - c) / L) * half * s];
    });
  const ribbon = [...edge(1), ...edge(-1).reverse()].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const clothes = [p.cloth1, p.cloth2, p.accent, p.pop];

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: p.background, color: words, fontFamily: FONTS.outfit }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="fw-light" cx={(wx + 200 * k) / W} cy={(wy + 200 * k) / H} r="0.75">
            <stop offset="0" stopColor={dark ? p.machine : '#FFFFFF'} stopOpacity={dark ? 0.5 : 0.75} />
            <stop offset="1" stopColor={dark ? p.machine : '#FFFFFF'} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Glazed tiles: a few are a shade off, as on any old shop wall */}
        {Array.from({ length: Math.ceil(W / tile) * Math.ceil(floorY / tile) }, (_, i) => {
          const cols = Math.ceil(W / tile);
          const v = rand(i * 3.7 + 1);
          if (v > 0.16) return null;
          return <rect key={i} x={(i % cols) * tile} y={Math.floor(i / cols) * tile} width={tile} height={tile} fill={v > 0.09 ? shade(p.background, dark ? 0.05 : 0.45) : shade(p.background, dark ? -0.2 : -0.045)} />;
        })}
        <g stroke={grout} strokeWidth={Math.max(1.5, H / 420)}>
          {Array.from({ length: Math.ceil(W / tile) + 1 }, (_, i) => <line key={`v${i}`} x1={i * tile} x2={i * tile} y1={0} y2={floorY} />)}
          {Array.from({ length: Math.ceil(floorY / tile) + 1 }, (_, i) => <line key={`h${i}`} x1={0} x2={W} y1={i * tile} y2={i * tile} />)}
        </g>
        <rect width={W} height={floorY} fill="url(#fw-light)" />
        {/* Chequered floor */}
        <rect y={floorY} width={W} height={H - floorY} fill={dark ? shade(p.background, -0.35) : shade(p.background, -0.12)} />
        {Array.from({ length: 60 }, (_, i) => {
          const step = tile * 0.8;
          const x = i * step - tile;
          const d = H - floorY;
          return i % 2 ? null : <polygon key={i} points={`${x},${floorY} ${x + step},${floorY} ${x + step - d * 0.5},${H} ${x - d * 0.5},${H}`} fill={dark ? p.machine : p.accent} opacity={dark ? 0.35 : 0.3} />;
        })}
        <rect y={floorY - Math.max(2, H / 260)} width={W} height={Math.max(4, H / 130)} fill={p.ink} />

        <g transform={`translate(${wx} ${wy}) scale(${k})`}>
          <Washer look={look} display={p.display} turn={0.06} open={1} id="fw" pieces={2} glow={1} />
          <polygon points={ribbon} fill={dark ? shade(p.machine, 0.35) : '#FFFFFF'} opacity={dark ? 0.4 : 0.8} />
          <polygon points={ribbon} fill="none" stroke={p.ink} strokeWidth={6} strokeLinejoin="round" strokeDasharray="190 26 60 22" opacity={0.85} />
          {Array.from({ length: 16 }, (_, i) => {
            const [x, y] = at(0.12 + rand(i * 2.3) * 0.88);
            const s = rand(i * 5.1) > 0.5 ? 1 : -1;
            return <Bubble key={i} x={x + s * (50 + rand(i * 7.7) * 60)} y={y + s * (40 + rand(i * 3.3) * 60)} r={9 + rand(i * 9.1) ** 2 * 26} c={i % 3 ? '#FFFFFF' : p.cloth1} ink={p.ink} />;
          })}
          {PIECES.map((q, i) => {
            const [x, y] = at(q.t);
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${q.r}) scale(${q.s})`}>
                <g transform="translate(7 8)" opacity={0.9}><Cloth kind={q.kind} c={p.ink} ink={p.ink} /></g>
                <Cloth kind={q.kind} c={clothes[q.c]} ink={p.ink} w={5} />
              </g>
            );
          })}
        </g>
      </svg>

      <div style={{ position: 'absolute', left: pad, width: colW, ...(stacked ? { top: H * 0.055 } : { top: 0, bottom: strip ? H * 0.05 : H * 0.03, display: 'flex', flexDirection: 'column', justifyContent: 'center' }) }}>
        {p.logo ? (
          <img src={p.logo} alt="" style={{ height: small * 2.4, marginBottom: small * 0.9, objectFit: 'contain', alignSelf: 'flex-start' }} />
        ) : (
          !strip && (
            <div style={{ display: 'flex', marginBottom: small * 1.1 }}>
              <span style={{ ...displayFace(p.font), fontSize: small * 1.05, lineHeight: 1, textTransform: 'uppercase', padding: `${small * 0.5}px ${small * 0.8}px`, background: p.cloth1, color: p.ink, border: `${Math.max(2, small * 0.13)}px solid ${p.ink}`, borderRadius: small * 0.4, boxShadow: `${small * 0.2}px ${small * 0.2}px 0 ${p.ink}` }}>{p.brand}</span>
            </div>
          )
        )}
        <div style={{ ...displayFace(p.font), fontSize: head, lineHeight: p.font === 'bungee' ? 0.86 : 1, textTransform: 'uppercase', letterSpacing: '-0.015em', whiteSpace: 'nowrap' }}>
          {lines.map((l, i) => {
            const last = i === lines.length - 1;
            return (
              <div key={i} style={last ? { color: p.accent, fontSize: strip ? head : head * Math.min(1.25, (colW / (l.length * (p.font === 'bungee' ? 0.72 : 0.92))) / head), textShadow: `${drop}px ${drop}px 0 ${dark ? '#0D0722' : p.ink}` } : undefined}>
                {l}
              </div>
            );
          })}
        </div>
        {(!strip || p.cta) && (
          <div style={{ marginTop: small * (strip ? 0.8 : 1.1), display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: small * 1.05 }}>
            {!strip && <div style={{ fontSize: small * 1.08, lineHeight: 1.32, fontWeight: 500, maxWidth: stacked ? colW : colW * 0.92 }}>{p.detail}</div>}
            {p.cta && !stacked && (
              <span style={{ fontFamily: FONTS.vt323, fontSize: small * 1.5, lineHeight: 1, padding: `${small * 0.5}px ${small * 0.95}px`, background: dark ? p.accent : p.ink, color: dark ? p.ink : p.background, borderRadius: small * 0.5, whiteSpace: 'nowrap' }}>
                {p.cta} &gt;
              </span>
            )}
          </div>
        )}
      </div>
      {/* Square: the button sits on the tiles beside the washer */}
      {stacked && p.cta && (
        <span style={{ position: 'absolute', left: pad, bottom: H * 0.03, fontFamily: FONTS.vt323, fontSize: small * 1.45, lineHeight: 1, padding: `${small * 0.5}px ${small * 0.95}px`, background: dark ? p.accent : p.ink, color: dark ? p.ink : p.background, borderRadius: small * 0.5, whiteSpace: 'nowrap' }}>
          {p.cta} &gt;
        </span>
      )}
      <FilmOverlay grain={0.07} vignette={dark ? 0.35 : 0.06} />
    </div>
  );
}
