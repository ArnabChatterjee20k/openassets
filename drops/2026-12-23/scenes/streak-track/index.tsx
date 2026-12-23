import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Streak Track',
  description:
    'Landing-page hero for Fjell: a giant phone lies on a snowy plinth and its streak ring is a running track. A tiny runner laps it, heart-rate bars pulse, snow falls, and every loop the ring closes with an ember flash and “+1 day”.',
  tags: ['hero', 'isometric', 'fitness', 'app', 'animated svg', 'winter'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  day: text('Streak day before the ring closes').default('30'),
  dayAfter: text('Streak day after').default('31'),
  header: text('Screen header').default('Today'),
  skyTop: color('Sky top').default('#C9DAE4'),
  skyBottom: color('Sky bottom').default('#EEF3F6'),
  snow: color('Snow').default('#F4F7F9'),
  ridge: color('Far mountains').default('#A7C4D4'),
  phone: color('Phone body').default('#17242E'),
  screen: color('Screen').default('#F7FAFB'),
  ring: color('Ring').default('#2F6F8F'),
  ember: color('Ember').default('#E4572E'),
  pine: color('Pines').default('#3E6B66'),
  ink: color('Outline').default('#17242E'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'polar-night': { skyTop: '#0B1722', skyBottom: '#23405A', snow: '#C9D6DF', ridge: '#2F5468', screen: '#E9F1F5', ring: '#4FA3CC', pine: '#1F3D3A' },
  dusk: { skyTop: '#5B6C9A', skyBottom: '#F2B8A0', snow: '#F3E9E6', ridge: '#9A8FB5', ring: '#2F6F8F', pine: '#3B5450' },
  matcha: { skyTop: '#CFDCC0', skyBottom: '#F2F4EC', snow: '#F2F4EA', ridge: '#B7C79E', ring: '#6A8D3A', ember: '#E85D3F', pine: '#4B6A36', phone: '#1E2A1A', ink: '#1E2A1A' },
  ember: { ring: '#E4572E', ember: '#2F6F8F', phone: '#3B1F14' },
};

type P = z.infer<typeof schema>;

const U = 38;
const OX = 600;
const OY = 262;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
// World coordinates; everything in the world is drawn inside translate(OX OY).
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) =>
  ps
    .map(S)
    .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
    .join(' ');
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

// Phone footprint and screen
const PH = { x: 4.4, y: 1.6, w: 5.2, d: 10.4, h: 0.45 };
const SCR = { x: PH.x + 0.3, y: PH.y + 0.35, w: PH.w - 0.6, d: PH.d - 0.7, z: PH.h + 0.005 };
const RING = { x: PH.x + PH.w / 2, y: 5.6, r: 1.75 };

/** Text lying flat on the top plane, reading along +x. */
const flat = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `matrix(${C30},0.5,${-C30},0.5,${a.toFixed(1)},${b.toFixed(1)})`;
};

