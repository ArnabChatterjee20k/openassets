import type { ReactNode } from 'react';
import { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Night Room',
  description:
    'Landing-page hero: a cutaway of an all-night launderette. Drums turn, displays tick, bubbles drift, a customer reads and a cat sleeps on the warm machine, until a dryer pops open and throws out a single sock. Loops seamlessly.',
  tags: ['hero', 'isometric', 'launderette', 'laundry', 'night', 'shop', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Wall sign').default('LATE LOAD'),
  blade: text('Street sign (4 letters)').default('OPEN'),
  skyTop: color('Sky top').default('#1B1238'),
  skyBottom: color('Sky bottom').default('#6C56D9'),
  wall: color('Walls').default('#CDC0EE'),
  tile: color('Wall tiles').default('#F1ECFC'),
  floorA: color('Floor light').default('#F3EEFF'),
  floorB: color('Floor dark').default('#A795E6'),
  washer: color('Washers').default('#F7F4FF'),
  dryer: color('Dryers').default('#5E4AE3'),
  accent: color('Accent').default('#F49CBB'),
  pop: color('Displays and odd sock').default('#2EC4B6'),
  neon: color('Neon').default('#FF7FB0'),
  wood: color('Table and bench').default('#E9A9A0'),
  ink: color('Outline').default('#231942'),
  cat: toggle('Cat').default(true),
  customer: toggle('Customer').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  daybreak: { skyTop: '#DCD2F4', skyBottom: '#FBE3EA', wall: '#BFB0EA', tile: '#FBF9FF', neon: '#FF5C98' },
  'citrus-noon': { sign: 'SUDS & CO', skyTop: '#FFE9A8', skyBottom: '#FFF8E1', wall: '#FFC861', tile: '#FFF9E6', floorA: '#FFFDF3', floorB: '#F5A04A', washer: '#FFFFFF', dryer: '#2B9E4B', accent: '#FF5F93', pop: '#1FA84A', neon: '#FF3D7F', wood: '#D98A4B', ink: '#2B2410' },
  'cherry-diner': { sign: 'SPIN CITY', skyTop: '#22070D', skyBottom: '#8C1B31', wall: '#F2C3AE', tile: '#FFF3EA', floorA: '#FFF6EF', floorB: '#D43A4F', washer: '#FFF9F4', dryer: '#C2183A', accent: '#F7B32B', pop: '#2C9C90', neon: '#FF4D6A', wood: '#8F4A3A', ink: '#33090F' },
  'deep-sea': { skyTop: '#021B26', skyBottom: '#0F5A72', wall: '#5FAFBE', tile: '#D9F3EF', floorA: '#E6FFFA', floorB: '#3A8FA3', washer: '#F2FFFC', dryer: '#0E4A5E', accent: '#FF8E70', pop: '#1FC9A4', neon: '#2EF2C4', wood: '#D9A273', ink: '#04222E' },
};

type P = z.infer<typeof schema>;

const U = 48;
const LOOP = scene.loop;
const OX = 590;
const OY = 338;
const C30 = Math.cos(Math.PI / 6);
const R = 10; // room size
const WH = 5.1; // wall height
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const ground = (x: number, y: number, w: number, d: number, zz = 0.01) => poly([[x, y, zz], [x + w, y, zz], [x + w, y + d, zz], [x, y + d, zz]]);

/** Flat drawing on a wall-like plane. Local x runs to screen right, y is down, origin at `at`. */
function Plane({ at, face, children }: { at: P3; face: 'x' | 'y'; children: ReactNode }) {
  const [a, b] = S(at);
  return <g transform={`translate(${a.toFixed(2)} ${b.toFixed(2)}) matrix(${C30} ${face === 'x' ? -0.5 : 0.5} 0 1 0 0)`}>{children}</g>;
}

/** Laundry turning behind glass; `r` is the glass radius. */
function Tumble({ r, dur, phase, p, id, fast }: { r: number; dur: number; phase: number; p: P; id: string; fast?: boolean }) {
  const cols = [p.accent, '#FFF4DE', p.pop, p.neon, p.dryer];
  return (
    <g>
      <clipPath id={id}><circle r={r} /></clipPath>
      <circle r={r} fill={shade(p.ink, -0.15)} />
      <g clipPath={`url(#${id})`}>
        <g>
          <animateTransform attributeName="transform" type="rotate" values={`${phase};${phase + 360}`} dur={`${dur}s`} repeatCount="indefinite" />
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={Math.cos((i / 9) * 6.283) * r * 0.86} cy={Math.sin((i / 9) * 6.283) * r * 0.86} r={r * 0.05} fill={shade(p.ink, 0.35)} />)}
          {fast
            ? [0.78, 0.56].map((k, i) => <circle key={k} r={r * k} fill="none" stroke={cols[i]} strokeWidth={r * 0.2} strokeDasharray={`${r * 1.3} ${r * 0.7} ${r * 0.5} ${r * 0.5}`} strokeLinecap="round" />)
            : [0, 1, 2, 3].map((i) => {
                const a = i * 1.15;
                return <path key={i} transform={`translate(${Math.cos(a) * r * 0.5} ${Math.sin(a) * r * 0.5}) rotate(${i * 80}) scale(${r / 34})`} d="M-14,-9 Q-4,-15 6,-10 Q16,-12 15,0 Q18,11 5,11 Q-6,15 -14,8 Q-19,0 -14,-9 Z" fill={cols[(i + Math.round(phase / 60)) % 5]} stroke={p.ink} strokeWidth={2} />;
              })}
        </g>
      </g>
      <path d={`M${-r * 0.72},${-r * 0.2} A${r * 0.75},${r * 0.75} 0 0 1 ${-r * 0.2},${-r * 0.72}`} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.11} strokeLinecap="round" opacity={0.85} />
    </g>
  );
}

