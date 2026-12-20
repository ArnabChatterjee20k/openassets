import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Market Corner',
  description:
    'Landing-page hero for Tola: an isometric market street at dusk. A pharmacy, a fabric store and a supplier depot each have a neon sign and a card terminal; coins hop from every till up to a floating Tola rate board, a delivery keke drives past, string lights twinkle, and every till flashes “PAID ✓” at once. Loops seamlessly.',
  tags: ['hero', 'isometric', 'fintech', 'market', 'animated svg', 'africa'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign1: text('Shop 1 sign').default('PHARMACY'),
  sign2: text('Shop 2 sign').default('ADAEZE FABRICS'),
  sign3: text('Shop 3 sign').default('KIBO DEPOT'),
  board: text('Rate board title').default('TOLA'),
  rate: text('Rate board line').default('USD/NGN 1,532.40'),
  skyTop: color('Sky top').default('#9D8CFF'),
  skyBottom: color('Sky bottom').default('#FFD3E7'),
  wall1: color('Shop 1 wall').default('#FFE3EF'),
  wall2: color('Shop 2 wall').default('#E4DEFF'),
  wall3: color('Shop 3 wall').default('#D6F5F1'),
  awning: color('Awnings').default('#FF7EB6'),
  neon: color('Neon').default('#FF7EB6'),
  glow: color('Shop light').default('#FFE7A8'),
  pop: color('Paid flash').default('#4FD1C5'),
  ground: color('Pavement').default('#E8CFE0'),
  road: color('Road').default('#5A3F6E'),
  plum: color('Ink / boards').default('#3A1F4A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#1B1030', skyBottom: '#4A2A5E', wall1: '#C9A9C9', wall2: '#A99BD6', wall3: '#8EC4BE', ground: '#8E6F8E', road: '#2B1B3A', glow: '#FFD27F' },
  day: { skyTop: '#9FD8FF', skyBottom: '#FFF3F8', wall1: '#FFFFFF', wall2: '#FFF1D6', wall3: '#E2F7F3', awning: '#FF5C8A', ground: '#F2E4EC', road: '#6E6A7A' },
  citrus: { skyTop: '#FFB45E', skyBottom: '#FFF1C9', wall1: '#FFF8E1', wall2: '#FFE9A8', wall3: '#D9F2C8', awning: '#FF7A00', neon: '#FF3D7F', pop: '#2BB24C', ground: '#F3DDB0', road: '#4A3A2A', plum: '#1C2B1A' },
  plum: { skyTop: '#3A1F4A', skyBottom: '#FF7EB6', wall1: '#F7DDEB', wall2: '#C9C1FF', wall3: '#A6EDE6', awning: '#8A7BFF', neon: '#FFE45C', ground: '#C7A3C2', road: '#2A1436' },
};

type P = z.infer<typeof schema>;

const U = 42;
const LOOP = scene.loop;
const OX = 592;
const OY = 236;
const BOARD_Y = 40; // top of the floating rate board
const INK = 'rgba(42,20,54,0.7)';
const C30 = Math.cos(Math.PI / 6);
const MOMENT = 0.62; // fraction of the loop when every till flashes paid
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const at = (p: P3) => {
  const [x, y] = S(p);
  return [x + OX, y + OY] as const;
};

/** Soft cast shadow toward +x (the low sun sits up-left). */
function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.45;
  return <polygon points={poly([[x + w, y, 0.02], [x + w, y + d, 0.02], [x + w + l, y + d + l * 0.2, 0.02], [x + w + l, y + l * 0.2, 0.02]])} fill="#2A1436" opacity="0.22" filter="url(#mc-blur)" />;
}