function Pine({ x, y, s, p, k }: { x: number; y: number; s: number; p: P; k: number }) {
  const [gx, gy] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={gx + 22 * s} cy={gy + 6} rx={34 * s} ry={13 * s} fill={p.ink} opacity={0.12} filter="url(#st-blur)" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-1.5 ${gx} ${gy};1.5 ${gx} ${gy};-1.5 ${gx} ${gy}`} dur="4s" begin={`-${(k * 0.7).toFixed(1)}s`} repeatCount="indefinite" {...spline} />
        <IsoCylinder x={x} y={y} r={0.12 * s} h={0.5 * s} color="#6B4B3A" u={U} ink={{ stroke: p.ink, strokeWidth: 1 }} />
        {[0, 1, 2].map((i) => {
          const base = S([x, y, (0.35 + i * 0.75) * s])[1];
          const rx = (1 - i * 0.24) * 0.95 * s * U * 1.22;
          const top = base - (1.25 - i * 0.15) * s * U;
          return (
            <g key={i}>
              <path d={`M${gx - rx},${base} Q${gx},${base + rx * 0.45} ${gx + rx},${base} L${gx},${top} Z`} fill={shade(p.pine, -0.1 + i * 0.06)} stroke={p.ink} strokeWidth={1.1} strokeLinejoin="round" />
              <path d={`M${gx},${top} L${gx + rx},${base} Q${gx + rx * 0.5},${base + rx * 0.3} ${gx + rx * 0.15},${base + rx * 0.3} Z`} fill={shade(p.pine, 0.18)} opacity={0.6} />
              {/* snow on the tier */}
              <path d={`M${gx - rx * 0.35},${top + (base - top) * 0.36} L${gx},${top} L${gx + rx * 0.35},${top + (base - top) * 0.36} Q${gx},${top + (base - top) * 0.46} ${gx - rx * 0.35},${top + (base - top) * 0.36} Z`} fill={p.snow} />
            </g>
          );
        })}
      </g>
    </g>
  );
}

function Dumbbell({ x, y, p }: { x: number; y: number; p: P }) {
  return (
    <g>
      <IsoCylinder x={x} y={y} r={0.42} h={0.22} color={shade(p.ring, 0.15)} u={U} ink={{ stroke: p.ink, strokeWidth: 1 }} />
      <IsoCylinder x={x} y={y} z={0.22} r={0.11} h={0.75} color="#9AA7B0" u={U} ink={{ stroke: p.ink, strokeWidth: 1 }} />
      <IsoCylinder x={x} y={y} z={0.97} r={0.42} h={0.22} color={shade(p.ring, 0.15)} u={U} ink={{ stroke: p.ink, strokeWidth: 1 }} />
    </g>
  );
}

function SnowFall({ p }: { p: P }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const x = rand(i * 3.7) * 1200;
    const dur = i % 2 ? 8 : 4;
    const r = 1.6 + rand(i * 1.9) * 2.6;
    const begin = `-${(rand(i * 5.3) * dur).toFixed(2)}s`;
    out.push(
      <circle key={i} cx={x} cy={-20} r={r} fill={p.snow} stroke={p.ink} strokeOpacity={0.12} strokeWidth={0.6}>
        <animate attributeName="cy" values="-20;920" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
        <animate attributeName="cx" values={`${x};${x + 18};${x - 10};${x}`} dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function StreakTrack(p: P) {
  const night = parseInt(p.skyTop.slice(1, 3), 16) < 0x40;
  const [rcx, rcy] = S([RING.x, RING.y, SCR.z]);
  const rx = RING.r * U * 1.2247;
  const ry = RING.r * U * 0.7071;
  const ringPath = `M${rcx},${rcy - ry} A${rx},${ry} 0 1 1 ${rcx},${rcy + ry} A${rx},${ry} 0 1 1 ${rcx},${rcy - ry}`;
  // the moment: ring closes at 6 s of 8
  const closeAt = 0.735;
  const kt = (...t: number[]) => t.join(';');

  // heart-rate bars on the screen
  const bars = [0.5, 0.9, 1.3, 0.75, 1.05];
  const notif = S([SCR.x + SCR.w - 0.35, SCR.y + 0.45, SCR.z]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="st-sun">
          <stop offset="0" stopColor="#FFF6E8" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#FFF6E8" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FFF6E8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="st-flash">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="0.35" stopColor={p.ember} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.ember} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="st-screen-glow">
          <stop offset="0" stopColor={p.ring} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.ring} stopOpacity="0" />
        </radialGradient>
        <filter id="st-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="st-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#st-sky)" />
      <circle cx="960" cy="150" r="190" fill="url(#st-sun)">
        <animate attributeName="r" values="180;200;180" dur="8s" repeatCount="indefinite" {...spline} />
      </circle>
      <circle cx="960" cy="150" r="46" fill={night ? '#EDEFF2' : '#FFF4E2'} />
      {night &&
        Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={rand(i * 2.3) * 1200} cy={rand(i * 6.1) * 380} r={0.7 + rand(i) * 1.3} fill="#FFFFFF">
            <animate attributeName="opacity" values="0.2;1;0.2" dur={`${[2, 4, 8][i % 3]}s`} begin={`-${(rand(i * 9.1) * 4).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
      {/* drifting clouds */}
      {[
        [180, 120, 1],
        [760, 80, 0.8],
      ].map(([cx, cy, s], i) => (
        <g key={i} opacity={night ? 0.25 : 0.85}>
          <animateTransform attributeName="transform" type="translate" values={i ? '0 0;-50 0;0 0' : '0 0;60 0;0 0'} dur="8s" repeatCount="indefinite" {...spline} />
          <ellipse cx={cx} cy={cy} rx={90 * s} ry={22 * s} fill="#FFFFFF" />
          <ellipse cx={cx - 30 * s} cy={cy - 16 * s} rx={42 * s} ry={24 * s} fill="#FFFFFF" />
          <ellipse cx={cx + 26 * s} cy={cy - 12 * s} rx={36 * s} ry={20 * s} fill="#FFFFFF" />
        </g>
      ))}
      {/* far ridges */}
      <polygon points="0,520 90,430 170,470 290,360 400,450 500,400 620,480 740,370 860,440 980,350 1100,430 1200,390 1200,620 0,620" fill={p.ridge} opacity={0.55} />
      <polygon points="0,560 120,490 230,530 360,450 480,520 600,470 720,530 850,460 990,520 1100,480 1200,520 1200,660 0,660" fill={shade(p.ridge, 0.25)} opacity={0.8} />
      <polygon points="290,360 270,385 300,380 315,375" fill={p.snow} opacity="0.9" />
      <polygon points="740,370 718,398 748,392 762,386" fill={p.snow} opacity="0.9" />
      <polygon points="980,350 958,378 990,372 1004,366" fill={p.snow} opacity="0.9" />

      {/* ── Snowy plinth ── */}
      <ellipse cx={600} cy={850} rx={520} ry={50} fill={p.ink} opacity={0.12} filter="url(#st-blur)" />
      <g transform={`translate(${OX} ${OY})`}>
      <IsoBox x={0} y={0} z={-1.1} w={14} d={14} h={1.1} color={shade(p.snow, -0.08)} u={U} ink={{ stroke: p.ink, strokeWidth: 1.2 }} />
      {/* icicle drips on the front edges */}
      {Array.from({ length: 12 }, (_, i) => {
        const [a, b] = S([14, 0.8 + i * 1.1, -1.1]);
        const l = 6 + rand(i * 4.4) * 10;
        return <polygon key={i} points={`${a - 3},${b} ${a + 3},${b + 1.7} ${a},${b + l}`} fill={p.snow} stroke={p.ink} strokeOpacity={0.3} strokeWidth={0.8} />;
      })}
      {/* snow surface texture: soft drifts */}
      {Array.from({ length: 14 }, (_, i) => {
        const [a, b] = S([0.8 + rand(i * 3.1) * 12.4, 0.8 + rand(i * 7.3) * 12.4, 0]);
        return <ellipse key={i} cx={a} cy={b} rx={16 + rand(i) * 18} ry={5 + rand(i * 2) * 4} fill={shade(p.snow, -0.06)} opacity={0.7} />;
      })}
      {/* footprints running off the phone */}
      {Array.from({ length: 9 }, (_, i) => {
        const [a, b] = S([10.3 + i * 0.4, 9.6 + (i % 2) * 0.25 + i * 0.12, 0]);
        return <ellipse key={i} cx={a} cy={b} rx={4} ry={2.2} fill={shade(p.snow, -0.22)} />;
      })}

      {/* yoga mat rolled out front-left, with the roll at its end */}
      <polygon points={poly([[0.9, 10.2, 0.02], [3.4, 10.2, 0.02], [3.4, 13.4, 0.02], [0.9, 13.4, 0.02]])} fill={p.ember} stroke={p.ink} strokeWidth={1.1} opacity={0.9} />
      {[10.8, 11.4, 12, 12.6].map((yy, i) => (
        <polyline key={i} points={poly([[1.1, yy, 0.03], [3.2, yy, 0.03]])} stroke={shade(p.ember, 0.3)} strokeWidth={1.2} fill="none" />
      ))}
      {(() => {
        const [a, b] = S([2.15, 10.1, 0.28]);
        return <ellipse cx={a} cy={b} rx={46} ry={14} fill={shade(p.ember, -0.15)} stroke={p.ink} strokeWidth={1.1} transform={`rotate(30 ${a} ${b})`} />;
      })()}

      {/* back pines */}
      <Pine x={1.1} y={1.2} s={1.15} p={p} k={0} />
      <Pine x={12.6} y={0.9} s={0.95} p={p} k={1} />
      <Pine x={0.9} y={9.6} s={0.9} p={p} k={2} />

      {/* dumbbell rack (back left) */}
      <IsoBox x={1.4} y={3.2} w={1.6} d={4.6} h={0.4} color="#8B6A55" u={U} ink={{ stroke: p.ink, strokeWidth: 1 }} />
      <Dumbbell x={2.2} y={4} p={p} />
      <Dumbbell x={2.2} y={5.5} p={p} />
      <Dumbbell x={2.2} y={7} p={p} />

      {/* kettlebell (back right) */}
      {(() => {
        const [a, b] = S([11.6, 3.6, 0]);
        return (
          <g stroke={p.ink} strokeWidth={1.2}>
            <ellipse cx={a + 6} cy={b + 4} rx={30} ry={9} fill={p.ink} opacity={0.12} stroke="none" filter="url(#st-blur)" />
            <path d={`M${a - 14},${b - 30} C${a - 16},${b - 58} ${a + 16},${b - 58} ${a + 14},${b - 30}`} fill="none" stroke={p.phone} strokeWidth={7} strokeLinecap="round" />
            <circle cx={a} cy={b - 18} r={22} fill={p.phone} />
            <ellipse cx={a - 8} cy={b - 26} rx={5} ry={8} fill="#FFFFFF" opacity={0.25} stroke="none" />
            <circle cx={a + 8} cy={b - 12} r={6} fill={p.ember} stroke="none" />
          </g>
        );
      })()}

      {/* ── The phone ── */}
      <polygon points={poly([[PH.x + 0.3, PH.y + PH.d, 0], [PH.x + PH.w + 0.3, PH.y + PH.d, 0], [PH.x + PH.w + 1.6, PH.y + PH.d + 1.2, 0], [PH.x + 1.6, PH.y + PH.d + 1.2, 0]])} fill={p.ink} opacity={0.14} filter="url(#st-blur)" />
      <IsoBox x={PH.x} y={PH.y} w={PH.w} d={PH.d} h={PH.h} color={p.phone} u={U} ink={{ stroke: p.ink, strokeWidth: 1.2 }} />
      {/* side buttons */}
      <polygon points={poly([[PH.x + PH.w, 3.6, 0.12], [PH.x + PH.w, 4.8, 0.12], [PH.x + PH.w + 0.08, 4.8, 0.32], [PH.x + PH.w + 0.08, 3.6, 0.32]])} fill={shade(p.phone, 0.25)} />
      {/* screen */}
      <polygon points={poly([[SCR.x, SCR.y, SCR.z], [SCR.x + SCR.w, SCR.y, SCR.z], [SCR.x + SCR.w, SCR.y + SCR.d, SCR.z], [SCR.x, SCR.y + SCR.d, SCR.z]])} fill={p.screen} />
      <ellipse cx={rcx} cy={rcy} rx={rx * 1.5} ry={ry * 1.5} fill="url(#st-screen-glow)">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" {...spline} />
      </ellipse>
      {/* notch */}
      <polygon points={poly([[PH.x + PH.w / 2 - 0.6, SCR.y + 0.12, SCR.z], [PH.x + PH.w / 2 + 0.6, SCR.y + 0.12, SCR.z], [PH.x + PH.w / 2 + 0.6, SCR.y + 0.38, SCR.z], [PH.x + PH.w / 2 - 0.6, SCR.y + 0.38, SCR.z]])} fill={p.phone} />
      {/* header text lying on the screen */}
      <text transform={flat(SCR.x + 0.35, SCR.y + 1.0, SCR.z)} fontFamily="'Familjen Grotesk', sans-serif" fontWeight={700} fontSize={22} fill={p.ink}>
        {p.header}
      </text>
      {/* notification dot */}
      <circle cx={notif[0]} cy={notif[1]} r={5} fill={p.ember}>
        <animate attributeName="opacity" values="1;0.25;1" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* the ring: track base, lane line, progress that closes at the moment */}
      <ellipse cx={rcx} cy={rcy} rx={rx} ry={ry} fill="none" stroke={shade(p.ring, 0.65)} strokeWidth={15} />
      <ellipse cx={rcx} cy={rcy} rx={rx} ry={ry} fill="none" stroke="#FFFFFF" strokeWidth={1.2} strokeDasharray="5 6" opacity={0.9} />
      <path d={ringPath} fill="none" stroke={p.ring} strokeWidth={15} strokeLinecap="round" pathLength={100} strokeDasharray="0 100">
        <animate attributeName="stroke-dasharray" values="0 100;100 0;100 0;0 100" keyTimes={kt(0, closeAt, 0.97, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
      </path>
      {/* day counter lying flat in the middle */}
      <g transform={flat(RING.x - 0.95, RING.y + 0.75, SCR.z)}>
        <text fontFamily="'Young Serif', serif" fontSize={46} fill={p.ring} opacity={1}>
          {p.day}
          <animate attributeName="opacity" values="1;0" keyTimes={kt(0, closeAt)} dur={`${LOOP}s`} calcMode="discrete" repeatCount="indefinite" />
        </text>
        <text fontFamily="'Young Serif', serif" fontSize={46} fill={p.ember} opacity={0}>
          {p.dayAfter}
          <animate attributeName="opacity" values="0;1" keyTimes={kt(0, closeAt)} dur={`${LOOP}s`} calcMode="discrete" repeatCount="indefinite" />
        </text>
      </g>

      {/* heart-rate bars standing on the lower screen */}
      {bars.map((h, i) => {
        const bx = SCR.x + 0.55 + i * 0.78;
        const by = 9.4;
        const [ax, ay] = S([bx + 0.25, by + 0.25, SCR.z]);
        return (
          <g key={i}>
            <g transform={`translate(${ax} ${ay})`}>
              <g>
                <animateTransform attributeName="transform" type="scale" values="1 1;1 1.35;1 0.9;1 1" dur="1s" begin={`-${(i * 0.17).toFixed(2)}s`} repeatCount="indefinite" />
                <g transform={`translate(${-ax} ${-ay})`}>
                  <IsoBox x={bx} y={by} z={SCR.z} w={0.5} d={0.5} h={h} color={i === 2 ? p.ember : shade(p.ring, 0.2)} u={U} ink={{ stroke: p.ink, strokeWidth: 0.9 }} />
                </g>
              </g>
            </g>
          </g>
        );
      })}

      {/* the runner lapping the ring */}
      <g>
        <animateMotion dur="4s" repeatCount="indefinite" path={ringPath} />
        <g transform="scale(1.6)">
        <ellipse cx={0} cy={2} rx={8} ry={3} fill={p.ink} opacity={0.2} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="0.5s" repeatCount="indefinite" />
          <g stroke={p.ink} strokeWidth={2.4} strokeLinecap="round">
          <line x1={0} y1={-10} x2={-5} y2={0}>
            <animate attributeName="x2" values="-5;5;-5" dur="0.5s" repeatCount="indefinite" />
          </line>
          <line x1={0} y1={-10} x2={5} y2={0}>
            <animate attributeName="x2" values="5;-5;5" dur="0.5s" repeatCount="indefinite" />
          </line>
          </g>
          <rect x={-4} y={-22} width={8} height={13} rx={4} fill={p.ember} stroke={p.ink} strokeWidth={1} />
          <circle cx={0} cy={-27} r={4.5} fill="#F2C9A8" stroke={p.ink} strokeWidth={1} />
          <path d="M-4.5,-28 a4.5,4.5 0 0 1 9,0 Z" fill={p.ring} />
        </g>
        </g>
      </g>

      {/* water bottle (front right) */}
      <IsoCylinder x={11.4} y={8.4} r={0.5} h={1.7} color={shade(p.ring, 0.55)} u={U} ink={{ stroke: p.ink, strokeWidth: 1.1 }} />
      <IsoCylinder x={11.4} y={8.4} r={0.5} h={0.8} color={p.ring} u={U} ink={{ stroke: p.ink, strokeWidth: 1.1 }} />
      <IsoCylinder x={11.4} y={8.4} z={1.7} r={0.3} h={0.35} color={p.phone} u={U} ink={{ stroke: p.ink, strokeWidth: 1.1 }} />
      {[0, 1, 2].map((i) => {
        const [bx, by] = S([11.35 + i * 0.08, 8.4, 0.5]);
        return (
          <circle key={i} cx={bx + (i - 1) * 6} cy={by} r={2} fill="#FFFFFF" opacity={0.8}>
            <animate attributeName="cy" values={`${by};${by - 26}`} dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0" dur="2s" begin={`-${(i * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* front pines */}
      <Pine x={13.2} y={6.2} s={1.05} p={p} k={3} />
      <Pine x={5.6} y={13.1} s={0.95} p={p} k={4} />
      {/* flag on the plinth corner, fluttering */}
      {(() => {
        const [a, b] = S([13.3, 12.6, 0]);
        return (
          <g>
            <line x1={a} y1={b} x2={a} y2={b - 70} stroke={p.phone} strokeWidth={2.5} />
            <path d={`M${a},${b - 70} L${a + 34},${b - 62} L${a},${b - 52} Z`} fill={p.ember} stroke={p.ink} strokeWidth={1}>
              <animateTransform attributeName="transform" type="skewY" values="0;-6;0" dur="1s" repeatCount="indefinite" />
            </path>
          </g>
        );
      })()}

      {/* ── The moment: ring closes → ember flash, burst rays and "+1 day" ── */}
      <ellipse cx={rcx} cy={rcy} rx={rx} ry={ry} fill="url(#st-flash)" opacity={0}>
        <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes={kt(0, closeAt, closeAt + 0.015, closeAt + 0.1, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="rx" values={`${rx};${rx};${rx * 2.2};${rx * 2.2}`} keyTimes={kt(0, closeAt, closeAt + 0.1, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="ry" values={`${ry};${ry};${ry * 2.2};${ry * 2.2}`} keyTimes={kt(0, closeAt, closeAt + 0.1, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
      </ellipse>
      <ellipse cx={rcx} cy={rcy} rx={rx + 12} ry={ry + 7} fill="none" stroke={p.ember} strokeWidth={3} opacity={0}>
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={kt(0, closeAt, closeAt + 0.01, closeAt + 0.09, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="rx" values={`${rx + 12};${rx + 12};${rx * 1.9};${rx * 1.9}`} keyTimes={kt(0, closeAt, closeAt + 0.09, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="ry" values={`${ry + 7};${ry + 7};${ry * 1.9};${ry * 1.9}`} keyTimes={kt(0, closeAt, closeAt + 0.09, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
      </ellipse>
      <g opacity={0}>
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, closeAt, closeAt + 0.02, closeAt + 0.17, closeAt + 0.22, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="0 16;0 16;0 0;0 -14;0 -14" keyTimes={kt(0, closeAt, closeAt + 0.04, closeAt + 0.2, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <rect x={rcx - 66} y={rcy - ry - 92} width={132} height={46} rx={23} fill={p.ember} stroke={p.ink} strokeWidth={1.2} filter="url(#st-glow)" />
        <text x={rcx} y={rcy - ry - 60} textAnchor="middle" fontFamily="'Caveat', cursive" fontWeight={700} fontSize={32} fill="#FFF7F2">
          +1 day!
        </text>
      </g>
      </g>

      <SnowFall p={p} />
    </svg>
  );
}