const WW = 1.72; // washer width along the wall
const WD = 1.55;
const WHT = 2.15;

function WasherUnit({ y, i, p, minutes }: { y: number; i: number; p: P; minutes: string[] }) {
  const w = WW * U, h = WHT * U;
  const ink = { stroke: p.ink, strokeWidth: 1.8 };
  return (
    <g>
      <IsoBox x={0} y={y} w={WD} d={WW} h={WHT} color={p.washer} u={U} ink={ink} />
      <Plane at={[WD, y + WW, 0]} face="x">
        <rect x={0} y={-7} width={w} height={7} fill={shade(p.washer, -0.35)} />
        <rect x={6} y={-h + 7} width={w - 12} height={21} rx={5} fill={p.dryer} stroke={p.ink} strokeWidth={1.6} />
        <rect x={11} y={-h + 11.5} width={17} height={12} rx={2.5} fill={p.washer} />
        <rect x={32} y={-h + 11} width={25} height={13} rx={2.5} fill="#130B28" />
        {minutes.map((m, k) => (
          <text key={k} x={44.5} y={-h + 22} textAnchor="middle" fontFamily={FONTS.vt323} fontSize={14.5} fill={p.pop} opacity={k ? 0 : 1}>
            {m}
            {minutes.length > 1 && <animate attributeName="opacity" values={k ? '0;1;0' : '1;0;1'} keyTimes="0;0.5;1" calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />}
          </text>
        ))}
        <circle cx={67} cy={-h + 17.5} r={5.5} fill={p.accent} stroke={p.ink} strokeWidth={1.4} />
        <g transform={`translate(${w / 2} ${-h * 0.41})`}>
          <circle r={33} fill={shade(p.wall, 0.45)} stroke={p.ink} strokeWidth={2} />
          <circle r={29} fill="none" stroke={shade(p.wall, -0.12)} strokeWidth={2} />
          <Tumble r={24} dur={[2, 3, 1, 2][i % 4]} phase={i * 70} p={p} id={`nr-w${i}`} fast={i % 4 === 2} />
          <rect x={26} y={-7} width={9} height={14} rx={3.5} fill={p.accent} stroke={p.ink} strokeWidth={1.6} />
        </g>
      </Plane>
    </g>
  );
}

