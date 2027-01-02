// The Inside Job: the product is a computer with room to work in. A clay computer
// the size of a house stands in a courtyard, its screen open as a stage where a crew
// puts up a neighbour's app. People leave with small ones, by the handle.
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, rand, shade, type P3 } from '@/kit';
import { Clay, Handle, INK, Olive, Person, Pip, Plant, S, U, Wall, poly } from './parts';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Inside Job',
  description: 'Landing-page hero: a clay computer the size of a house in a sunny courtyard. A crew builds the van rota inside its screen, the last tile lands and it lights up, while neighbours walk off with small computers by the handle.',
  tags: ['hero', 'isometric', 'landing page', 'small apps', 'courtyard', 'people', 'animated svg'],
};

// Every SMIL duration divides this loop (12, 6, 4, 3, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 12 };

export const schema = z.object({
  app: text('App being built').default('Van Rota'),
  row1: text('Row 1').default('Thu, Theo'),
  row2: text('Row 2 (drops in)').default('Fri, Ana'),
  row3: text('Row 3').default('Sat, Mrs Obi'),
  link: text('Link on the handle').default('pipkin.example/van'),
  tag: text('Tag').default('for the street'),
  clay: color('Big computer').default('#C8553D'),
  glaze: color('Glaze').default('#4F6D58'),
  clay2: color('Small computers').default('#E0A24A'),
  live: color('Screen light').default('#F2A541'),
  skyTop: color('Sky top').default('#9CC3B8'),
  skyBottom: color('Sky bottom').default('#FBE9CF'),
  wall: color('Courtyard wall').default('#FBEBD6'),
  ground: color('Paving').default('#E5CDB2'),
  leaf: color('Leaves').default('#7C9271'),
  bloom: color('Flowers').default('#D9576B'),
  water: color('Water').default('#8FC4BC'),
  lights: toggle('Evening lights').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { app: 'Sunday Lunch', row1: 'Bread, Ana', row2: 'Fish, Theo', row3: 'Pudding, Kofi', link: 'pipkin.example/lunch', tag: 'bring a chair', skyTop: '#8D5A78', skyBottom: '#FFB277', wall: '#F2B894', ground: '#CF9476', leaf: '#6E7A58', bloom: '#E5484D', water: '#D99A8C', clay: '#B8432F', lights: true },
  night: { app: 'Chore Wheel', row1: 'Dishes, Ana', row2: 'Bins, Theo', row3: 'Plants, Nadia', link: 'pipkin.example/chores', tag: 'flat 4', skyTop: '#1B2B27', skyBottom: '#4B6A5C', wall: '#6C8272', ground: '#4C5F53', leaf: '#48634F', bloom: '#C8553D', water: '#3F6F6A', clay: '#C8553D', glaze: '#E5CDB2', clay2: '#D69A45', live: '#FFC067', lights: true },
  'winter-blue': { app: 'Snow Club', row1: 'North, Idris', row2: 'South, Mae', row3: 'Steps, Lena', link: 'pipkin.example/snow', tag: 'for our road', clay: '#2F6F8F', glaze: '#DCE8EE', clay2: '#E4572E', live: '#FFB38A', skyTop: '#A9C6D6', skyBottom: '#F5F1EA', wall: '#F3F6F7', ground: '#CBD8DF', leaf: '#7E9A9A', bloom: '#E4572E', water: '#9CC7DA' },
  lilac: { app: 'Band Night', row1: '8 pm, Jo', row2: '9 pm, Wren', row3: '10 pm, Dev', link: 'pipkin.example/band', tag: 'all welcome', clay: '#8E6BBF', glaze: '#F6D6E4', clay2: '#EF8FA9', live: '#FFD27A', skyTop: '#C9B6E4', skyBottom: '#FFE9E0', wall: '#FBEFF6', ground: '#DCCBE6', leaf: '#86A08A', bloom: '#E0567F', water: '#A9C9DF' },
};

type P = z.infer<typeof schema>;

const LOOP = scene.loop;
const OX = 600, OY = 296;
// The big computer.
const B = { x: 1.5, y: 2.5, z: 0.5, w: 9.5, d: 4, h: 6.4 };
const FRONT = B.y + B.d;
// Stage opening, in px on the front face.
const ST = { x: 0.95 * U, y: 0.72 * U, w: 7.6 * U, h: 4.5 * U, depth: 1.15 * U };
const FLOOR = B.z + B.h - (ST.y + ST.h) / U;
const on = (x: number, y: number): P3 => [B.x + x, FRONT - y, FLOOR]; // a spot on the stage floor
// The moment: the tile goes up, hangs, lands.
const K = { off: 0.33, up: 0.39, hang: 0.465, land: 0.535 };

const pair = (s: string): [string, string] => {
  const i = s.indexOf(',');
  return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()];
};
const quad = (x: number, y: number, w: number, d: number, z = 0) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);

