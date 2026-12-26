import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Giving Jar',
  description:
    'Landing-page hero: a donation jar big enough to hold the forest it pays for, standing on a burned stump. A coin drops through the lid, light runs through the glass and a new tree pops up. Lanterns, fireflies, an owl and two volunteers keep it alive. Loops seamlessly.',
  tags: ['hero', 'isometric', 'donation', 'jar', 'forest', 'nonprofit', 'charity', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  label: text('Jar label').default('HARROW RIDGE'),
  sign: text('Sign').default('$4 = 1 tree'),
  skyTop: color('Sky top').default('#07110C'),
  skyBottom: color('Sky bottom').default('#2C5A40'),
  moon: color('Moon').default('#EAF2DC'),
  ground: color('Ground').default('#1E3A2A'),
  wood: color('Stump & ladder').default('#8A5F42'),
  glass: color('Glass').default('#CFEBD6'),
  leaf: color('New leaves').default('#B5E550'),
  forest: color('Forest').default('#4E8A5B'),
  coin: color('Coins & lanterns').default('#FF9F43'),
  vest: color('Volunteer vests').default('#FF6B3D'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dawn: { skyTop: '#3A2A4E', skyBottom: '#F39A6B', moon: '#FFE7B8', ground: '#4A5B3C', wood: '#9A6748', glass: '#FFE9DA', leaf: '#D8EE6A', forest: '#5E8F55', coin: '#FFC24D' },
  daylight: { skyTop: '#8CCBE0', skyBottom: '#EAF4D8', moon: '#FFF6D0', ground: '#8DB36A', wood: '#A9764F', glass: '#FFFFFF', leaf: '#9BCB3C', forest: '#3F8A52', coin: '#FFA62B', vest: '#E8502E' },
  reef: { label: 'SABLE BAY', sign: '$15 = 1 coral', skyTop: '#01121B', skyBottom: '#0E5C74', moon: '#D9FFF6', ground: '#0B3D4C', wood: '#5D6B7A', glass: '#CFF6F2', leaf: '#FF8F7A', forest: '#2BB8A3', coin: '#FFD166', vest: '#FF5E7A' },
  'autumn-appeal': { skyTop: '#1C1026', skyBottom: '#7A3A3E', moon: '#FFD9A0', ground: '#43302F', wood: '#7E5038', glass: '#FFE3CC', leaf: '#FFB23E', forest: '#C2583A', coin: '#FFD98A', vest: '#3FA7A0' },
};

type P = z.infer<typeof schema>;

const U = 46;
const LOOP = scene.loop;
const OX = 600;
const OY = 648; // centre of the stump's top; world (0, 0, 0)
const INK = 'rgba(5,14,9,0.62)';
const ink = { stroke: INK };
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
// Jar in screen units, matching a ground circle of radius 3.2.
const RX = 180;
const RY = 104;
const NECK = -332;
const BED = -44;

/** Fraction of the loop at which the coin lands. */
const LAND = 0.53;

// ---- pixel heart tree ----
type Cell = { x: number; y: number };
const wood: Cell[] = [];
for (let y = 10; y < 25; y++) {
  const half = y >= 24 ? 3 : y >= 23 ? 2 : y > 14 ? 1 : 0;
  for (let x = 10 - half; x <= 10 + half; x++) wood.push({ x, y });
}
for (let i = 1; i <= 4; i++) wood.push({ x: 9 - i, y: 14 - i }, { x: 11 + i, y: 13 - i });
const isWood = new Set(wood.map((c) => `${c.x},${c.y}`));
const leaves: Cell[] = [];
for (let y = 0; y < 19; y++)
  for (let x = 0; x < 21; x++) {
    const u = ((x - 10) / 10) * 1.2;
    const v = 1.22 - (y / 18) * 2.26;
    if ((u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0 && !isWood.has(`${x},${y}`)) leaves.push({ x, y });
  }
const cells = (list: Cell[], s: number, dx = 0, dy = 0) => list.map((c) => `M${(c.x * s + dx).toFixed(1)} ${(c.y * s + dy).toFixed(1)}h${s}v${s}h${-s}z`).join('');

function HeartTree({ p, s }: { p: P; s: number }) {
  const all = [...leaves, ...wood];
  return (
    <g transform={`translate(${-10.5 * s} ${-25 * s})`}>
      {/* thickness: the same silhouette stepped back into the jar */}
      {[5, 4, 3, 2, 1].map((k) => (
        <path key={k} d={cells(all, s, k * 1.7, -k * 1)} fill={shade(p.forest, k === 5 ? -0.55 : -0.42)} />
      ))}
      <path d={cells(wood, s)} fill={shade(p.wood, -0.12)} />
      {leaves.map((c, i) => {
        const l = (10 - c.x) * 0.022 + (9 - c.y) * 0.02 + (rand(i * 3.3) - 0.5) * 0.3;
        return (
          <rect key={i} x={c.x * s} y={c.y * s} width={s + 0.3} height={s + 0.3} fill={shade(p.leaf, Math.max(-0.42, Math.min(0.4, l)))}>
            {i % 6 === 0 && <animate attributeName="opacity" values="1;0.62;1" dur={['2s', '3s', '1.5s'][i % 3]} begin={`-${(rand(i) * 3).toFixed(2)}s`} repeatCount="indefinite" />}
          </rect>
        );
      })}
    </g>
  );
}

/** Conifer in three skirts, base at screen (x, y). */
function Pine({ x, y, k, c }: { x: number; y: number; k: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx={0} cy={2} rx={20} ry={9} fill="#04100A" opacity="0.35" />
      <rect x={-3} y={-10} width={6} height={12} fill="#3B2A1E" />
      {[[-6, 22, 30], [-23, 18, 28], [-40, 13, 26]].map(([yy, w, h], i) => (
        <g key={i} stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <path d={`M${-w} ${yy}Q0 ${yy + w * 0.6} ${w} ${yy}L0 ${yy - h}Z`} fill={shade(c, -0.24 + i * 0.05)} />
          <path d={`M${-w} ${yy}Q${-w * 0.4} ${yy + w * 0.28} ${-w * 0.1} ${yy + w * 0.3}L0 ${yy - h}Z`} fill={shade(c, 0.08 + i * 0.06)} stroke="none" />
        </g>
      ))}
    </g>
  );
}

/** A coin lying flat: thickness, face and rim. */
function FlatCoin({ x, y, r = 17, c }: { x: number; y: number; r?: number; c: string }) {
  return (
    <g>
      <path d={`M${x - r} ${y}v5a${r} ${r * 0.577} 0 0 0 ${r * 2} 0v-5z`} fill={shade(c, -0.35)} stroke={INK} strokeWidth="0.8" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.577} fill={c} stroke={INK} strokeWidth="0.8" />
      <ellipse cx={x} cy={y} rx={r * 0.66} ry={r * 0.38} fill="none" stroke={shade(c, 0.4)} strokeWidth="1.4" />
    </g>
  );
}

/** Standing coin with a heart, seen face-on; it turns by squeezing. */
function SpinCoin({ c, r = 24 }: { c: string; r?: number }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="scale" values="1 1;0.15 1;1 1" dur="1s" repeatCount="indefinite" />
      <circle r={r} fill={c} stroke={INK} strokeWidth="1.4" />
      <circle r={r * 0.76} fill="none" stroke={shade(c, 0.45)} strokeWidth="2.4" />
      <path d="M0 10C-5 5 -12 1 -12 -5C-12 -11 -4 -12 0 -6C4 -12 12 -11 12 -5C12 1 5 5 0 10Z" fill={shade(c, -0.5)} />
    </g>
  );
}

