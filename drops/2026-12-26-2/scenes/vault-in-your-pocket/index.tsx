import type { ReactNode } from 'react';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, num, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, mix, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Vault in Your Pocket',
  description:
    'Landing-page hero for a mobile game: a phone lies on a table and the vault stands up out of its screen. A candle thief hops past the saw to a chest that bursts open. Loops seamlessly.',
  tags: ['hero', 'isometric', 'mobile game', 'phone', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  level: text('Level name').default('VAULT 07'),
  coins: text('Coin count').default('326'),
  table: color('Table').default('#1C1A1E'),
  phone: color('Phone').default('#3A3940'),
  screen: color('Screen').default('#0D0D0F'),
  stone: color('Vault stone').default('#56515A'),
  rug: color('Rug').default('#6A4A20'),
  wood: color('Wood').default('#5A4030'),
  accent: color('Gold').default('#C9A45C'),
  wax: color('Candle wax').default('#F3EDE2'),
  flame: color('Flame').default('#FFC46B'),
  moon: color('Moonlight').default('#A9B4BE'),
  vignette: num(0, 1, 0.05, 'Vignette').default(0.7),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'lava-level': { level: 'VAULT 19', coins: '1,048', table: '#24100E', phone: '#4A2A26', screen: '#140807', stone: '#6B3B35', rug: '#A3301C', wood: '#4A2A20', accent: '#FFB23E', wax: '#FFE9D2', flame: '#FF7A3D', moon: '#FF9A62' },
  'deep-sea': { level: 'VAULT 12', coins: '590', table: '#08242B', phone: '#1E4A54', screen: '#04161B', stone: '#3E6A70', rug: '#8A4B3A', wood: '#54483A', accent: '#E9B872', wax: '#F2F0E4', flame: '#FFD08A', moon: '#8FE0DC' },
  'moss-ruins': { level: 'VAULT 31', coins: '274', table: '#D9D3BC', phone: '#33402F', screen: '#1B2419', stone: '#7E8A6C', rug: '#B4552D', wood: '#7A5A3A', accent: '#D9A83F', wax: '#FBF5E4', flame: '#FFB84D', moon: '#E4F0C8', vignette: 0.15 },
  'day-table': { level: 'VAULT 01', coins: '48', table: '#E9DFCB', phone: '#F6F1E7', screen: '#2A2530', stone: '#A79C94', rug: '#B5482F', wood: '#94663F', accent: '#D39B35', wax: '#FFFAF0', flame: '#FFB547', moon: '#FFF2CF', vignette: 0.1 },
};

type P = z.infer<typeof schema>;

const U = 44;
const LOOP = scene.loop;
const OX = 486;
const OY = 244;
const INK = 'rgba(9,7,11,0.62)';
const C30 = Math.cos(Math.PI / 6);
const L = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: 'round' as const };
const ink = { stroke: INK };

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const flat = (x: number, y: number, w: number, d: number, zz: number) => poly([[x, y, zz], [x + w, y, zz], [x + w, y + d, zz], [x, y + d, zz]]);
/** Screen position (canvas px) to a point on the table. */
const TABLE = -0.8;
const onTable = (sx: number, sy: number): [number, number] => {
  const a = (sx - OX) / (C30 * U);
  const b = ((sy - OY) / U + TABLE) * 2;
  return [(a + b) / 2, (b - a) / 2];
};

// ── Choreography ─────────────────────────────────────────────
// `story` runs 0..1. The file starts at SHIFT, so the poster is the chest bursting open.
const SHIFT = 0.565;
const N = 60;
const keyTimes = Array.from({ length: N + 1 }, (_, i) => (i / N).toFixed(4)).join(';');
const sample = (f: (s: number) => string) => Array.from({ length: N + 1 }, (_, i) => f((i / N + SHIFT) % 1)).join(';');
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
const story = { dur: `${LOOP}s`, repeatCount: 'indefinite', keyTimes } as const;

const RUN_Y = 5.35;
const stubX = (s: number) => (s < 0.48 ? mix(2.7, 7.35, smooth(s / 0.48)) : s < 0.72 ? 7.35 : mix(7.35, 2.7, smooth((s - 0.72) / 0.28)));
const stubAt = (s: number) => {
  const [x, y] = S([stubX(s), RUN_Y, FLOOR]);
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
};
const open = (s: number) => (s < 0.48 ? 0 : s < 0.53 ? smooth((s - 0.48) / 0.05) * 1.1 : s < 0.57 ? mix(1.1, 1, (s - 0.53) / 0.04) : s < 0.8 ? 1 : 1 - smooth((s - 0.8) / 0.07));

// ── Room ─────────────────────────────────────────────────────
const FLOOR = 0.3;
const X0 = 0.95;
const Y0 = 0.95;
const X1 = 10.95;
const Y1 = 7.35;
const WALL = 3.9;

/** Outline of a rounded rectangle on a horizontal plane. */
function rounded(x: number, y: number, w: number, d: number, r: number, zz: number): P3[] {
  const out: P3[] = [];
  const corners: [number, number, number][] = [[x + w - r, y + r, -90], [x + w - r, y + d - r, 0], [x + r, y + d - r, 90], [x + r, y + r, 180]];
  for (const [cx, cy, a0] of corners)
    for (let i = 0; i <= 8; i++) {
      const a = ((a0 + (i / 8) * 90) * Math.PI) / 180;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, zz]);
    }
  return out;
}

/** Points on one of the two back walls: `a` runs along the wall, z is up. */
type Wall = 'a' | 'b';
const on = (w: Wall, a: number, zz: number, off = 0): P3 => (w === 'a' ? [a, Y0 + off, zz] : [X0 + off, a, zz]);
const quad = (w: Wall, a: number, zz: number, ww: number, h: number, off = 0) => poly([on(w, a, zz, off), on(w, a + ww, zz, off), on(w, a + ww, zz + h, off), on(w, a, zz + h, off)]);
const arch = (w: Wall, a: number, zz: number, ww: number, h: number, off = 0) => {
  const r = ww / 2;
  const top = Array.from({ length: 13 }, (_, i) => {
    const t = Math.PI * (i / 12);
    return on(w, a + r + Math.cos(t) * r, zz + h - r + Math.sin(t) * r, off);
  });
  return poly([on(w, a, zz, off), on(w, a + ww, zz, off), ...top]);
};

function Bricks({ w, from, to, base, seed }: { w: Wall; from: number; to: number; base: string; seed: number }) {
  const rows = 8;
  const h = (WALL - FLOOR) / rows;
  const out: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    let a = from;
    let i = 0;
    while (a < to - 0.01) {
      const len = i === 0 && r % 2 ? 0.45 : 0.75 + rand(seed + r * 9.1 + i * 3.7) * 0.4;
      const end = to - (a + len) < 0.3 ? to : a + len;
      const t = (rand(seed + r * 5.3 + i * 11.9) - 0.5) * 0.24;
      out.push(<polygon key={`${r}-${i}`} points={quad(w, a, FLOOR + r * h, end - a, h)} fill={shade(base, t)} stroke={shade(base, -0.5)} strokeWidth="1.1" />);
      a = end;
      i++;
    }
  }
  return <g>{out}</g>;
}

