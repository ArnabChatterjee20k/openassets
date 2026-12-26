import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { color, font, image, num, text, textarea } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, WordsIn, clamp, displayFace, ease, hexA, keys, mix, prog, rand, tempo } from '@/kit';

export const meta: AssetMeta = {
  kind: 'video',
  name: 'Light Engine Reveal',
  category: 'tech',
  description: 'Technical trailer for a game engine feature: one flame crosses a dark vault and every pillar throws a computed soft shadow, three specs land on the beat, then the headline casts shadows of its own.',
  tags: ['tech', 'game', 'engine', 'lighting', 'shadows', 'trailer', 'specs', 'devlog'],
};

const FPS = 60;
const T = tempo(FPS, 120);
export const video: VideoConfig = { width: 1920, height: 1080, fps: FPS, durationInFrames: T.bars(6) };

export const schema = z.object({
  eyebrow: text().default('Taper, the light engine behind Tallow'),
  spec1: text('Spec 1 value').default('1'),
  spec1Label: text('Spec 1 label').default('light source'),
  spec2: text('Spec 2 value').default('64'),
  spec2Label: text('Spec 2 label').default('shadow casters'),
  spec3: text('Spec 3 value').default('120'),
  spec3Label: text('Spec 3 label').default('frames a second'),
  headline: textarea('Headline (one line per row)').default('REAL\nSHADOWS.'),
  subline: text('Line under the headline').default('Nothing baked. Every flame is live on your phone.'),
  cta: text('End label').default('Tallow, out 21 January 2027'),
  capture: image('Gameplay capture (replaces the floor)').default(''),
  font: font('Headline font').default('climate'),
  softness: num(0, 40, 2, 'Shadow softness').default(16),
  background: color('Dark').default('#0D0D0F'),
  stone: color('Floor stone').default('#B79A74'),
  flame: color('Light').default('#FFB55A'),
  accent: color('Gold').default('#D9AE5F'),
  textColor: color('Text').default('#F3EDE2'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ghost-light': { background: '#021B26', stone: '#7FB4B8', flame: '#4DF0CB', accent: '#2EF2C4', textColor: '#E6FFFA' },
  'lava-level': { background: '#1A0A06', stone: '#B9745A', flame: '#FF7A2E', accent: '#FFB000', textColor: '#FFEDE0', eyebrow: 'Patch 1.2, the Furnace', spec1: '9', spec1Label: 'lava rooms', spec2: '30', spec2Label: 'new traps', spec3: '0', spec3Label: 'loading screens', headline: 'MIND\nTHE HEAT.', subline: 'The Furnace opens for everyone on 4 March.', cta: 'Free update, 4 March 2027' },
  'studio-tool': { background: '#0F1A2E', stone: '#8FA3C0', flame: '#FFE2A8', accent: '#7FB2FF', textColor: '#EAF2FF', font: 'archivo', eyebrow: 'Lumen Kit 3 for 2D games', spec1: '0.4', spec1Label: 'ms per light', spec2: '256', spec2Label: 'casters a frame', spec3: '3', spec3Label: 'lines of code', headline: 'SHADOWS,\nSOLVED.', subline: 'Drop it in. Point it at your sprites.', cta: 'Free for solo developers', softness: 26 },
};

type P = z.infer<typeof schema>;
type Pt = [number, number];

const W = 1920;
const H = 1080;
const IGNITE = T.beats(1);
const HIT = T.bars(3);
const OUT = T.bars(6) - 44;

/** Pillars seen from above: [x, y, half size, turn in degrees, sides]. */
const PILLARS: [number, number, number, number, number][] = [
  [250, 210, 50, 0, 4], [250, 640, 50, 0, 4],
  [560, 210, 50, 0, 4], [590, 650, 50, 0, 4],
  [905, 180, 50, 0, 4], [930, 470, 74, 22.5, 8],
  [1235, 640, 50, 0, 4], [1250, 200, 50, 0, 4],
  [1560, 210, 50, 0, 4], [1690, 420, 34, 45, 4], [1590, 660, 50, 0, 4],
  [420, 420, 24, 30, 4], [730, 420, 26, 12, 4], [1130, 330, 22, 50, 4], [1400, 430, 26, 20, 4],
];
function polygon([x, y, s, turn, n]: (typeof PILLARS)[number], k: number): Pt[] {
  const r = (s * k) / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, i): Pt => {
    const a = ((i + 0.5) / n) * Math.PI * 2 + (turn * Math.PI) / 180;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
}

function lightAt(frame: number): Pt {
  if (frame < HIT) {
    const u = prog(frame, IGNITE + 20, HIT - IGNITE - 20, ease.inOutSoft);
    return [mix(400, 1500, u), 330 + Math.sin(u * Math.PI * 2.4 + 0.2) * 175 + 60];
  }
  // Behind the headline: one long pass from left to right, above the letters.
  const u = prog(frame, HIT, T.bars(3) - 30, (t) => t);
  return [mix(260, 1690, u), 235 + Math.sin(u * Math.PI) * -70];
}

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/**
 * The light map. An area light is sampled at several points; for each one we fill the
 * falloff, cut out the exact shadow of every pillar, and add the results together.
 * Where samples disagree you get penumbra. Multiplied over the floor.
 */
function LightMap({ frame, light, reach, pillars, p }: { frame: number; light: Pt; reach: number; pillars: Pt[][]; p: P }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [lx, ly] = light;
  useLayoutEffect(() => {
    const out = ref.current?.getContext('2d');
    if (!out) return;
    const S = 0.5; // half resolution: light is soft anyway
    const buf = document.createElement('canvas');
    buf.width = W * S;
    buf.height = H * S;
    const ctx = buf.getContext('2d');
    if (!ctx) return;
    out.globalCompositeOperation = 'source-over';
    const amb = rgb(p.background).map((v) => Math.round(v * 0.5));
    out.fillStyle = `rgb(${amb.join(',')})`;
    out.fillRect(0, 0, W * S, H * S);
    if (reach < 4) return;
    const samples = p.softness > 0 ? 9 : 1;
    const [r, g, b] = rgb(p.flame);
    ctx.setTransform(S, 0, 0, S, 0, 0);
    for (let i = 0; i < samples; i++) {
      const a = i * 2.39996;
      const d = Math.sqrt(i / Math.max(1, samples - 1)) * p.softness;
      const x = lx + Math.cos(a) * d;
      const y = ly + Math.sin(a) * d;
      ctx.clearRect(0, 0, W, H);
      const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, reach);
      const k = 1 / samples;
      const stop = (at: number, v: number, warm: number) => grad.addColorStop(at, `rgb(${[r, g, b].map((c) => Math.round(mix(255, c, warm) * v * k)).join(',')})`);
      stop(0, 1, 0.1);
      stop(0.12, 1, 0.45);
      stop(0.34, 0.72, 0.9);
      stop(0.62, 0.27, 1);
      stop(1, 0, 1);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#000';
      for (const poly of pillars) {
        const n = poly.length;
        ctx.beginPath();
        for (let j = 0; j < n; j++) {
          const [ax, ay] = poly[j];
          const [bx, by] = poly[(j + 1) % n];
          // Edges facing away from the light carry the shadow out to infinity.
          const facing = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
          if (facing > 0) continue;
          const far = 3000;
          const ext = (px: number, py: number): Pt => {
            const l = Math.hypot(px - x, py - y) || 1;
            return [px + ((px - x) / l) * far, py + ((py - y) / l) * far];
          };
          const [cx, cy] = ext(bx, by);
          const [dx, dy] = ext(ax, ay);
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.lineTo(cx, cy);
          ctx.lineTo(dx, dy);
          ctx.closePath();
        }
        ctx.fill('nonzero');
      }
      out.globalCompositeOperation = 'lighter';
      out.drawImage(buf, 0, 0);
    }
    // `frame` changes every render; the light flickers with it.
  }, [frame, lx, ly, reach, pillars, p]);
  return <canvas ref={ref} width={W / 2} height={H / 2} style={{ position: 'absolute', inset: 0, width: W, height: H, mixBlendMode: 'multiply' }} />;
}

/** Flagstones, cracks and dropped coins, painted at full brightness. */
function Floor({ p }: { p: P }) {
  const tile = 120;
  const [r, g, b] = rgb(p.stone);
  const tone = (k: number) => `rgb(${[r, g, b].map((v) => Math.round(clamp(v * k, 0, 255))).join(',')})`;
  const coins = Array.from({ length: 34 }, (_, i) => ({ x: 90 + rand(i * 3.3) * 1740, y: 80 + rand(i * 7.1) * 690, s: 11 + rand(i * 1.9) * 6 }));
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <rect width={W} height={H} fill={tone(0.42)} />
      {Array.from({ length: 10 }, (_, row) =>
        Array.from({ length: 18 }, (_, col) => {
          const id = row * 31 + col;
          const x = col * tile - (row % 2) * 60;
          return (
            <g key={id}>
              <rect x={x + 3} y={row * tile + 3} width={tile - 6} height={tile - 6} rx={9} fill={tone(0.8 + rand(id * 2.3) * 0.34)} />
              <path d={`M${x + 8},${row * tile + tile - 8} V${row * tile + 12} Q${x + 8},${row * tile + 8} ${x + 14},${row * tile + 8} H${x + tile - 10}`} stroke={tone(1.25)} strokeWidth={2.5} fill="none" opacity={0.5} />
              {rand(id * 9.7) > 0.82 && <path d={`M${x + 20 + rand(id) * 60},${row * tile + 6} l14,30 l-10,24 l22,34`} stroke={tone(0.45)} strokeWidth={3} fill="none" strokeLinejoin="round" />}
            </g>
          );
        }),
      )}
      {coins.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y + 3} r={c.s} fill={tone(0.3)} />
          <circle cx={c.x} cy={c.y} r={c.s} fill="#FFD98A" />
          <circle cx={c.x} cy={c.y} r={c.s * 0.62} fill="none" stroke="#B8842E" strokeWidth={2} />
        </g>
      ))}
    </svg>
  );
}