function DryerUnit({ x, zz, i, p, hero }: { x: number; zz: number; i: number; p: P; hero?: boolean }) {
  const w = 1.7 * U, h = 2.02 * U;
  const ink = { stroke: p.ink, strokeWidth: 1.8 };
  const kt = '0;0.5;0.535;0.56;0.8;0.86;1';
  return (
    <g>
      <IsoBox x={x} y={0} z={zz} w={1.7} d={1.4} h={2.02} color={p.dryer} u={U} ink={ink} />
      <Plane at={[x, 1.4, zz]} face="y">
        <rect x={3} y={-h + 3} width={w - 6} height={h - 6} rx={6} fill={shade(p.dryer, 0.13)} stroke={p.ink} strokeWidth={1.2} />
        <rect x={8} y={-h + 8} width={w - 16} height={13} rx={3.5} fill={shade(p.dryer, -0.4)} />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={16 + k * 9} cy={-h + 14.5} r={2.6} fill={[p.pop, p.accent, '#FFF4DE'][k]}>
            <Flicker dur={3} seed={i * 5 + k} low={0.25} />
          </circle>
        ))}
        <g transform={`translate(${w / 2} ${-h * 0.42})`}>
          <circle r={35} fill={shade(p.dryer, -0.3)} stroke={p.ink} strokeWidth={2} />
          <Tumble r={27} dur={[3, 2, 3, 2, 3, 2][i]} phase={i * 50 + 20} p={p} id={`nr-d${i}`} />
          {hero && (
            <circle r={27} fill="#FFF2C9" opacity={0}>
              <animate attributeName="opacity" values="0;0;0.95;0.8;0.8;0;0" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
            </circle>
          )}
          {/* Door: a ring on a left hinge. The hero dryer's swings open at the moment. */}
          <g transform="translate(-34 0)">
            <g>
              {hero && <animateTransform attributeName="transform" type="scale" values="1 1;1 1;-0.62 1;-0.5 1;-0.5 1;1 1;1 1" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />}
              <circle cx={34} r={30.5} fill="none" stroke={p.ink} strokeWidth={10.5} />
              <circle cx={34} r={30.5} fill="none" stroke={p.washer} strokeWidth={6.8} />
              <rect x={60} y={-6} width={8} height={12} rx={3} fill={p.accent} stroke={p.ink} strokeWidth={1.5} />
            </g>
          </g>
        </g>
      </Plane>
    </g>
  );
}

/** Folded towels, stacked. */
function Stack({ x, y, zz, cols, p }: { x: number; y: number; zz: number; cols: string[]; p: P }) {
  return (
    <g>
      {cols.map((c, i) => (
        <g key={i}>
          <IsoBox x={x} y={y} z={zz + i * 0.2} w={0.8} d={0.62} h={0.2} color={c} u={U} ink={{ stroke: p.ink, strokeWidth: 1.5 }} />
          <polyline points={poly([[x, y + 0.62, zz + i * 0.2 + 0.1], [x + 0.8, y + 0.62, zz + i * 0.2 + 0.1]])} stroke={p.ink} strokeWidth={1} opacity={0.6} fill="none" />
        </g>
      ))}
    </g>
  );
}

function Bottle({ x, y, zz, c, p, s = 1 }: { x: number; y: number; zz: number; c: string; p: P; s?: number }) {
  const [a, b] = S([x, y, zz]);
  return (
    <g transform={`translate(${a} ${b}) scale(${s})`} stroke={p.ink} strokeWidth={1.6} strokeLinejoin="round">
      <path d="M-9,0 L-9,-16 Q-9,-23 -4,-24 L4,-24 Q9,-23 9,-16 L9,0 Q0,5 -9,0 Z" fill={c} />
      <rect x={-5} y={-32} width={10} height={8} rx={2} fill={shade(c, -0.35)} />
      <rect x={-5} y={-15} width={10} height={9} rx={2} fill="#FFFFFF" strokeWidth={1.1} />
    </g>
  );
}

const sockPath = 'M-7,-15 L6,-15 L6,-1 Q7,3 13,5 Q19,8 17,13 Q15,17 7,16 L-3,15 Q-9,13 -8,5 Z';