function Flame({ x, y, s, p, seed }: { x: number; y: number; s: number; p: P; seed: number }) {
  const d = (k: number) => `M${k},-34 C6,-24 11,-18 10,-9 C9,-2 5,1 0,1 C-6,1 -10,-3 -10,-9 C-10,-17 -3,-21 ${k},-34 Z`;
  const begin = `-${((seed * 0.37) % 1).toFixed(2)}s`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy="-14" r="46" fill="url(#vp-glow)">
        <Flicker dur={3} seed={seed} low={0.75} />
      </circle>
      <path d={d(1)} fill={p.flame}>
        <animate attributeName="d" values={[1, 5, -3, 2, -5, 1].map(d).join(';')} dur="1s" begin={begin} repeatCount="indefinite" />
      </path>
      <g transform="scale(0.55)">
        <path d={d(0)} fill={shade(p.flame, 0.72)}>
          <animate attributeName="d" values={[0, 4, -3, 3, -4, 0].map(d).join(';')} dur="1s" begin={begin} repeatCount="indefinite" />
        </path>
      </g>
    </g>
  );
}

function Shadow({ x, y, r, o = 0.42, zz = FLOOR }: { x: number; y: number; r: number; o?: number; zz?: number }) {
  const [cx, cy] = S([x, y, zz]);
  return <ellipse cx={cx - r * 10} cy={cy + r * 8} rx={r * U * 1.35} ry={r * U * 0.75} fill="#050308" opacity={o} filter="url(#vp-blur)" />;
}