/** Text lying in a left-facing wall plane (y = const), starting at world point p. */
function WallText({ p, children, size, fill, glow, anim }: { p: P3; children: ReactNode; size: number; fill: string; glow?: boolean; anim?: ReactNode }) {
  const [x, y] = S(p);
  return (
    <g transform={`translate(${x} ${y}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
      <text x="0" y="0" fontFamily={FONTS.bungee} fontSize={size} fill={fill} filter={glow ? 'url(#mc-glow)' : undefined}>
        {children}
        {anim}
      </text>
    </g>
  );
}

function Shop({ x, w, h, wall, sign, p, seed, roof }: { x: number; w: number; h: number; wall: string; sign: string; p: P; seed: number; roof?: ReactNode }) {
  const Y = 5; // storefront plane
  const fs = Math.min(19, ((w - 0.8) * U * 1.1) / Math.max(4, sign.length * 0.82));
  const stripes = 6;
  const sw = (w - 0.3) / stripes;
  const tillX = x + w * 0.6;
  const [bx, by] = at([x + w / 2, 4.2, h + 0.9]);
  return (
    <g>
      <Shadow x={x} y={1} w={w} d={4} h={h} />
      <IsoBox x={x} y={1} w={w} d={4} h={h} color={wall} u={U} ink={{ stroke: INK }} />
      {/* parapet + cornice */}
      <IsoBox x={x - 0.08} y={0.92} z={h} w={w + 0.16} d={4.16} h={0.28} color={shade(wall, -0.12)} u={U} ink={{ stroke: INK }} />
      {/* side windows on the right face */}
      {[1.6, 3.2].map((a, i) => (
        <g key={a}>
          <IsoWindow face="right" plane={x + w} a={a - 0.55} z={h - 1.5} w={0.9} h={0.8} fill={shade(wall, -0.5)} u={U} />
          <IsoWindow face="right" plane={x + w} a={a - 0.47} z={h - 1.43} w={0.74} h={0.66} fill={p.glow} u={U} ink={{ strokeWidth: 0 }}>
            <Flicker dur={LOOP} seed={seed * 3 + i} low={0.6} />
          </IsoWindow>
        </g>
      ))}
      {/* sign board with neon lettering */}
      <IsoWindow face="left" plane={Y + 0.01} a={x + 0.25} z={h - 1.05} w={w - 0.5} h={0.8} fill={p.plum} u={U} />
      <WallText p={[x + 0.45, Y + 0.02, h - 0.82]} size={fs} fill={p.neon} glow anim={<animate attributeName="opacity" values="1;1;0.3;1;0.45;1;1" keyTimes={`0;${0.2 + seed * 0.2};${0.21 + seed * 0.2};${0.23 + seed * 0.2};${0.24 + seed * 0.2};${0.26 + seed * 0.2};1`} dur={`${LOOP}s`} repeatCount="indefinite" />}>
        {sign}
      </WallText>
      {/* open shopfront: lit interior with shelves */}
      <IsoWindow face="left" plane={Y + 0.01} a={x + 0.25} z={0} w={w - 0.5} h={2.15} fill={shade(wall, -0.55)} u={U} />
      <IsoWindow face="left" plane={Y + 0.02} a={x + 0.35} z={0.05} w={w - 0.7} h={2.0} fill={p.glow} u={U} ink={{ strokeWidth: 0 }}>
        <animate attributeName="opacity" values="0.82;1;0.82" dur="4s" begin={`-${seed}s`} repeatCount="indefinite" />
      </IsoWindow>
      {[0.65, 1.25].map((z) => (
        <polyline key={z} points={poly([[x + 0.35, Y + 0.03, z], [x + w - 0.35, Y + 0.03, z]])} stroke={shade(p.glow, -0.45)} strokeWidth="2.2" fill="none" />
      ))}
      {/* goods on the shelves */}
      {Array.from({ length: Math.floor((w - 0.8) / 0.32) }, (_, i) => {
        const gx = x + 0.45 + i * 0.32;
        const tier = i % 2 ? 1.25 : 0.65;
        const c = [p.awning, p.pop, p.neon, shade(wall, -0.3)][(i + seed) % 4];
        return <polygon key={i} points={poly([[gx, Y + 0.04, tier], [gx + 0.22, Y + 0.04, tier], [gx + 0.22, Y + 0.04, tier + 0.28 + rand(i + seed) * 0.15], [gx, Y + 0.04, tier + 0.28 + rand(i + seed) * 0.15]])} fill={c} stroke={INK} strokeWidth="0.8" />;
      })}
      {/* counter + card terminal */}
      <IsoBox x={tillX - 0.2} y={Y + 0.05} w={1.1} d={0.55} h={0.85} color={shade(wall, -0.18)} u={U} ink={{ stroke: INK }} />
      <IsoBox x={tillX + 0.2} y={Y + 0.2} z={0.85} w={0.32} d={0.22} h={0.42} color={p.awning} u={U} ink={{ stroke: INK }} />
      <polygon points={poly([[tillX + 0.25, Y + 0.425, 0.98], [tillX + 0.47, Y + 0.425, 0.98], [tillX + 0.47, Y + 0.425, 1.2], [tillX + 0.25, Y + 0.425, 1.2]])} fill={p.plum}>
        <animate attributeName="fill" values={`${p.plum};${p.plum};${p.pop};${p.pop};${p.plum}`} keyTimes={`0;${MOMENT};${MOMENT + 0.01};${MOMENT + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </polygon>
      {/* striped awning over the shopfront */}
      {Array.from({ length: stripes }, (_, i) => {
        const a0 = x + 0.15 + i * sw;
        return (
          <polygon
            key={i}
            points={poly([[a0, Y, 2.45], [a0 + sw, Y, 2.45], [a0 + sw, Y + 0.95, 1.95], [a0, Y + 0.95, 1.95]])}
            fill={i % 2 ? '#FFF6FB' : p.awning}
            stroke={INK}
            strokeWidth="0.9"
          />
        );
      })}
      {Array.from({ length: stripes }, (_, i) => {
        const a0 = x + 0.15 + i * sw;
        const [lx, ly] = S([a0, Y + 0.95, 1.95]);
        const [rx, ry] = S([a0 + sw, Y + 0.95, 1.95]);
        return <path key={i} d={`M${lx},${ly} Q${(lx + rx) / 2},${(ly + ry) / 2 + 11} ${rx},${ry} Z`} fill={i % 2 ? '#FFF6FB' : shade(p.awning, -0.12)} stroke={INK} strokeWidth="0.9" />;
      })}
      {roof}
      {/* coin hop: till → rate board */}
      {[0, 1].map((k) => {
        const [sx, sy] = at([tillX + 0.36, Y + 0.3, 1.4]);
        const begin = `-${((seed * 0.9 + k * 2) % 4).toFixed(2)}s`;
        return (
          <g key={k} opacity="0">
            <animateMotion dur="4s" begin={begin} repeatCount="indefinite" path={`M${sx - OX},${sy - OY} Q${(sx + 600) / 2 - OX},${sy - 300 - OY} ${600 - OX},${BOARD_Y + 60 - OY}`} keyPoints="0;1;1" keyTimes="0;0.6;1" calcMode="linear" />
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.08;0.5;0.6;1" dur="4s" begin={begin} repeatCount="indefinite" />
            <ellipse rx="7" ry="7" fill="#FFD66B" stroke={INK} strokeWidth="1.2" />
            <ellipse rx="3.5" ry="3.5" fill="none" stroke={shade('#FFD66B', -0.35)} strokeWidth="1.2" />
          </g>
        );
      })}
      {/* PAID bubble pops over the roof at the moment */}
      <g transform={`translate(${bx - OX} ${by - OY})`}>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.02};${MOMENT + 0.2};${MOMENT + 0.25};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="scale" values="0.2;0.2;1.2;1;1;1" keyTimes={`0;${MOMENT};${MOMENT + 0.03};${MOMENT + 0.05};${MOMENT + 0.25};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <rect x="-36" y="-15" width="72" height="30" rx="15" fill={p.pop} stroke={INK} strokeWidth="2" />
          <path d="M-6,15 L0,24 L6,15 Z" fill={p.pop} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <rect x="-6" y="12" width="12" height="4" fill={p.pop} />
          <text x="0" y="6" textAnchor="middle" fontFamily={FONTS.vt323} fontSize="20" fill={p.plum}>
            PAID ✓
          </text>
        </g>
      </g>
    </g>
  );
}

function Lamp({ x, y, p, seed }: { x: number; y: number; p: P; seed: number }) {
  const [gx, gy] = S([x, y, 0]);
  const [hx, hy] = S([x, y, 3]);
  return (
    <g>
      <ellipse cx={gx} cy={gy} rx={1.7 * U} ry={0.95 * U} fill="url(#mc-pool)">
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" begin={`-${seed}s`} repeatCount="indefinite" />
      </ellipse>
      <IsoCylinder x={x} y={y} r={0.06} h={2.9} color={p.plum} u={U} ink={{ stroke: INK }} />
      <circle cx={hx} cy={hy} r="13" fill={p.glow} opacity="0.45" filter="url(#mc-glow)">
        <animate attributeName="opacity" values="0.45;0.45;0.1;0.45;0.2;0.45;0.45" keyTimes={`0;${0.3 + seed * 0.3};${0.31 + seed * 0.3};${0.32 + seed * 0.3};${0.33 + seed * 0.3};${0.34 + seed * 0.3};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
      <path d={`M${hx - 11},${hy - 2} Q${hx},${hy - 16} ${hx + 11},${hy - 2} Z`} fill={p.plum} stroke={INK} strokeWidth="1" />
      <ellipse cx={hx} cy={hy} rx="6" ry="4" fill={p.glow} />
    </g>
  );
}

function Palm({ x, y, p }: { x: number; y: number; p: P }) {
  const [tx, ty] = S([x, y, 3.4]);
  const leaf = shade(p.pop, -0.25);
  return (
    <g>
      <ellipse cx={S([x, y, 0])[0] + 18} cy={S([x, y, 0])[1] + 6} rx="30" ry="10" fill="#2A1436" opacity="0.2" filter="url(#mc-blur)" />
      <IsoCylinder x={x} y={y} r={0.12} h={3.4} color="#B98A6A" u={U} ink={{ stroke: INK }} />
      <g transform={`translate(${tx} ${ty})`}>
        <animateTransform attributeName="transform" type="rotate" values="-3;3;-3" dur="4s" additive="sum" repeatCount="indefinite" {...spline} />
        {[-160, -120, -60, -20, 30, 150].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M0,0 C14,-10 34,-8 48,6 C34,0 16,2 0,0 Z" fill={leaf} stroke={INK} strokeWidth="1" />
        ))}
        <circle r="5" fill="#7A5A44" stroke={INK} strokeWidth="1" />
      </g>
    </g>
  );
}

