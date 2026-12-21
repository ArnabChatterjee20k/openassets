import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoGable, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Rank Radar Block',
  description:
    'Landing-page hero for Rankfront: an isometric city block at night with a corner café under a giant map pin, and a translucent rank-heatmap layer hovering above the rooftops. A radar sweep lights each rank point in turn, cars pass, windows flicker, and once per loop the scan completes with a flash and a “#1” pop.',
  tags: ['hero', 'isometric', 'local seo', 'heatmap', 'map', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Café sign').default('LARK CAFÉ'),
  badge: text('Moment badge').default('#1 · 3 MI'),
  skyTop: color('Sky top').default('#081214'),
  skyBottom: color('Sky bottom').default('#16302F'),
  ground: color('Lots / grass').default('#2C5A4A'),
  road: color('Road').default('#1E2B2D'),
  walls: color('Walls').default('#C9D6D0'),
  roof: color('Roofs').default('#3B4F55'),
  glow: color('Window light').default('#FFD98A'),
  win: color('Rank 1–3 / pin').default('#D4FF3A'),
  mid: color('Rank 4–10').default('#3FA7A0'),
  lose: color('Rank 11+').default('#FF5A36'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#2B1B2E', skyBottom: '#FF8E5E', ground: '#4F6D58', roof: '#7A3B4F', walls: '#F1DCCB', glow: '#FFD27F' },
  day: { skyTop: '#8CCFD9', skyBottom: '#E8F6F1', ground: '#6DBE8A', road: '#5B666B', walls: '#FFFFFF', roof: '#2F6F8F', glow: '#FFF4CC', win: '#2BB24C', mid: '#2F8FC4', lose: '#FF5A36' },
  riso: { skyTop: '#F4EFE6', skyBottom: '#EAE2D3', ground: '#9FD4C8', road: '#4A5590', walls: '#FFFFFF', roof: '#1F2A6B', glow: '#FFE800', win: '#FF48B0', mid: '#0078BF', lose: '#FFB000' },
  forest: { skyTop: '#0E1A14', skyBottom: '#18291F', ground: '#2F4A2A', road: '#1A231C', walls: '#DCE6CF', roof: '#4E3A2A', win: '#B5E550', mid: '#4E8A5B', lose: '#FF9F43' },
};

type P = z.infer<typeof schema>;

const U = 40;
const OX = 600;
const OY = 318;
const LOOP = scene.loop;
const Z = 6.6; // height of the floating heatmap layer
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(6,14,16,0.6)';
const S = (p: P3): [number, number] => {
  const [a, b] = iso(p, U);
  return [a + OX, b + OY];
};
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const quad = (x: number, y: number, w: number, d: number, z = 0.01) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);

// Roads: one along x (y band) and one along y (x band), crossing beside the café.
const RY0 = 7.4, RY1 = 8.6;
const RX0 = 7.4, RX1 = 8.6;

// 5×5 rank points centred on the café (6, 6).
const GRID = Array.from({ length: 25 }, (_, k) => {
  const i = k % 5, j = Math.floor(k / 5);
  const x = 1.2 + i * 2.4, y = 1.2 + j * 2.4;
  const dx = i - 2, dy = j - 2;
  const d = Math.hypot(dx, dy);
  const rank = Math.max(1, Math.round(0.6 + d ** 1.5 * 1.6 + Math.max(0, dx + dy) * 1.6 + (rand(k * 5.3) - 0.4) * 2));
  const ang = ((Math.atan2(y - 6, x - 6) * 180) / Math.PI + 360) % 360;
  return { x, y, rank, d, ang };
});