function Lantern({ x, y, p, begin }: { x: number; y: number; p: P; begin: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={78} ry={42} fill="url(#gj-pool)">
        <animate attributeName="opacity" values="0.8;1;0.85;1;0.8" dur="3s" begin={begin} repeatCount="indefinite" />
      </ellipse>
      <circle cx={0} cy={-18} r={34} fill={p.coin} opacity="0.35" filter="url(#gj-glow)" />
      <path d="M-11 0A11 6 0 0 0 11 0V-4H-11Z" fill="#2A2018" stroke={INK} />
      <rect x={-9} y={-30} width={18} height={27} rx={3} fill={shade(p.coin, 0.35)} stroke={INK} strokeWidth="1.2">
        <Flicker dur={3} seed={x} low={0.82} />
      </rect>
      <path d="M0 -7C-5 -11 -4 -17 0 -23C4 -17 5 -11 0 -7Z" fill="#FFF8E2" />
      <path d="M-3 -30V-3M3 -30V-3" stroke="#2A2018" strokeWidth="1.2" />
      <path d="M-12 -30H12L7 -38H-7Z" fill="#2A2018" stroke={INK} />
      <path d="M-7 -38C-7 -50 7 -50 7 -38" fill="none" stroke="#2A2018" strokeWidth="2" />
    </g>
  );
}