function Bunting({ from, to, sag, n, p, seed }: { from: P3; to: P3; sag: number; n: number; p: P; seed: number }) {
  const [ax, ay] = S(from), [bx, by] = S(to);
  const at = (t: number) => [ax + (bx - ax) * t, ay + (by - ay) * t + sag * 4 * t * (1 - t)];
  const colors = [p.clay, p.live, p.glaze, '#FFF6E8'];
  return (
    <g>
      <path d={`M${ax} ${ay}Q${(ax + bx) / 2} ${(ay + by) / 2 + sag * 2} ${bx} ${by}`} fill="none" stroke="#3B1F14" strokeWidth="1.8" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.5) / n);
        return p.lights && i % 2 ? (
          <g key={i}>
            <circle cx={x} cy={y + 8} r="17" fill="url(#ij-pool)" />
            <circle cx={x} cy={y + 7} r="5" fill={shade(p.live, 0.45)} stroke={INK} strokeWidth="1" />
          </g>
        ) : (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <path d="M-10-1H10L0 22Z" fill={colors[(i + seed) % 4]} stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
              <animateTransform attributeName="transform" type="rotate" values="-9;9;-9" dur="2s" begin={`-${((i * 0.37) % 2).toFixed(2)}s`} repeatCount="indefinite" />
            </path>
          </g>
        );
      })}
    </g>
  );
}

/** Loose-tiled coping along the top of a wall, seen from above. */
function Coping({ plane, p }: { plane: 'x' | 'y'; p: P }) {
  const z = 3.4, n = 21;
  const at = (a: number, o: number, zz: number): P3 => (plane === 'y' ? [a, o, zz] : [o, a, zz]);
  const c = shade(p.clay, 0.18);
  return (
    <g stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
      {Array.from({ length: n * 2 }, (_, i) => {
        const a = i * 0.5;
        const col = shade(c, (rand(i * 3.7 + (plane === 'x' ? 9 : 0)) - 0.5) * 0.24 - (plane === 'x' ? 0.08 : 0));
        return <polygon key={i} points={poly([at(a, -0.3, z + 0.28), at(a + 0.5, -0.3, z + 0.28), at(a + 0.5, 0.28, z), at(a + 0.25, 0.34, z - 0.1), at(a, 0.28, z)])} fill={col} />;
      })}
    </g>
  );
}

