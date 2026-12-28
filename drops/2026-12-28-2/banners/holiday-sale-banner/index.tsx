import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, font, image, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, BannerSize } from '@/lib/types';
import { Backdrop, displayFace, hexA, iso, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'banner',
  name: 'Holiday Sale Banner',
  description: 'Seasonal sale banner drafted as an assembly plan: an exploded gift box with a lit star lamp inside, next to a big offer, promo code and order-by date.',
  tags: ['sale', 'holiday', 'christmas', 'discount', 'promo code', 'blueprint', 'gift', 'ecommerce'],
};

export const schema = z.object({
  brand: text('Brand').default('Dado'),
  eyebrow: text('Dates').default('Nov 27 – Dec 24'),
  title: text('Campaign').default('Holiday plans'),
  offer: text('Offer').default('25% off'),
  body: textarea().default('Flat-pack lamps, trees and record crates to build together. Order by Dec 19 and it’s there by the 24th.'),
  cta: text('Button (empty to hide)').default('Shop the sale'),
  code: text('Promo code (empty to hide)').default('PLANS25'),
  partA: text('Part A').default('Bow, 2 m'),
  partB: text('Part B').default('Lid'),
  partC: text('Part C').default('Polaris lamp'),
  partD: text('Part D').default('Box, 240 mm'),
  sheet: text('Title block').default('Sheet 24 of 24'),
  font: font('Headline font').default('shoulders'),
  background: color().default('#0F4491'),
  surface: color('Box').default('#1D62BF'),
  line: color('Line & text').default('#EFF5FF'),
  faint: color('Faint line').default('#8FC1F5'),
  pop: color('Star').default('#FFD91A'),
  logo: image('Logo (optional)').default(''),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'cherry-cola': { background: '#3A0A14', surface: '#A3162F', line: '#FFEDE4', faint: '#F0A08C', pop: '#F7B32B' },
  'tracing-paper': { background: '#EDEFEA', surface: '#C9DCE8', line: '#143A63', faint: '#7FA3BF', pop: '#F2A900' },
  'spruce-last-call': { background: '#123A2C', surface: '#2B7455', line: '#F1F5E4', faint: '#8FC7A4', pop: '#FFB23F', eyebrow: 'Ends Sunday, Dec 24', title: 'Last call', offer: '30% off', code: 'LASTPLAN', body: 'The final day for holiday prices. E-gift cards arrive in a minute, right up to midnight.', cta: 'Get a gift card', sheet: 'Sheet 31 of 31' },
  'gift-guide': { eyebrow: '24 gifts under $90', title: 'The gift', offer: 'Guide', code: '', cta: 'See all 24', body: 'Sorted by how long they take to build: ten minutes, one evening, or a whole Sunday.', background: '#F3EBDC', surface: '#E9C7A2', line: '#2A2420', faint: '#C0906A', pop: '#E2401F', font: 'anton' },
};

type P = z.infer<typeof schema> & BannerSize;

const luma = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};