/** A coin lying flat. */
function Coin({ x, y, zz, r, p, tilt = 0 }: { x: number; y: number; zz: number; r: number; p: P; tilt?: number }) {
  const [cx, cy] = S([x, y, zz]);
  const rx = r * U * 1.22;
  const ry = r * U * 0.71;
  const t = r * U * 0.28;
  return (
    <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${tilt})`}>
      <path d={`M${-rx},${-t} A${rx},${ry} 0 0 0 ${rx},${-t} L${rx},0 A${rx},${ry} 0 0 1 ${-rx},0 Z`} fill={shade(p.accent, -0.42)} {...L} strokeWidth={1} />
      <ellipse cy={-t} rx={rx} ry={ry} fill={shade(p.accent, 0.14)} {...L} strokeWidth={1} />
      <ellipse cy={-t} rx={rx * 0.68} ry={ry * 0.68} fill={shade(p.accent, -0.12)} stroke={shade(p.accent, -0.35)} strokeWidth="0.9" />
      <path d={`M${-rx * 0.8},${-t - ry * 0.25} A${rx * 0.86},${ry * 0.86} 0 0 1 ${rx * 0.1},${-t - ry * 0.86}`} fill="none" stroke={shade(p.accent, 0.7)} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

function CoinStack({ x, y, n, r, p, zz = FLOOR, seed = 1 }: { x: number; y: number; n: number; r: number; p: P; zz?: number; seed?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <Coin key={i} x={x + (rand(seed + i * 3.3) - 0.5) * r * 0.3} y={y + (rand(seed + i * 7.1) - 0.5) * r * 0.3} zz={zz + i * r * 0.27} r={r} p={p} />
      ))}
    </g>
  );
}

function Brazier({ x, y, p, seed }: { x: number; y: number; p: P; seed: number }) {
  const [gx, gy] = S([x, y, FLOOR]);
  const iron = shade(p.screen, 0.22);
  return (
    <g>
      <ellipse cx={gx} cy={gy} rx={2 * U} ry={1.15 * U} fill="url(#vp-glow)" opacity="0.7" />
      <Shadow x={x} y={y} r={0.35} />
      <g stroke={iron} strokeWidth="4" strokeLinecap="round" fill="none">
        <path d={`M${gx - 13},${gy + 2} L${gx},${gy - 34} L${gx + 13},${gy + 2} M${gx},${gy + 7} L${gx},${gy - 34}`} />
      </g>
      <path d={`M${gx - 20},${gy - 50} C${gx - 18},${gy - 28} ${gx + 18},${gy - 28} ${gx + 20},${gy - 50} Z`} fill={iron} {...L} />
      <ellipse cx={gx} cy={gy - 50} rx="20" ry="8" fill={shade(p.accent, -0.2)} {...L} />
      <ellipse cx={gx} cy={gy - 50} rx="14" ry="5" fill={p.flame} />
      <Flame x={gx} y={gy - 49} s={1.05} p={p} seed={seed} />
    </g>
  );
}

function Pillar({ x, y, h, p, broken }: { x: number; y: number; h: number; p: P; broken?: boolean }) {
  const c = shade(p.stone, 0.1);
  return (
    <g>
      <Shadow x={x} y={y + 0.3} r={0.75} />
      <IsoBox x={x - 0.52} y={y - 0.52} z={FLOOR} w={1.04} d={1.04} h={0.24} color={c} u={U} ink={ink} />
      <IsoCylinder x={x} y={y} z={FLOOR + 0.24} r={0.36} h={h} color={c} u={U} ink={ink} />
      {[-0.55, -0.15, 0.25, 0.62].map((k) => {
        const [a, b] = S([x, y, FLOOR + 0.24]);
        const dx = k * 0.36 * U * 1.22;
        const dy = Math.sqrt(1 - k * k) * 0.36 * U * 0.7;
        return <line key={k} x1={a + dx} y1={b + dy - 2} x2={a + dx} y2={b + dy - h * U + 2} stroke={shade(c, -0.42)} strokeWidth="1.4" opacity="0.7" />;
      })}
      {broken ? null : <IsoBox x={x - 0.55} y={y - 0.55} z={FLOOR + 0.24 + h} w={1.1} d={1.1} h={0.28} color={c} u={U} ink={ink} />}
    </g>
  );
}

/** Stub: the candle from the game. Origin at the saucer, drawn at 300 × 400. */
function Stub({ p }: { p: P }) {
  const H = 214;
  const dark = shade(p.wax, -0.32);
  const eye = '#17131A';
  return (
    <g>
      <circle cx="148" cy="-10" r="24" fill="none" stroke={shade(p.accent, -0.2)} strokeWidth="14" />
      <ellipse cy="12" rx="150" ry="58" fill={shade(p.accent, -0.45)} stroke={INK} strokeWidth="5" />
      <ellipse rx="150" ry="56" fill={shade(p.accent, 0.08)} stroke={INK} strokeWidth="5" />
      <ellipse cy="4" rx="114" ry="38" fill={shade(p.accent, -0.35)} />
      <path d={`M-88,${-H} C-90,-140 -90,-70 -90,-10 C-60,26 60,26 90,-10 C90,-70 90,-140 88,${-H} Z`} fill="url(#vp-wax)" stroke={INK} strokeWidth="5" />
      <path d="M40,14 C66,8 84,0 90,-10 C90,-70 90,-140 88,-190 L58,-190 C64,-140 60,-60 40,14 Z" fill={dark} opacity="0.55" />
      <path
        d={`M-94,${-H + 16} C-100,${-H - 26} -60,${-H - 36} 0,${-H - 36} C64,${-H - 36} 100,${-H - 24} 94,${-H + 24} C92,${-H + 62} 90,${-H + 74} 82,${-H + 74} C72,${-H + 74} 74,${-H + 46} 62,${-H + 42} C48,${-H + 38} 52,${-H + 60} 40,${-H + 60} C28,${-H + 60} 32,${-H + 36} 16,${-H + 34} C0,${-H + 32} 2,${-H + 50} -12,${-H + 50} C-26,${-H + 50} -22,${-H + 36} -36,${-H + 38} C-52,${-H + 40} -46,${-H + 116} -62,${-H + 116} C-78,${-H + 116} -72,${-H + 58} -82,${-H + 54} C-92,${-H + 48} -92,${-H + 34} -94,${-H + 16} Z`}
        fill={shade(p.wax, 0.2)}
        stroke={INK}
        strokeWidth="4"
      />
      <ellipse cy={-H - 8} rx="60" ry="18" fill={shade(p.flame, 0.35)} />
      {[-28, 36].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="-100" rx="12" ry="18" fill={eye}>
            <animate attributeName="ry" values="18;18;2;18;18" keyTimes="0;0.6;0.64;0.68;1" dur="3s" repeatCount="indefinite" />
          </ellipse>
          <circle cx={x + 4} cy="-107" r="4.5" fill={p.wax} />
        </g>
      ))}
      <path d="M-12,-70 C-4,-56 14,-56 20,-70" fill="none" stroke={eye} strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="-54" cy="-74" rx="15" ry="9" fill={p.flame} opacity="0.65" />
      <ellipse cx="62" cy="-74" rx="15" ry="9" fill={p.flame} opacity="0.65" />
      <path d={`M0,${-H - 6} L2,${-H - 34}`} stroke={eye} strokeWidth="9" strokeLinecap="round" />
      <Flame x={0} y={-H - 20} s={4.4} p={p} seed={7} />
    </g>
  );
}

/** Chest with a hinged lid: every lid face is projected for each step of the story. */
function Chest({ p }: { p: P }) {
  const x = 8.75;
  const y = 2.9;
  const w = 1.75;
  const d = 1.2;
  const h = 0.8;
  const top = FLOOR + h;
  const profile: [number, number][] = [[0, 0], [0, 0.26], [0.2, 0.46], [d - 0.2, 0.46], [d, 0.26], [d, 0]];
  const angle = (s: number) => (open(s) * 104 * Math.PI) / 180;
  const spin = ([v, q]: [number, number], a: number): [number, number] => [y + v * Math.cos(a) - q * Math.sin(a), top + v * Math.sin(a) + q * Math.cos(a)];
  const edges = profile.map((a, i) => [a, profile[(i + 1) % profile.length]] as const);
  const faceAt = (i: number, a: number, x0 = x, x1 = x + w) => {
    const [ay, az] = spin(edges[i][0], a);
    const [by, bz] = spin(edges[i][1], a);
    return poly([[x0, ay, az], [x1, ay, az], [x1, by, bz], [x0, by, bz]]);
  };
  const seen = (i: number, a: number) => {
    const [ay, az] = spin(edges[i][0], a);
    const [by, bz] = spin(edges[i][1], a);
    return az - bz + (by - ay) > 0.002 ? '1' : '0';
  };
  const tone = [-0.3, -0.05, 0.18, 0, -0.25, -0.5];
  const gold = shade(p.accent, 0.05);
  const [cx, cy] = S([x + w / 2, y + d / 2, top]);
  return (
    <g>
      <Shadow x={x + 0.8} y={y + 1} r={1.1} o={0.5} />
      <IsoBox x={x} y={y} z={FLOOR} w={w} d={d} h={h} color={p.wood} u={U} ink={ink} />
      <polygon points={flat(x + 0.1, y + 0.1, w - 0.2, d - 0.2, top)} fill={shade(p.wood, -0.75)} />
      {[0.27, 0.53].map((k) => (
        <polyline key={k} points={poly([[x, y + d, FLOOR + k], [x + w, y + d, FLOOR + k], [x + w, y, FLOOR + k]])} fill="none" stroke={shade(p.wood, -0.55)} strokeWidth="1.2" />
      ))}
      {[0.12, w - 0.36].map((k) => (
        <polygon key={k} points={poly([[x + k, y + d, FLOOR], [x + k + 0.24, y + d, FLOOR], [x + k + 0.24, y + d, top], [x + k, y + d, top]])} fill={shade(gold, -0.12)} {...L} />
      ))}
      <polygon points={poly([[x + w, y + d - 0.2, FLOOR], [x + w, y + d, FLOOR], [x + w, y + d, top], [x + w, y + d - 0.2, top]])} fill={gold} {...L} />
      <polygon points={poly([[x + w, y, FLOOR], [x + w, y + 0.2, FLOOR], [x + w, y + 0.2, top], [x + w, y, top]])} fill={gold} {...L} />
      <polygon points={poly([[x, y + d, top - 0.12], [x + w, y + d, top - 0.12], [x + w, y + d, top], [x, y + d, top]])} fill={gold} {...L} />
      <polygon points={poly([[x + w, y, top - 0.12], [x + w, y + d, top - 0.12], [x + w, y + d, top], [x + w, y, top]])} fill={shade(gold, 0.15)} {...L} />
      {/* Lid */}
      {edges.map((_, i) => (
        <g key={i} opacity={seen(i, angle(SHIFT))}>
          <animate attributeName="opacity" {...story} calcMode="discrete" values={sample((s) => seen(i, angle(s)))} />
          <polygon points={faceAt(i, angle(SHIFT))} fill={shade(p.wood, tone[i])} {...L}>
            <animate attributeName="points" {...story} values={sample((s) => faceAt(i, angle(s)))} />
          </polygon>
          {(i === 5 ? [[0.14, w - 0.14]] : [[0.12, 0.36], [w - 0.36, w - 0.12]]).map(([a0, a1]) => (
            <polygon key={a0} points={faceAt(i, angle(SHIFT), x + a0, x + a1)} fill={i === 5 ? shade(p.rug, 0.05) : shade(gold, tone[i] * 0.7)} {...L}>
              <animate attributeName="points" {...story} values={sample((s) => faceAt(i, angle(s), x + a0, x + a1))} />
            </polygon>
          ))}
        </g>
      ))}
      <polygon points={poly(profile.map((q) => [x + w, ...spin(q, angle(SHIFT))] as P3))} fill={gold} {...L}>
        <animate attributeName="points" {...story} values={sample((s) => poly(profile.map((q) => [x + w, ...spin(q, angle(s))] as P3)))} />
      </polygon>
      {/* Loot, light, burst */}
      <g opacity="1">
        <animate attributeName="opacity" {...story} calcMode="discrete" values={sample((s) => (open(s) > 0.3 ? '1' : '0'))} />
        {Array.from({ length: 15 }, (_, i) => (
          <Coin key={i} x={x + 0.3 + (i % 5) * 0.29} y={y + 0.27 + Math.floor(i / 5) * 0.3} zz={top + 0.03 + Math.sin(((i % 5) + 0.5) * 0.63) * 0.2} r={0.17} p={p} tilt={(rand(i * 4.7) - 0.5) * 34} />
        ))}
      </g>
      <polygon points={poly([[x + w / 2 - 0.45, y + d, FLOOR + 0.42], [x + w / 2 + 0.1, y + d, FLOOR + 0.42], [x + w / 2 + 0.1, y + d, top + 0.02], [x + w / 2 - 0.45, y + d, top + 0.02]])} fill={shade(gold, 0.2)} {...L} />
      <circle cx={S([x + w / 2 - 0.17, y + d, FLOOR + 0.64])[0]} cy={S([x + w / 2 - 0.17, y + d, FLOOR + 0.64])[1]} r="3.6" fill={shade(p.wood, -0.75)} />
      <g>
        <animate attributeName="opacity" {...story} values={sample((s) => Math.min(1, open(s)).toFixed(2))} />
        <polygon points={`${cx - 40},${cy} ${cx + 40},${cy + 4} ${cx + 120},${cy - 250} ${cx - 120},${cy - 250}`} fill="url(#vp-beam)" filter="url(#vp-blur)" />
        <ellipse cx={cx} cy={cy - 10} rx="150" ry="105" fill="url(#vp-glow)" />
      </g>
    </g>
  );
}

function Burst({ p }: { p: P }) {
  const [cx, cy] = S([9.62, 3.5, FLOOR + 0.95]);
  return (
    <g>
      {Array.from({ length: 18 }, (_, i) => {
        const vx = (((i * 7) % 18) / 17 - 0.5) * 430;
        const up = 90 + rand(i * 8.3 + 1) * 190;
        const start = 0.496 + ((i * 5) % 9) * 0.006;
        const life = 0.2;
        const q = (s: number) => clamp((s - start) / life);
        const at = (s: number) => {
          const t = q(s);
          return `${(cx + vx * t).toFixed(1)} ${(cy - up * 4 * t * (1 - t) * 0.92 + 70 * t * t).toFixed(1)}`;
        };
        const vis = (s: number) => (q(s) > 0 && q(s) < 1 ? '1' : '0');
        return (
          <g key={i} opacity={vis(SHIFT)}>
            <animate attributeName="opacity" {...story} calcMode="discrete" values={sample(vis)} />
            <g transform={`translate(${at(SHIFT)})`}>
              <animateTransform attributeName="transform" type="translate" {...story} values={sample(at)} />
              <ellipse rx={9 + (i % 3) * 1.5} ry={9 + (i % 3) * 1.5} fill={shade(p.accent, 0.2)} {...L}>
                <animate attributeName="rx" values="10;1.5;10" dur="0.5s" begin={`-${((i * 0.13) % 0.5).toFixed(2)}s`} repeatCount="indefinite" />
              </ellipse>
            </g>
          </g>
        );
      })}
    </g>
  );
}

function Moth({ path, dur, p, s = 1, begin = 0 }: { path: string; dur: number; p: P; s?: number; begin?: number }) {
  return (
    <g>
      <animateMotion path={path} dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" />
      <g transform={`scale(${s})`}>
        {[-1, 1].map((k) => (
          <g key={k} transform={`scale(${k} 1)`}>
            <path d="M0,0 C4,-12 16,-13 17,-6 C17,0 8,3 0,1 C7,3 12,8 8,11 C4,13 1,7 0,2 Z" fill={shade(p.wax, -0.12)} stroke={INK} strokeWidth="1">
              <animateTransform attributeName="transform" type="scale" values="1 1;0.3 1;1 1" dur="0.25s" repeatCount="indefinite" />
            </path>
          </g>
        ))}
        <ellipse rx="2" ry="6" fill={shade(p.wood, -0.4)} />
      </g>
    </g>
  );
}

export default function VaultInYourPocket(p: P) {
  const face = 0.9; // text sits this high on the glass plane
  const plate = `matrix(${C30} 0.5 ${-C30} 0.5 0 0)`;
  const iron = shade(p.screen, 0.2);
  const lightTable = parseInt(p.table.slice(1, 3), 16) > 128;
  const plank = shade(p.table, lightTable ? -0.16 : -0.4);
  const outer = rounded(0, 0, 15, 9, 1.15, 0);
  const lower = rounded(0, 0, 15, 9, 1.15, TABLE + 0.06);
  // Silhouette of the extruded slab: far edge of the top, near edge of the bottom.
  const hull = [...outer, ...lower];
  const side = lower.slice(4, 32);
  const corner = S([14.66, 8.66, 0])[0];
  const left = S([0, 9, 0])[0];
  const right = S([15, 0, 0])[0];
  const seam = (corner - left) / (right - left);

  const [saw0x, saw0y] = S([4.7, 3.55, FLOOR]);
  const [saw1x, saw1y] = S([7.1, 3.55, FLOOR]);
  const teeth = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 ? 26 : 35;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  const gate = Array.from({ length: 5 }, (_, i) => 5.25 + i * 0.31);
  const [jx, jy] = S([12.75, 3, 0.2]);
  const [bx, by] = S([12.75, 6, 0.2]);
  const bar0 = 3.3;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="vp-glow">
          <stop offset="0" stopColor={p.flame} stopOpacity="0.62" />
          <stop offset="0.4" stopColor={p.flame} stopOpacity="0.22" />
          <stop offset="1" stopColor={p.flame} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="vp-pool">
          <stop offset="0" stopColor={shade(p.flame, 0.3)} stopOpacity="0.7" />
          <stop offset="0.45" stopColor={p.flame} stopOpacity="0.3" />
          <stop offset="1" stopColor={p.flame} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="vp-vig" cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.45" stopColor={shade(p.table, -0.75)} stopOpacity="0" />
          <stop offset="1" stopColor={shade(p.table, -0.75)} stopOpacity="1" />
        </radialGradient>
        <linearGradient id="vp-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={p.flame} stopOpacity="0.75" />
          <stop offset="1" stopColor={p.flame} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="vp-wax" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.flame, 0.45)} />
          <stop offset="0.4" stopColor={p.wax} />
          <stop offset="1" stopColor={shade(p.wax, -0.18)} />
        </linearGradient>
        <linearGradient id="vp-side" x1="0" x2="1">
          <stop offset="0" stopColor={shade(p.phone, -0.1)} />
          <stop offset="0.06" stopColor={shade(p.phone, -0.42)} />
          <stop offset={seam - 0.05} stopColor={shade(p.phone, -0.38)} />
          <stop offset={seam} stopColor={shade(p.phone, 0.35)} />
          <stop offset={seam + 0.05} stopColor={shade(p.phone, -0.12)} />
          <stop offset="1" stopColor={shade(p.phone, -0.2)} />
        </linearGradient>
        <filter id="vp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="vp-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <clipPath id="vp-wall-a">
          <polygon points={quad('a', X0, FLOOR, X1 - X0, WALL - FLOOR)} />
        </clipPath>
        <clipPath id="vp-wall-b">
          <polygon points={quad('b', Y0, FLOOR, Y1 - Y0, WALL - FLOOR)} />
        </clipPath>
        <clipPath id="vp-floor">
          <polygon points={flat(X0, Y0, X1 - X0, Y1 - Y0, FLOOR)} />
        </clipPath>
        <clipPath id="vp-gate">
          <polygon points={arch('a', 5.1, FLOOR, 1.55, 2.35)} />
        </clipPath>
        <clipPath id="vp-saw">
          <rect x="-40" y="-40" width="80" height="40" />
        </clipPath>
      </defs>

      {/* ── Table ── */}
      <rect width="1200" height="900" fill={p.table} />
      <g transform={`translate(${OX} ${OY})`}>
        {Array.from({ length: 19 }, (_, i) => {
          const y = -16 + i * 2.2;
          return (
            <g key={i}>
              <polygon points={flat(-22, y, 62, 2.2, TABLE)} fill={shade(p.table, (rand(i * 4.3) - 0.5) * (lightTable ? 0.1 : 0.16))} stroke={plank} strokeWidth="2" />
              {[0.6, 1.3, 1.75].map((k, j) => (
                <polyline key={k} points={poly([[-20 + rand(i + j * 7) * 20, y + k, TABLE], [8 + rand(i * 3 + j) * 26, y + k, TABLE]])} stroke={plank} strokeWidth="1" opacity="0.4" fill="none" />
              ))}
              <polyline points={poly([[-14 + rand(i * 9.7) * 40, y, TABLE], [-14 + rand(i * 9.7) * 40, y + 2.2, TABLE]])} stroke={plank} strokeWidth="2" fill="none" />
            </g>
          );
        })}
      </g>
      <ellipse cx="600" cy="500" rx="640" ry="400" fill="url(#vp-glow)" opacity={lightTable ? 0.35 : 0.5}>
        <animate attributeName="opacity" values={lightTable ? '0.3;0.4;0.3' : '0.42;0.56;0.42'} dur="3s" repeatCount="indefinite" />
      </ellipse>
      <rect width="1200" height="900" fill="url(#vp-vig)" opacity={p.vignette} />

      {/* ── Things left on the table ── */}
      <g transform={`translate(${OX} ${OY})`}>
        {(() => {
          const [mx, my] = onTable(985, 130);
          return (
            <g>
              <polygon points={flat(mx - 0.8, my + 0.4, 3.7, 2.1, TABLE)} fill="#050308" opacity="0.5" filter="url(#vp-blur)" />
              <IsoBox x={mx - 0.7} y={my + 0.15} z={TABLE + 0.08} w={1.2} d={1.7} h={0.6} color={shade(p.wax, -0.25)} u={U} ink={ink} />
              <IsoBox x={mx} y={my} z={TABLE} w={3} d={2} h={0.78} color={p.rug} u={U} ink={ink} />
              <polygon points={poly([[mx + 0.15, my + 2, TABLE + 0.15], [mx + 2.85, my + 2, TABLE + 0.15], [mx + 2.85, my + 2, TABLE + 0.63], [mx + 0.15, my + 2, TABLE + 0.63]])} fill={shade(p.wood, -0.45)} {...L} />
              <polygon points={flat(mx + 0.2, my + 0.2, 2.6, 1.6, TABLE + 0.79)} fill={shade(p.wax, -0.08)} {...L} />
              <polygon points={flat(mx + 0.32, my + 0.32, 2.36, 1.36, TABLE + 0.79)} fill="none" stroke={shade(p.rug, -0.2)} strokeWidth="1.4" />
              <g transform={`translate(${S([mx + 1.5, my + 1.02, TABLE + 0.79]).join(' ')}) ${plate}`}>
                <text textAnchor="middle" y="7" fontFamily={FONTS.climate} fontSize="17" fill={shade(p.rug, -0.25)}>
                  TALLOW
                </text>
                <text textAnchor="middle" y="22" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="8" letterSpacing="1" fill={shade(p.rug, -0.35)}>
                  40 VAULTS
                </text>
              </g>
            </g>
          );
        })()}
        {[[190, 175, 2.6, 0.5], [250, 150, 2.4, -0.7]].map(([sx, sy, len, sl], i) => {
          const [mx, my] = onTable(sx, sy);
          const a = S([mx, my, TABLE + 0.06]);
          const b = S([mx + len, my + sl, TABLE + 0.06]);
          return (
            <g key={i} strokeLinecap="round">
              <line x1={a[0] - 3} y1={a[1] + 6} x2={b[0] - 3} y2={b[1] + 6} stroke="#050308" strokeWidth="6" opacity="0.3" />
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={shade(p.wood, 0.45)} strokeWidth="6" />
              <line x1={a[0]} y1={a[1] - 1.5} x2={b[0]} y2={b[1] - 1.5} stroke={shade(p.wood, 0.7)} strokeWidth="1.5" />
              <line x1={a[0]} y1={a[1]} x2={a[0] + 7} y2={a[1] + 3.5} stroke={i ? '#1A1417' : shade(p.rug, 0.1)} strokeWidth="10" />
            </g>
          );
        })}
        {[[96, 716, 1, 3], [1112, 560, 1, 7], [150, 772, 6, 1], [232, 800, 3, 2], [196, 846, 1, 8], [356, 822, 1, 4], [1062, 752, 4, 5], [986, 822, 1, 6]].map(([sx, sy, n, seed]) => {
          const [cx, cy] = onTable(sx, sy);
          return (
            <g key={seed}>
              <Shadow x={cx} y={cy} r={0.75} zz={TABLE} />
              <CoinStack x={cx} y={cy} n={n} r={0.62} p={p} zz={TABLE} seed={seed * 13} />
            </g>
          );
        })}
      </g>

      {/* ── Phone ── */}
      <g transform={`translate(${OX} ${OY})`}>
        <polygon points={poly(rounded(-0.5, 0.5, 15.6, 9.6, 1.4, TABLE))} fill="#050308" opacity="0.6" filter="url(#vp-soft)" />
        <polygon points={poly(lower)} fill="url(#vp-side)" {...L} />
        <polygon points={poly([...side, ...outer.slice(4, 32).reverse()])} fill="url(#vp-side)" {...L} />
        <polyline points={poly(rounded(0, 0, 15, 9, 1.15, -0.36).slice(9, 27))} stroke={shade(p.phone, 0.3)} strokeWidth="1.2" fill="none" opacity="0.55" />
        {/* Volume and power on the near edge, port on the end */}
        {[[2.2, 1], [3.5, 1], [6, 1.5]].map(([a, w]) => (
          <polygon key={a} points={poly([[a, 9.02, -0.48], [a + w, 9.02, -0.48], [a + w, 9.02, -0.26], [a, 9.02, -0.26]])} fill={shade(p.phone, 0.12)} {...L} />
        ))}
        <polygon points={poly([[15, 3.9, -0.5], [15, 5.1, -0.5], [15, 5.1, -0.28], [15, 3.9, -0.28]])} fill={shade(p.phone, -0.7)} {...L} />
        {[2.2, 2.5, 2.8, 6.2, 6.5, 6.8].map((a) => {
          const [hx, hy] = S([15, a, -0.38]);
          return <ellipse key={a} cx={hx} cy={hy} rx="3" ry="3.6" fill={shade(p.phone, -0.7)} />;
        })}
        <polygon points={poly(hull.slice(0, outer.length))} fill={shade(p.phone, 0.16)} {...L} />
        <polygon points={poly(rounded(0.2, 0.2, 14.6, 8.6, 1, 0))} fill={shade(p.screen, -0.35)} stroke={shade(p.phone, 0.5)} strokeWidth="1" />
        <polygon points={poly(rounded(0.42, 0.42, 14.16, 8.16, 0.82, 0))} fill={shade(p.screen, 0.05)} />
        {/* glass sheen on the control side */}
        <polygon points={flat(11.4, 0.42, 1, 8.16, 0)} fill={p.moon} opacity="0.06" />
        <polygon points={flat(12.7, 0.42, 0.4, 8.16, 0)} fill={p.moon} opacity="0.05" />
        <polygon points={poly(rounded(14.1, 3.7, 0.22, 1.6, 0.11, 0))} fill={shade(p.screen, -0.6)} />

        {/* ── Vault slab ── */}
        <polygon points={flat(X0 - 0.35, Y0 + 0.2, X1 - X0 + 0.5, Y1 - Y0 + 0.35, 0.01)} fill={p.flame} opacity="0.35" filter="url(#vp-blur)" />
        <IsoBox x={X0 - 0.3} y={Y0 - 0.3} w={X1 - X0 + 0.3} d={Y1 - Y0 + 0.3} h={FLOOR} color={p.stone} u={U} ink={ink} />
        {/* Paving */}
        {Array.from({ length: 13 * 8 }, (_, i) => {
          const cw = (X1 - X0) / 13;
          const cd = (Y1 - Y0) / 8;
          const a = i % 13;
          const b = Math.floor(i / 13);
          return <polygon key={i} points={flat(X0 + a * cw, Y0 + b * cd, cw, cd, FLOOR)} fill={shade(p.stone, -0.22 + (rand(i * 2.9) - 0.5) * 0.2)} stroke={shade(p.stone, -0.58)} strokeWidth="1.1" />;
        })}
        {/* Rug along the run */}
        <polygon points={flat(1.9, 4.75, 7.1, 1.2, FLOOR)} fill={p.rug} {...L} />
        <polygon points={flat(2.05, 4.87, 6.8, 0.96, FLOOR)} fill="none" stroke={p.accent} strokeWidth="2" opacity="0.85" />
        {Array.from({ length: 11 }, (_, i) => {
          const a = 2.42 + i * 0.6;
          return <polygon key={i} points={poly([[a - 0.2, 5.35, FLOOR], [a, 5.1, FLOOR], [a + 0.2, 5.35, FLOOR], [a, 5.6, FLOOR]])} fill={p.accent} opacity="0.55" />;
        })}

        {/* ── Back walls ── */}
        <IsoBox x={X0 - 0.3} y={Y0 - 0.3} z={FLOOR} w={X1 - X0 + 0.3} d={0.3} h={WALL - FLOOR} color={p.stone} u={U} ink={ink} />
        <IsoBox x={X0 - 0.3} y={Y0 - 0.3} z={FLOOR} w={0.3} d={Y1 - Y0 + 0.3} h={WALL - FLOOR} color={p.stone} u={U} ink={ink} />
        <Bricks w="a" from={X0} to={X1} base={shade(p.stone, -0.36)} seed={3} />
        <Bricks w="b" from={Y0} to={Y1} base={shade(p.stone, -0.2)} seed={41} />
        {/* Battlements */}
        {[1.7, 3.1, 4.5, 5.9, 7.3, 8.7, 10.1].map((a, i) => (
          <IsoBox key={a} x={a} y={Y0 - 0.3} z={WALL} w={0.8} d={0.3} h={i === 3 ? 0.2 : 0.42} color={shade(p.stone, 0.05)} u={U} ink={ink} />
        ))}
        {[0.65, 2.1, 3.5, 4.9, 6.3].map((a, i) => (
          <IsoBox key={a} x={X0 - 0.3} y={a} z={WALL} w={0.3} d={0.8} h={i === 2 ? 0.18 : 0.42} color={shade(p.stone, 0.05)} u={U} ink={ink} />
        ))}

        {/* Wall A: portcullis, torches, banner */}
        <polygon points={arch('a', 4.88, FLOOR, 1.99, 2.62)} fill={shade(p.stone, 0.02)} {...L} />
        <polygon points={arch('a', 5.1, FLOOR, 1.55, 2.35)} fill={shade(p.screen, -0.5)} {...L} />
        <g clipPath="url(#vp-gate)">
          {[5.7, 6.0].map((a) => {
            const [ex, ey] = S(on('a', a, 1.5));
            return (
              <ellipse key={a} cx={ex} cy={ey} rx="4" ry="5.5" fill={p.flame}>
                <animate attributeName="ry" values="5.5;5.5;0.5;5.5;5.5" keyTimes="0;0.44;0.5;0.56;1" dur="3s" repeatCount="indefinite" />
              </ellipse>
            );
          })}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -62;0 -62;0 0;0 0" keyTimes="0;0.35;0.55;0.62;1" calcMode="spline" keySplines="0.4 0 0.6 1;0 0 1 1;0.7 0 1 1;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
            {gate.map((a) => (
              <g key={a}>
                <polygon points={quad('a', a - 0.05, FLOOR + 0.22, 0.1, 4)} fill={shade(p.accent, -0.45)} stroke={INK} strokeWidth="1" />
                <polygon points={poly([on('a', a - 0.09, FLOOR + 0.24), on('a', a + 0.09, FLOOR + 0.24), on('a', a, FLOOR + 0.02)])} fill={shade(p.accent, -0.2)} />
              </g>
            ))}
            {[0.7, 1.25, 1.8, 2.35].map((k) => (
              <polygon key={k} points={quad('a', 5.1, FLOOR + k, 1.55, 0.09)} fill={shade(p.accent, -0.35)} stroke={INK} strokeWidth="1" />
            ))}
          </g>
        </g>
        <polygon points={poly([on('a', 9.05, 3.5), on('a', 10.15, 3.5), on('a', 10.15, 1.7), on('a', 9.6, 2.05), on('a', 9.05, 1.7)])} fill={p.rug} {...L} />
        <polyline points={poly([on('a', 9.17, 3.45), on('a', 9.17, 1.92), on('a', 9.6, 2.2), on('a', 10.03, 1.92), on('a', 10.03, 3.45)])} fill="none" stroke={p.accent} strokeWidth="1.6" />
        <polyline points={poly([on('a', 8.95, 3.52), on('a', 10.25, 3.52)])} stroke={shade(p.accent, 0.1)} strokeWidth="5" strokeLinecap="round" />
        <g transform={`translate(${S(on('a', 9.6, 2.72)).join(' ')}) matrix(${C30} 0.5 0 1 0 0) scale(0.95)`} fill={p.accent}>
          <path d="M0,0 C4,-12 16,-13 17,-6 C17,0 8,3 0,1 C7,3 12,8 8,11 C4,13 1,7 0,2 Z" />
          <path transform="scale(-1 1)" d="M0,0 C4,-12 16,-13 17,-6 C17,0 8,3 0,1 C7,3 12,8 8,11 C4,13 1,7 0,2 Z" />
        </g>

        {/* Wall B: moonlit window, shelf of jars */}
        <polygon points={arch('b', 3.35, 1.75, 1.2, 1.6)} fill={shade(p.stone, 0.12)} {...L} />
        <polygon points={arch('b', 3.5, 1.88, 0.9, 1.32)} fill={p.moon} {...L} />
        {[3.8, 4.1].map((a) => (
          <polyline key={a} points={poly([on('b', a, 1.88), on('b', a, 3.12)])} stroke={iron} strokeWidth="4" />
        ))}
        <polyline points={poly([on('b', 3.5, 2.45), on('b', 4.4, 2.45)])} stroke={iron} strokeWidth="4" />
        {[1.35, 2.35].map((zz, r) => (
          <g key={zz}>
            <polygon points={poly([[X0, 5.1, zz], [X0 + 0.4, 5.1, zz], [X0 + 0.4, 7, zz], [X0, 7, zz]])} fill={shade(p.wood, 0.12)} {...L} />
            <polygon points={poly([[X0 + 0.4, 5.1, zz - 0.12], [X0 + 0.4, 7, zz - 0.12], [X0 + 0.4, 7, zz], [X0 + 0.4, 5.1, zz]])} fill={shade(p.wood, -0.15)} {...L} />
            {[5.35, 5.8, 6.25, 6.7].map((a, i) =>
              (i + r) % 3 === 2 ? (
                <CoinStack key={a} x={X0 + 0.2} y={a} n={4} r={0.15} p={p} zz={zz} seed={i + r * 5} />
              ) : (
                <IsoCylinder key={a} x={X0 + 0.2} y={a} z={zz} r={0.12} h={0.32 + ((i * 7 + r) % 3) * 0.1} color={[shade(p.moon, -0.35), shade(p.accent, -0.3), shade(p.wax, -0.25)][(i + r) % 3]} u={U} ink={ink} />
              ),
            )}
          </g>
        ))}
        {/* Moonlight falling across the floor */}
        <polygon points={poly([[X0, 3.5, 3.1], [X0, 4.4, 1.9], [4.4, 5, FLOOR], [3.2, 3.9, FLOOR]])} fill={p.moon} opacity="0.13" />

        {/* Stub's light on floor and walls */}
        <g clipPath="url(#vp-floor)">
          <g transform={`translate(${stubAt(SHIFT)})`}>
            <animateTransform attributeName="transform" type="translate" {...story} values={sample(stubAt)} />
            <ellipse rx="270" ry="156" fill="url(#vp-pool)">
              <Flicker dur={2} seed={4} low={0.86} />
            </ellipse>
          </g>
        </g>
        {(['a', 'b'] as const).map((w) => (
          <g key={w} clipPath={`url(#vp-wall-${w})`}>
            <g transform={`translate(${stubAt(SHIFT)})`}>
              <animateTransform attributeName="transform" type="translate" {...story} values={sample(stubAt)} />
              <circle cx={w === 'a' ? 90 : -60} cy="-150" r="230" fill="url(#vp-glow)" />
            </g>
          </g>
        ))}
        {[4.45, 7.3].map((a, i) => {
          const [tx, ty] = S([a, Y0 + 0.2, 2.15]);
          return (
            <g key={a}>
              <polygon points={quad('a', a - 0.12, 1.75, 0.24, 0.5)} fill={shade(p.accent, -0.3)} {...L} />
              <path d={`M${tx - 5},${ty + 12} L${tx - 8},${ty - 6} L${tx + 8},${ty - 6} L${tx + 5},${ty + 12} Z`} fill={shade(p.wood, 0.05)} {...L} />
              <Flame x={tx} y={ty - 6} s={0.85} p={p} seed={i + 2} />
            </g>
          );
        })}

        {/* ── Stairs down from the street ── */}
        <IsoBox x={X0} y={Y0} z={FLOOR} w={1.35} d={1.75} h={1.5} color={p.stone} u={U} ink={ink} />
        <polygon points={arch('b', 1.2, 1.8, 1.15, 1.75)} fill={shade(p.wood, 0.05)} {...L} />
        {[1.49, 1.78, 2.06].map((a) => (
          <polyline key={a} points={poly([on('b', a, 1.8), on('b', a, 3.35)])} stroke={shade(p.wood, -0.45)} strokeWidth="1.3" />
        ))}
        {[2.1, 2.85].map((k) => (
          <polyline key={k} points={poly([on('b', 1.22, k), on('b', 2.33, k)])} stroke={p.accent} strokeWidth="4" />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <IsoBox key={i} x={X0 + 1.35 + i * 0.4} y={Y0} z={FLOOR} w={0.4} d={1.75} h={1.25 - i * 0.25} color={p.stone} u={U} ink={ink} />
        ))}
        {[0, 1, 2].map((i) => (
          <CoinStack key={i} x={2.5 + i * 0.4} y={2.3} n={1} r={0.12} p={p} zz={FLOOR + 1.25 - i * 0.25} seed={i} />
        ))}

        {/* Torchlight on the steps */}
        <ellipse cx={S([3, 1.9, 1])[0]} cy={S([3, 1.9, 1])[1]} rx="130" ry="80" fill="url(#vp-glow)" opacity="0.7">
          <Flicker dur={3} seed={2} low={0.55} />
        </ellipse>

        {/* ── Middle row ── */}
        <Pillar x={7.95} y={1.75} h={0.7} p={p} broken />
        <Brazier x={1.75} y={3.7} p={p} seed={1} />
        {/* Saw in its slot */}
        <polygon points={flat(4.1, 3.45, 3.6, 0.2, FLOOR)} fill={shade(p.screen, -0.6)} stroke={shade(p.accent, -0.3)} strokeWidth="2" />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`${saw0x} ${saw0y};${saw1x} ${saw1y};${saw0x} ${saw0y}`} dur="3s" begin="-0.45s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <g transform={`matrix(${C30} 0.5 0 1 0 0)`} clipPath="url(#vp-saw)">
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
              <polygon points={teeth} fill={shade(p.moon, -0.12)} {...L} />
              <circle r="20" fill={shade(p.moon, -0.35)} stroke={INK} strokeWidth="1" />
              <path d="M-16,0 L16,0 M0,-16 L0,16" stroke={shade(p.moon, 0.2)} strokeWidth="3" />
              <circle r="6" fill={p.accent} {...L} />
            </g>
          </g>
          {[0, 1, 2].map((k) => (
            <circle key={k} r="2" fill={p.flame}>
              <animate attributeName="cx" values={`-10;${-34 - k * 9}`} dur="0.5s" begin={`-${(k * 0.17).toFixed(2)}s`} repeatCount="indefinite" />
              <animate attributeName="cy" values={`0;${-22 - k * 5};-4`} dur="0.5s" begin={`-${(k * 0.17).toFixed(2)}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
        <Chest p={p} />
        {[[8.4, 4.35], [9.1, 4.5], [9.9, 4.6], [10.5, 4.3], [10.6, 5.2]].map(([a, b], i) => (
          <Coin key={i} x={a} y={b} zz={FLOOR} r={0.15} p={p} />
        ))}
        <Burst p={p} />

        {/* ── Stub ── */}
        <g transform={`translate(${stubAt(SHIFT)})`}>
          <animateTransform attributeName="transform" type="translate" {...story} values={sample(stubAt)} />
          <ellipse rx="40" ry="20" fill="#050308" opacity="0.5" filter="url(#vp-blur)" />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -15;0 -20;0 -15;0 0" dur="0.5s" begin="-0.2s" repeatCount="indefinite" />
            <g>
              <animateTransform attributeName="transform" type="scale" values="1.08 0.9;0.97 1.04;1 1;0.97 1.04;1.08 0.9" dur="0.5s" begin="-0.2s" repeatCount="indefinite" />
              <g transform="scale(0.27)">
                <Stub p={p} />
              </g>
            </g>
          </g>
        </g>

        {/* ── Front row ── */}
        <Shadow x={1.7} y={6.7} r={0.5} />
        <IsoCylinder x={1.65} y={6.7} z={FLOOR} r={0.42} h={0.95} color={p.wood} u={U} ink={ink} />
        {[0.2, 0.72].map((k) => {
          const [a, b] = S([1.65, 6.7, FLOOR + k]);
          const rx = 0.42 * U * 1.2247;
          const ry = 0.42 * U * 0.7071;
          return <path key={k} d={`M${a - rx},${b} A${rx},${ry} 0 0 0 ${a + rx},${b}`} fill="none" stroke={shade(p.accent, -0.15)} strokeWidth="4" />;
        })}
        <IsoBox x={2.7} y={6.35} z={FLOOR} w={0.8} d={0.8} h={0.7} color={shade(p.wood, 0.12)} u={U} ink={ink} />
        <polyline points={poly([[2.7, 7.15, FLOOR], [3.5, 7.15, FLOOR + 0.7]])} stroke={shade(p.wood, -0.5)} strokeWidth="2.4" />
        <polyline points={poly([[3.5, 7.15, FLOOR], [3.5, 6.35, FLOOR + 0.7]])} stroke={shade(p.wood, -0.4)} strokeWidth="2.4" />
        <CoinStack x={3.1} y={6.75} n={5} r={0.17} p={p} zz={FLOOR + 0.7} seed={9} />
        {[[5.2, 6.8, 4], [5.6, 6.95, 2], [5.35, 7.1, 1], [7.1, 6.9, 1], [8.2, 6.6, 1]].map(([a, b, n], i) => (
          <CoinStack key={i} x={a} y={b} n={n} r={0.17} p={p} seed={i * 4 + 2} />
        ))}
        <Pillar x={9.1} y={6.7} h={0.45} p={p} broken />
        <Brazier x={10.35} y={6.6} p={p} seed={5} />

        {/* ── On-screen controls ── */}
        <ellipse cx={jx} cy={jy + 9} rx={1.15 * U * 1.22} ry={1.15 * U * 0.71} fill={p.wax} fillOpacity="0.08" stroke={p.wax} strokeOpacity="0.55" strokeWidth="2.5" />
        {[0, 90, 180, 270].map((a) => {
          const t = (a * Math.PI) / 180;
          const [ax, ay] = S([12.75 + Math.cos(t) * 0.88, 3 + Math.sin(t) * 0.88, 0]);
          return <circle key={a} cx={ax} cy={ay} r="3" fill={p.wax} opacity="0.8" />;
        })}
        <g>
          <animateTransform attributeName="transform" type="translate" {...story} values={sample((s) => {
            const v = s < 0.46 ? 1 : s < 0.72 ? 0 : -1;
            return `${(v * 14).toFixed(1)} ${(v * 8).toFixed(1)}`;
          })} />
          <IsoCylinder x={12.75} y={3} z={0} r={0.52} h={0.42} color={shade(p.wax, -0.18)} u={U} ink={ink} />
        </g>
        <ellipse cx={bx} cy={by + 9} rx={0.85 * U * 1.22} ry={0.85 * U * 0.71} fill="none" stroke={p.accent} strokeWidth="2.5">
          <animate attributeName="rx" values="46;68" dur="0.5s" repeatCount="indefinite" />
          <animate attributeName="ry" values="27;40" dur="0.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" dur="0.5s" repeatCount="indefinite" />
        </ellipse>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 6;0 0;0 6" dur="0.5s" begin="-0.2s" repeatCount="indefinite" />
          <IsoCylinder x={12.75} y={6} z={0} r={0.78} h={0.36} color={p.accent} u={U} ink={ink} />
          <g transform={`translate(${S([12.75, 6, 0.36]).join(' ')}) ${plate}`}>
            <path transform="rotate(-45)" d="M-13,6 L0,-9 L13,6" fill="none" stroke={shade(p.wood, -0.6)} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {/* ── HUD printed on the glass ── */}
        <g transform={`${plate}`}>
          <g transform={`translate(${X0 * U} ${(7.35 + face) * U})`} fontFamily={FONTS.spacemono} fontWeight="700" fontSize="20" fill={p.wax}>
            <text textLength={p.level.length > 9 ? 2.1 * U : undefined} lengthAdjust="spacingAndGlyphs">
              {p.level}
            </text>
            <rect x={(bar0 - X0) * U} y="-15" width={5.2 * U} height="15" rx="7.5" fill={p.wax} fillOpacity="0.16" />
            <rect x={(bar0 - X0) * U} y="-15" width={2.4 * U} height="15" rx="7.5" fill={p.flame}>
              <animate attributeName="width" {...story} values={sample((s) => ((s < 0.94 ? mix(5.2, 1.1, s / 0.94) : mix(1.1, 5.2, (s - 0.94) / 0.06)) * U).toFixed(1))} />
            </rect>
            <circle cx={(9.15 - X0) * U} cy="-7.5" r="9" fill={p.accent} stroke={shade(p.accent, 0.5)} strokeWidth="2" />
            <text x={(9.5 - X0) * U}>{p.coins}</text>
          </g>
        </g>

        {/* ── Moths ── */}
        <g transform={`translate(${S([1.75, 3.7, 2.6]).join(' ')})`}>
          <Moth path="M-34,0 C-34,-26 34,-30 36,0 C38,24 -32,24 -34,0 Z" dur={3} p={p} s={0.8} />
        </g>
        <g transform={`translate(${S([10.35, 6.6, 2.5]).join(' ')})`}>
          <Moth path="M30,4 C26,-26 -30,-20 -32,4 C-34,26 34,30 30,4 Z" dur={2} p={p} s={0.8} begin={0.7} />
        </g>
      </g>
      <Moth path="M150,520 C60,400 180,300 300,330 C400,360 260,560 150,520 Z" dur={6} p={p} s={1.3} begin={1} />

      {/* Dust in the light */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = 230 + rand(i * 3.7) * 780;
        const y = 120 + rand(i * 6.1) * 520;
        const dur = [3, 6][i % 2];
        return (
          <circle key={i} cx={x} cy={y} r={0.9 + rand(i * 1.9) * 1.5} fill={shade(p.flame, 0.4)} opacity="0.5">
            <animate attributeName="cy" values={`${y};${y - 46}`} dur={`${dur}s`} begin={`-${(rand(i * 8.8) * dur).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.75;0" dur={`${dur}s`} begin={`-${(rand(i * 8.8) * dur).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
    </svg>
  );
}