/** Pillar tops: each side is lit by how squarely it faces the flame. */
function Pillars({ polys, light, reach, p }: { polys: Pt[][]; light: Pt; reach: number; p: P }) {
  const [r, g, b] = rgb(p.stone);
  const [fr, fg, fb] = rgb(p.flame);
  const dark = rgb(p.background);
  const tone = (k: number) => `rgb(${[(r * fr) / 255, (g * fg) / 255, (b * fb) / 255].map((v, i) => Math.round(mix(dark[i] * 0.8, Math.min(255, v * 1.25), clamp(k)))).join(',')})`;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      {polys.map((poly, i) => {
        const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length;
        const cy = poly.reduce((s, q) => s + q[1], 0) / poly.length;
        const fall = clamp(1 - Math.hypot(cx - light[0], cy - light[1]) / Math.max(1, reach));
        const inner = poly.map(([x, y]): Pt => [mix(cx, x, 0.7), mix(cy, y, 0.7)]);
        return (
          <g key={i} strokeLinejoin="round">
            {poly.map((a, j) => {
              const c = poly[(j + 1) % poly.length];
              const mx = (a[0] + c[0]) / 2 - cx;
              const my = (a[1] + c[1]) / 2 - cy;
              const dx = light[0] - cx;
              const dy = light[1] - cy;
              const dot = (mx * dx + my * dy) / (Math.hypot(mx, my) * Math.hypot(dx, dy) || 1);
              const q = inner[(j + 1) % poly.length];
              const s = inner[j];
              const fill = tone((0.1 + Math.max(0, dot) * 1.15) * (0.12 + fall));
              return <polygon key={j} points={`${a} ${c} ${q} ${s}`} fill={fill} stroke={fill} strokeWidth={1} />;
            })}
            <polygon points={inner.join(' ')} fill={tone(0.05 + fall * 0.3)} />
          </g>
        );
      })}
    </svg>
  );
}

