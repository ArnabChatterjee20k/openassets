import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoGable, IsoGrid, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Sorting Office',
  description:
    'Landing-page hero for a newsletter platform: one draft leaves the writing desk, rides a conveyor through a postmark press, slips into a pigeon loft and flies out to a row of mailboxes whose flags pop up. Dusk light, steam, a ticking gauge and a big stamp flash once per loop.',
  tags: ['hero', 'isometric', 'newsletter', 'process', 'animated svg', 'landing page'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Sign').default('DOVECOTE POST'),
  price: text('Price plate').default('$9 / MO'),
  skyTop: color('Sky top').default('#2B1B2E'),
  skyBottom: color('Sky horizon').default('#FF8E5E'),
  floor: color('Floor').default('#45293F'),
  machine: color('Press').default('#FF8E5E'),
  loft: color('Loft walls').default('#FFE9D6'),
  roof: color('Roofs + wax').default('#E5487A'),
  glow: color('Lamp light').default('#FFD27F'),
  letter: color('Letters').default('#FFF6EC'),
  wood: color('Desk wood').default('#8A5A44'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#0E0A1F', skyBottom: '#3A2550', floor: '#2A2140', machine: '#C8553D', glow: '#FFC857' },
  daylight: { skyTop: '#9FD3E8', skyBottom: '#FFE9D6', floor: '#CDB8A5', machine: '#FF8E5E', loft: '#FFFFFF', roof: '#E5487A', wood: '#A87452' },
  terracotta: { skyTop: '#E5CDB2', skyBottom: '#F2A541', floor: '#C8553D', machine: '#4F6D58', loft: '#F1E4D3', roof: '#3B1F14', glow: '#F2A541', wood: '#6B4630' },
  'deep-sea': { skyTop: '#021B26', skyBottom: '#1B7FA6', floor: '#06303F', machine: '#2EF2C4', loft: '#E6FFFA', roof: '#FF7A59', glow: '#2EF2C4', wood: '#3C5A66' },
};

type P = z.infer<typeof schema>;

const U = 52;
const LOOP = scene.loop;
const OX = 580;
const OY = 205;
const INK = 'rgba(28,12,30,0.6)';
const C30 = Math.cos(Math.PI / 6);
const ink = { stroke: INK };

const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x: number, y: number, w: number, d: number, z: number) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
};

function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.45;
  return <polygon points={poly([[x, y + d, 0.01], [x + w, y + d, 0.01], [x + w - l * 0.5, y + d + l, 0.01], [x - l * 0.5, y + d + l, 0.01]])} fill="#12060f" opacity="0.32" filter="url(#so-blur)" />;
}

/** A letter lying flat: paper quad with a V fold, and a postmark that appears after the press. */
function FlatLetter({ p, stampAt }: { p: P; stampAt?: number }) {
  const w = 0.7;
  const d = 0.5;
  const corners = poly([[-w / 2, -d / 2, 0], [w / 2, -d / 2, 0], [w / 2, d / 2, 0], [-w / 2, d / 2, 0]]);
  const fold = poly([[-w / 2, -d / 2, 0], [0, 0, 0], [-w / 2, d / 2, 0]]);
  const [mx, my] = S([0.12, 0.02, 0]);
  return (
    <g>
      <polygon points={corners} fill={p.letter} stroke={INK} strokeWidth="1" />
      <polyline points={fold} fill="none" stroke={shade(p.letter, -0.3)} strokeWidth="1.2" />
      {stampAt !== undefined && (
        <ellipse cx={mx} cy={my} rx="6" ry="3.5" fill="none" stroke={p.roof} strokeWidth="2" opacity="0">
          <animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${stampAt};${stampAt + 0.005};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </ellipse>
      )}
    </g>
  );
}