function Shutters({ p, w = 62, h = 74, lit }: { p: P; w?: number; h?: number; lit: boolean }) {
  return (
    <g stroke={INK} strokeWidth="1.3">
      <rect x="-5" y="-5" width={w + 10} height={h + 10} fill={shade(p.wall, 0.4)} />
      <rect width={w} height={h} fill={lit ? p.live : '#4A2A1E'} />
      <path d={`M${w / 2} 0V${h}M0 ${h * 0.45}H${w}`} fill="none" stroke={shade(p.wall, 0.4)} strokeWidth="3.5" />
      {[-w * 0.56, w * 1.06].map((x) => (
        <g key={x}>
          <rect x={x} y="-3" width={w * 0.5} height={h + 6} fill={p.glaze} />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${x + 4} ${6 + i * (h / 8)}h${w * 0.5 - 8}`} stroke={shade(p.glaze, -0.3)} strokeWidth="2" />)}
        </g>
      ))}
      <rect x="-9" y={h + 5} width={w + 18} height="7" fill={shade(p.wall, 0.2)} />
    </g>
  );
}

function Fountain({ x, y, p }: { x: number; y: number; p: P }) {
  const stone = shade(p.wall, -0.08);
  const [cx, cy] = S([x, y, 0]);
  const top = cy - 1.55 * U, pool = cy - 0.44 * U;
  return (
    <g>
      <ellipse cx={cx + 24} cy={cy + 2} rx="92" ry="48" fill="#2E1710" opacity="0.2" filter="url(#ij-blur)" />
      <IsoCylinder x={x} y={y} r={1.35} h={0.5} color={stone} u={U} ink={{ stroke: INK, strokeWidth: 1.6 }} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = ((18 + i * 18) * Math.PI) / 180;
        return <rect key={i} x={cx + Math.cos(a) * 1.35 * U * 1.2247 - 5} y={cy - 0.34 * U + Math.sin(a) * 1.35 * U * 0.7071} width="10" height="10" transform={`rotate(45 ${cx + Math.cos(a) * 1.35 * U * 1.2247} ${cy - 0.34 * U + Math.sin(a) * 1.35 * U * 0.7071 + 5})`} fill={i % 2 ? p.clay : p.glaze} stroke={INK} strokeWidth="0.8" />;
      })}
      <ellipse cx={cx} cy={pool - 3} rx="61" ry="35" fill={shade(p.water, -0.18)} stroke={INK} strokeWidth="1.3" />
      <ellipse cx={cx} cy={pool + 2} rx="56" ry="30" fill={p.water} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={cx} cy={pool + 2} rx="20" ry="10" fill="none" stroke="#FFFFFF" strokeWidth="1.8">
          <animate attributeName="rx" values="18;54" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values="9;29" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" dur="3s" begin={`-${i}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      <IsoCylinder x={x} y={y} z={0.4} r={0.2} h={0.9} color={stone} u={U} ink={{ stroke: INK, strokeWidth: 1.3 }} />
      <path d={`M${cx - 34} ${top + 10}Q${cx - 22} ${top + 32} ${cx} ${top + 32}T${cx + 34} ${top + 10}Z`} fill={shade(stone, -0.1)} stroke={INK} strokeWidth="1.4" />
      <ellipse cx={cx} cy={top + 10} rx="34" ry="14" fill={p.water} stroke={INK} strokeWidth="1.4" />
      <g fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeDasharray="9 7" opacity="0.9">
        {[-44, -26, 26, 44].map((dx, i) => (
          <path key={dx} d={`M${cx + dx * 0.7} ${top + 14 + (i % 3 ? 6 : 0)}Q${cx + dx} ${top + 20} ${cx + dx * 1.02} ${pool + 6 - Math.abs(dx) * 0.1}`}>
            <animate attributeName="stroke-dashoffset" values="16;0" dur="0.5s" repeatCount="indefinite" />
          </path>
        ))}
        <path d={`M${cx} ${top + 8}V${top - 14}`} strokeWidth="4">
          <animate attributeName="stroke-dashoffset" values="0;16" dur="0.5s" repeatCount="indefinite" />
        </path>
      </g>
    </g>
  );
}

/** A swift, all wing. */
function Swift({ path, begin, s }: { path: string; begin: number; s: number }) {
  return (
    <g>
      <animateMotion dur={`${LOOP}s`} begin={`-${begin}s`} repeatCount="indefinite" path={path} rotate="auto" />
      <path transform={`scale(${s})`} d="M16 0Q4-3 0-3Q-8-22-22-24Q-12-12-10-2L-22-5L-17 0L-22 5L-10 2Q-12 12-22 24Q-8 22 0 3Q4 3 16 0Z" fill="#3B1F14">
        <animateTransform attributeName="transform" additive="sum" type="scale" values="1 1;1 0.55;1 1;1 1" keyTimes="0;0.2;0.4;1" dur="1s" begin={`-${begin / 9}s`} repeatCount="indefinite" />
      </path>
    </g>
  );
}

const SKIN = ['#F0C3A0', '#8A5639', '#C98A63', '#5E3A28'];

export default function TheInsideJob(p: P) {
  const rows = [pair(p.row1), pair(p.row2), pair(p.row3)];
  const shadowInk = shade(p.ground, -0.72);
  const plaster = p.wall, plasterShade = shade(p.wall, -0.13);
  const screen = '#2E1710';
  const display = FONTS.fraunces, copy = FONTS.outfit;
  const once = { dur: `${LOOP}s`, repeatCount: 'indefinite' } as const;
  const people = {
    ana: { shirt: p.live, trousers: '#4B3A55', skin: SKIN[2], hair: '#3B1F14', hairStyle: 'bun' as const },
    theo: { shirt: '#FFF6E8', trousers: shade(p.glaze, -0.25), skin: SKIN[0], hair: '#F4EBDD' },
    obi: { shirt: p.bloom, trousers: '#3E4A58', skin: SKIN[3], hair: p.live, hairStyle: 'hat' as const },
    kofi: { shirt: shade(p.glaze, 0.2), trousers: '#6B4634', skin: SKIN[1], hair: '#24140E' },
    nadia: { shirt: p.clay2, trousers: shade(p.clay, -0.35), skin: SKIN[0], hair: '#8C3B28', hairStyle: 'long' as const },
  };
  const walk = 'M' + [S([0.7, 4.2, 0]), S([0.5, 7.2, 0]), S([1.6, 11, 0]), S([3.2, 16, 0]), S([4.8, 21.4, 0])].map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join('L');

  const row = ([a, b]: [string, string], i: number, hot: boolean) => (
    <g transform={`translate(0 ${i * 34})`}>
      <rect width="216" height="29" rx="6" fill={hot ? p.live : '#5A3526'} stroke={hot ? shade(p.live, -0.35) : '#1E0E08'} strokeWidth="1.4" />
      <text x="12" y="20.5" fontFamily={copy} fontWeight="600" fontSize="16" fill={hot ? screen : '#E9CDB4'}>{a}</text>
      <text x="204" y="20.5" textAnchor="end" fontFamily={copy} fontWeight="700" fontSize={Math.min(17, 150 / Math.max(6, b.length))} fill={hot ? screen : '#FFF6E8'}>{b}</text>
    </g>
  );

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ij-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="0.62" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="ij-pool">
          <stop offset="0" stopColor={p.live} stopOpacity="0.75" />
          <stop offset="1" stopColor={p.live} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ij-halo">
          <stop offset="0" stopColor="#FFF1D2" stopOpacity="0.6" />
          <stop offset="0.45" stopColor="#FFF1D2" stopOpacity="0.2" />
          <stop offset="1" stopColor="#FFF1D2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ij-front" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#FFF1DC" stopOpacity="0.34" />
          <stop offset="0.45" stopColor="#FFF1DC" stopOpacity="0" />
          <stop offset="1" stopColor="#2E1710" stopOpacity="0.26" />
        </linearGradient>
        <radialGradient id="ij-screen" cx="0.5" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#6B3D24" />
          <stop offset="1" stopColor={screen} />
        </radialGradient>
        <linearGradient id="ij-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.ground} stopOpacity="0" />
          <stop offset="1" stopColor={shade(p.ground, -0.4)} stopOpacity="0.55" />
        </linearGradient>
        <filter id="ij-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="ij-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
        <clipPath id="ij-stage"><rect x={ST.x} y={ST.y} width={ST.w} height={ST.h} rx="30" /></clipPath>
      </defs>

      {/* ── Sky, sun or moon, hill town ── */}
      <rect width="1200" height="900" fill="url(#ij-sky)" />
      {p.lights && Array.from({ length: 46 }, (_, i) => (
        <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 320} r={0.8 + rand(i * 1.3) * 1.5} fill="#FFF6E8">
          <animate attributeName="opacity" values="0.15;0.9;0.15" dur={`${[3, 4, 6][i % 3]}s`} begin={`-${(rand(i * 5.9) * 3).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx="196" cy="140" r="210" fill="url(#ij-halo)" />
      <circle cx="196" cy="140" r="52" fill={p.lights ? '#FFF1D2' : shade(p.live, 0.35)} />
      {[[60, 236, 1], [860, 112, 1.25], [1040, 220, 0.8]].map(([x, y, s], i) => (
        <g key={i} fill="#FFF6E8" opacity={p.lights ? 0.18 : 0.85}>
          <animateTransform attributeName="transform" type="translate" values="0 0;26 0;0 0" dur={`${LOOP}s`} begin={`-${i * 4}s`} repeatCount="indefinite" />
          <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0Q-4-20 20-22Q28-46 56-38Q78-58 100-34Q130-36 132-12Q150-10 148 0Z" />
        </g>
      ))}
      <g>
        <path d="M-10 470V330Q70 262 170 300Q260 250 350 330T560 330V520Z" fill={shade(p.leaf, p.lights ? -0.3 : 0.45)} />
        <path d="M640 480V300Q780 250 900 268Q1010 200 1110 250Q1180 262 1210 300V640Z" fill={shade(p.leaf, p.lights ? -0.3 : 0.45)} />
        {[[46, 300], [78, 292], [108, 300], [136, 288], [1010, 232], [1042, 226], [1074, 236], [1104, 246], [1136, 252]].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y - 24 - (i % 3) * 7} width="30" height="60" fill={shade(p.wall, i % 2 ? -0.04 : 0.3)} />
            <path d={`M${x - 3} ${y - 24 - (i % 3) * 7}l18-12l18 12Z`} fill={shade(p.clay, 0.25)} />
            <rect x={x + 8} y={y - 14 - (i % 3) * 7} width="5" height="8" fill={p.lights ? p.live : '#6B4634'} />
            <rect x={x + 18} y={y - 14 - (i % 3) * 7} width="5" height="8" fill={p.lights ? p.live : '#6B4634'} />
          </g>
        ))}
        {[[214, 332, 1.1], [240, 344, 0.9], [962, 322, 1.1], [986, 332, 0.85], [1176, 380, 1.2]].map(([x, y, s], i) => (
          <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M-11 40Q-17-30 0-84Q17-30 11 40Z" fill={shade(p.leaf, -0.42)} />
        ))}
      </g>
      <Swift path="M-60,210 C160,40 360,260 620,40 S1000,160 1280,20" begin={3.1} s={0.8} />
      <Swift path="M-60,250 C200,110 330,170 560,60 S980,230 1280,90" begin={4.1} s={0.6} />
      <Swift path="M1260,150 C1000,20 820,210 560,70 S180,60 -80,170" begin={8} s={0.7} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Courtyard walls ── */}
        <polygon points={poly([[0, 0, 0], [0, 21, 0], [0, 21, 3.4], [0, 0, 3.4]])} fill={plasterShade} stroke={INK} strokeWidth="1.5" />
        <polygon points={poly([[0, 0, 0], [21, 0, 0], [21, 0, 3.4], [0, 0, 3.4]])} fill={plaster} stroke={INK} strokeWidth="1.5" />
        <polygon points={poly([[0, 0, 0], [0, 21, 0], [0, 21, 0.7], [0, 0, 0.7]])} fill={shade(p.glaze, 0.25)} stroke={INK} strokeWidth="1" />
        <polygon points={poly([[0, 0, 0], [21, 0, 0], [21, 0, 0.7], [0, 0, 0.7]])} fill={shade(p.glaze, 0.36)} stroke={INK} strokeWidth="1" />
        {/* Left wall: an arch to the street and a shuttered window */}
        <Wall at={[0, 10.4, 2.75]} plane="x">
          <path d="M-9 121V34Q-9-9 36-9T81 34V121Z" fill={shade(p.wall, 0.3)} stroke={INK} strokeWidth="1.4" />
          <path d="M0 121V36Q0 0 36 0T72 36V121Z" fill={p.lights ? shade(p.live, -0.3) : shade(p.skyBottom, -0.1)} stroke={INK} strokeWidth="1.4" />
          <path d="M0 121V94Q20 84 40 92T72 88V121Z" fill={shade(p.leaf, -0.12)} />
          <path d="M26 121Q34 100 46 92" stroke={shade(p.ground, 0.2)} strokeWidth="9" fill="none" />
        </Wall>
        <Wall at={[0, 14.5, 2.7]} plane="x"><Shutters p={p} lit={p.lights} w={54} h={62} /></Wall>
        {Array.from({ length: 74 }, (_, i) => {
          const a = 10.4 + rand(i * 2.3) * 2.3, drop = rand(i * 4.9) ** 1.6 * 1.9 * (1 - Math.abs(a - 11.4) * 0.5);
          const [x, y] = S([0.1, a, 3.6 - drop]);
          return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(4 + rand(i * 8.1) * 5).toFixed(1)} fill={i % 3 === 0 ? shade(p.leaf, -0.15) : shade(p.bloom, (rand(i) - 0.35) * 0.4)} stroke={INK} strokeWidth="0.6" />;
        })}
        {/* Right wall: a rail of small computers, hung by the handle */}
        <Wall at={[14.3, 0, 2.95]} plane="y"><Shutters p={p} lit={p.lights} w={50} h={62} /></Wall>
        <polyline points={poly([[9.2, 0.3, 2.75], [13.4, 0.3, 2.75]])} stroke="#3B1F14" strokeWidth="5" strokeLinecap="round" />
        <polyline points={poly([[9.2, 0.02, 2.5], [13.4, 0.02, 2.5]])} stroke={shade(p.wall, -0.4)} strokeWidth="4" opacity="0.5" />
        {[9.9, 11.1, 12.3].map((x, i) => (
          <g key={x}>
            <animateTransform attributeName="transform" type="rotate" values={`-3 ${S([x, 0.3, 2.75]).join(' ')};3 ${S([x, 0.3, 2.75]).join(' ')};-3 ${S([x, 0.3, 2.75]).join(' ')}`} dur="3s" begin={`-${i * 0.8}s`} repeatCount="indefinite" />
            <Pip x={x} y={0.34} z={1.52} s={1.12} color={[p.clay2, p.clay, shade(p.glaze, 0.12)][i]} glaze={i === 0 ? '#FFF6E8' : i === 1 ? p.glaze : p.clay2} live={p.live} app={i} />
          </g>
        ))}
        <Coping plane="x" p={p} />
        <Coping plane="y" p={p} />

        {/* ── Paving ── */}
        <polygon points={quad(0, 0, 34, 34)} fill={p.ground} />
        {Array.from({ length: 180 }, (_, i) => {
          const gx = Math.floor(rand(i * 1.9) * 20), gy = Math.floor(rand(i * 4.3) * 20);
          return <polygon key={i} points={quad(gx * 1.1, gy * 1.1 + (gx % 2) * 0.55, 1.1, 1.1)} fill={shade(p.ground, (rand(i * 7.3) - 0.5) * 0.2)} />;
        })}
        <g stroke={shade(p.ground, -0.2)} strokeWidth="1.1" opacity="0.75">
          {Array.from({ length: 24 }, (_, i) => <polyline key={i} points={poly([[i * 1.1, 0, 0], [i * 1.1, 26, 0]])} fill="none" />)}
          {Array.from({ length: 460 }, (_, i) => {
            const gx = i % 20, gy = Math.floor(i / 20);
            return <polyline key={i} points={poly([[gx * 1.1, gy * 1.1 + (gx % 2) * 0.55, 0], [gx * 1.1 + 1.1, gy * 1.1 + (gx % 2) * 0.55, 0]])} fill="none" />;
          })}
        </g>
        {/* Wall foot and the big cast shadow */}
        <polygon points={poly([[0, 0, 0], [0, 24, 0], [0.9, 24, 0], [0.9, 0.9, 0]])} fill={shadowInk} opacity="0.22" filter="url(#ij-blur)" />
        <polygon points={poly([[1.6, 6.7, 0], [11, 6.7, 0], [15.2, 4.6, 0], [15.2, 0.3, 0], [3, 0.3, 0]])} fill={shadowInk} opacity={p.lights ? 0.42 : 0.3} filter="url(#ij-blur)" />

        {/* ── Neighbours leaving, each with a small one by the handle ── */}
        {[people.nadia, people.obi, people.kofi].map((who, i) => (
          <g key={i}>
            <animateMotion dur={`${LOOP}s`} begin={`-${1.6 + i * 4}s`} repeatCount="indefinite" path={walk} calcMode="linear" />
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur="0.5s" repeatCount="indefinite" />
              <Person {...who} pose="walk" s={1.14} right={{ a: -18, to: 18, dur: 1 }} left={{ a: 10, to: 4, dur: 1 }} held={<g transform="translate(-1 50)"><Pip z={0} s={0.94} color={[p.clay, p.clay2, '#FFF6E8'][i]} glaze={[p.glaze, '#FFF6E8', p.clay][i]} live={p.live} app={i} /></g>} />
            </g>
          </g>
        ))}

        {/* ── The computer ── */}
        {[[2.6, 3.3], [9.9, 3.3], [2.6, 5.8], [9.9, 5.8]].map(([x, y], i) => <IsoCylinder key={i} x={x} y={y} r={0.5} h={0.7} color={shade(p.clay, -0.22)} u={U} ink={{ stroke: INK, strokeWidth: 1.8 }} />)}
        <Clay {...B} r={1.15} color={p.clay} steps={18} sw={2.4}>
          <rect width={B.w * U} height={B.h * U} rx={1.15 * U} fill="url(#ij-front)" />
          <path d={`M44 15H${B.w * U - 120}`} stroke="#FFF6E8" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
          {/* glaze, stopping short of the foot in drips */}
          <path d={`M${ST.x - 20} ${ST.y + 20}Q${ST.x - 20} ${ST.y - 18} ${ST.x + 22} ${ST.y - 18}H${ST.x + ST.w - 22}Q${ST.x + ST.w + 20} ${ST.y - 18} ${ST.x + ST.w + 20} ${ST.y + 22}V${ST.y + ST.h - 6}Q${ST.x + ST.w + 20} ${ST.y + ST.h + 18} ${ST.x + ST.w - 20} ${ST.y + ST.h + 17}H${ST.x + 250}q-7 0-8 9t-9 9t-9-9t-8-9H${ST.x + 20}Q${ST.x - 20} ${ST.y + ST.h + 17} ${ST.x - 20} ${ST.y + ST.h - 16}Z`} fill={p.glaze} stroke={shade(p.glaze, -0.45)} strokeWidth="1.6" />
          <path d={`M${ST.x - 12} ${ST.y + 90}V${ST.y + 16}Q${ST.x - 10} ${ST.y - 11} ${ST.x + 20} ${ST.y - 11}H${ST.x + 190}`} fill="none" stroke={shade(p.glaze, 0.5)} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          {/* stamped band */}
          <g fill="none" stroke={shade(p.clay, -0.42)} strokeWidth="3">
            {Array.from({ length: 11 }, (_, i) => i % 2
              ? <path key={i} d={`M${44 + i * 33} ${B.h * U - 15}l8-15l8 15Z`} fill={shade(p.clay, -0.42)} strokeLinejoin="round" />
              : <circle key={i} cx={52 + i * 33} cy={B.h * U - 22} r="7.5" />)}
          </g>
          {/* ── The stage ── */}
          <g clipPath="url(#ij-stage)">
            <rect x={ST.x} y={ST.y} width={ST.w} height={ST.h} fill={screen} />
            <path d={`M${ST.x} ${ST.y}V${ST.y + ST.h}L${ST.x + ST.depth} ${ST.y + ST.h - ST.depth}V${ST.y - ST.depth}Z`} fill="#4A2A1E" />
            <path d={`M${ST.x} ${ST.y + ST.h}H${ST.x + ST.w}L${ST.x + ST.w + ST.depth} ${ST.y + ST.h - ST.depth}H${ST.x + ST.depth}Z`} fill="#B98259" />
            {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${ST.x + i * 28} ${ST.y + ST.h}l${ST.depth} ${-ST.depth}`} stroke="#8A5A3A" strokeWidth="1.5" />)}
            <rect x={ST.x + ST.depth} y={ST.y - 10} width={ST.w} height={ST.h - ST.depth + 10} fill="url(#ij-screen)" />
            <rect x={ST.x + ST.depth} y={ST.y + ST.h - ST.depth - 5} width={ST.w} height="5" fill="#1E0E08" />
            <g transform={`translate(${ST.x + ST.depth + 16} ${ST.y})`}>
              <text x="2" y="35" fontFamily={display} fontWeight="900" fontSize={Math.min(29, 300 / p.app.length)} letterSpacing="-0.5" fill={p.live}>{p.app}</text>
              <rect x="-2" y="78" width="220" height="33" rx="8" fill="none" stroke="#FFF6E8" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="5 5" />
              <g transform="translate(0 46)">
                {row(rows[0], 0, false)}
                {row(rows[2], 2, false)}
                <g>
                  <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -132;0 -132;0 2;0 0;0 0" keyTimes={`0;${K.off};${K.up};${K.hang};${K.land};${K.land + 0.012};1`} {...once} />
                  <g stroke="#E9CDB4" strokeWidth="2.2" opacity="0">
                    <path d="M26 35V-170M190 35V-170" />
                    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${K.off - 0.02};${K.off - 0.01};${K.land + 0.02};${K.land + 0.03};1`} {...once} />
                  </g>
                  {row(rows[1], 1, true)}
                </g>
              </g>
            </g>
            {/* lights down while the tile is out, and the flash when it lands */}
            <rect x={ST.x} y={ST.y} width={ST.w} height={ST.h} fill="#1A0B06" opacity="0">
              <animate attributeName="opacity" values="0;0;0.5;0.5;0;0" keyTimes={`0;${K.off - 0.01};${K.off + 0.02};${K.land};${K.land + 0.008};1`} {...once} />
            </rect>
            <rect x={ST.x} y={ST.y} width={ST.w} height={ST.h} fill={shade(p.live, 0.3)} opacity="0">
              <animate attributeName="opacity" values="0;0;0.85;0;0" keyTimes={`0;${K.land};${K.land + 0.008};${K.land + 0.06};1`} {...once} />
            </rect>
          </g>
          <rect x={ST.x} y={ST.y} width={ST.w} height={ST.h} rx="30" fill="none" stroke="#1E0E08" strokeWidth="3" />
        </Clay>
        {/* screen light on the paving */}
        <polygon points={poly([[2.6, 6.6, 0], [10, 6.6, 0], [11.4, 9.6, 0], [2.2, 9.6, 0]])} fill={shade(p.live, 0.25)} style={{ mixBlendMode: 'soft-light' }} opacity={p.lights ? 0.9 : 0.4} filter="url(#ij-soft)">
          <animate attributeName="opacity" values={p.lights ? '0.9;0.9;0.2;0.2;1;0.9;0.9' : '0.4;0.4;0.05;0.05;1;0.4;0.4'} keyTimes={`0;${K.off - 0.01};${K.off + 0.02};${K.land};${K.land + 0.01};${K.land + 0.08};1`} {...once} />
        </polygon>

        {/* ── On the roof: the handle, its tag, someone glazing ── */}
        {[4.15, 8.35].map((x) => <Clay key={x} x={x - 0.55} y={4.05} z={6.86} w={1.1} d={0.9} h={0.5} r={0.22} color={p.glaze} steps={6} />)}
        <Handle cx={6.25} y={4.5} z={7.3} half={2.1} rise={3.1} width={31} color={p.clay}>
          {(d) => (
            <g>
              <path id="ij-link" d={d} />
              <text fontFamily={copy} fontWeight="800" fontSize={Math.min(19, 330 / p.link.length)} fill="#FFF6E8" textAnchor="middle" dy="6" stroke="none" letterSpacing="0.4"><textPath href="#ij-link" startOffset="45%">{p.link}</textPath></text>
            </g>
          )}
        </Handle>
        <g transform={`translate(${S([8.35, 4.5, 8.9]).join(' ')})`}>
          <path d="M-2-4C16-10 26 4 30 12" fill="none" stroke="#3B1F14" strokeWidth="2.4" />
          <g transform="translate(29 10)">
            <g>
              <animateTransform attributeName="transform" type="rotate" values="13;21;13" dur="3s" repeatCount="indefinite" />
              <path d="M-8 0L8-17H142V17H8Z" fill="#FFF6E8" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="7" cy="0" r="4" fill="#3B1F14" />
              <text x="20" y="8.500" fontFamily={FONTS.caveat} fontWeight="700" fontSize={Math.min(26, 290 / p.tag.length)} fill="#3B1F14">{p.tag}</text>
            </g>
          </g>
        </g>
        <IsoCylinder x={3.15} y={5.7} z={6.9} r={0.17} h={0.3} color={p.glaze} u={U} ink={{ stroke: INK }} />
        <Person at={[2.55, 5.3, 6.9]} {...people.obi} hair={shade(p.ground, 0.3)} shirt={shade(p.bloom, 0.1)} flip right={{ a: -20 }} left={{ a: 128, to: 88, dur: 2 }} held={<path d="M0 18V34M-7 34H7V40H-7Z" stroke={p.glaze} strokeWidth="3" fill={p.glaze} />} />
        {/* Asleep up there */}
        <g transform={`translate(${S([10, 3.6, 6.86]).join(' ')})`}>
          <ellipse cx="2" cy="1" rx="25" ry="9" fill="#2E1710" opacity="0.25" />
          <path d="M-22 0Q-26-18-6-19Q20-22 22-6Q24 2 10 3H-14Q-20 4-22 0Z" fill="#FFF6E8" stroke={INK} strokeWidth="1.3">
            <animateTransform attributeName="transform" type="scale" values="1 1;1 1.07;1 1" dur="4s" repeatCount="indefinite" />
          </path>
          <path d="M-26-6L-25-17L-18-13L-11-17L-9-6Q-10 2-18 2T-26-6Z" fill="#E8B27C" stroke={INK} strokeWidth="1.2" />
          <path d="M-22-5q2 2 4 0M-16-5q2 2 4 0M20-4Q34 2 18 6H4" fill="none" stroke="#3B1F14" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* ── Crew on the stage ── */}
        <g>
          {/* ladder against the back wall, off the end of the rows */}
          <g stroke={INK} strokeLinecap="round">
            {[0, 1].map((k) => <polyline key={k} points={poly([[8.95 + k * 0.5, 5.9, FLOOR], [8.95 + k * 0.5, 5.4, FLOOR + 3.1]])} stroke="#D9A873" strokeWidth="5" />)}
            {[0.3, 0.75, 1.2, 1.65, 2.1, 2.55].map((t) => <polyline key={t} points={poly([[8.95, 5.9 - t * 0.16, FLOOR + t], [9.45, 5.9 - t * 0.16, FLOOR + t]])} stroke="#B98259" strokeWidth="4" />)}
          </g>
          <Person at={[9.2, 5.8, FLOOR + 1.2]} {...people.ana} left={{ a: 112, values: '112;112;150;150;100;112;112', keyTimes: `0;${K.off};${K.up};${K.hang};${K.land};${K.land + 0.05};1`, dur: LOOP }} right={{ a: -30 }} />
          <Person at={on(1.25, 0.55)} {...people.theo} flip left={{ a: 120, values: '30;30;150;165;150;165;30;30', keyTimes: `0;${K.land};${K.land + 0.02};${K.land + 0.05};${K.land + 0.08};${K.land + 0.11};${K.land + 0.15};1`, dur: LOOP }} right={{ a: -24 }} held={<rect x="-7" y="14" width="13" height="16" rx="2" fill="#FFF6E8" stroke={INK} />} />
          {/* paint, and a seat on the edge of the work */}
          {[0, 1].map((i) => <IsoCylinder key={i} x={B.x + 6.1 + i * 0.5} y={FRONT - 0.3} z={FLOOR} r={0.16} h={0.28} color={[p.live, p.bloom][i]} u={U} ink={{ stroke: INK }} />)}
          <g transform={`translate(0 ${0.56 * U})`}><Person at={[B.x + 5, FRONT + 0.05, FLOOR]} {...people.nadia} pose="sit" left={{ a: 42, to: 60, dur: 2 }} right={{ a: -12 }} held={<path d="M-4 18h9v8h-9Z" fill="#FFF6E8" stroke={INK} />} /></g>
        </g>

        {/* ── Steps up to the stage ── */}
        {[3, 2, 1, 0].map((i) => <IsoBox key={i} x={2.7} y={FRONT + 0.02 + (3 - i) * 0.44} z={0} w={1.5} d={0.44} h={FLOOR * ((i + 1) / 4) - 0.1} color="#D9A873" u={U} ink={{ stroke: INK, strokeWidth: 1.4 }} />)}

        {/* ── Crate of new ones, straight from the kiln ── */}
        <ellipse cx={S([8.3, 8.2, 0])[0]} cy={S([8.3, 8.2, 0])[1]} rx="96" ry="42" fill={shadowInk} opacity="0.26" filter="url(#ij-blur)" />
        <IsoBox x={7.3} y={7.7} w={2.3} d={1} h={0.5} color="#C98F5E" u={U} ink={{ stroke: INK, strokeWidth: 1.4 }} />
        <polyline points={poly([[7.3, 8.7, 0.25], [9.6, 8.7, 0.25], [9.6, 7.7, 0.25]])} stroke="#8A5A3A" strokeWidth="2" fill="none" />
        {[7.8, 8.5, 9.2].map((x, i) => <Pip key={x} x={x - 0.03} y={8.2} z={0.5} s={0.82} color={[p.clay2, p.clay, p.clay2][i]} glaze={['#FFF6E8', p.glaze, '#FFF6E8'][i]} live={p.live} app={(i + 1) % 3} />)}
        <Person at={[10.5, 8.1, 0]} {...people.kofi} s={1.14} left={{ a: 62, to: 78, dur: 3 }} right={{ a: -10 }} />

        {/* ── Right: olive tree, a table for two ── */}
        <ellipse cx={S([16.7, 4.1, 0])[0]} cy={S([16.7, 4.1, 0])[1]} rx="110" ry="44" fill={shadowInk} opacity="0.26" filter="url(#ij-blur)" />
        <polygon points={quad(14.9, 3.6, 1.8, 1.8, 0.01)} fill="#7A5138" stroke={INK} strokeWidth="1.4" />
        <Olive x={15.8} y={4.5} leaf={p.leaf} s={1.04} />
        <Plant x={12.5} y={4.8} r={0.3} pot={p.clay2} leaf={p.leaf} bloom={p.bloom} seed={3} />
        <ellipse cx={S([14, 8.3, 0])[0]} cy={S([14, 8.3, 0])[1]} rx="96" ry="40" fill={shadowInk} opacity="0.24" filter="url(#ij-blur)" />
        <IsoCylinder x={12.65} y={7.9} r={0.34} h={0.5} color={p.glaze} u={U} ink={{ stroke: INK }} />
        <g transform="translate(0 6)"><Person at={[12.65, 7.9, 0.5]} {...people.theo} shirt={shade(p.clay, 0.25)} pose="sit" flip s={1.1} left={{ a: 74, to: 62, dur: 1 }} right={{ a: 40 }} /></g>
        <IsoCylinder x={13.7} y={8.2} r={0.1} h={0.85} color="#6B4634" u={U} ink={{ stroke: INK }} />
        <IsoCylinder x={13.7} y={8.2} z={0.85} r={0.72} h={0.1} color="#FFF6E8" u={U} ink={{ stroke: INK, strokeWidth: 1.4 }} />
        <Pip x={13.7} y={8.1} z={0.95} s={0.96} color={p.clay} glaze={p.glaze} live={p.live} app={1} />
        <IsoCylinder x={14.1} y={8.6} z={0.95} r={0.08} h={0.14} color={p.bloom} u={U} ink={{ stroke: INK }} />
        <IsoCylinder x={14.9} y={8.3} r={0.34} h={0.5} color={p.glaze} u={U} ink={{ stroke: INK }} />
        <g transform="translate(0 6)"><Person at={[14.9, 8.3, 0.5]} {...people.ana} shirt={p.clay2} pose="sit" s={1.1} left={{ a: 70 }} right={{ a: -150, to: -128, dur: 1 }} /></g>

        {/* ── Front left: the fountain ── */}
        <Fountain x={6.4} y={12.2} p={p} />
        <Plant x={4.35} y={13.1} r={0.26} pot={p.clay} leaf={p.leaf} seed={5} />
        {/* foreground greenery holds the corners */}
        <Plant x={11.2} y={14.6} r={0.3} pot={p.clay2} leaf={shade(p.leaf, 0.1)} seed={2} tall={1.3} />
        <Plant x={10.1} y={15.3} r={0.48} pot={p.clay} leaf={p.leaf} bloom={p.bloom} seed={8} />
        <Plant x={17.7} y={6.9} r={0.5} pot={p.glaze} leaf={p.leaf} seed={6} tall={1.1} />
        <Plant x={17.3} y={8.4} r={0.36} pot={p.clay} leaf={p.leaf} bloom={p.bloom} seed={9} />

        <Bunting from={[1.8, 6.3, 6.5]} to={[0, 14.8, 3.7]} sag={30} n={11} p={p} seed={0} />
        <Bunting from={[10.9, 2.7, 6.1]} to={[17, 0, 3.7]} sag={22} n={9} p={p} seed={2} />
      </g>
      <rect y="640" width="1200" height="260" fill="url(#ij-near)" />
    </svg>
  );
}