export default function MarketCorner(p: P) {
  const night = parseInt(p.skyTop.slice(1, 3), 16) < 0x40;
  const shops = [
    { x: 0.8, w: 3.6, h: 3.6, wall: p.wall1, sign: p.sign1 },
    { x: 4.8, w: 3.8, h: 4.2, wall: p.wall2, sign: p.sign2 },
    { x: 9.0, w: 3.6, h: 3.4, wall: p.wall3, sign: p.sign3 },
  ];
  // string-light catenary across the shopfronts
  const bulbs = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    const [x0, y0] = S([0.8, 5.9, 3.1]);
    const [x1, y1] = S([12.6, 5.9, 3.1]);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI * 3) ** 2 * 14] as const;
  });
  const [r0x, r0y] = S([-3, 8, 0.25]);
  const [r1x, r1y] = S([17, 8, 0.25]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="mc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="mc-sun">
          <stop offset="0" stopColor="#FFF6E8" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#FFF6E8" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FFF6E8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mc-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mc-flash">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <filter id="mc-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="mc-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#mc-sky)" />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 330} r={0.7 + rand(i * 1.3) * 1.4} fill="#FFFFFF" opacity={night ? 0.9 : 0.5}>
          <animate attributeName="opacity" values={night ? '0.2;1;0.2' : '0.1;0.6;0.1'} dur={`${[2, 4, 8][i % 3]}s`} begin={`-${(rand(i * 5.9) * 4).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx="210" cy="150" r="170" fill="url(#mc-sun)" />
      <circle cx="210" cy="150" r="54" fill={night ? '#FFF3D6' : '#FFF4EA'} />
      {/* drifting candy clouds */}
      {[
        [930, 120, 1.0, 0],
        [330, 70, 0.7, 4],
      ].map(([cx, cy, s, b], i) => (
        <g key={i} opacity="0.85">
          <animateTransform attributeName="transform" type="translate" values="0 0;60 0;0 0" dur={`${LOOP}s`} begin={`-${b}s`} repeatCount="indefinite" {...spline} />
          <g transform={`translate(${cx} ${cy}) scale(${s})`} fill="#FFF3FA">
            <ellipse cx="0" cy="10" rx="90" ry="20" />
            <circle cx="-40" cy="0" r="28" />
            <circle cx="5" cy="-14" r="38" />
            <circle cx="50" cy="2" r="26" />
          </g>
        </g>
      ))}
      {/* distant skyline */}
      <g fill={shade(p.skyTop, 0.25)} opacity="0.55">
        {Array.from({ length: 16 }, (_, i) => {
          const w = 50 + rand(i * 2.2) * 60;
          const h = 60 + rand(i * 4.4) * 150;
          return <rect key={i} x={i * 78 - 20} y={600 - h} width={w} height={h + 400} rx="4" />;
        })}
      </g>
      <g fill={shade(p.skyBottom, 0.4)} opacity="0.7">
        {Array.from({ length: 28 }, (_, i) => (
          <rect key={i} x={(i * 43 + 14) % 1200} y={470 + rand(i * 1.9) * 300} width="6" height="8" rx="1">
            <Flicker dur={LOOP} seed={i + 40} low={0.3} />
          </rect>
        ))}
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Ground slab ── */}
        <IsoBox x={-1} y={0} z={-0.7} w={15} d={12.5} h={0.7} color={shade(p.ground, -0.25)} u={U} top={false} ink={{ stroke: INK }} />
        <polygon points={poly([[-1, 0, 0], [14, 0, 0], [14, 12.5, 0], [-1, 12.5, 0]])} fill={p.ground} stroke={INK} strokeWidth="1.2" />
        {/* pavement tiles */}
        <g stroke={shade(p.ground, -0.18)} strokeWidth="1" opacity="0.8">
          {Array.from({ length: 15 }, (_, i) => (
            <polyline key={i} points={poly([[i - 1, 5, 0.01], [i - 1, 6.6, 0.01]])} fill="none" />
          ))}
          {Array.from({ length: 15 }, (_, i) => (
            <polyline key={`b${i}`} points={poly([[i - 1, 9.8, 0.01], [i - 1, 12.5, 0.01]])} fill="none" />
          ))}
        </g>
        {/* road with kerbs and a dashed centre line */}
        <polygon points={poly([[-1, 6.6, 0.01], [14, 6.6, 0.01], [14, 9.8, 0.01], [-1, 9.8, 0.01]])} fill={p.road} stroke={INK} strokeWidth="1" />
        <polygon points={poly([[-1, 6.45, 0.12], [14, 6.45, 0.12], [14, 6.6, 0.01], [-1, 6.6, 0.01]])} fill={shade(p.ground, 0.3)} stroke={INK} strokeWidth="0.8" />
        {Array.from({ length: 8 }, (_, i) => (
          <polyline key={i} points={poly([[i * 2 - 0.5, 8.2, 0.02], [i * 2 + 0.5, 8.2, 0.02]])} stroke="#FFF3FA" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        ))}
        {/* zebra crossing */}
        {Array.from({ length: 5 }, (_, i) => (
          <polygon key={i} points={poly([[11.4, 6.9 + i * 0.6, 0.02], [12.6, 6.9 + i * 0.6, 0.02], [12.6, 7.2 + i * 0.6, 0.02], [11.4, 7.2 + i * 0.6, 0.02]])} fill="#FFF3FA" opacity="0.8" />
        ))}

        {/* ── Shops (back to front) ── */}
        <Shop
          x={shops[0].x}
          w={shops[0].w}
          h={shops[0].h}
          wall={shops[0].wall}
          sign={shops[0].sign}
          p={p}
          seed={0}
          roof={
            <g>
              <IsoCylinder x={1.8} y={2.2} z={3.88} r={0.5} h={0.9} color="#FFFFFF" u={U} ink={{ stroke: INK }} />
              {/* green pharmacy cross */}
              <g transform={`translate(${S([0.8 + 3.6, 2.2, 2.6])[0]} ${S([0.8 + 3.6, 2.2, 2.6])[1]}) matrix(${-C30}, 0.5, 0, 1, 0, 0)`}>
                <rect x="-14" y="-5" width="28" height="10" fill={p.pop} filter="url(#mc-glow)" />
                <rect x="-5" y="-14" width="10" height="28" fill={p.pop} filter="url(#mc-glow)">
                  <animate attributeName="opacity" values="1;0.55;1" dur="2s" repeatCount="indefinite" />
                </rect>
              </g>
            </g>
          }
        />
        <Shop
          x={shops[1].x}
          w={shops[1].w}
          h={shops[1].h}
          wall={shops[1].wall}
          sign={shops[1].sign}
          p={p}
          seed={1}
          roof={
            <g>
              {/* rooftop vent fan, spinning in the roof plane */}
              <IsoBox x={6} y={2} z={4.48} w={0.9} d={0.9} h={0.35} color={shade(p.wall2, -0.2)} u={U} ink={{ stroke: INK }} />
              <g transform={`translate(${S([6.45, 2.45, 4.84])[0]} ${S([6.45, 2.45, 4.84])[1]}) scale(1 0.5)`}>
                <g>
                  <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
                  {[0, 90, 180, 270].map((a) => (
                    <path key={a} transform={`rotate(${a})`} d="M0,0 C6,-6 20,-6 24,0 C18,3 6,3 0,0 Z" fill="#FFF6FB" stroke={INK} strokeWidth="1" />
                  ))}
                </g>
              </g>
              {/* fabric bolts drying on a line */}
              {[0, 1, 2].map((i) => {
                const [fx, fy] = S([5.3 + i * 0.9, 1.4, 5.3]);
                return (
                  <path key={i} d={`M${fx},${fy} l0,26 l14,7 l0,-26 Z`} fill={[p.awning, p.pop, '#FFD66B'][i]} stroke={INK} strokeWidth="1">
                    <animate attributeName="d" values={`M${fx},${fy} l0,26 l14,7 l0,-26 Z;M${fx},${fy} l3,25 l14,7 l-3,-25 Z;M${fx},${fy} l0,26 l14,7 l0,-26 Z`} dur="2s" begin={`-${i * 0.4}s`} repeatCount="indefinite" />
                  </path>
                );
              })}
              <polyline points={poly([[5.1, 1.4, 5.3], [7.9, 1.4, 5.3]])} stroke={INK} strokeWidth="1.4" fill="none" />
            </g>
          }
        />
        <Shop
          x={shops[2].x}
          w={shops[2].w}
          h={shops[2].h}
          wall={shops[2].wall}
          sign={shops[2].sign}
          p={p}
          seed={2}
          roof={
            <g>
              {/* stacked crates and a satellite dish on the depot */}
              <IsoBox x={9.6} y={1.6} z={3.68} w={0.8} d={0.8} h={0.6} color="#D9A066" u={U} ink={{ stroke: INK }} />
              <IsoBox x={10.5} y={1.6} z={3.68} w={0.8} d={0.8} h={0.6} color="#C88E55" u={U} ink={{ stroke: INK }} />
              <IsoBox x={9.95} y={1.7} z={4.28} w={0.8} d={0.8} h={0.6} color="#E3AE76" u={U} ink={{ stroke: INK }} />
              <g transform={`translate(${S([12, 2.4, 4.3])[0]} ${S([12, 2.4, 4.3])[1]})`}>
                <line x1="0" y1="0" x2="3" y2="-14" stroke={p.plum} strokeWidth="2" />
                <ellipse cx="6" cy="-20" rx="14" ry="9" transform="rotate(-25 6 -20)" fill="#FFF6FB" stroke={INK} strokeWidth="1.2" />
                <circle cx="14" cy="-26" r="2.5" fill={p.neon}>
                  <animate attributeName="opacity" values="1;0.15;1" dur="1s" repeatCount="indefinite" />
                </circle>
              </g>
            </g>
          }
        />

        {/* string lights */}
        <polyline points={bulbs.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={INK} strokeWidth="1.3" />
        {bulbs.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y + 4} r="4" fill={[p.neon, '#FFD66B', p.pop][i % 3]} filter="url(#mc-glow)">
            <animate attributeName="opacity" values={i % 2 ? '1;0.35;1' : '0.35;1;0.35'} dur="1s" repeatCount="indefinite" />
          </circle>
        ))}

        {/* delivery keke drives along the road */}
        <g>
          <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path={`M${r0x},${r0y} L${r1x},${r1y}`} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.92;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <ellipse cx="0" cy="10" rx="34" ry="11" fill="#2A1436" opacity="0.3" />
          <IsoBox x={-0.9} y={-0.45} w={1.5} d={0.9} h={0.75} color="#FFD66B" u={U} ink={{ stroke: INK }} />
          <IsoBox x={-0.9} y={-0.45} z={0.75} w={1.2} d={0.9} h={0.55} color={p.awning} u={U} ink={{ stroke: INK }} top={false} />
          <polygon points={poly([[-1.0, -0.5, 1.3], [0.4, -0.5, 1.3], [0.4, 0.5, 1.3], [-1.0, 0.5, 1.3]])} fill={shade(p.awning, 0.15)} stroke={INK} strokeWidth="1" />
          <IsoBox x={-0.75} y={-0.4} z={0.8} w={0.9} d={0.8} h={0.38} color="#C88E55" u={U} ink={{ stroke: INK }} />
          <circle cx={S([0.6, 0.45, 0])[0]} cy={S([0.6, 0.45, 0])[1] - 3} r="6" fill={p.plum} stroke={INK} />
          <circle cx={S([-0.7, 0.45, 0])[0]} cy={S([-0.7, 0.45, 0])[1] - 3} r="6" fill={p.plum} stroke={INK} />
          <circle cx={S([0.62, -0.1, 0.5])[0]} cy={S([0.62, -0.1, 0.5])[1]} r="3" fill={p.glow} filter="url(#mc-glow)" />
        </g>

        {/* far pavement: lamps, mobile-money kiosk, palm */}
        <Palm x={0.2} y={10.8} p={p} />
        <Lamp x={3.2} y={10.4} p={p} seed={0} />
        <g>
          <IsoBox x={6.2} y={10.3} w={1.6} d={1.1} h={1.35} color={p.awning} u={U} ink={{ stroke: INK }} />
          <IsoWindow face="left" plane={11.41} a={6.35} z={0.6} w={1.3} h={0.6} fill={p.glow} u={U}>
            <animate attributeName="opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite" />
          </IsoWindow>
          <IsoBox x={6.05} y={10.15} z={1.35} w={1.9} d={1.4} h={0.12} color={p.plum} u={U} ink={{ stroke: INK }} />
          <IsoWindow face="left" plane={11.56} a={6.1} z={1.55} w={1.8} h={0.5} fill={p.plum} u={U} />
          <WallText p={[6.2, 11.57, 1.68]} size={10} fill={p.pop} glow>
            MOBILE MONEY
          </WallText>
        </g>
        <Lamp x={10.4} y={10.4} p={p} seed={1} />
        {/* little bollards */}
        {[1.8, 5, 8.8, 12.4].map((bx) => (
          <IsoCylinder key={bx} x={bx} y={9.95} r={0.1} h={0.45} color={p.plum} u={U} ink={{ stroke: INK }} />
        ))}
        {/* street-level paid glow at the moment */}
        <ellipse cx={S([6.5, 6, 0])[0]} cy={S([6.5, 6, 0])[1]} rx="420" ry="120" fill="url(#mc-flash)" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.02};${MOMENT + 0.15};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>
      </g>

      {/* ── Floating Tola rate board ── */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="4s" repeatCount="indefinite" {...spline} />
        <rect x="460" y={BOARD_Y} width="280" height="104" rx="18" fill={p.plum} stroke={INK} strokeWidth="2" />
        <rect x="470" y={BOARD_Y + 10} width="260" height="84" rx="12" fill="none" stroke={p.neon} strokeWidth="4" filter="url(#mc-glow)">
          <animate attributeName="stroke" values={`${p.neon};${p.neon};${p.pop};${p.pop};${p.neon}`} keyTimes={`0;${MOMENT + 0.04};${MOMENT + 0.05};${MOMENT + 0.2};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </rect>
        <text x="600" y={BOARD_Y + 48} textAnchor="middle" fontFamily={FONTS.bungee} fontSize="32" fill="#FFF6FB" filter="url(#mc-glow)">
          {p.board}
        </text>
        <text x="600" y={BOARD_Y + 78} textAnchor="middle" fontFamily={FONTS.vt323} fontSize="24" fill={p.pop}>
          {p.rate} ▲
          <animate attributeName="opacity" values="1;1;0.4;1" keyTimes="0;0.5;0.75;1" dur="1s" repeatCount="indefinite" />
        </text>
        {/* coin catch ripple */}
        <circle cx="600" cy={BOARD_Y + 52} r="60" fill="none" stroke={p.neon} strokeWidth="2">
          <animate attributeName="r" values="60;150" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0" dur="2s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  );
}