/** Small volunteer, feet at the origin, about 84 px tall. */
function Volunteer({ p, skin, hat, flip, children }: { p: P; skin: string; hat: string; flip?: boolean; children?: ReactNode }) {
  const trouser = '#2B3B4C';
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-9 -34L-11 -4H-3L0 -28L4 -4H12L9 -34Z" fill={trouser} />
      <path d="M-13 -5H-2V1H-13ZM3 -5H15V1H3Z" fill="#1A1410" />
      <path d="M-12 -60Q0 -67 12 -60L11 -31H-11Z" fill={p.vest} />
      <path d="M-12 -44H11" stroke="#FFF3D6" strokeWidth="4" />
      <circle cx={1} cy={-72} r={10} fill={skin} />
      <path d="M-10 -73C-10 -88 12 -88 12 -74L15 -73H-10Z" fill={hat} />
      <circle cx={6} cy={-70} r={1.2} fill="#1A1410" stroke="none" />
      {children}
    </g>
  );
}

export default function GivingJar(p: P) {
  const day = parseInt(p.skyTop.slice(1, 3), 16) > 110;
  // Coins packed against the front of the glass, then the visible rim of the bed.
  const front = Array.from({ length: 3 }, (_, row) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI * (0.03 + (0.94 * (i + (row % 2) * 0.5)) / 13);
      return { x: -Math.cos(a) * (RX - 24), y: Math.sin(a) * (RY - 15) - 6 - row * 15 };
    }),
  ).flat().sort((a, b) => a.y - b.y);
  const inside: [number, number, number, number][] = [
    [-108, -70, 0.92, 0], [-62, -104, 0.8, 1], [70, -106, 0.84, 1], [116, -72, 0.95, 0],
    [-128, -36, 1.02, 1], [134, -34, 0.98, 1], [-86, -16, 1.12, 0], [92, -10, 1.14, 0], [-34, 14, 0.82, 1],
  ];
  const kt = `0;0.2;0.25;${LAND};${LAND + 0.03};${LAND + 0.06};1`;
  const spline = { calcMode: 'spline' as const };

  const farPines = (n: number, y: number, h: number, seed: number) =>
    Array.from({ length: n }, (_, i) => {
      const x = (i / (n - 1)) * 1280 - 40 + (rand(i + seed) - 0.5) * 26;
      const k = h * (0.7 + rand(i * 3 + seed) * 0.6);
      return `M${x - k * 0.24} ${y}L${x - k * 0.13} ${y - k * 0.36}L${x - k * 0.18} ${y - k * 0.36}L${x - k * 0.08} ${y - k * 0.68}L${x - k * 0.11} ${y - k * 0.68}L${x} ${y - k}L${x + k * 0.11} ${y - k * 0.68}L${x + k * 0.08} ${y - k * 0.68}L${x + k * 0.18} ${y - k * 0.36}L${x + k * 0.13} ${y - k * 0.36}L${x + k * 0.24} ${y}Z`;
    }).join('');

  const jarBody = `M${-RX} 0V${NECK + 86}C${-RX} ${NECK + 38} ${-RX * 0.76} ${NECK + 28} ${-RX * 0.76} ${NECK}A${RX * 0.76} ${RY * 0.76} 0 0 0 ${RX * 0.76} ${NECK}C${RX * 0.76} ${NECK + 28} ${RX} ${NECK + 38} ${RX} ${NECK + 86}V0A${RX} ${RY} 0 0 1 ${-RX} 0Z`;
  const [lx, ly] = S([3.95, 1.1, 0]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${scene.width} ${scene.height}`}>
      <defs>
        <linearGradient id="gj-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="0.68" stopColor={p.skyBottom} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="gj-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.ground, 0.1)} />
          <stop offset="1" stopColor={shade(p.ground, -0.45)} />
        </linearGradient>
        <radialGradient id="gj-halo">
          <stop offset="0" stopColor={p.moon} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.moon} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gj-pool">
          <stop offset="0" stopColor={p.coin} stopOpacity="0.62" />
          <stop offset="1" stopColor={p.coin} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gj-core">
          <stop offset="0" stopColor={p.leaf} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.leaf} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gj-glass" x1="0" x2="1">
          <stop offset="0" stopColor={p.glass} stopOpacity="0.42" />
          <stop offset="0.16" stopColor={p.glass} stopOpacity="0.1" />
          <stop offset="0.8" stopColor={p.glass} stopOpacity="0.05" />
          <stop offset="1" stopColor={p.glass} stopOpacity="0.34" />
        </linearGradient>
        <filter id="gj-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="gj-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <clipPath id="gj-in">
          <path d={jarBody} />
        </clipPath>
      </defs>

      {/* ---- sky ---- */}
      <rect width={1200} height={900} fill="url(#gj-sky)" />
      {!day && Array.from({ length: 34 }, (_, i) => (
        <rect key={i} x={rand(i) * 1200} y={rand(i + 60) * 330} width={i % 4 ? 2.4 : 4} height={i % 4 ? 2.4 : 4} fill={p.moon}>
          <animate attributeName="opacity" values="0.2;0.95;0.2" dur={i % 2 ? '2s' : '3s'} begin={`-${(rand(i + 9) * 3).toFixed(2)}s`} repeatCount="indefinite" />
        </rect>
      ))}
      <circle cx={968} cy={168} r={210} fill="url(#gj-halo)">
        <animate attributeName="opacity" values="0.75;1;0.75" dur="6s" repeatCount="indefinite" />
      </circle>
      <circle cx={968} cy={168} r={58} fill={p.moon} />
      <circle cx={950} cy={154} r={11} fill={shade(p.moon, -0.1)} />
      <circle cx={986} cy={186} r={7} fill={shade(p.moon, -0.1)} />
      {/* owl crossing the moon */}
      <g fill={shade(p.skyTop, -0.4)}>
        <animateMotion path="M1260 250C1120 120 960 190 820 140S480 60 -80 170" dur="6s" begin="-1.6s" repeatCount="indefinite" />
        <ellipse rx={9} ry={6} />
        <circle cx={-8} cy={-3} r={5.5} />
        <path d="M0 0Q14 -20 34 -14Q20 -4 4 4Z">
          <animate attributeName="d" values="M0 0Q14 -20 34 -14Q20 -4 4 4Z;M0 0Q16 6 32 18Q14 12 2 5Z;M0 0Q14 -20 34 -14Q20 -4 4 4Z" dur="1s" repeatCount="indefinite" />
        </path>
        <path d="M-2 0Q-16 -20 -32 -12Q-18 -4 -4 4Z">
          <animate attributeName="d" values="M-2 0Q-16 -20 -32 -12Q-18 -4 -4 4Z;M-2 0Q-16 8 -28 20Q-14 12 -2 5Z;M-2 0Q-16 -20 -32 -12Q-18 -4 -4 4Z" dur="1s" repeatCount="indefinite" />
        </path>
      </g>

      {/* ---- forest edge and clearing ---- */}
      <path d={farPines(27, 540, 190, 4)} fill={day ? shade(p.forest, 0.38) : shade(p.skyBottom, -0.22)} />
      <path d={farPines(20, 570, 230, 40)} fill={shade(p.ground, -0.3)} />
      <path d="M0 552C240 520 420 548 600 540S980 520 1200 556V900H0Z" fill="url(#gj-ground)" />
      <g stroke={shade(p.ground, 0.28)} strokeWidth="2.4" strokeLinecap="round" opacity="0.6">
        {Array.from({ length: 70 }, (_, i) => {
          const x = rand(i * 2.1) * 1200;
          const y = 580 + rand(i * 3.7) * 300;
          return <path key={i} d={`M${x} ${y}l-4 -9M${x} ${y}l1 -12M${x} ${y}l6 -8`} fill="none" />;
        })}
      </g>
      {/* what the money has done so far: saplings among the burned stumps */}
      {([[96, 640, 0.8], [208, 610, 0.7], [1010, 622, 0.78], [1110, 662, 0.95], [70, 742, 1.05], [1136, 790, 1.2], [1016, 742, 1.02]] as const).map(([x, y, k], i) => <Pine key={i} x={x} y={y} k={k} c={i % 3 ? p.forest : shade(p.forest, 0.14)} />)}
      {([[160, 690], [286, 640], [932, 650], [1062, 850], [930, 868]] as const).map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 16} ${y - 20}L${x - 21} ${y}A21 11 0 0 0 ${x + 21} ${y}L${x + 16} ${y - 20}Z`} fill={shade(p.wood, -0.66)} stroke={INK} />
          <ellipse cx={x} cy={y - 20} rx={16} ry={8.5} fill={shade(p.wood, -0.2)} stroke={INK} />
          <ellipse cx={x} cy={y - 20} rx={8} ry={4} fill="none" stroke={shade(p.wood, -0.5)} />
        </g>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ---- the burned stump ---- */}
        <ellipse cx={-20} cy={92} rx={350} ry={178} fill="#030A06" opacity="0.5" filter="url(#gj-blur)" />
        {[[-268, 84, -330, 122], [-150, 188, -190, 230], [150, 186, 196, 228], [262, 88, 332, 120]].map(([a, b, c, d], i) => (
          <path key={i} d={`M${a - 34} ${b - 34}Q${c} ${d - 18} ${c} ${d}Q${a} ${d - 2} ${a + 36} ${b + 2}Z`} fill={shade(p.wood, -0.6)} stroke={INK} strokeWidth="1.2" />
        ))}
        <IsoCylinder x={0} y={0} z={-1.45} r={5} h={1.45} color={shade(p.wood, -0.42)} u={U} ink={ink} />
        <g stroke={shade(p.wood, -0.72)} strokeWidth="2.4" fill="none" strokeLinecap="round">
          {Array.from({ length: 22 }, (_, i) => {
            const a = Math.PI * (0.03 + (0.94 * i) / 21);
            const x = -Math.cos(a) * 281;
            const y = Math.sin(a) * 162;
            return <path key={i} d={`M${x} ${y + 5}q${rand(i) * 6 - 3} 24 0 ${34 + rand(i + 4) * 26}`} />;
          })}
        </g>
        <ellipse rx={281} ry={162} fill={p.wood} stroke={INK} strokeWidth="1.4" />
        {[0.93, 0.84, 0.76, 0.7].map((k, i) => (
          <ellipse key={i} cx={i * 1.5} rx={281 * k} ry={162 * k} fill="none" stroke={shade(p.wood, i % 2 ? -0.3 : -0.2)} strokeWidth={i % 2 ? 2.4 : 1.4} />
        ))}
        {/* light from the jar on the wood */}
        <ellipse rx={262} ry={150} fill="url(#gj-core)">
          <animate attributeName="opacity" values="0.55;0.8;0.55;0.55;1.6;0.55" keyTimes={`0;0.25;${LAND - 0.02};${LAND};${LAND + 0.03};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>
        <ellipse cx={-14} cy={16} rx={RX + 14} ry={RY + 10} fill="#0A0704" opacity="0.4" filter="url(#gj-blur)" />

        {/* ---- jar: back wall, contents, front wall ---- */}
        <ellipse rx={RX} ry={RY} fill={shade(p.wood, -0.35)} />
        <path d={jarBody} fill={shade(p.skyBottom, -0.45)} opacity={day ? 0.12 : 0.42} />
        <g clipPath="url(#gj-in)">
          <ellipse cy={-150} rx={190} ry={190} fill="url(#gj-core)" opacity="0.9" />
          {/* bed of coins with moss on top */}
          <path d={`M${-RX} 0V${BED}A${RX} ${RY} 0 0 0 ${RX} ${BED}V0A${RX} ${RY} 0 0 1 ${-RX} 0Z`} fill={shade(p.coin, -0.5)} />
          <ellipse cy={BED} rx={RX} ry={RY} fill={shade(p.coin, -0.4)} />
          {front.map((c, i) => <FlatCoin key={i} x={c.x} y={c.y} c={shade(p.coin, (rand(i * 1.7) - 0.6) * 0.32)} />)}
          <path d={`M${-RX + 8} ${BED}C${-150} ${BED - 74} -70 ${BED - 96} 0 ${BED - 96}S152 ${BED - 74} ${RX - 8} ${BED}C160 ${BED + 62} 86 ${BED + 78} 0 ${BED + 80}S-158 ${BED + 62} ${-RX + 8} ${BED}Z`} fill={shade(p.forest, -0.38)} stroke={INK} />
          <ellipse cy={BED - 10} rx={146} ry={76} fill={shade(p.forest, -0.24)} />
          {Array.from({ length: 26 }, (_, i) => {
            const a = rand(i) * 6.28;
            const r = Math.sqrt(rand(i + 30));
            return <ellipse key={i} cx={Math.cos(a) * r * 150} cy={BED - 6 + Math.sin(a) * r * 76} rx={9} ry={4} fill={shade(p.forest, -0.06)} opacity="0.7" />;
          })}

          {inside.slice(0, 4).map(([x, y, k, c], i) => <Pine key={i} x={x} y={y} k={k} c={c ? p.forest : shade(p.forest, 0.18)} />)}
          <g transform={`translate(0 ${BED + 2})`}>
            <g>
              <animateTransform attributeName="transform" type="scale" values="1;1;1.05;0.99;1.03;1;1" keyTimes={`0;${LAND};${LAND + 0.025};${LAND + 0.05};${LAND + 0.075};${LAND + 0.1};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
              <HeartTree p={p} s={7.7} />
            </g>
          </g>
          {inside.slice(4).map(([x, y, k, c], i) => <Pine key={i} x={x} y={y} k={k} c={c ? p.forest : shade(p.forest, 0.18)} />)}

          {/* the moment: a coin comes through the lid and a tree pops up where it lands */}
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${LAND - 0.09};${LAND - 0.085};${LAND - 0.004};${LAND};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="44 -330;44 -330;44 14;44 14" keyTimes={`0;${LAND - 0.09};${LAND};1`} {...spline} keySplines="0 0 1 1;0.5 0 0.9 0.6;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <SpinCoin c={p.coin} r={17} />
          </g>
          <ellipse cx={44} cy={14} rx={20} ry={11} fill="none" stroke={p.moon} strokeWidth="4" opacity="0">
            <animate attributeName="rx" values="16;16;150;150" keyTimes={`0;${LAND};${LAND + 0.09};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="ry" values="9;9;86;86" keyTimes={`0;${LAND};${LAND + 0.09};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes={`0;${LAND - 0.002};${LAND};${LAND + 0.09};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          </ellipse>
          <g transform="translate(44 18)">
            <g>
              <animateTransform attributeName="transform" type="scale" values="1;1;0;0;1.3;1;1" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
              <Pine x={0} y={0} k={1.05} c={p.leaf} />
            </g>
          </g>
          <rect x={-RX} y={-330} width={RX * 2} height={450} fill={p.leaf} opacity="0">
            <animate attributeName="opacity" values="0;0;0.5;0;0" keyTimes={`0;${LAND - 0.004};${LAND + 0.01};${LAND + 0.08};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          </rect>
          {/* fireflies living in the jar */}
          {Array.from({ length: 11 }, (_, i) => {
            const x = (rand(i + 2) - 0.5) * 280;
            const y = -60 - rand(i + 20) * 200;
            return (
              <circle key={i} cx={x} cy={y} r={3} fill={shade(p.leaf, 0.5)}>
                <animate attributeName="opacity" values="0;1;0" dur={['2s', '3s', '1.5s'][i % 3]} begin={`-${(rand(i) * 3).toFixed(2)}s`} repeatCount="indefinite" />
                <animateTransform attributeName="transform" type="translate" values={`0 0;${(rand(i + 5) - 0.5) * 40} -14;0 0`} dur="6s" repeatCount="indefinite" />
              </circle>
            );
          })}
        </g>
        <path d={jarBody} fill="url(#gj-glass)" stroke={shade(p.glass, 0.2)} strokeOpacity="0.75" strokeWidth="3" />
        <path d={`M${-RX + 20} -30V-228C${-RX + 20} -260 ${-RX + 32} -274 ${-RX + 42} -286`} fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="8" strokeLinecap="round" />
        <path d={`M${RX - 18} -60V-190`} fill="none" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="5" strokeLinecap="round" />
        {/* paper label, bowed round the glass */}
        <g>
          <path d="M-86 62Q0 90 86 62V104Q0 132 -86 104Z" fill="#F4EBD3" stroke={INK} strokeWidth="1.4" />
          <path id="gj-arc" d="M-84 90Q0 118 84 90" fill="none" />
          <text fontFamily={FONTS.vt323} fontSize={p.label.length > 13 ? 24 : 32} fill="#22301F">
            <textPath href="#gj-arc" startOffset="50%" textAnchor="middle">{p.label}</textPath>
          </text>
        </g>

        {/* ---- lid with a slot ---- */}
        <path d={`M${-RX * 0.84} ${NECK - 34}V${NECK - 2}A${RX * 0.84} ${RY * 0.84} 0 0 0 ${RX * 0.84} ${NECK - 2}V${NECK - 34}Z`} fill={shade(p.forest, -0.3)} stroke={INK} strokeWidth="1.4" />
        {Array.from({ length: 25 }, (_, i) => {
          const a = Math.PI * (0.03 + (0.94 * i) / 24);
          const x = -Math.cos(a) * RX * 0.84;
          const y = NECK - 30 + Math.sin(a) * RY * 0.84;
          return <path key={i} d={`M${x} ${y}v24`} stroke={shade(p.forest, i < 9 ? 0.1 : -0.5)} strokeWidth="2.4" />;
        })}
        <ellipse cy={NECK - 34} rx={RX * 0.84} ry={RY * 0.84} fill={shade(p.forest, 0.1)} stroke={INK} strokeWidth="1.4" />
        <ellipse cy={NECK - 34} rx={RX * 0.72} ry={RY * 0.72} fill={shade(p.forest, -0.06)} />
        <ellipse cy={NECK - 34} rx={42} ry={10} fill="#07110C" stroke={shade(p.forest, 0.4)} strokeWidth="2.5" />
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.2;0.24;0.435;0.445;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 -690;0 -690;0 -380;0 -380" keyTimes="0;0.24;0.44;1" {...spline} keySplines="0 0 1 1;0.55 0 0.95 0.7;0 0 1 1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <circle r={44} fill={p.coin} opacity="0.35" filter="url(#gj-glow)" />
          <SpinCoin c={p.coin} />
        </g>

        {/* ---- ladder and the volunteer with the next coin ---- */}
        <g>
          <g stroke={shade(p.wood, -0.55)} strokeWidth="9" strokeLinecap="round">
            <path d={`M${lx + 4} ${ly - 6}L156 -286M${lx + 58} ${ly - 34}L206 -314`} />
          </g>
          <g stroke={shade(p.wood, 0.22)} strokeWidth="5.5" strokeLinecap="round">
            <path d={`M${lx + 4} ${ly - 6}L156 -286M${lx + 58} ${ly - 34}L206 -314`} />
            {Array.from({ length: 10 }, (_, i) => {
              const k = (i + 0.7) / 10.4;
              const ax = lx + 4 + (156 - lx - 4) * k;
              const ay = ly - 6 + (-280 - ly) * k;
              const bx = lx + 58 + (206 - lx - 58) * k;
              const by = ly - 34 + (-280 - ly) * k;
              return <path key={i} d={`M${ax} ${ay}L${bx} ${by}`} />;
            })}
          </g>
          <g transform="translate(190 -148)">
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="2s" repeatCount="indefinite" />
              <g transform="scale(1.18)">
                <Volunteer p={p} skin="#A9714B" hat={p.leaf} flip>
                  <path d="M9 -56Q22 -62 24 -84" fill="none" stroke={INK} strokeWidth="9" />
                  <path d="M9 -56Q22 -62 24 -84" fill="none" stroke={p.vest} strokeWidth="6.4" />
                  <circle cx={24} cy={-98} r={14} fill={p.coin} />
                  <circle cx={24} cy={-98} r={9.5} fill="none" stroke={shade(p.coin, 0.45)} strokeWidth="1.8" />
                </Volunteer>
              </g>
            </g>
          </g>
        </g>

        {/* ---- on the stump: saplings to plant, loose coins, lanterns ---- */}
        <g transform="translate(-250 34)">
          <g transform="scale(1.12)">
            <Volunteer p={p} skin="#E3B08C" hat={p.coin}>
              <path d="M6 -54Q18 -44 24 -48" fill="none" stroke={INK} strokeWidth="9" />
              <path d="M6 -54Q18 -44 24 -48" fill="none" stroke={p.vest} strokeWidth="6.4" />
              <path d="M18 -50H34L31 -36H21Z" fill={shade(p.wood, 0.1)} />
              <g>
                <animateTransform attributeName="transform" type="rotate" values="-4 26 -50;5 26 -50;-4 26 -50" dur="3s" repeatCount="indefinite" />
                <path d="M26 -50V-60" stroke={shade(p.wood, -0.4)} strokeWidth="2.6" />
                <path d="M26 -58C20 -64 13 -68 13 -75C13 -83 22 -84 26 -77C30 -84 39 -83 39 -75C39 -68 32 -64 26 -58Z" fill={p.leaf} />
              </g>
            </Volunteer>
          </g>
        </g>
        <IsoBox x={-0.85} y={3.75} w={1.5} d={0.9} h={0.42} color={p.wood} u={U} ink={ink} />
        <polygon points={pts([[-0.77, 3.83, 0.42], [0.57, 3.83, 0.42], [0.57, 4.57, 0.42], [-0.77, 4.57, 0.42]], U)} fill="#2B1D14" />
        {[[-0.5, 4], [-0.05, 4], [0.4, 4], [-0.5, 4.4], [-0.05, 4.4], [0.4, 4.4]].map(([a, b], i) => {
          const [x, y] = S([a, b, 0.42]);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(0.92)`}>
              <path d="M0 2V-10" stroke={shade(p.wood, -0.4)} strokeWidth="2.6" />
              <path d="M0 -7C-5 -12 -11 -15 -11 -21C-11 -28 -3 -29 0 -23C3 -29 11 -28 11 -21C11 -15 5 -12 0 -7Z" fill={shade(p.leaf, i % 2 ? -0.16 : 0.04)} stroke={INK} />
            </g>
          );
        })}
        {([[72, 128, 0], [72, 121, 0.1], [72, 114, -0.05], [72, 107, 0.12], [112, 122, 0.05], [112, 115, 0]] as const).map(([x, y, t], i) => <FlatCoin key={i} x={x} y={y} r={18} c={shade(p.coin, t)} />)}
        <Lantern x={-84} y={140} p={p} begin="0s" />
        <Lantern x={222} y={52} p={p} begin="-1.5s" />
      </g>

      {/* ---- sign in the foreground ---- */}
      <g transform="translate(196 742)">
        <ellipse cx={0} cy={112} rx={64} ry={16} fill="#030A06" opacity="0.45" filter="url(#gj-blur)" />
        <path d="M-44 0V108M44 -8V100" stroke={shade(p.wood, -0.5)} strokeWidth="12" strokeLinecap="round" />
        <g transform="rotate(-3)">
          <rect x={-106} y={-34} width={212} height={76} rx={5} fill={shade(p.wood, 0.12)} stroke={INK} strokeWidth="1.6" />
          <path d="M-100 -8H100M-96 18H98" stroke={shade(p.wood, -0.16)} strokeWidth="2" />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONTS.vt323} fontSize={p.sign.length > 12 ? 38 : 46} fill="#1C120B">{p.sign}</text>
        </g>
      </g>

      {/* fireflies in the clearing */}
      {Array.from({ length: 15 }, (_, i) => {
        const left = i % 2 === 0;
        const x = left ? 40 + rand(i) * 260 : 900 + rand(i) * 270;
        const y = left ? 400 + rand(i + 11) * 250 : 430 + rand(i + 11) * 370; // clear of the sign
        return (
          <g key={i}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${((rand(i + 3) - 0.5) * 70).toFixed(1)} ${(-10 - rand(i + 4) * 26).toFixed(1)};0 0`} dur="6s" repeatCount="indefinite" />
            <circle cx={x} cy={y} r={10} fill={p.leaf} opacity="0.3" filter="url(#gj-glow)" />
            <circle cx={x} cy={y} r={3} fill={shade(p.leaf, 0.45)}>
              <animate attributeName="opacity" values="0.1;1;0.1" dur={['2s', '3s', '1.5s'][i % 3]} begin={`-${(rand(i + 7) * 3).toFixed(2)}s`} repeatCount="indefinite" />
            </circle>
          </g>
        );
      })}
    </svg>
  );
}