function Windows({ face, plane, from, to, z0, floors, p, seed, w = 0.42, h = 0.5, gap = 0.72 }: { face: 'left' | 'right'; plane: number; from: number; to: number; z0: number; floors: number; p: P; seed: number; w?: number; h?: number; gap?: number }) {
  const out: ReactNode[] = [];
  const n = Math.floor((to - from - 0.2) / gap);
  const start = from + (to - from - (n * gap - (gap - w))) / 2;
  for (let f = 0; f < floors; f++) {
    for (let k = 0; k < n; k++) {
      const lit = rand(seed * 13 + f * 7 + k) > 0.3;
      out.push(
        <IsoWindow key={`${f}-${k}`} face={face} plane={plane} a={start + k * gap} z={z0 + f * 0.9} w={w} h={h} fill={lit ? p.glow : shade(p.walls, -0.55)} u={U} ink={{ strokeWidth: 0.6, stroke: INK }}>
          {lit && rand(seed + f * 3.3 + k * 1.7) > 0.6 && <Flicker dur={LOOP} seed={seed + f * 5 + k} low={0.5} />}
        </IsoWindow>,
      );
    }
  }
  return <g>{out}</g>;
}

function Building({ x, y, w, d, h, p, seed, tint = 0 }: { x: number; y: number; w: number; d: number; h: number; p: P; seed: number; tint?: number }) {
  const c = shade(p.walls, tint);
  const floors = Math.max(1, Math.floor((h - 0.4) / 0.9));
  return (
    <g>
      <IsoBox x={x} y={y} w={w} d={d} h={h} color={c} u={U} ink={{ stroke: INK }} />
      <Windows face="left" plane={y + d} from={x} to={x + w} z0={0.4} floors={floors} p={p} seed={seed} />
      <Windows face="right" plane={x + w} from={y} to={y + d} z0={0.4} floors={floors} p={p} seed={seed + 50} />
      {/* parapet + rooftop unit */}
      <IsoBox x={x - 0.05} y={y - 0.05} z={h} w={w + 0.1} d={d + 0.1} h={0.12} color={p.roof} u={U} ink={{ stroke: INK }} />
      <IsoBox x={x + w * 0.25} y={y + d * 0.25} z={h + 0.12} w={0.6} d={0.5} h={0.35} color={shade(p.walls, -0.25)} u={U} ink={{ stroke: INK }} />
    </g>
  );
}