/** Rough width of a string in ems for condensed caps, to fit a line to the column. */
const ems = (s: string, wide: boolean) => [...s].reduce((w, c) => w + (c === ' ' ? 0.2 : /[I.,:!’']/.test(c) ? 0.27 : /[MW%]/.test(c) ? 0.72 : 0.5), 0) * (wide ? 1.35 : 0.94);

const FOOT = 4; // box footprint
const BOX_H = 2.6;

/** Exploded axonometric gift. (cx, cy) is the box's centre on the ground; u is px per unit. */
function Gift({ cx, cy, u, p, dimension }: { cx: number; cy: number; u: number; p: P; dimension: boolean }) {
  const S = ([x, y, z]: P3): [number, number] => {
    const [a, b] = iso([x - FOOT / 2, y - FOOT / 2, z], u);
    return [cx + a, cy + b];
  };
  const pts = (ps: P3[]) => ps.map(S).map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
  const lw = Math.max(1.4, u * 0.05);
  const stroke = { stroke: p.line, strokeWidth: lw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const Poly = ({ q, fill, ...r }: { q: P3[]; fill: string } & Record<string, unknown>) => <polygon points={pts(q)} fill={fill} {...stroke} {...r} />;
  const F = FOOT;
  const top = shade(p.surface, 0.16);
  const left = shade(p.surface, -0.22);
  const right = p.surface;
  const inner = shade(p.background, luma(p.background) > 140 ? -0.18 : -0.35);
  const t = 0.16;
  const rib = 0.34;
  const mid = F / 2;
  const LID = 7.5;
  const LH = 0.85;
  const o = 0.18; // lid overhang

  // Star lamp, facing the viewer, standing on the box floor.
  const [lx, ly] = S([mid, mid, 4.15]);
  const [bx, by] = S([mid, mid, 1.2]);
  const R = 1.5 * u;
  const star = Array.from({ length: 10 }, (_, i): [number, number] => {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? R * 0.46 : R;
    return [lx + Math.cos(a) * r, ly + Math.sin(a) * r];
  });
  const [ex, ey] = [u * 0.34, -u * 0.2];
  const list = (ps: [number, number][]) => ps.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ');

  // Bow, in screen space above the lid.
  const [kx, ky] = S([mid, mid, LID + LH]);
  const loop = (s: number) =>
    `M${kx},${ky - u * 0.12} C${kx + s * u * 0.5},${ky - u * 1.5} ${kx + s * u * 2.2},${ky - u * 1.75} ${kx + s * u * 2.05},${ky - u * 0.72} C${kx + s * u * 1.95},${ky - u * 0.02} ${kx + s * u * 0.8},${ky + u * 0.02} ${kx},${ky - u * 0.12} Z`;
  const hole = (s: number) =>
    `M${kx + s * u * 0.42},${ky - u * 0.38} C${kx + s * u * 0.85},${ky - u * 1.12} ${kx + s * u * 1.72},${ky - u * 1.3} ${kx + s * u * 1.62},${ky - u * 0.7} C${kx + s * u * 1.55},${ky - u * 0.3} ${kx + s * u * 0.9},${ky - u * 0.24} ${kx + s * u * 0.42},${ky - u * 0.38} Z`;

  const fs = Math.max(13, u * 0.44);
  const callouts: { at: [number, number]; label: string; k: string }[] = [
    { at: [kx + u * 1.5, ky - u * 1.36], label: p.partA, k: 'A' },
    { at: S([F + o, 0.9, LID + LH * 0.3]), label: p.partB, k: 'B' },
    { at: [star[2][0] + ex, star[2][1] + ey * 0.5], label: p.partC, k: 'C' },
    { at: S([F, 0.4, BOX_H * 0.5]), label: p.partD, k: 'D' },
  ];
  const labelX = cx + u * 4.35;

  return (
    <g>
      <defs>
        <radialGradient id="hs-glow">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.75" />
          <stop offset="0.45" stopColor={p.pop} stopOpacity="0.22" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hs-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Ground shadow and footprint, as a dashed plan */}
      <polygon points={pts([[0.3, F, 0], [F, F, 0], [F, 0.3, 0], [F + 1.5, 1.2, 0], [F + 1.5, F + 1.1, 0], [1.5, F + 1.1, 0]])} fill="#000814" opacity={luma(p.background) > 140 ? 0.1 : 0.22} />
      <polygon points={pts([[-0.7, -0.7, 0], [F + 0.7, -0.7, 0], [F + 0.7, F + 0.7, 0], [-0.7, F + 0.7, 0]])} fill="none" stroke={p.faint} strokeWidth={lw * 0.6} strokeDasharray={`${u * 0.2} ${u * 0.14}`} />

      {/* Box: inside walls first, so the lamp can stand in it */}
      <Poly q={[[t, t, 0.6], [F - t, t, 0.6], [F - t, t, BOX_H], [t, t, BOX_H]]} fill={inner} />
      <Poly q={[[t, t, 0.6], [t, F - t, 0.6], [t, F - t, BOX_H], [t, t, BOX_H]]} fill={shade(inner, -0.15)} />
      <polygon points={pts([[t, t, 0.6], [F - t, t, 0.6], [F - t, t, BOX_H], [t, t, BOX_H]])} fill="url(#hs-spill)" />
      <polygon points={pts([[t, t, 0.6], [t, F - t, 0.6], [t, F - t, BOX_H], [t, t, BOX_H]])} fill="url(#hs-spill)" opacity="0.6" />

      {/* Assembly axes from the rim to the lid */}
      {([[0, 0], [F, 0], [0, F], [F, F]] as [number, number][]).map(([x, y]) => {
        const a = S([x, y, BOX_H]);
        const b = S([x, y, LID]);
        return <line key={`${x}${y}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={p.faint} strokeWidth={lw * 0.7} strokeDasharray={`${u * 0.34} ${u * 0.14} ${u * 0.06} ${u * 0.14}`} />;
      })}

      {/* Lamp */}
      <circle cx={lx} cy={ly} r={R * 2.6} fill="url(#hs-glow)" />
      <line x1={bx} y1={by} x2={lx} y2={ly} stroke={p.line} strokeWidth={u * 0.2} strokeLinecap="round" />
      {star.map((a, i) => {
        const b = star[(i + 1) % 10];
        return <polygon key={i} points={list([a, b, [b[0] + ex, b[1] + ey], [a[0] + ex, a[1] + ey]])} fill={shade(p.pop, -0.32)} stroke={shade(p.pop, -0.5)} strokeWidth={lw * 0.5} strokeLinejoin="round" />;
      })}
      <polygon points={list(star)} fill={p.pop} stroke={shade(p.pop, -0.5)} strokeWidth={lw * 0.7} strokeLinejoin="round" />
      {star.map((a, i) => (i % 2 ? null : <line key={i} x1={lx} y1={ly} x2={a[0]} y2={a[1]} stroke={shade(p.pop, 0.55)} strokeWidth={lw * 0.8} />))}

      {/* Box front */}
      <Poly q={[[0, F, 0], [F, F, 0], [F, F, BOX_H], [0, F, BOX_H]]} fill={left} />
      <Poly q={[[F, 0, 0], [F, F, 0], [F, F, BOX_H], [F, 0, BOX_H]]} fill={right} />
      <Poly q={[[mid - rib, F, 0], [mid + rib, F, 0], [mid + rib, F, BOX_H], [mid - rib, F, BOX_H]]} fill={shade(p.line, -0.14)} />
      <Poly q={[[F, mid - rib, 0], [F, mid + rib, 0], [F, mid + rib, BOX_H], [F, mid - rib, BOX_H]]} fill={p.line} />
      <Poly q={[[0, F, BOX_H], [F, F, BOX_H], [F - t, F - t, BOX_H], [t, F - t, BOX_H]]} fill={top} />
      <Poly q={[[F, 0, BOX_H], [F, F, BOX_H], [F - t, F - t, BOX_H], [F - t, t, BOX_H]]} fill={top} />

      {/* Lid */}
      <Poly q={[[-o, F + o, LID], [F + o, F + o, LID], [F + o, F + o, LID + LH], [-o, F + o, LID + LH]]} fill={left} />
      <Poly q={[[F + o, -o, LID], [F + o, F + o, LID], [F + o, F + o, LID + LH], [F + o, -o, LID + LH]]} fill={right} />
      <Poly q={[[-o, -o, LID + LH], [F + o, -o, LID + LH], [F + o, F + o, LID + LH], [-o, F + o, LID + LH]]} fill={top} />
      <Poly q={[[mid - rib, F + o, LID], [mid + rib, F + o, LID], [mid + rib, F + o, LID + LH], [mid - rib, F + o, LID + LH]]} fill={shade(p.line, -0.14)} />
      <Poly q={[[F + o, mid - rib, LID], [F + o, mid + rib, LID], [F + o, mid + rib, LID + LH], [F + o, mid - rib, LID + LH]]} fill={p.line} />
      <polygon points={pts([[mid - rib, -o, LID + LH], [mid + rib, -o, LID + LH], [mid + rib, F + o, LID + LH], [mid - rib, F + o, LID + LH]])} fill={p.line} />
      <polygon points={pts([[-o, mid - rib, LID + LH], [F + o, mid - rib, LID + LH], [F + o, mid + rib, LID + LH], [-o, mid + rib, LID + LH]])} fill={p.line} />

      {/* Bow */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={loop(s)} fill={p.line} stroke={p.surface} strokeWidth={lw} strokeLinejoin="round" />
          <path d={hole(s)} fill={shade(p.surface, -0.22)} />
        </g>
      ))}
      <ellipse cx={kx} cy={ky - u * 0.2} rx={u * 0.36} ry={u * 0.3} fill={p.line} stroke={p.surface} strokeWidth={lw} />

      {(
        <g fontFamily={FONTS.mono} fontSize={fs} fill={p.line}>
          {/* Dimension along the box's left foot, lettered in its plane */}
          {dimension && (() => {
            const a = S([0, F + 1.15, 0]);
            const b = S([F, F + 1.15, 0]);
            const m = S([mid, F + 1.15, 0]);
            const tick = u * 0.2;
            return (
              <g stroke={p.line} strokeWidth={lw * 0.8}>
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
                {[a, b].map(([x, y], i) => (
                  <line key={i} x1={x - tick} y1={y + tick * 0.6} x2={x + tick} y2={y - tick * 0.6} strokeWidth={lw * 1.5} />
                ))}
                <g transform={`translate(${m[0]} ${m[1]}) matrix(0.866 0.5 0 1 0 0)`} stroke="none">
                  <text x="0" y={fs * 1.25} textAnchor="middle" fontWeight="700">
                    240
                  </text>
                </g>
              </g>
            );
          })()}
          {callouts.map(({ at, label, k }) =>
            label ? (
              <g key={k}>
                <line x1={at[0]} y1={at[1]} x2={labelX - fs * 1.1} y2={at[1]} stroke={p.line} strokeWidth={lw * 0.7} />
                <circle cx={at[0]} cy={at[1]} r={lw * 1.7} fill={p.line} />
                <circle cx={labelX} cy={at[1]} r={fs * 1.02} fill={p.background} stroke={p.line} strokeWidth={lw * 0.8} />
                <text x={labelX} y={at[1] + fs * 0.35} textAnchor="middle" fontWeight="700">
                  {k}
                </text>
                {/* Two-line labels: everything after a comma drops to a second line. */}
                {label.split(', ').map((l, i) => (
                  <text key={i} x={labelX + fs * 1.55} y={at[1] + fs * (0.35 + i * 1.2)} fontWeight={i ? 400 : 700}>
                    {l}
                  </text>
                ))}
              </g>
            ) : null,
          )}
        </g>
      )}
    </g>
  );
}

/** Snowflake struck with a compass: construction circles, axes and six arms. */
function DraftedFlake({ cx, cy, r, line, faint, w }: { cx: number; cy: number; r: number; line: string; faint: string; w: number }) {
  const arm = `M0,0 V${-r} M0,${-r * 0.42} l${r * 0.2},${-r * 0.14} M0,${-r * 0.42} l${-r * 0.2},${-r * 0.14} M0,${-r * 0.64} l${r * 0.18},${-r * 0.13} M0,${-r * 0.64} l${-r * 0.18},${-r * 0.13} M0,${-r * 0.84} l${r * 0.1},${-r * 0.08} M0,${-r * 0.84} l${-r * 0.1},${-r * 0.08}`;
  return (
    <g transform={`translate(${cx} ${cy})`} fill="none" strokeLinecap="round">
      <g stroke={faint} strokeWidth={w * 0.6}>
        {[0.42, 0.64, 1, 1.16].map((k) => (
          <circle key={k} r={r * k} strokeDasharray={k === 1.16 ? `${w * 6} ${w * 4}` : undefined} opacity={0.65} />
        ))}
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <line key={a} x1={-r * 1.24} x2={r * 1.24} y1={0} y2={0} transform={`rotate(${a})`} strokeDasharray={`${w * 8} ${w * 3} ${w} ${w * 3}`} opacity={0.5} />
        ))}
      </g>
      <g stroke={line} strokeWidth={w * 1.7}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d={arm} transform={`rotate(${a})`} />
        ))}
      </g>
    </g>
  );
}

export default function HolidaySaleBanner(p: P) {
  const { width: W, height: H } = p;
  const stacked = W / H < 1.3;
  const strip = W / H > 3;
  const light = luma(p.background) > 140;
  const m = Math.min(W, H) * (strip ? 0.055 : 0.035); // sheet frame margin
  const pad = stacked ? W * 0.085 : strip ? W * 0.045 : W * 0.065;
  const colW = stacked ? W - pad * 2 : W * (strip ? 0.42 : 0.41);

  // Both headline lines are fitted to the same column, so they lock into a block.
  const wide = !['shoulders', 'bebas', 'anton'].includes(p.font);
  const title = p.title.toUpperCase();
  const offer = p.offer.toUpperCase();
  const cap = stacked ? H * 0.145 : H * (strip ? 0.34 : 0.3);
  const s1 = Math.min(colW / ems(title, wide), cap * 0.72);
  const s2 = Math.min(colW / ems(offer, wide), cap);
  const small = stacked ? W * 0.026 : strip ? H * 0.056 : Math.max(H * 0.032, 14);

  const u = stacked ? (H * 0.445) / 12.6 : (H * (strip ? 0.86 : 0.83)) / 12.6;
  // The longest callout has to end inside the sheet frame, whatever it says.
  const fs = Math.max(13, u * 0.44);
  const longest = Math.max(...[p.partA, p.partB, p.partC, p.partD].flatMap((l) => l.split(', ')).map((l) => l.length));
  const room = W - m - fs - (u * 4.35 + fs * 1.55 + longest * fs * 0.6);
  const cx = Math.min(room, stacked ? W * 0.63 : W * (strip ? 0.6 : 0.69));
  const baseY = stacked ? H * 0.415 : H * (strip ? 0.79 : 0.79); // centre of the footprint
  const hair = Math.max(1, Math.min(W, H) * 0.0018);

  const zones = (n: number, letters: boolean): ReactNode =>
    Array.from({ length: n }, (_, i) => {
      const k = (i + 0.5) / n;
      const style = { position: 'absolute' as const, fontFamily: FONTS.mono, fontSize: small * 0.55, lineHeight: 1, color: p.faint };
      return letters ? (
        <span key={i} style={{ ...style, left: m * 0.3, top: m + k * (H - m * 2) }}>{'ABCDEFGH'[i]}</span>
      ) : (
        <span key={i} style={{ ...style, top: m * 0.28, left: m + k * (W - m * 2) }}>{i + 1}</span>
      );
    });

  return (
    <div style={{ width: W, height: H, position: 'relative', overflow: 'hidden', color: p.line, fontFamily: FONTS.outfit }}>
      <Backdrop
        base={p.background}
        grid={false}
        lift={hexA(p.surface, light ? 0.3 : 0.55)}
        glows={light ? [] : [{ x: cx, y: baseY - u * 3, size: u * 17, color: hexA(p.surface, 0.9), opacity: 0.6 }]}
        grain={0}
        vignette={0}
      />
      {/* Drafting grid: fine and heavy rules */}
      <div
        style={{
          position: 'absolute',
          inset: m,
          opacity: light ? 0.3 : 0.2,
          backgroundImage: [1, 5]
            .flatMap((k) => {
              const c = hexA(p.faint, k === 1 ? 0.45 : 0.9);
              return [`linear-gradient(${c} ${hair}px, transparent ${hair}px)`, `linear-gradient(90deg, ${c} ${hair}px, transparent ${hair}px)`];
            })
            .join(','),
          backgroundSize: [1, 1, 5, 5].map((k) => `${(small * 1.5 * k).toFixed(1)}px ${(small * 1.5 * k).toFixed(1)}px`).join(','),
        }}
      />

      <svg style={{ position: 'absolute', inset: 0 }} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g opacity={light ? 0.4 : 0.34}>
          {/* Kept clear of the callouts: left of the gift on square, far right on the strip. */}
          {(stacked || strip) && <DraftedFlake cx={W * (stacked ? 0.21 : 0.885)} cy={H * (stacked ? 0.21 : 0.5)} r={stacked ? W * 0.12 : H * 0.36} line={p.line} faint={p.faint} w={hair * 1.6} />}
        </g>
        {!strip && !stacked && (
          <g opacity={light ? 0.45 : 0.4}>
            <DraftedFlake cx={W * 0.485} cy={H * 0.125} r={H * 0.056} line={p.line} faint={p.faint} w={hair * 1.3} />
            <DraftedFlake cx={W * 0.905} cy={H * 0.64} r={H * 0.055} line={p.line} faint={p.faint} w={hair * 1.1} />
          </g>
        )}
        {Array.from({ length: stacked ? 14 : 22 }, (_, i) => (
          <circle key={i} cx={(stacked ? 0.05 : 0.5) * W + rand(i * 3.3 + 1) * W * (stacked ? 0.36 : 0.2)} cy={H * (0.06 + rand(i * 7.1 + 2) * (stacked ? 0.36 : 0.86))} r={hair * (1 + rand(i * 1.9) * 2)} fill={p.line} opacity={0.55} />
        ))}
        <Gift cx={cx} cy={baseY} u={u} p={p} dimension={!stacked && !strip} />
        {/* Sheet frame with zone ticks */}
        <rect x={m} y={m} width={W - m * 2} height={H - m * 2} fill="none" stroke={p.faint} strokeWidth={hair * 1.5} />
      </svg>
      {!strip && zones(stacked ? 6 : 8, false)}
      {!strip && zones(stacked ? 6 : 4, true)}

      {/* Copy */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          width: colW,
          ...(stacked ? { bottom: H * 0.07 } : { top: 0, bottom: 0, display: 'flex', flexDirection: 'column' as const, justifyContent: 'center' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: small * 0.9, fontFamily: FONTS.mono, fontSize: small * 0.92, letterSpacing: '0.04em', whiteSpace: 'nowrap', marginBottom: small * (strip ? 0.6 : 1) }}>
          {p.logo ? <img src={p.logo} alt="" style={{ height: small * 2, objectFit: 'contain' }} /> : <span style={{ ...displayFace(p.font), fontSize: small * 1.75, lineHeight: 1, letterSpacing: '0.01em' }}>{p.brand.toUpperCase()}</span>}
          <span style={{ width: small * 2.2, height: hair * 1.5, background: p.faint }} />
          <span>{p.eyebrow}</span>
        </div>
        <div style={{ ...displayFace(p.font), lineHeight: 0.86, letterSpacing: '-0.005em', whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: s1 }}>{title}</div>
          <div style={{ fontSize: s2, marginTop: s2 * 0.02 }}>{offer}</div>
        </div>
        {!strip && <div style={{ fontSize: small * 1.18, lineHeight: 1.4, marginTop: small * (stacked ? 0.8 : 1.1), maxWidth: small * (stacked ? 34 : 27), textWrap: 'balance' }}>{p.body}</div>}
        {(p.cta || p.code) && (
          <div style={{ display: 'flex', alignItems: 'stretch', gap: small * 0.8, marginTop: small * (strip ? 0.9 : stacked ? 1.1 : 1.5), fontSize: small * 1.08, whiteSpace: 'nowrap' }}>
            {p.cta && <span style={{ padding: `${small * 0.72}px ${small * 1.4}px`, fontWeight: 800, background: p.line, color: light ? '#FFFFFF' : p.background }}>{p.cta}</span>}
            {p.code && (
              <span style={{ display: 'flex', alignItems: 'center', padding: `0 ${small * 1.1}px`, fontFamily: FONTS.mono, border: `${hair * 1.5}px dashed ${p.line}` }}>
                Code&nbsp;<b>{p.code}</b>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Drawing title block, bottom right */}
      {!strip && !stacked && p.sheet && (
        <div style={{ position: 'absolute', right: m, bottom: m, padding: `${small * 0.6}px ${small}px`, fontFamily: FONTS.mono, fontSize: small * 0.72, border: `${hair * 1.5}px solid ${p.faint}`, background: p.background }}>{p.sheet}</div>
      )}
    </div>
  );
}