function Stars({ count }: { count: number }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const dur = [2, 4, 8][i % 3];
    out.push(
      <circle key={i} cx={rand(i * 3.3) * 1200} cy={rand(i * 7.1) * 380} r={0.6 + rand(i * 1.7) * 1.4} fill="#FFF3E6">
        <animate attributeName="opacity" values="0.15;0.9;0.15" dur={`${dur}s`} begin={`-${(rand(i * 5.1) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

/** A small flying pigeon (wings flap by scaling). Drawn around 0,0 facing right. */
function Pigeon({ c, wing }: { c: string; wing: string }) {
  return (
    <g>
      <ellipse cx="0" cy="0" rx="11" ry="6" fill={c} stroke={INK} strokeWidth="1" />
      <circle cx="10" cy="-4" r="4.5" fill={c} stroke={INK} strokeWidth="1" />
      <path d="M14 -4 L19 -2.5 L14 -1.5 Z" fill="#FF8E5E" />
      <path d="M-10 0 L-18 -4 L-17 4 Z" fill={wing} stroke={INK} strokeWidth="0.8" />
      <g>
        <animateTransform attributeName="transform" type="scale" values="1 1;1 -0.6;1 1" dur="0.5s" repeatCount="indefinite" />
        <path d="M-4 -2 Q 2 -18 10 -16 Q 6 -6 4 -2 Z" fill={wing} stroke={INK} strokeWidth="0.8" />
      </g>
      {/* letter in its beak */}
      <rect x="17" y="-2" width="9" height="6" fill="#FFF6EC" stroke={INK} strokeWidth="0.6" />
    </g>
  );
}

function Mailbox({ x, y, p, k }: { x: number; y: number; p: P; k: number }) {
  const [fx, fy] = S([x + 0.55, y + 0.15, 1.35]);
  const begin = `-${(k * 1.7) % LOOP}s`;
  return (
    <g>
      <Shadow x={x} y={y} w={0.6} d={0.5} h={1.6} />
      <IsoCylinder x={x + 0.3} y={y + 0.25} r={0.06} h={1.05} color={p.wood} u={U} ink={ink} />
      <IsoBox x={x} y={y} z={1.05} w={0.8} d={0.5} h={0.5} color={p.loft} u={U} ink={ink} />
      <IsoWindow face="left" plane={y + 0.5} a={x + 0.12} z={1.12} w={0.56} h={0.12} fill={shade(p.loft, -0.55)} u={U} />
      {/* flag pops up when the letter lands */}
      <g transform={`translate(${fx} ${fy})`}>
        <g>
          <animateTransform attributeName="transform" type="rotate" values="80;80;-10;0;0;80" keyTimes="0;0.55;0.6;0.63;0.9;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
          <line x1="0" y1="0" x2="0" y2="-22" stroke={INK} strokeWidth="2.5" />
          <rect x="0" y="-22" width="12" height="8" fill={p.roof} stroke={INK} strokeWidth="1" />
        </g>
      </g>
      {/* little envelope dropping into the slot */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.45;0.47;0.56;0.58;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="0 -40;0 -40;0 0;0 0" keyTimes="0;0.47;0.57;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
        <rect x={S([x + 0.4, y + 0.5, 1.4])[0] - 6} y={S([x + 0.4, y + 0.5, 1.4])[1] - 8} width="12" height="8" fill={p.letter} stroke={INK} strokeWidth="0.8" />
      </g>
    </g>
  );
}

export default function SortingOffice(p: P) {
  const night = isDark(p.skyTop);
  const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

  // Conveyor runs along x at y = 2.5, belt top z = 1.
  const beltZ = 1.02;
  const start = S([3.2, 2.5, beltZ]);
  const endP = S([9.6, 2.5, beltZ]);
  const PRESS_X = 6.2;
  const pressAt = (PRESS_X - 3.2) / (9.6 - 3.2); // fraction of a letter's trip where it is stamped
  const letters = 4;
  const [gx, gy] = S([7.42, 3.2, 2.3]); // gauge on the press's right face
  const [chX, chY] = S([5.7, 1.9, 4.2]); // steam pipe top
  const [lampX, lampY] = S([1.6, 1.4, 2.6]);
  const [moX, moY] = S([PRESS_X, 2.5, beltZ]); // stamp impact point
  const signAt = S([8.9, 3.6, 3.05]);
  const priceAt = S([0.85, 6.25, 0.95]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="so-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="0.62" stopColor={shade(p.skyBottom, -0.35)} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="so-sun">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.9" />
          <stop offset="0.3" stopColor={p.glow} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="so-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <filter id="so-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="so-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#so-sky)" />
      {night && <Stars count={60} />}
      <circle cx="1030" cy="190" r="240" fill="url(#so-sun)" />
      <circle cx="1030" cy="190" r="66" fill={p.glow} opacity="0.92" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x="960" y={202 + i * 15} width="140" height={4 + i * 2} fill={shade(p.skyBottom, -0.1)} opacity="0.85" />
      ))}
      {/* distant dunes */}
      <path d="M0 560 C 200 500 360 540 520 560 C 700 585 880 520 1200 540 L1200 900 L0 900 Z" fill={shade(p.floor, -0.25)} opacity="0.85" />
      <path d="M0 640 C 240 600 420 630 640 650 C 860 670 1000 620 1200 630 L1200 900 L0 900 Z" fill={shade(p.floor, -0.4)} />

      {/* Pigeons flying off toward the sun, letters in beaks */}
      {[0, 1, 2].map((k) => (
        <g key={k} opacity="0">
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.85;1" dur="4s" begin={`-${k * 1.33}s`} repeatCount="indefinite" />
          <animateMotion dur="4s" begin={`-${k * 1.33}s`} repeatCount="indefinite" path={`M${OX + S([10.6, 1.8, 4.6])[0]},${OY + S([10.6, 1.8, 4.6])[1]} C ${OX + 420},${OY - 90 - k * 20} ${OX + 500},${OY - 40 + k * 30} ${1220},${110 + k * 60}`} />
          <g transform={`scale(${1.3 - k * 0.15})`}>
            <Pigeon c={p.loft} wing={shade(p.loft, -0.15)} />
          </g>
        </g>
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Floor slab ── */}
        <polygon points={poly([[0, 10.4, -0.6], [12, 10.4, -0.6], [12, 10.4, 0], [0, 10.4, 0]])} fill={shade(p.floor, -0.35)} stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[12, 0, -0.6], [12, 10.4, -0.6], [12, 10.4, 0], [12, 0, 0]])} fill={shade(p.floor, -0.18)} stroke={INK} strokeWidth="1.2" />
        <polygon points={quad(0, 0, 12, 10.4, 0)} fill={p.floor} stroke={INK} strokeWidth="1.2" />
        <IsoGrid x={0} y={0} w={12} d={10} u={U} color={shade(p.floor, 0.35)} opacity={0.18} />
        {/* path of light from the desk lamp */}
        <ellipse cx={S([1.8, 2.6, 0])[0]} cy={S([1.8, 2.6, 0])[1]} rx={2.4 * U} ry={1.3 * U} fill="url(#so-pool)">
          <animate attributeName="opacity" values="0.8;1;0.8" dur="4s" repeatCount="indefinite" />
        </ellipse>

        <Shadow x={0.6} y={0.8} w={2.6} d={1.6} h={2.6} />
        <Shadow x={5.2} y={1.6} w={2.2} d={1.8} h={3.8} />
        <Shadow x={9.4} y={0.4} w={2.4} d={2.8} h={4.2} />

        {/* ── Writing desk (where the draft starts) ── */}
        <IsoBox x={0.6} y={0.8} w={2.6} d={1.6} h={1} color={p.wood} u={U} ink={ink} />
        <IsoWindow face="left" plane={2.4} a={0.9} z={0.3} w={0.9} h={0.45} fill={shade(p.wood, -0.25)} u={U} />
        <IsoWindow face="left" plane={2.4} a={2.0} z={0.3} w={0.9} h={0.45} fill={shade(p.wood, -0.25)} u={U} />
        {/* draft paper + writing lines that appear in turn */}
        <polygon points={quad(1.4, 1.2, 1.1, 0.8, 1.01)} fill={p.letter} stroke={INK} strokeWidth="1" />
        {[0, 1, 2].map((i) => (
          <polyline key={i} points={poly([[1.55, 1.4 + i * 0.2, 1.02], [2.3 - i * 0.15, 1.4 + i * 0.2, 1.02]])} stroke={shade(p.floor, -0.2)} strokeWidth="2" fill="none" pathLength={1} strokeDasharray="1 1">
            <animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes={`0;${i * 0.25};${i * 0.25 + 0.2};1`} dur="4s" repeatCount="indefinite" />
          </polyline>
        ))}
        {/* ink pot + quill */}
        <IsoCylinder x={2.9} y={1.1} z={1} r={0.14} h={0.22} color="#2A1F2E" u={U} ink={ink} />
        <path d={`M${S([2.9, 1.1, 1.2])[0]},${S([2.9, 1.1, 1.2])[1]} q -6 -26 14 -42`} stroke={p.letter} strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* desk lamp */}
        <IsoCylinder x={1.0} y={1.1} z={1} r={0.18} h={0.06} color="#2A1F2E" u={U} ink={ink} />
        <line x1={S([1, 1.1, 1.06])[0]} y1={S([1, 1.1, 1.06])[1]} x2={lampX} y2={lampY} stroke="#2A1F2E" strokeWidth="3" />
        <circle cx={lampX + 8} cy={lampY + 10} r="16" fill={p.glow} opacity="0.45" filter="url(#so-glow)">
          <Flicker dur={LOOP} seed={3} low={0.7} />
        </circle>
        <path d={`M${lampX - 6},${lampY - 6} L${lampX + 22},${lampY + 4} L${lampX + 12},${lampY + 18} Z`} fill={p.machine} stroke={INK} strokeWidth="1.2" />

        {/* ── Conveyor ── */}
        <IsoBox x={3.2} y={2.1} z={0.82} w={6.4} d={0.8} h={0.2} color={shade(p.floor, 0.25)} u={U} ink={ink} />
        {[3.6, 5, 7.6, 9.2].map((x) => (
          <IsoBox key={x} x={x} y={2.8} w={0.12} d={0.1} h={0.82} color={shade(p.floor, -0.1)} u={U} ink={ink} />
        ))}
        {/* moving belt ridges */}
        <g stroke={shade(p.floor, -0.15)} strokeWidth="1.5">
          {Array.from({ length: 16 }, (_, i) => (
            <polyline key={i} points={poly([[3.3 + i * 0.4, 2.15, beltZ], [3.3 + i * 0.4, 2.85, beltZ]])} fill="none">
              <animateTransform attributeName="transform" type="translate" values={`0 0;${(S([3.7, 2.5, 0])[0] - S([3.3, 2.5, 0])[0]).toFixed(2)} ${(S([3.7, 2.5, 0])[1] - S([3.3, 2.5, 0])[1]).toFixed(2)}`} dur="0.5s" repeatCount="indefinite" />
            </polyline>
          ))}
        </g>
        {/* letters riding the belt; each is stamped as it passes under the press */}
        {Array.from({ length: letters }, (_, k) => (
          <g key={k}>
            <animateMotion dur={`${LOOP}s`} begin={`-${(k * LOOP) / letters}s`} repeatCount="indefinite" path={`M${start[0]},${start[1]} L${endP[0]},${endP[1]}`} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.93;1" dur={`${LOOP}s`} begin={`-${(k * LOOP) / letters}s`} repeatCount="indefinite" />
            <FlatLetter p={p} stampAt={Math.round(pressAt * 1000) / 1000} />
          </g>
        ))}

        {/* ── Postmark press ── */}
        <IsoBox x={5.2} y={1.6} w={0.4} d={1.8} h={3.8} color={p.machine} u={U} ink={ink} />
        <IsoBox x={6.8} y={1.6} w={0.6} d={1.8} h={3.8} color={p.machine} u={U} ink={ink} />
        <IsoBox x={5.2} y={1.6} z={3.8} w={2.2} d={1.8} h={0.6} color={shade(p.machine, -0.15)} u={U} ink={ink} />
        {/* pump pistons on the crown */}
        {[5.6, 6.6].map((x, i) => (
          <g key={x}>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="1s" begin={`-${i * 0.5}s`} repeatCount="indefinite" />
            <IsoCylinder x={x} y={2.5} z={4.4} r={0.16} h={0.5} color={shade(p.loft, -0.15)} u={U} ink={ink} />
          </g>
        ))}
        {/* steam pipe + puffs */}
        <IsoCylinder x={5.7} y={1.9} z={4.4} r={0.1} h={0.9} color={shade(p.floor, 0.1)} u={U} ink={ink} />
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={chX} cy={chY - 34} r="6" fill="#FFF6EC" opacity="0">
            <animate attributeName="cy" values={`${chY - 34};${chY - 110}`} dur="2s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="cx" values={`${chX};${chX + 26}`} dur="2s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="5;16" dur="2s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.55;0" dur="2s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {/* stamp head slams down each time a letter is underneath */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`0 ${-1.3 * U};0 ${-1.3 * U};0 0;0 0;0 ${-1.3 * U}`}
            keyTimes={`0;${((pressAt * LOOP) % 2) / 2 - 0.08};${((pressAt * LOOP) % 2) / 2};${((pressAt * LOOP) % 2) / 2 + 0.04};1`}
            dur="2s"
            repeatCount="indefinite"
          />
          <IsoCylinder x={6.2} y={2.5} z={1.9} r={0.08} h={1.9} color="#D8D2CC" u={U} ink={ink} />
          <IsoBox x={5.75} y={2.1} z={1.1} w={0.9} d={0.8} h={0.8} color={shade(p.loft, -0.1)} u={U} ink={ink} />
          <IsoWindow face="left" plane={2.9} a={5.85} z={1.25} w={0.7} h={0.5} fill={p.roof} u={U} />
        </g>
        {/* gauge on the right column */}
        <g transform={`translate(${gx} ${gy}) matrix(${-C30}, 0.5, 0, 1, 0, 0)`}>
          <circle r="17" fill={p.letter} stroke={INK} strokeWidth="2" />
          <circle r="13" fill="none" stroke={p.roof} strokeWidth="3" strokeDasharray="10 72" transform="rotate(-20)" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-60;50;-20;60;-60" dur="2s" repeatCount="indefinite" />
            <line x1="0" y1="0" x2="0" y2="-12" stroke="#2A1F2E" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <circle r="2.5" fill="#2A1F2E" />
        </g>
        {/* status light */}
        <circle cx={S([7.4, 2.2, 3.4])[0]} cy={S([7.4, 2.2, 3.4])[1]} r="5" fill={p.glow} filter="url(#so-glow)">
          <animate attributeName="opacity" values="1;0.25;1" dur="1s" repeatCount="indefinite" />
        </circle>

        {/* The moment: once per loop the big stamp lands with a flash and a spray of sparks */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${pressAt - 0.004};${pressAt};${pressAt + 0.06};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          <circle cx={moX} cy={moY} r="70" fill={p.glow} opacity="0.55" filter="url(#so-blur)" />
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <line key={i} x1={moX + Math.cos(a) * 26} y1={moY + Math.sin(a) * 14} x2={moX + Math.cos(a) * 62} y2={moY + Math.sin(a) * 34} stroke={p.glow} strokeWidth="3" strokeLinecap="round" />;
          })}
        </g>

        {/* ── Pigeon loft ── */}
        <IsoBox x={9.4} y={0.4} w={2.4} d={2.8} h={3} color={p.loft} u={U} ink={ink} />
        {/* pigeon holes on the left face with perches */}
        {[9.65, 10.35, 11.05].map((a, i) => (
          <g key={a}>
            <IsoWindow face="left" plane={3.2} a={a} z={1.9} w={0.5} h={0.6} fill="#2A1F2E" u={U} />
            <IsoWindow face="left" plane={3.2} a={a} z={1.9} w={0.5} h={0.6} fill={p.glow} u={U} ink={{ strokeWidth: 0 }}>
              <Flicker dur={LOOP} seed={i + 7} low={0.15} />
            </IsoWindow>
            <polygon points={poly([[a - 0.05, 3.2, 1.85], [a + 0.55, 3.2, 1.85], [a + 0.55, 3.45, 1.85], [a - 0.05, 3.45, 1.85]])} fill={p.wood} stroke={INK} strokeWidth="1" />
          </g>
        ))}
        {/* intake hatch where the belt enters */}
        <IsoWindow face="left" plane={3.2} a={9.4} z={0.75} w={0.01} h={0.01} fill="none" u={U} />
        <IsoWindow face="right" plane={11.8} a={1.0} z={1.6} w={0.6} h={0.9} fill={p.glow} u={U}>
          <Flicker dur={LOOP} seed={12} low={0.6} />
        </IsoWindow>
        <IsoGable x={9.2} y={0.2} z={3} w={2.8} d={3.2} h={1.5} color={p.roof} u={U} ink={ink} />
        {/* roof ridge cap + tile rows */}
        {[0.25, 0.5, 0.75].map((t) => (
          <polyline key={t} points={poly([[9.25, 3.4 - t * 1.6, 3 + t * 1.5], [11.95, 3.4 - t * 1.6, 3 + t * 1.5]])} stroke={shade(p.roof, -0.3)} strokeWidth="1.2" fill="none" />
        ))}
        {/* sign plate on the loft wall */}
        <IsoWindow face="left" plane={3.21} a={9.55} z={2.75} w={2.1} h={0.3} fill={shade(p.floor, -0.3)} u={U} />
        <g transform={`translate(${signAt[0]} ${signAt[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <text x="0" y="0" fontFamily="'Outfit',system-ui,sans-serif" fontWeight="800" fontSize={U * 0.25} letterSpacing={U * 0.035} fill={p.glow} filter="url(#so-glow)">
            {p.sign}
          </text>
        </g>
        {/* pigeon perched on the ridge, bobbing */}
        <g transform={`translate(${S([10.6, 1.8, 4.5])[0]} ${S([10.6, 1.8, 4.5])[1] - 10})`}>
          <animateTransform attributeName="transform" type="translate" values={`${S([10.6, 1.8, 4.5])[0]} ${S([10.6, 1.8, 4.5])[1] - 10};${S([10.6, 1.8, 4.5])[0]} ${S([10.6, 1.8, 4.5])[1] - 14};${S([10.6, 1.8, 4.5])[0]} ${S([10.6, 1.8, 4.5])[1] - 10}`} dur="1s" repeatCount="indefinite" />
          <ellipse cx="0" cy="0" rx="10" ry="7" fill={p.loft} stroke={INK} strokeWidth="1" />
          <circle cx="8" cy="-6" r="5" fill={p.loft} stroke={INK} strokeWidth="1" />
          <circle cx="9.5" cy="-7" r="1.2" fill="#2A1F2E" />
          <path d="M12.5 -6 L17 -5 L12.5 -3.5 Z" fill="#FF8E5E" />
        </g>

        {/* ── Coin stack + price plate (front left): cheap to run ── */}
        <Shadow x={0.6} y={5.8} w={1.4} d={0.9} h={1.2} />
        <IsoBox x={0.6} y={5.8} w={1.4} d={0.9} h={1.1} color={shade(p.floor, 0.2)} u={U} ink={ink} />
        <IsoWindow face="left" plane={6.7} a={0.7} z={0.75} w={1.2} h={0.28} fill={shade(p.floor, -0.35)} u={U} />
        <g transform={`translate(${priceAt[0]} ${priceAt[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <text x="0" y="0" fontFamily="'Fraunces',Georgia,serif" fontWeight="900" fontSize={U * 0.27} letterSpacing={U * 0.015} fill={p.glow}>
            {p.price}
          </text>
        </g>
        {[0, 1, 2, 3].map((i) => (
          <IsoCylinder key={i} x={1.3} y={6.2} z={1.1 + i * 0.12} r={0.3} h={0.12} color={p.glow} u={U} ink={ink} />
        ))}
        {/* a coin drops onto the stack */}
        <g>
          {/* rests on the stack at t = 0 (clean poster), vanishes, then drops back in */}
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -70;0 0;0 0" keyTimes="0;0.4;0.42;0.75;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.3;0.42;0.55;1" dur="2s" repeatCount="indefinite" />
          <IsoCylinder x={1.3} y={6.2} z={1.6} r={0.3} h={0.1} color={p.glow} u={U} ink={ink} />
        </g>

        {/* ── Mailboxes along the front edge ── */}
        {[4.6, 6.4, 8.2, 10.0].map((x, k) => (
          <Mailbox key={x} x={x} y={8.2} p={p} k={k} />
        ))}
        {/* parcel cart + crate details near the press */}
        <IsoBox x={3.6} y={4.4} w={0.8} d={0.7} h={0.6} color={p.wood} u={U} ink={ink} />
        <IsoBox x={3.75} y={4.5} z={0.6} w={0.5} d={0.4} h={0.4} color={shade(p.wood, 0.15)} u={U} ink={ink} />
        <polygon points={quad(3.85, 4.58, 0.3, 0.2, 1.01)} fill={p.letter} stroke={INK} strokeWidth="0.8" />
      </g>

      {/* drifting dust motes in the low sun */}
      {Array.from({ length: 18 }, (_, i) => (
        <circle key={i} cx={rand(i * 2.7) * 1200} cy={400 + rand(i * 4.9) * 450} r={1 + rand(i * 6.1) * 1.8} fill={p.glow} opacity="0.5">
          <animate attributeName="cy" values={`${400 + rand(i * 4.9) * 450};${380 + rand(i * 4.9) * 450};${400 + rand(i * 4.9) * 450}`} dur="8s" begin={`-${(rand(i) * 8).toFixed(2)}s`} repeatCount="indefinite" {...spline} />
        </circle>
      ))}
    </svg>
  );
}