/** Stub from above: saucer, wax, flame. */
function Candle({ x, y, on, frame, p }: { x: number; y: number; on: number; frame: number; p: P }) {
  const lick = Math.sin(frame / 4.1) * 3 + Math.sin(frame / 2.3) * 1.5;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="le-glow">
          <stop offset="0" stopColor={p.flame} stopOpacity={0.9} />
          <stop offset="0.3" stopColor={p.flame} stopOpacity={0.28} />
          <stop offset="1" stopColor={p.flame} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y})`} opacity={clamp(0.05 + on)}>
        <circle r={150} fill="url(#le-glow)" opacity={on} style={{ mixBlendMode: 'screen' }} />
        <circle cx={43} r={11} fill="none" stroke={p.accent} strokeWidth={7} />
        <circle r={37} fill={p.accent} />
        <circle r={30} fill={hexA(p.background, 0.35)} />
        <circle r={24} fill={p.textColor} />
        <path d="M-24,0 C-30,10 -24,20 -15,19 C-8,18 -10,26 0,25 C8,24 8,18 15,19 C24,20 28,10 24,0 Z" fill={p.textColor} />
        <circle r={15} fill={p.flame} opacity={0.55} />
        <g transform={`scale(${on})`}>
          <path d={`M${lick},-25 C12,-12 14,0 10,8 C6,14 -6,14 -10,8 C-14,0 -10,-10 ${lick},-25 Z`} fill={p.flame} />
          <path d={`M${lick * 0.6},-13 C6,-6 8,1 5,6 C3,9 -3,9 -5,6 C-8,1 -5,-5 ${lick * 0.6},-13 Z`} fill="#FFFBEF" />
        </g>
      </g>
    </svg>
  );
}

/** Rough width of a line in em. Climate Crisis varies a lot per letter, so it is counted by shape. */
const widthOf = (s: string, key: string) =>
  key === 'climate' ? [...s].reduce((w, ch) => w + (/[MW]/i.test(ch) ? 1.36 : /[I1.,:!'’ ]/i.test(ch) ? 0.44 : 1.03), 0) : s.length * (ADVANCE[key] ?? 0.62);
const ADVANCE: Record<string, number> = { climate: 0.85, dela: 0.82, unbounded: 0.84, rubikmono: 0.84, bungee: 0.76, archivo: 0.74, anton: 0.48, bebas: 0.44, pressstart: 1.02, monoton: 0.88 };

export default function LightEngineReveal(p: P) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const [lx, ly] = lightAt(frame);
  const after = frame >= HIT;

  // A glowing wick from the very first frame, then the flame takes on beat 1.
  const ignite = 0.24 + Math.sin(frame / 3) * 0.03 + 0.76 * prog(frame, IGNITE, 34, ease.backOut);
  const snuff = prog(frame, OUT, 14, ease.in);
  const on = clamp(ignite) * (1 - snuff);
  const flicker = 1 + Math.sin(frame / 3.1) * 0.012 + Math.sin(frame / 7.7) * 0.02;
  const swell = keys(frame, [HIT - 2, HIT + 3, HIT + 40], [0, 1, 0], [ease.out, ease.outSoft]);
  const reach = (after ? 1180 : mix(560, 880, prog(frame, IGNITE, T.bars(2), ease.inOutSoft))) * on * flicker * (1 + swell * 0.35);

  // Pillars drop into the floor on the hit, clearing the stage for the headline.
  const stand = 1 - prog(frame, HIT - 3, 9, ease.in);
  const polys = stand > 0.01 ? PILLARS.map((q) => polygon(q, stand)) : [];
  const push = mix(1.05, 1, prog(frame, IGNITE, HIT - IGNITE, ease.inOutSoft)) * (after ? mix(1.06, 1, prog(frame, HIT, 50, ease.out)) : 1);
  const shake = after ? Math.exp(-(frame - HIT) / 9) : 0;

  const lines = p.headline.split('\n').filter(Boolean).slice(0, 2);
  const longest = Math.max(1, ...lines.map((l) => widthOf(l, p.font)));
  const size = Math.min(1670 / longest, lines.length > 1 ? 250 : 330);
  const top = 610 - (size * 0.98 * lines.length) / 2;
  const headIn = prog(frame, HIT, 16, ease.out);
  const headline = (style: React.CSSProperties, key?: number) => (
    <div key={key} style={{ position: 'absolute', left: 120, top, ...displayFace(p.font), fontSize: size, lineHeight: 0.98, letterSpacing: '-0.015em', whiteSpace: 'pre', ...style }}>
      {lines.join('\n')}
    </div>
  );

  const specs = [[p.spec1, p.spec1Label], [p.spec2, p.spec2Label], [p.spec3, p.spec3Label]].filter(([v]) => v);
  const specOut = prog(frame, HIT - 10, 10, ease.in);
  const specSize = Math.min(132, 440 / Math.max(...specs.map(([v]) => widthOf(v, p.font)), 1));

  return (
    <AbsoluteFill style={{ backgroundColor: p.background, color: p.textColor, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(push), translate: `${(rand(frame) - 0.5) * 22 * shake}px ${(rand(frame + 9) - 0.5) * 16 * shake}px` }}>
        <AbsoluteFill style={{ isolation: 'isolate' }}>
          {p.capture ? <Img src={p.capture} style={{ position: 'absolute', width: W, height: H, objectFit: 'cover' }} /> : <Floor p={p} />}
          <LightMap frame={frame} light={[lx, ly]} reach={reach} pillars={polys} p={p} />
        </AbsoluteFill>
        <Pillars polys={polys} light={[lx, ly]} reach={reach} p={p} />

        {/* The headline stands on the floor: copies scaled away from the flame are its shadow. */}
        {after && (
          <>
            <AbsoluteFill style={{ filter: `blur(${p.softness / 5}px)`, opacity: headIn * (1 - snuff) }}>
              {Array.from({ length: 26 }, (_, i) => {
                const k = 25 - i;
                // The transform origin is measured from the text box, not the frame.
                return headline({ color: hexA(p.background, mix(0.42, 0.035, (k / 25) ** 0.7)), transformOrigin: `${lx - 120}px ${ly - top}px`, scale: String(1 + (0.01 + (k / 25) * 0.24) * headIn) }, i);
              })}
            </AbsoluteFill>
            {headline({
              color: 'transparent',
              backgroundImage: `radial-gradient(circle ${Math.max(1, reach * 1.05)}px at ${lx - 120}px ${ly - top}px, #FFFDF6 0%, ${p.textColor} 38%, ${p.accent} 72%, ${hexA(p.accent, 0.35)} 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              opacity: headIn * (1 - snuff),
              paddingRight: 60,
              paddingBottom: 30,
              scale: String(mix(1.12, 1, headIn)),
              transformOrigin: '30% 50%',
            })}
          </>
        )}
        <Candle x={lx} y={ly} on={on} frame={frame} p={p} />
        {/* Spark before the flame takes */}
        {frame > IGNITE - 26 && frame < IGNITE + 20 && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            {Array.from({ length: 16 }, (_, i) => {
              const u = prog(frame, IGNITE - 24 + rand(i) * 24, 20, ease.out);
              const a = rand(i * 3.1) * Math.PI * 2;
              return u > 0 && u < 1 ? <circle key={i} cx={lx + Math.cos(a) * u * 130} cy={ly + Math.sin(a) * u * 130 + u * u * 30} r={5 * (1 - u) + 1} fill={i % 3 ? p.flame : p.textColor} opacity={1 - u} /> : null;
            })}
          </svg>
        )}
        {/* Motes in the light */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {Array.from({ length: 60 }, (_, i) => {
            const x = (rand(i * 2.1) * W + frame * (rand(i) - 0.3) * 0.9 + W) % W;
            const y = (rand(i * 4.7) * H - frame * (0.3 + rand(i * 1.7) * 0.7) + H * 3) % H;
            const v = clamp(1 - Math.hypot(x - lx, y - ly) / Math.max(1, reach * 0.8));
            return <circle key={i} cx={x} cy={y} r={1.4 + rand(i * 6.3) * 2.6} fill={p.flame} opacity={v * (0.5 + 0.5 * Math.sin(frame / 11 + i))} />;
          })}
        </svg>
        {/* Smoke once it is out */}
        {snuff > 0 && (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0, filter: 'blur(5px)' }}>
            {Array.from({ length: 9 }, (_, i) => {
              const u = prog(frame, OUT + 5 + i * 3, 40, ease.outSoft);
              return <circle key={i} cx={lx + Math.sin(u * 5 + i * 0.6) * 22} cy={ly - 10 - u * (90 + i * 16)} r={5 + u * 20} fill={p.textColor} opacity={u > 0 ? (1 - u) * 0.28 : 0} />;
            })}
          </svg>
        )}
      </AbsoluteFill>

      {/* Specs: a shelf along the bottom, one per half bar */}
      {!after && (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 62%, ${hexA(p.background, 0.94)} 80%)` }} />
          <div style={{ position: 'absolute', left: 120, right: 120, bottom: 92, display: 'grid', gridTemplateColumns: `repeat(${specs.length}, 1fr)`, gap: 40, opacity: 1 - specOut, translate: `0 ${specOut * 40}px` }}>
            {specs.map(([v, label], i) => {
              const at = T.beats(5 + i * 2);
              const t = prog(frame, at, 22, ease.out);
              return (
                <div key={i} style={{ borderTop: `3px solid ${hexA(p.accent, t)}`, paddingTop: 22, clipPath: `inset(-20px ${mix(100, 0, prog(frame, at - 4, 26, ease.inOutSoft))}% -20px 0)` }}>
                  <div style={{ ...displayFace(p.font), fontSize: specSize, lineHeight: 1, translate: `0 ${mix(50, 0, t)}px`, color: p.textColor }}>{v}</div>
                  <div style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 48, lineHeight: 1.2, marginTop: 8, color: p.accent, opacity: prog(frame, at + 8, 18) }}>{label}</div>
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 120, top: 76, fontFamily: FONTS.familjen, fontWeight: 700, fontSize: 52, lineHeight: 1.1, opacity: prog(frame, IGNITE + 10, 24) * (1 - prog(frame, T.beats(4), 20, ease.in)), translate: `0 ${mix(20, 0, prog(frame, IGNITE + 10, 30))}px`, textShadow: `0 0 30px ${p.background}, 0 0 12px ${p.background}` }}>{p.eyebrow}</div>
        </>
      )}

      {/* Lines under the headline */}
      {after && (
        <div style={{ position: 'absolute', left: 126, right: 120, top: Math.max(top + size * 0.98 * lines.length + 34, 880), opacity: 1 - prog(frame, OUT - 4, 20, ease.in) }}>
          <WordsIn text={p.subline} frame={frame} start={HIT + T.beats(2)} stagger={4} style={{ fontFamily: FONTS.familjen, fontWeight: 500, fontSize: 52, lineHeight: 1.2, textShadow: `0 2px 18px ${p.background}` }} />
          <div style={{ marginTop: 16, fontFamily: FONTS.spacemono, fontSize: 40, lineHeight: 1.2, color: p.accent, opacity: prog(frame, HIT + T.bars(1), 24), translate: `${mix(-24, 0, prog(frame, HIT + T.bars(1), 28))}px 0`, textShadow: `0 2px 14px ${p.background}` }}>{p.cta}</div>
        </div>
      )}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${lx}px ${ly}px, ${hexA('#FFF6E0', swell * 0.85)} 0%, ${hexA(p.flame, swell * 0.45)} 24%, transparent 62%)`, mixBlendMode: 'screen' }} />
      <FilmOverlay grain={0.06} vignette={0.35} frame={frame} />
      <AbsoluteFill style={{ backgroundColor: p.background, opacity: prog(frame, durationInFrames - 14, 14, ease.linear) }} />
    </AbsoluteFill>
  );
}