function Tree({ x, y, s = 1, p, k }: { x: number; y: number; s?: number; p: P; k: number }) {
  const [bx, by] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={bx + 10 * s} cy={by + 4} rx={18 * s} ry={7 * s} fill="#000" opacity="0.28" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-1.5 ${bx} ${by};1.5 ${bx} ${by};-1.5 ${bx} ${by}`} dur="3s" begin={`-${(k * 0.7) % 3}s`} repeatCount="indefinite" {...spline} />
        <g transform={`translate(${OX} ${OY})`}>
          <IsoCylinder x={x} y={y} r={0.08 * s} h={0.5 * s} color="#5A4636" u={U} ink={{ stroke: INK }} cone={{ h: 1.7 * s, color: shade(p.ground, -0.12) }} />
        </g>
      </g>
    </g>
  );
}

function House({ x, y, w, d, h, p, seed }: { x: number; y: number; w: number; d: number; h: number; p: P; seed: number }) {
  return (
    <g>
      <IsoBox x={x} y={y} w={w} d={d} h={h} color={shade(p.walls, -0.05)} u={U} ink={{ stroke: INK }} />
      <IsoWindow face="left" plane={y + d} a={x + 0.3} z={0.35} w={0.45} h={0.55} fill={p.glow} u={U} ink={{ stroke: INK }}>
        <Flicker dur={LOOP} seed={seed} low={0.65} />
      </IsoWindow>
      <IsoWindow face="left" plane={y + d} a={x + w - 0.75} z={0} w={0.42} h={0.8} fill={shade(p.roof, -0.2)} u={U} ink={{ stroke: INK }} />
      <IsoWindow face="right" plane={x + w} a={y + 0.4} z={0.35} w={0.5} h={0.5} fill={p.glow} u={U} ink={{ stroke: INK }} />
      <IsoGable x={x - 0.1} y={y - 0.1} z={h} w={w + 0.2} d={d + 0.2} h={0.9} color={p.roof} u={U} ink={{ stroke: INK }} />
    </g>
  );
}

function Car({ lane, dir, dur, begin, colorFill }: { lane: number; dir: 1 | -1; dur: number; begin: number; colorFill: string }) {
  const a = S([dir > 0 ? -0.5 : 12.5, lane, 0]);
  const b = S([dir > 0 ? 12.5 : -0.5, lane, 0]);
  // Car body drawn around the origin (along +x), then moved along the road.
  const [hx, hy] = iso([dir > 0 ? 0.45 : -0.45, 0, 0.14], U);
  return (
    <g>
      <animateMotion dur={`${dur}s`} begin={`-${begin}s`} repeatCount="indefinite" path={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} />
      <IsoBox x={-0.45} y={-0.22} w={0.9} d={0.44} h={0.28} color={colorFill} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
      <IsoBox x={-0.22} y={-0.2} z={0.28} w={0.45} d={0.4} h={0.2} color={shade(colorFill, 0.3)} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
      <circle cx={hx} cy={hy} r="2.4" fill="#FFF6D0" />
      <ellipse cx={hx + (dir > 0 ? 16 : -16)} cy={hy + (dir > 0 ? 9 : -9)} rx="16" ry="6" fill="#FFF6D0" opacity="0.18" />
    </g>
  );
}

function Stars() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 60; i++) {
    const dur = [2, 3, 6][i % 3];
    out.push(
      <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 380} r={0.6 + rand(i * 1.3) * 1.4} fill="#ffffff">
        <animate attributeName="opacity" values="0.2;0.9;0.2" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function RankRadarBlock(p: P) {
  const light = /^#[89a-fA-F]/.test(p.skyTop) || p.skyTop.toUpperCase() === '#F4EFE6';
  const col = (rank: number) => (rank <= 3 ? p.win : rank <= 10 ? p.mid : p.lose);
  // Plane matrix: world (x, y) at height Z → screen.
  const planeM = `matrix(${C30 * U} ${0.5 * U} ${-C30 * U} ${0.5 * U} ${OX} ${OY - Z * U})`;
  const groundM = (z: number) => `matrix(${C30 * U} ${0.5 * U} ${-C30 * U} ${0.5 * U} ${OX} ${OY - z * U})`;
  // The moment: scan completes at 70% of the loop.
  const mt = '0;0.69;0.7;0.73;0.76;0.9;1';
  const tip = S([6, 6, 2.05]);
  const PIN_H = 262;
  const [cafeSignX, cafeSignY] = S([5.15, 7.1, 1.38]);
  const [cafeSignRX, cafeSignRY] = S([7.1, 6.85, 1.38]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="rr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="rr-halo">
          <stop offset="0" stopColor={p.win} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.win} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rr-dot">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rr-pin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(p.win, 0.35)} />
          <stop offset="0.55" stopColor={p.win} />
          <stop offset="1" stopColor={shade(p.win, -0.25)} />
        </linearGradient>
        <filter id="rr-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="rr-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id="rr-plane">
          <rect x="0.3" y="0.3" width="11.4" height="11.4" rx="0.5" />
        </clipPath>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#rr-sky)" />
      {!light && <Stars />}
      <ellipse cx="600" cy="520" rx="560" ry="330" fill="url(#rr-halo)">
        <animate attributeName="opacity" values="0.7;1;0.7" dur="3s" repeatCount="indefinite" {...spline} />
      </ellipse>
      {/* Drifting clouds */}
      {[
        [170, 150, 1, 0],
        [980, 110, 0.8, 3],
      ].map(([cx, cy, s, b], i) => (
        <g key={i} opacity={light ? 0.9 : 0.35}>
          <animateTransform attributeName="transform" type="translate" values="0 0;40 0;0 0" dur={`${LOOP}s`} begin={`-${b}s`} repeatCount="indefinite" {...spline} />
          <g fill={light ? '#ffffff' : shade(p.skyBottom, 0.25)}>
            <ellipse cx={cx} cy={cy} rx={90 * s} ry={22 * s} />
            <circle cx={cx - 30 * s} cy={cy - 14 * s} r={28 * s} />
            <circle cx={cx + 20 * s} cy={cy - 22 * s} r={36 * s} />
          </g>
        </g>
      ))}
      {/* Delivery drone crossing the sky */}
      <g>
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M60,210 C300,160 700,240 1160,170" />
        <rect x="-14" y="-3" width="28" height="7" rx="3" fill="#0E1A1C" />
        <line x1="-22" y1="-7" x2="-8" y2="-7" stroke="#0E1A1C" strokeWidth="2.4" />
        <line x1="8" y1="-7" x2="22" y2="-7" stroke="#0E1A1C" strokeWidth="2.4" />
        <rect x="-5" y="4" width="10" height="8" fill={p.mid} />
        <circle cx="-15" cy="1" r="2.4" fill={p.lose}>
          <animate attributeName="opacity" values="1;0.1;1" dur="1s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* ── Map tile (floats gently) ── */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
        <ellipse cx="600" cy="850" rx="440" ry="40" fill="#000" opacity="0.35" filter="url(#rr-blur)" />
        <g transform={`translate(${OX} ${OY})`}>
          <IsoBox x={0} y={0} z={-0.9} w={12} d={12} h={0.9} color={shade(p.road, 0.08)} u={U} top={false} ink={{ stroke: INK }} />
          {/* map-edge tick marks: this is a map tile */}
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} stroke={shade(p.road, 0.45)} strokeWidth="1.2">
              <polyline points={poly([[i + 0.5, 12, -0.15], [i + 0.5, 12, -0.45]])} fill="none" />
              <polyline points={poly([[12, i + 0.5, -0.15], [12, i + 0.5, -0.45]])} fill="none" />
            </g>
          ))}
          <polygon points={quad(0, 0, 12, 12, 0)} fill={p.road} stroke={INK} strokeWidth="1.2" />
          {/* lots: four blocks with kerbs */}
          {[
            [0.3, 0.3, RX0 - 0.6, RY0 - 0.6],
            [RX1 + 0.3, 0.3, 12 - RX1 - 0.6, RY0 - 0.6],
            [0.3, RY1 + 0.3, RX0 - 0.6, 12 - RY1 - 0.6],
            [RX1 + 0.3, RY1 + 0.3, 12 - RX1 - 0.6, 12 - RY1 - 0.6],
          ].map(([x, y, w, d], i) => (
            <g key={i}>
              <polygon points={quad(x - 0.12, y - 0.12, w + 0.24, d + 0.24, 0.02)} fill={shade(p.walls, -0.35)} />
              <polygon points={quad(x, y, w, d, 0.04)} fill={i === 2 ? shade(p.ground, 0.08) : p.ground} />
            </g>
          ))}
          {/* road markings */}
          <g stroke={shade(p.glow, 0.2)} strokeWidth="1.6" strokeDasharray="8 9" opacity="0.7">
            <polyline points={poly([[0, 8, 0.03], [RX0, 8, 0.03]])} fill="none" />
            <polyline points={poly([[RX1, 8, 0.03], [12, 8, 0.03]])} fill="none" />
            <polyline points={poly([[8, 0, 0.03], [8, RY0, 0.03]])} fill="none" />
            <polyline points={poly([[8, RY1, 0.03], [8, 12, 0.03]])} fill="none" />
          </g>
          {/* zebra crossings */}
          <g fill="#ffffff" opacity="0.55">
            {Array.from({ length: 5 }, (_, i) => (
              <g key={i}>
                <polygon points={quad(RX0 + 0.1 + i * 0.24, RY0 - 0.55, 0.12, 0.45, 0.03)} />
                <polygon points={quad(RX0 - 0.55, RY0 + 0.1 + i * 0.24, 0.45, 0.12, 0.03)} />
              </g>
            ))}
          </g>
          {/* park pond */}
          <ellipse cx={iso([3.4, 10.6, 0], U)[0]} cy={iso([3.4, 10.6, 0.05], U)[1]} rx={1.6 * U} ry={0.75 * U} fill={shade(p.mid, -0.2)} stroke={INK} strokeWidth="1" />
          <ellipse cx={iso([3.4, 10.6, 0], U)[0] - 14} cy={iso([3.4, 10.6, 0.05], U)[1] - 4} rx={0.6 * U} ry={0.16 * U} fill="#ffffff" opacity="0.3">
            <animate attributeName="rx" values={`${0.6 * U};${0.9 * U};${0.6 * U}`} dur="3s" repeatCount="indefinite" {...spline} />
          </ellipse>
        </g>

        {/* ── Back blocks (behind the x-road) ── */}
        <g transform={`translate(${OX} ${OY})`}>
          <Building x={1} y={0.9} w={2.4} d={2.2} h={3.6} p={p} seed={3} />
          <Building x={4.4} y={0.9} w={2.3} d={2.4} h={2.8} p={p} seed={7} tint={-0.08} />
          <Building x={9.3} y={0.9} w={2} d={2} h={6.0} p={p} seed={11} tint={0.05} />
          <Building x={1} y={4.3} w={2.4} d={2.6} h={2.2} p={p} seed={19} tint={-0.12} />
          <Building x={9.3} y={4.1} w={2.2} d={2.6} h={2.3} p={p} seed={23} tint={-0.04} />
        </g>
        {/* antenna light on the tower */}
        {(() => {
          const [ax, ay] = S([10.3, 1.9, 6.1]);
          return (
            <g>
              <line x1={ax} y1={ay} x2={ax} y2={ay - 34} stroke="#0E1A1C" strokeWidth="2.4" />
              <circle cx={ax} cy={ay - 36} r="4" fill={p.lose} filter="url(#rr-glow)">
                <animate attributeName="opacity" values="1;1;0.15;0.15;1" keyTimes="0;0.4;0.5;0.9;1" dur="1.5s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        })()}

        {/* ── The café on the corner ── */}
        <g transform={`translate(${OX} ${OY})`}>
          <IsoBox x={4.9} y={4.9} w={2.2} d={2.2} h={1.85} color={shade(p.walls, 0.05)} u={U} ink={{ stroke: INK }} />
          <IsoWindow face="left" plane={7.1} a={5.1} z={0.15} w={1.25} h={0.95} fill={p.glow} u={U} ink={{ stroke: INK }}>
            <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite" />
          </IsoWindow>
          <IsoWindow face="left" plane={7.1} a={6.5} z={0} w={0.45} h={1.05} fill={shade(p.roof, -0.3)} u={U} ink={{ stroke: INK }} />
          <IsoWindow face="right" plane={7.1} a={5.2} z={0.15} w={1.5} h={0.95} fill={p.glow} u={U} ink={{ stroke: INK }}>
            <animate attributeName="opacity" values="0.9;1;0.9" dur="3s" repeatCount="indefinite" />
          </IsoWindow>
          {/* striped awnings */}
          {Array.from({ length: 6 }, (_, i) => (
            <polygon key={`a${i}`} points={poly([[5 + i * 0.35, 7.1, 1.3], [5.35 + i * 0.35, 7.1, 1.3], [5.35 + i * 0.35, 7.55, 1.05], [5 + i * 0.35, 7.55, 1.05]])} fill={i % 2 ? '#ffffff' : p.lose} stroke={INK} strokeWidth="0.8" />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <polygon key={`b${i}`} points={poly([[7.1, 5 + i * 0.35, 1.3], [7.1, 5.35 + i * 0.35, 1.3], [7.55, 5.35 + i * 0.35, 1.05], [7.55, 5 + i * 0.35, 1.05]])} fill={i % 2 ? '#ffffff' : p.lose} stroke={INK} strokeWidth="0.8" />
          ))}
          <IsoBox x={4.85} y={4.85} z={1.85} w={2.3} d={2.3} h={0.14} color={p.roof} u={U} ink={{ stroke: INK }} />
          {/* café tables on the pavement */}
          {[5.4, 6.3].map((x) => (
            <IsoCylinder key={x} x={x} y={7.25} r={0.16} h={0.32} color={shade(p.walls, 0.1)} u={U} ink={{ stroke: INK }} />
          ))}
        </g>
        {/* sign band on both street faces */}
        <g transform={`translate(${cafeSignX} ${cafeSignY}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <text x="0" y="0" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="11" letterSpacing="1.5" fill={shade(p.roof, -0.5)}>
            {p.sign}
          </text>
        </g>
        <g transform={`translate(${cafeSignRX} ${cafeSignRY}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
          <text x="0" y="0" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="11" letterSpacing="1.5" fill={shade(p.roof, -0.5)}>
            OPEN 7–4
          </text>
        </g>

        {/* ── Traffic on the x-road (in front of the back blocks, behind the front ones) ── */}
        <Car lane={7.75} dir={1} dur={6} begin={0} colorFill={p.lose} />
        <Car lane={8.3} dir={-1} dur={3} begin={1.2} colorFill={p.mid} />

        {/* ── Front blocks: park and houses ── */}
        <g>
          {[
            [1.2, 9.2, 1],
            [5.9, 9.4, 0.9],
            [1.4, 11.3, 0.8],
            [6.3, 11.2, 1.1],
            [5.2, 10.4, 0.7],
          ].map(([x, y, s], k) => (
            <Tree key={k} x={x} y={y} s={s} p={p} k={k} />
          ))}
        </g>
        <g transform={`translate(${OX} ${OY})`}>
          <House x={9.2} y={9.1} w={1.8} d={1.4} h={1.3} p={p} seed={31} />
          <House x={9.3} y={10.9} w={1.6} d={0.8} h={1.1} p={p} seed={37} />
        </g>

        {/* ── Light beams from each rank point down to the street ── */}
        <g opacity="0.22">
          {GRID.filter((g) => !(g.x === g.y && g.x > 6)).map((g, k) => {
            const [x1, y1] = S([g.x, g.y, 0.05]);
            const [, y2] = S([g.x, g.y, Z]);
            return <line key={k} x1={x1} y1={y1} x2={x1} y2={y2} stroke={col(g.rank)} strokeWidth="1.4" strokeDasharray="3 5" />;
          })}
        </g>

        {/* ── Floating heatmap layer ── */}
        <g transform={planeM}>
          <rect x="0.3" y="0.3" width="11.4" height="11.4" rx="0.5" fill={light ? '#ffffff' : p.skyTop} opacity={light ? 0.35 : 0.42} stroke={p.win} strokeOpacity="0.55" strokeWidth="0.04" />
          {[1.6, 3.2, 4.8].map((r) => (
            <circle key={r} cx="6" cy="6" r={r} fill="none" stroke={p.win} strokeOpacity="0.25" strokeWidth="0.03" strokeDasharray="0.12 0.18" />
          ))}
          <g clipPath="url(#rr-plane)">
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0 6 6;360 6 6" dur="3s" repeatCount="indefinite" />
              <path d="M6 6 L14 6 A8 8 0 0 0 12.13 0.86 Z" fill={p.win} opacity="0.22" />
              <line x1="6" y1="6" x2="14" y2="6" stroke={p.win} strokeWidth="0.06" opacity="0.9" />
            </g>
            {/* ripple from the pin */}
            <circle cx="6" cy="6" r="0.6" fill="none" stroke={p.win} strokeWidth="0.07">
              <animate attributeName="r" values="0.6;4.5" dur="1.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0" dur="1.5s" repeatCount="indefinite" />
            </circle>
            {/* the moment: scan-complete shockwave */}
            <circle cx="6" cy="6" r="0.5" fill="none" stroke="#ffffff" strokeWidth="0.12" opacity="0">
              <animate attributeName="r" values="0.5;0.5;0.6;5;8;8;0.5" keyTimes={mt} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;0.4;0;0;0" keyTimes={mt} dur={`${LOOP}s`} repeatCount="indefinite" />
            </circle>
          </g>
          {GRID.map((g, k) => {
            // The centre and the two front-diagonal points project straight behind the pin; skip them.
            if (g.d === 0 || (g.x === g.y && g.x > 6)) return null;
            const c = col(g.rank);
            const hit = (g.ang / 360) * 3; // when the sweep's leading edge reaches this point
            return (
              <g key={k}>
                <circle cx={g.x} cy={g.y} r="0.72" fill={c} opacity="0.3">
                  <animate attributeName="r" values="0.72;1.15;0.72" keyTimes="0;0.08;1" dur="3s" begin={`${(hit - 3).toFixed(2)}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.55;0.08;0.3" keyTimes="0;0.2;1" dur="3s" begin={`${(hit - 3).toFixed(2)}s`} repeatCount="indefinite" />
                </circle>
                <circle cx={g.x} cy={g.y} r="0.6" fill={c} stroke={shade(c, -0.4)} strokeWidth="0.04" />
                <circle cx={g.x} cy={g.y} r="0.6" fill="#ffffff" opacity="0">
                  <animate attributeName="opacity" values="0;0;0.85;0.1;0.7;0;0" keyTimes={mt} dur={`${LOOP}s`} begin={`${(g.d * 0.04).toFixed(2)}s`} repeatCount="indefinite" />
                </circle>
                <text x={g.x} y={g.y + 0.22} textAnchor="middle" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="0.66" letterSpacing="-0.04" fill={g.rank <= 3 || light ? '#0D1B1E' : '#ffffff'}>
                  {g.rank}
                </text>
              </g>
            );
          })}
        </g>

        {/* ── The giant pin, tip on the café roof ── */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="3s" repeatCount="indefinite" {...spline} />
          <ellipse cx={tip[0]} cy={tip[1] + 2} rx="18" ry="7" fill="#000" opacity="0.35" />
          <g transform={`translate(${tip[0] - PIN_H * 0.5} ${tip[1] - PIN_H * 0.92}) scale(${PIN_H / 256})`} filter="url(#rr-glow)">
            <path d="M128 236 C 96 186 52 146 52 100 A 76 76 0 0 1 204 100 C 204 146 160 186 128 236 Z" fill="url(#rr-pin)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            <path d="M84 70 A 52 52 0 0 1 128 42" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.55" />
            <circle cx="128" cy="100" r="32" fill={p.skyTop} stroke={INK} strokeWidth="3" />
            <circle cx="128" cy="100" r="12" fill={p.win}>
              <animate attributeName="r" values="12;16;12" dur="1.5s" repeatCount="indefinite" />
            </circle>
          </g>
        </g>

        {/* ── Moment: "#1" badge pops above the pin ── */}
        <g transform={`translate(${tip[0]} ${tip[1] - PIN_H - 20})`}>
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;1;0;0" keyTimes={mt} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="scale" values="0.2;0.2;1.25;1;1;0.9;0.2" keyTimes={mt} dur={`${LOOP}s`} repeatCount="indefinite" />
            <rect x="-62" y="-22" width="124" height="40" rx="8" fill={p.win} stroke={INK} strokeWidth="2" />
            <rect x="-62" y="-22" width="124" height="40" rx="8" fill="none" stroke="#0D1B1E" strokeWidth="2" transform="translate(5 5)" opacity="0.6" />
            <text x="0" y="5" textAnchor="middle" fontFamily="'Space Mono', ui-monospace, monospace" fontWeight="700" fontSize="17" fill="#0D1B1E">
              {p.badge}
            </text>
          </g>
        </g>
      </g>

      {/* flash for the moment */}
      <rect width="1200" height="900" fill={p.win} opacity="0">
        <animate attributeName="opacity" values="0;0;0.14;0.02;0.08;0;0" keyTimes={mt} dur={`${LOOP}s`} repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