export default function TheNightRoom(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 1.8 };
  const night = parseInt(p.skyTop.slice(1, 3), 16) * 0.3 + parseInt(p.skyTop.slice(3, 5), 16) * 0.6 < 110;
  const t = (vals: string, kt: string, attr = 'opacity', dur = LOOP) => <animate attributeName={attr} values={vals} keyTimes={kt} dur={`${dur}s`} repeatCount="indefinite" />;
  const hero = S([4.55, 1.4, 2.9]); // the dryer that pops
  const land = S([5.2, 6.9, 0.9]); // the trolley
  const seat = S([7.9, 7.9, 0.95]);
  const catAt = S([0.8, 8.0, WHT]);
  const soap = S([1.2, 4.6, WHT]);
  const letters = [...p.sign].length;
  const signW = 5.6 * U;
  const moon = night ? '#FFF1DA' : '#FFFFFF';

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="nr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="nr-halo">
          <stop offset="0" stopColor={moon} stopOpacity="0.6" />
          <stop offset="1" stopColor={moon} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nr-neon">
          <stop offset="0" stopColor={p.neon} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.neon} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nr-spill">
          <stop offset="0" stopColor={p.tile} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.tile} stopOpacity="0" />
        </radialGradient>
        <filter id="nr-glow" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="3.4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="nr-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>

      {/* ── Street at night ── */}
      <rect width="1200" height="900" fill="url(#nr-sky)" />
      {night && Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 420} r={0.8 + rand(i * 1.3) * 1.5} fill="#FFFFFF">
          <animate attributeName="opacity" values="0.2;1;0.2" dur={`${[2, 3, 6][i % 3]}s`} begin={`-${(rand(i * 5.9) * 6).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx="1030" cy="130" r="150" fill="url(#nr-halo)" />
      <circle cx="1030" cy="130" r="46" fill={moon} />
      <circle cx="1014" cy="118" r="8" fill={shade(moon, -0.1)} /><circle cx="1044" cy="146" r="6" fill={shade(moon, -0.1)} />
      {/* Rooftops, with the odd window still lit */}
      {Array.from({ length: 15 }, (_, i) => {
        const w = 74 + rand(i * 4.4) * 34, x = i * 84 - 24, h = 150 + rand(i * 9.2) * 190;
        const c = night ? shade(p.skyBottom, i % 2 ? -0.42 : -0.5) : shade(p.skyBottom, i % 2 ? -0.06 : -0.1);
        return (
          <g key={i}>
            <rect x={x} y={760 - h} width={w + 12} height={h + 140} fill={c} />
            {i % 2 === 0 && <path d={`M${x + 14},${761 - h} v-20 h16 v20`} fill={c} />}
            {[0, 1, 2, 3, 4, 5].map((k) => rand(i * 11 + k * 3.7) > 0.58 && (
              <rect key={k} x={x + 14 + (k % 2) * 28} y={782 - h + Math.floor(k / 2) * 40} width={13} height={18} fill={night ? '#FFE0A3' : '#FFFFFF'} opacity={night ? 0.8 : 0.6}>
                {k % 3 === 0 && night && <Flicker dur={6} seed={i + k} low={0.15} />}
              </rect>
            ))}
          </g>
        );
      })}
      <ellipse cx="600" cy="800" rx="560" ry="110" fill="url(#nr-spill)">
        <animate attributeName="opacity" values="0.8;1;0.8" dur="3s" repeatCount="indefinite" />
      </ellipse>

      <g transform={`translate(${OX} ${OY})`}>
        <polygon points={ground(0.8, 0.8, R + 0.6, R + 0.6, -0.9)} fill={p.ink} opacity={0.4} filter="url(#nr-blur)" />
        {/* ── Floor slab ── */}
        <IsoBox x={-0.3} y={-0.3} z={-0.55} w={R + 0.3} d={R + 0.3} h={0.53} color={shade(p.floorB, -0.2)} u={U} ink={ink} />
        <polygon points={ground(0, 0, R, R)} fill={p.floorA} />
        {Array.from({ length: R * R }, (_, i) => ((i % R) + Math.floor(i / R)) % 2 ? <polygon key={i} points={ground(i % R, Math.floor(i / R), 1, 1)} fill={p.floorB} /> : null)}

        {/* ── Walls ── */}
        <polygon points={poly([[0, 0, 0], [0, R, 0], [0, R, WH], [0, 0, WH]])} fill={p.wall} {...ink} strokeLinejoin="round" />
        <polygon points={poly([[0, 0, 0], [R, 0, 0], [R, 0, WH], [0, 0, WH]])} fill={shade(p.wall, -0.14)} {...ink} strokeLinejoin="round" />
        {/* tiled dado */}
        <polygon points={poly([[0, 0, 0], [0, R, 0], [0, R, 2.9], [0, 0, 2.9]])} fill={p.tile} />
        <polygon points={poly([[0, 0, 0], [R, 0, 0], [R, 0, 2.9], [0, 0, 2.9]])} fill={shade(p.tile, -0.1)} />
        <g stroke={shade(p.wall, -0.02)} strokeWidth={1.1} fill="none">
          {Array.from({ length: 20 }, (_, i) => <g key={i}><polyline points={poly([[0, i / 2, 0], [0, i / 2, 2.9]])} /><polyline points={poly([[i / 2, 0, 0], [i / 2, 0, 2.9]])} /></g>)}
          {Array.from({ length: 6 }, (_, i) => <polyline key={i} points={poly([[0, R, i / 2], [0, 0, i / 2], [R, 0, i / 2]])} />)}
        </g>
        <polyline points={poly([[0, R, 2.95], [0, 0, 2.95], [R, 0, 2.95]])} stroke={p.dryer} strokeWidth={7} fill="none" strokeLinejoin="round" />
        {/* wall thickness on top and at the cut ends */}
        <polygon points={poly([[-0.3, -0.3, WH], [R, -0.3, WH], [R, 0, WH], [0, 0, WH], [0, R, WH], [-0.3, R, WH]])} fill={shade(p.wall, 0.35)} {...ink} strokeLinejoin="round" />
        <polygon points={poly([[-0.3, R, -0.02], [0, R, -0.02], [0, R, WH], [-0.3, R, WH]])} fill={shade(p.wall, -0.32)} {...ink} />
        <polygon points={poly([[R, -0.3, -0.02], [R, 0, -0.02], [R, 0, WH], [R, -0.3, WH]])} fill={shade(p.wall, -0.24)} {...ink} />

        {/* ── Neon wall sign ── */}
        <Plane at={[0, 7.9, 3.35]} face="x">
          <ellipse cx={signW / 2} cy={-30} rx={signW * 0.62} ry={92} fill="url(#nr-neon)">
            {t('1;0.75;1;0.4;1;1', '0;0.3;0.6;0.63;0.66;1')}
          </ellipse>
          <rect x={0} y={-62} width={signW} height={62} rx={12} fill={shade(p.ink, -0.1)} stroke={p.ink} strokeWidth={2} />
          <rect x={6} y={-56} width={signW - 12} height={50} rx={8} fill="none" stroke={p.pop} strokeWidth={2.6} filter="url(#nr-glow)" />
          <text x={signW / 2} y={-17} textAnchor="middle" fontFamily={FONTS.bungee} fontSize={Math.min(39, (signW - 34) / (letters * 0.71))} fill={shade(p.neon, 0.35)} stroke={p.neon} strokeWidth={1.2} filter="url(#nr-glow)">
            {p.sign}
            {t('1;1;0.35;1;0.5;1;1', '0;0.6;0.61;0.63;0.64;0.66;1')}
          </text>
        </Plane>
        {/* Clock over the vending machine: twelve minutes past one */}
        <Plane at={[8.6, 0, 4.15]} face="y">
          <circle r={24} fill={p.washer} stroke={p.ink} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-19} x2={0} y2={-16} stroke={p.ink} strokeWidth={1.6} transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={0} x2={0} y2={-10} stroke={p.ink} strokeWidth={3} strokeLinecap="round" transform="rotate(36)" />
          <line x1={0} y1={0} x2={0} y2={-15} stroke={p.ink} strokeWidth={2} strokeLinecap="round" transform="rotate(72)" />
          <line x1={0} y1={3} x2={0} y2={-17} stroke={p.neon} strokeWidth={1.4}>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} repeatCount="indefinite" />
          </line>
        </Plane>
        {/* Price board above the dryers */}
        <Plane at={[2.05, 0, 4.4]} face="y">
          <rect x={0} y={-14} width={198} height={26} rx={5} fill={p.dryer} stroke={p.ink} strokeWidth={1.8} />
          <text x={99} y={6} textAnchor="middle" fontFamily={FONTS.vt323} fontSize={21} fill={p.tile}>WASH 4.50   DRY 2.00</text>
        </Plane>

        {/* ── Dryers, two high ── */}
        <polygon points={ground(2, 1.4, 5.1, 1)} fill={p.ink} opacity={0.22} filter="url(#nr-blur)" />
        {[0, 1, 2].map((k) => <DryerUnit key={`b${k}`} x={2 + k * 1.7} zz={0} i={k} p={p} />)}
        {[0, 1, 2].map((k) => <DryerUnit key={`t${k}`} x={2 + k * 1.7} zz={2.02} i={3 + k} p={p} hero={k === 1} />)}

        {/* ── Soap vending machine ── */}
        <IsoBox x={7.5} y={0} w={1.7} d={1.3} h={3.3} color={p.accent} u={U} ink={ink} />
        <Plane at={[7.5, 1.3, 0]} face="y">
          <rect x={7} y={-150} width={67} height={18} rx={4} fill={p.ink} />
          <text x={40.5} y={-136} textAnchor="middle" fontFamily={FONTS.bungee} fontSize={14} fill={p.tile}>SOAP</text>
          <rect x={7} y={-127} width={50} height={90} rx={4} fill="#FFF7E2" stroke={p.ink} strokeWidth={1.6}>
            <animate attributeName="fill-opacity" values="1;0.82;1" dur="2s" repeatCount="indefinite" />
          </rect>
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <line x1={7} x2={57} y1={-98 + r * 29} y2={-98 + r * 29} stroke={p.ink} strokeWidth={1.4} />
              {[0, 1, 2].map((c) => <rect key={c} x={11 + c * 15.5} y={-117 + r * 29} width={11} height={18} rx={2.5} fill={[p.dryer, p.pop, p.neon][(r + c) % 3]} stroke={p.ink} strokeWidth={1.2} />)}
            </g>
          ))}
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={66} cy={-118 + k * 13} r={3} fill={k ? p.tile : p.pop} stroke={p.ink} strokeWidth={1.1}>{!k && <Flicker dur={3} seed={9} low={0.2} />}</circle>)}
          <rect x={11} y={-28} width={42} height={15} rx={3} fill={p.ink} />
        </Plane>

        {/* ── Washers ── */}
        <polygon points={ground(WD, 1.9, 0.9, 4 * WW)} fill={p.ink} opacity={0.22} filter="url(#nr-blur)" />
        {[0, 1, 2, 3].map((i) => <WasherUnit key={i} y={1.9 + i * WW} i={i} p={p} minutes={[['28', '27'], ['14', '13'], ['06', '05'], ['31', '30']][i]} />)}
        <Bottle x={0.5} y={2.5} zz={WHT} c={p.pop} p={p} />
        <Bottle x={0.6} y={3.0} zz={WHT} c={p.accent} p={p} s={0.85} />
        <Stack x={0.4} y={5.6} zz={WHT} cols={[p.accent, '#FFF4DE', p.dryer]} p={p} />
        {/* Bubbles from a soap drawer that got too much soap */}
        {Array.from({ length: 9 }, (_, i) => {
          const begin = `-${((i * 0.37) % 1 * 3).toFixed(2)}s`;
          const r = 4 + rand(i * 3.3) * 8, dx = (rand(i * 6.1) - 0.3) * 60;
          return (
            <g key={i} opacity={0}>
              <animateTransform attributeName="transform" type="translate" values={`${soap[0] + i * 3 - 10} ${soap[1]};${soap[0] + dx * 0.4 + 14} ${soap[1] - 45};${soap[0] + dx * 0.6 + 22} ${soap[1] - 92}`} dur="3s" begin={begin} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="3s" begin={begin} repeatCount="indefinite" />
              <circle r={r} fill="#FFFFFF" fillOpacity={0.45} stroke={p.ink} strokeWidth={1.3} />
              <path d={`M${-r * 0.5},${-r * 0.1} A${r * 0.5},${r * 0.5} 0 0 1 ${-r * 0.1},${-r * 0.5}`} stroke="#FFFFFF" strokeWidth={1.8} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        {/* The cat has found the warm one */}
        {p.cat && (
          <g transform={`translate(${catAt[0]} ${catAt[1]})`} stroke={p.ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
            <path d="M30,2 Q50,4 44,-12" fill="none" stroke={p.ink} strokeWidth={9}>
              <animate attributeName="d" values="M30,2 Q50,4 44,-12;M30,2 Q54,-2 54,-16;M30,2 Q50,4 44,-12" dur="3s" repeatCount="indefinite" />
            </path>
            <g>
              <animateTransform attributeName="transform" type="scale" values="1 1;1.015 1.05;1 1" dur="3s" repeatCount="indefinite" />
              <path d="M-34,6 Q-40,-16 -18,-24 Q6,-32 26,-20 Q42,-10 34,6 Q0,14 -34,6 Z" fill={shade(p.ink, 0.12)} />
              <path d="M-42,-12 L-42,-30 L-32,-23 L-22,-23 L-13,-30 L-12,-12 Q-14,2 -27,2 Q-41,2 -42,-12 Z" fill={shade(p.ink, 0.2)} />
              <path d="M-36,-11 q3,3 6,0 M-24,-11 q3,3 6,0" stroke={p.accent} strokeWidth={2} fill="none" />
              <path d="M-28,-5 h2" stroke={p.accent} strokeWidth={2.4} />
            </g>
          </g>
        )}

        {/* ── Folding table ── */}
        <polygon points={ground(4.3, 3.7, 3.4, 1.7)} fill={p.ink} opacity={0.25} filter="url(#nr-blur)" />
        {[[4.4, 3.8], [7.2, 3.8], [4.4, 4.9], [7.2, 4.9]].map(([x, y], i) => <IsoBox key={i} x={x} y={y} w={0.14} d={0.14} h={1.35} color={shade(p.ink, 0.25)} u={U} ink={ink} />)}
        <IsoBox x={4.2} y={3.6} z={1.35} w={3.3} d={1.6} h={0.2} color={p.wood} u={U} ink={ink} />
        <Stack x={4.5} y={3.85} zz={1.55} cols={['#FFF4DE', p.dryer, '#FFF4DE', p.accent]} p={p} />
        <Stack x={4.7} y={4.5} zz={1.55} cols={[p.pop, '#FFF4DE']} p={p} />
        {/* Shirt laid flat, ready to fold */}
        <g transform={`translate(${S([6.35, 4.35, 1.56]).join(' ')}) matrix(0.866 0.5 -0.866 0.5 0 0)`} stroke={p.ink} strokeWidth={2} strokeLinejoin="round">
          <path d="M-24,-10 L-12,-20 Q0,-12 12,-20 L24,-10 L18,2 L12,-2 L12,22 L-12,22 L-12,-2 L-18,2 Z" fill={p.neon} />
        </g>
        <Bottle x={7.2} y={3.95} zz={1.55} c={p.dryer} p={p} s={0.9} />

        {/* ── Customer on the bench ── */}
        <polygon points={ground(6.5, 7.6, 3, 1.3)} fill={p.ink} opacity={0.25} filter="url(#nr-blur)" />
        {[[6.6, 7.6], [9.1, 7.6], [6.6, 8.25], [9.1, 8.25]].map(([x, y], i) => <IsoBox key={i} x={x} y={y} w={0.14} d={0.14} h={0.75} color={shade(p.ink, 0.25)} u={U} ink={ink} />)}
        <IsoBox x={6.4} y={7.5} z={0.75} w={3} d={0.95} h={0.18} color={p.wood} u={U} ink={ink} />
        {p.customer && (
          <g transform={`translate(${seat[0]} ${seat[1]})`} stroke={p.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
            {/* far leg, near leg (one foot taps) */}
            <path d="M8,-6 L-14,6 L-15,40" fill="none" stroke={p.ink} strokeWidth={19} /><path d="M8,-6 L-14,6 L-15,40" fill="none" stroke={shade(p.dryer, -0.15)} strokeWidth={15} />
            <path d="M-22,38 L-8,38 L-8,48 L-28,48 Q-28,42 -22,38 Z" fill={p.washer} />
            <path d="M18,0 L-2,12 L-3,46" fill="none" stroke={p.ink} strokeWidth={19} /><path d="M18,0 L-2,12 L-3,46" fill="none" stroke={p.dryer} strokeWidth={15} />
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0 4 54;-9 4 54;0 4 54" dur="1s" repeatCount="indefinite" />
              <path d="M-10,44 L4,44 L4,54 L-17,54 Q-17,48 -10,44 Z" fill={p.washer} />
            </g>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;1.6;0" dur="3s" repeatCount="indefinite" />
              <path d="M-7,2 Q-10,-40 4,-46 L20,-46 Q34,-40 32,6 Q12,14 -7,2 Z" fill={p.accent} />
              <circle cx="9" cy="-61" r="15" fill="#C98A6B" />
              <path d="M-6,-63 Q-6,-80 10,-79 Q27,-78 25,-58 Q22,-48 18,-50 Q18,-64 8,-66 Q0,-66 -6,-63 Z" fill={p.ink} />
              <circle cx="25" cy="-76" r="8" fill={p.ink} />
              <circle cx="-1" cy="-59" r="1.7" fill={p.ink} stroke="none" />
              {/* arms and book */}
              <path d="M-34,-32 L-14,-24 L4,-34 L4,-13 L-14,-3 L-34,-11 Z" fill={p.pop} />
              <path d="M-14,-24 L-14,-3" />
              <path d="M22,-34 Q26,-12 2,-13" fill="none" stroke={p.ink} strokeWidth={14} /><path d="M22,-34 Q26,-12 2,-13" fill="none" stroke={shade(p.accent, -0.1)} strokeWidth={10} />
              <circle cx="0" cy="-13" r="5" fill="#C98A6B" />
            </g>
          </g>
        )}

        {/* ── Trolley of clean washing ── */}
        <polygon points={ground(4.3, 6.5, 2, 1.5)} fill={p.ink} opacity={0.25} filter="url(#nr-blur)" />
        {[[4.35, 6.55], [5.75, 6.55], [4.35, 7.45], [5.75, 7.45]].map(([x, y], i) => <IsoCylinder key={i} x={x} y={y} r={0.1} h={0.16} color={shade(p.ink, 0.2)} u={U} ink={ink} />)}
        <IsoBox x={4.2} y={6.4} z={0.16} w={1.7} d={1.2} h={0.85} color={p.washer} u={U} ink={ink} />
        <g stroke={p.dryer} strokeWidth={1.6} opacity={0.75}>
          {[1, 2, 3, 4, 5].map((k) => <polyline key={k} points={poly([[4.2 + k * 0.283, 7.6, 0.2], [4.2 + k * 0.283, 7.6, 1.0]])} />)}
          {[1, 2, 3].map((k) => <polyline key={k} points={poly([[5.9, 6.4 + k * 0.3, 0.2], [5.9, 6.4 + k * 0.3, 1.0]])} />)}
          <polyline fill="none" points={poly([[4.2, 7.6, 0.6], [5.9, 7.6, 0.6], [5.9, 6.4, 0.6]])} />
        </g>
        <g transform={`translate(${S([5.05, 7, 1.0]).join(' ')})`} stroke={p.ink} strokeWidth={1.8} strokeLinejoin="round">
          <path d="M-46,2 Q-44,-22 -22,-22 Q-12,-36 6,-28 Q26,-36 34,-18 Q50,-14 46,2 Q22,20 0,20 Q-24,20 -46,2 Z" fill="#FFF4DE" />
          <path d="M-42,-4 Q-36,-22 -20,-20 Q-8,-10 -20,4 Q-34,10 -42,-4 Z" fill={p.neon} />
          <path d="M8,-26 Q26,-32 32,-16 Q30,0 14,0 Q0,-8 8,-26 Z" fill={p.dryer} />
        </g>

        {/* ── The moment: ding, and one sock flies out ── */}
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${hero[0] + 44 + k * 13},${hero[1] - 48 - k * 5} q${16 + k * 3},${16 + k * 3} ${8 + k},${40 + k * 7}`} fill="none" stroke={p.tile} strokeWidth={5} strokeLinecap="round" opacity={0}>
            {t('0;0;1;0;0', `0;${0.53 + k * 0.012};${0.56 + k * 0.012};${0.64 + k * 0.012};1`)}
          </path>
        ))}
        <g opacity={0}>
          {t('0;0;1;1;0;0', '0;0.53;0.54;0.88;0.93;1')}
          <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" calcMode="spline" keyPoints="0;0;1;1" keyTimes="0;0.53;0.68;1" keySplines="0 0 1 1;0.3 0.1 0.7 1;0 0 1 1" path={`M${hero[0]},${hero[1]} C${hero[0] - 10},${hero[1] - 100} ${land[0] + 10},${land[1] - 260} ${land[0]},${land[1] - 30}`} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;0;560;560" keyTimes="0;0.53;0.68;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <path d={sockPath} transform="scale(1.7)" fill={p.pop} stroke={p.ink} strokeWidth={1.4} strokeLinejoin="round" />
            <path d="M-7,-15 L6,-15 L6,-10 L-7,-10 Z" transform="scale(1.7)" fill="#FFF4DE" stroke={p.ink} strokeWidth={1.4} />
          </g>
        </g>

        {/* ── Street sign on the cut end of the wall ── */}
        <IsoBox x={R} y={-0.22} z={1.1} w={1.15} d={0.22} h={3.75} color={p.ink} u={U} ink={ink} />
        <Plane at={[R, 0, 1.1]} face="y">
          <ellipse cx={27} cy={-90} rx={80} ry={130} fill="url(#nr-neon)">
            <animate attributeName="opacity" values="0.9;0.6;0.9" dur="2s" repeatCount="indefinite" />
          </ellipse>
          <rect x={5} y={-175} width={45} height={170} rx={8} fill="none" stroke={p.neon} strokeWidth={2.6} filter="url(#nr-glow)" />
          {[...p.blade].slice(0, 5).map((ch, i, a) => (
            <text key={i} x={27.5} y={-172 + (i + 0.86) * (164 / a.length)} textAnchor="middle" fontFamily={FONTS.bungee} fontSize={Math.min(38, 150 / a.length)} fill={p.tile} filter="url(#nr-glow)">
              {ch}
              {i === 1 && t('1;1;0.3;1;1', '0;0.2;0.21;0.24;1')}
            </text>
          ))}
        </Plane>
      </g>
    </svg>
  );
}
