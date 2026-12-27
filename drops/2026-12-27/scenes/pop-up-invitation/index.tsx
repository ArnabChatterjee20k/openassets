import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Pop-Up Invitation',
  description:
    'Landing-page hero: a giant folded invitation stands open and the whole aquarium wedding pops up out of it. A whale shark crosses the tank, jellyfish pulse, guests watch from their chairs, and the couple kiss under a scallop shell as a camera flashes. Loops seamlessly.',
  tags: ['wedding', 'invitation', 'pop-up card', 'aquarium', 'isometric', 'hero', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  name1: text('First name').default('Ines'),
  name2: text('Second name').default('Oskar'),
  date: text('Date on the card').default('12 June 2027'),
  table: color('Table').default('#021B26'),
  tableGlow: color('Table light').default('#0C4A5E'),
  paper: color('Card paper').default('#D9F7F0'),
  floor: color('Card inside').default('#115A70'),
  waterTop: color('Water top').default('#25B9C4'),
  waterDeep: color('Water deep').default('#06303F'),
  shell: color('Shell').default('#FFD0BD'),
  glow: color('Pearl light').default('#2EF2C4'),
  pop: color('Coral').default('#FF7A59'),
  lamp: color('String lights').default('#FFD9A0'),
  flash: toggle('Camera flash').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  daylight: { table: '#CFE8EA', tableGlow: '#F4FFFD', paper: '#FFFFFF', floor: '#7CCBD0', waterTop: '#8FE6EA', waterDeep: '#1B7FA6', shell: '#FFE3D6', glow: '#FFFFFF', lamp: '#FFC46B' },
  dusk: { name1: 'Priya', name2: 'Tom', date: '20 Aug 2027', table: '#2B1B2E', tableGlow: '#6B3550', paper: '#FFE9D6', floor: '#8A3F5E', waterTop: '#FF9E6B', waterDeep: '#5B2A55', shell: '#FFD0B0', glow: '#FFD27F', pop: '#E5487A', lamp: '#FFE0A8' },
  'black-tie': { name1: 'Amara', name2: 'Jules', date: '9 Oct 2027', table: '#0D0D0F', tableGlow: '#38342B', paper: '#F3EDE2', floor: '#2A2A30', waterTop: '#A88B52', waterDeep: '#1C1C20', shell: '#E8D9B5', glow: '#FFE9B8', pop: '#9C2F3E', lamp: '#FFE0A0' },
  lilac: { name1: 'Mei', name2: 'Hana', date: '4 April 2027', table: '#231942', tableGlow: '#4B3A8C', paper: '#F4EEFF', floor: '#5E4AB3', waterTop: '#F49CBB', waterDeep: '#3A2470', shell: '#FFD9E8', glow: '#FFD0E4', pop: '#2EC4B6', lamp: '#FFE3B0' },
};

type P = z.infer<typeof schema>;

const U = 44;
const OX = 540;
const OY = 392;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(3,22,32,0.62)';
const ink = { stroke: INK, strokeWidth: 1.3 };
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const ease2 = { calcMode: 'spline', keyTimes: '0;0.5;1', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1' } as const;
const dark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 130;
};

/** A paper plane standing at depth `y`: local px, x to the right along the page, y up is negative. */
function Standing({ x = 0, y, children }: { x?: number; y: number; children: ReactNode }) {
  const [a, b] = S([x, y, 0]);
  return <g transform={`translate(${a.toFixed(2)} ${b.toFixed(2)}) matrix(${C30} 0.5 0 1 0 0)`}>{children}</g>;
}

/** Text printed flat on the floor page, reading along x. */
function Printed({ x, y, size, fill, children, anchor = 'middle' }: { x: number; y: number; size: number; fill: string; children: ReactNode; anchor?: 'start' | 'middle' }) {
  const [a, b] = S([x, y, 0.01]);
  return (
    <g transform={`translate(${a} ${b}) matrix(${C30} 0.5 ${-C30} 0.5 0 0)`}>
      <text textAnchor={anchor} fontFamily={FONTS.rubikmono} fontSize={size} fill={fill} letterSpacing="1.5">
        {children}
      </text>
    </g>
  );
}

function Contact({ x, y, r, k = 0.32 }: { x: number; y: number; r: number; k?: number }) {
  const [a, b] = S([x, y, 0]);
  return <ellipse cx={a - r * 0.25 * U} cy={b + r * 0.12 * U} rx={r * 1.3 * U} ry={r * 0.72 * U} fill="#011018" opacity={k} filter="url(#pu-blur)" />;
}

// ---- The tank on the back page -------------------------------------------------------
const TX = 0.7 * U;
const TW = 10.6 * U;
const TB = -0.75 * U;
const TH = 5.35 * U;

function Fish({ s, c, dir = 1 }: { s: number; c: string; dir?: number }) {
  return (
    <g transform={`scale(${s * dir} ${s})`}>
      <path d="M14,0 Q4,-9 -9,-1 L-18,-7 L-15,0 L-18,7 L-9,1 Q4,9 14,0 Z" fill={c} />
      <circle cx="8" cy="-1.5" r="1.4" fill="#021B26" />
    </g>
  );
}

function TankJelly({ x, y, s, c, dur, k }: { x: number; y: number; s: number; c: string; dur: number; k: number }) {
  const begin = `-${k}s`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 6;0 -10;0 6" dur={`${dur}s`} begin={begin} repeatCount="indefinite" {...ease2} />
        <circle r="46" cy="-6" fill={c} opacity="0.22" filter="url(#pu-soft)" />
        {[-14, -5, 5, 14].map((t, i) => {
          const a = `M${t},0 q7,12 0,24 t0,24`;
          const b = `M${t},0 q-7,12 0,24 t0,24`;
          return (
            <path key={t} d={a} fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" opacity="0.75">
              <animate attributeName="d" values={`${a};${b};${a}`} dur={`${dur}s`} begin={`-${k + i * 0.3}s`} repeatCount="indefinite" {...ease2} />
            </path>
          );
        })}
        <path d="M-22,2 C-22,-30 22,-30 22,2 Q16,8 11,2 Q5,8 0,2 Q-5,8 -11,2 Q-16,8 -22,2 Z" fill={c} opacity="0.92" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.4">
          <animateTransform attributeName="transform" type="scale" values="1 1;1.12 0.86;1 1" dur={`${dur / 2}s`} begin={begin} repeatCount="indefinite" {...ease2} />
        </path>
      </g>
    </g>
  );
}

function WhaleShark({ c, belly }: { c: string; belly: string }) {
  // Nose at +x. The tail sweeps by squeezing its length.
  return (
    <g>
      <g>
        <animateTransform attributeName="transform" type="skewY" values="-3;3;-3" dur="3s" repeatCount="indefinite" {...ease2} />
        <path d="M-70,-4 C-96,-4 -112,-14 -138,-44 C-134,-18 -132,-6 -124,2 C-132,10 -136,20 -138,34 C-116,18 -96,8 -70,6 Z" fill={c} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      </g>
      <path d="M-20,-30 L-34,-52 L-2,-34 Z" fill={c} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M92,-6 C88,-26 48,-36 8,-34 C-30,-32 -66,-16 -92,-2 C-60,16 -20,26 24,26 C60,26 90,14 92,-6 Z" fill={c} stroke={INK} strokeWidth="1.4" />
      <path d="M91,2 C74,10 30,12 -84,1 C-54,16 -20,26 24,26 C58,26 86,16 91,2 Z" fill={belly} />
      <path d="M34,12 C24,30 4,46 -16,50 C-10,34 -4,22 4,13 Z" fill={shade(c, -0.15)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      {Array.from({ length: 30 }, (_, i) => {
        const x = -68 + (i % 10) * 14.5;
        const y = -26 + Math.floor(i / 10) * 9 + (i % 2) * 3;
        const top = -34 + Math.abs(x - 14) ** 1.7 / 90;
        return y > top + 4 ? <circle key={i} cx={x} cy={y} r="1.9" fill={belly} opacity="0.9" /> : null;
      })}
      <circle cx="76" cy="-7" r="2.8" fill="#021B26" />
      <path d="M58,-10 q-3,8 0,15 M52,-10 q-3,8 0,15 M46,-10 q-3,8 0,15" fill="none" stroke={INK} strokeWidth="1.3" />
    </g>
  );
}

function Tank({ p }: { p: P }) {
  const top = TB - TH;
  const mid = TX + TW / 2;
  return (
    <g>
      {/* frame, water */}
      <rect x={TX - 9} y={top - 9} width={TW + 18} height={TH + 18} rx="16" fill={shade(p.floor, -0.35)} stroke={INK} strokeWidth="1.4" />
      <g clipPath="url(#pu-tank)">
        <rect x={TX} y={top} width={TW} height={TH} fill="url(#pu-water)" />
        {/* light from the surface */}
        <g opacity="0.5" filter="url(#pu-soft)">
          {[0.08, 0.3, 0.5, 0.74].map((k, i) => (
            <polygon key={k} points={`${TX + TW * k},${top} ${TX + TW * (k + 0.07)},${top} ${TX + TW * (k + 0.03)},${TB} ${TX + TW * (k - 0.12)},${TB}`} fill="#ffffff" opacity="0.35">
              <animate attributeName="opacity" values="0.18;0.5;0.18" dur={`${[3, 6, 2, 3][i]}s`} begin={`-${i * 0.7}s`} repeatCount="indefinite" />
            </polygon>
          ))}
        </g>
        {/* far reef */}
        <path d={`M${TX},${TB} V${TB - 62} q30,-26 62,-4 q22,-34 60,-8 q36,24 80,6 q50,-22 96,8 q44,10 84,-16 q34,-20 60,10 l30,-10 V${TB} Z`} fill={p.waterDeep} opacity="0.5" />
        {/* a school turning over the reef */}
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <animateMotion dur={`${LOOP}s`} begin={`-${(i * 0.13 + 1).toFixed(2)}s`} repeatCount="indefinite" path={`M${TX + TW + 60 + (i % 3) * 14},${top + 118 + (i % 4) * 13} C${mid + 60},${top + 76 + (i % 4) * 13} ${mid - 80},${top + 190 + (i % 4) * 12} ${TX - 60},${top + 130 + (i % 4) * 13}`} />
            <Fish s={0.62 + (i % 3) * 0.1} c={i % 4 ? p.lamp : p.pop} dir={-1} />
          </g>
        ))}
        {/* The whale shark. begin puts it mid-tank on the poster frame. */}
        <g>
          <animateMotion dur={`${LOOP}s`} begin="-3s" repeatCount="indefinite" path={`M${TX - 170},${top + 92} C${mid - 90},${top + 40} ${mid + 60},${top + 104} ${TX + TW + 170},${top + 62}`} />
          <WhaleShark c={shade(p.waterDeep, 0.22)} belly={shade(p.paper, -0.05)} />
        </g>
        <TankJelly x={TX + 62} y={top + 92} s={0.95} c={p.glow} dur={3} k={0.4} />
        <TankJelly x={TX + TW - 58} y={top + 152} s={0.8} c={p.pop} dur={3} k={1.7} />
        {/* bubbles */}
        {Array.from({ length: 16 }, (_, i) => {
          const x = TX + 20 + rand(i * 3.7) * (TW - 40);
          const dur = [2, 3, 6][i % 3];
          const b = `-${(rand(i * 5.1) * dur).toFixed(2)}s`;
          return (
            <circle key={i} cx={x} cy={TB} r={1.6 + rand(i) * 2.8} fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.7">
              <animate attributeName="cy" values={`${TB};${top}`} dur={`${dur}s`} begin={b} repeatCount="indefinite" />
            </circle>
          );
        })}
        {/* near reef and kelp */}
        <path d={`M${TX},${TB} V${TB - 26} q40,-20 84,0 t92,-4 t96,2 t92,-6 t110,6 V${TB} Z`} fill={shade(p.waterDeep, -0.25)} />
        {[0.05, 0.16, 0.86, 0.95].map((k, i) => {
          const x = TX + TW * k;
          const h = 78 + (i % 2) * 34;
          const blade = (d: number) => `M${x - 5},${TB} C${x - 16 + d},${TB - h * 0.4} ${x + 14 + d},${TB - h * 0.65} ${x + d * 1.6},${TB - h} C${x + 24 + d},${TB - h * 0.6} ${x - 2 + d},${TB - h * 0.35} ${x + 7},${TB} Z`;
          return (
            <path key={k} d={blade(0)} fill={shade(p.floor, -0.2)} stroke={INK} strokeWidth="1">
              <animate attributeName="d" values={`${blade(-7)};${blade(7)};${blade(-7)}`} dur="3s" begin={`-${i * 0.6}s`} repeatCount="indefinite" {...ease2} />
            </path>
          );
        })}
        {/* glass */}
        <path d={`M${TX + 30},${top} h60 l-84,${TH} h-60 Z M${TX + 330},${top} h26 l-84,${TH} h-26 Z`} fill="#ffffff" opacity="0.09" />
      </g>
      {[1, 2].map((i) => (
        <rect key={i} x={TX + (TW * i) / 3 - 4} y={top} width="8" height={TH} fill={shade(p.floor, -0.35)} stroke={INK} strokeWidth="1" />
      ))}
      <rect x={TX} y={top} width={TW} height={TH} rx="9" fill="none" stroke={shade(p.glow, 0.3)} strokeWidth="2" opacity="0.6" />
    </g>
  );
}

// ---- Scallop arch --------------------------------------------------------------------
function ShellArch({ p }: { p: P }) {
  const n = 7;
  const R = 2.85 * U;
  // Taller than it is wide, and narrowing to the hinge, so it reads as a scallop.
  const at = (i: number, k = 1): [number, number] => {
    const a = 0.34 + (i / n) * (Math.PI - 0.68);
    const r = R * k * (0.7 + 0.3 * Math.sin(a) ** 1.4);
    return [-Math.cos(a) * r, -Math.sin(a) * r];
  };
  const fan = (k: number) => {
    let d = `M-34,0 L${at(0, k).join(',')}`;
    for (let i = 0; i < n; i++) d += ` Q${at(i + 0.5, k * 1.17).join(',')} ${at(i + 1, k).join(',')}`;
    return `${d} L34,0 Z`;
  };
  return (
    <g>
      <path d={fan(1)} transform="translate(-9 -4)" fill={shade(p.shell, -0.45)} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      <path d={fan(1)} fill="url(#pu-shell)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      {Array.from({ length: n - 1 }, (_, i) => {
        const [x, y] = at(i + 1);
        return <path key={i} d={`M${x * 0.1},${y * 0.1} L${x},${y}`} stroke={shade(p.shell, -0.25)} strokeWidth="2.6" strokeLinecap="round" />;
      })}
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at(i + 0.5, 0.96);
        return <path key={i} d={`M${x * 0.3},${y * 0.3} L${x},${y}`} stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.32" />;
      })}
      {/* pearls along the rim, chasing */}
      {Array.from({ length: n + 1 }, (_, i) => {
        const [x, y] = at(i, 1);
        return (
          <circle key={i} cx={x} cy={y} r="5.5" fill="#F4FFFC" stroke={INK} strokeWidth="1">
            <animate attributeName="fill" values={`#F4FFFC;${p.glow};#F4FFFC`} dur="2s" begin={`-${(i * 0.2).toFixed(1)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
    </g>
  );
}

// ---- People and furniture ---------------------------------------------------------------
const SKIN = ['#F2C9A5', '#8D5A3C', '#D9A27A', '#5F3B28', '#F0D2B6', '#B97A53'];
const HAIR = ['#2B1B14', '#6B3E22', '#111418', '#C98B45', '#8A8F98', '#3A2430'];

function Seat({ x, y, i, p, guest }: { x: number; y: number; i: number; p: P; guest: boolean }) {
  const c = shade(p.paper, -0.04);
  const [hx, hy] = S([x + 0.36, y + 0.34, 1.72]);
  const [bx, by] = S([x + 0.36, y + 0.36, 0.55]);
  const outfit = [p.pop, p.waterTop, p.lamp, shade(p.waterDeep, 0.25), p.shell, shade(p.pop, 0.35)][(i * 5) % 6];
  const dur = [2, 3, 6][i % 3];
  return (
    <g>
      <Contact x={x + 0.3} y={y + 0.5} r={0.42} />
      {([[0.06, 0.06], [0.66, 0.06], [0.06, 0.66], [0.66, 0.66]] as const).map(([a, b], k) => {
        const [x1, y1] = S([x + a, y + b, 0]);
        return <line key={k} x1={x1} y1={y1} x2={x1} y2={y1 - 0.5 * U} stroke={shade(c, -0.35)} strokeWidth="3" />;
      })}
      <IsoBox x={x} y={y} z={0.45} w={0.72} d={0.72} h={0.1} color={c} u={U} ink={ink} />
      {guest && (
        <g>
          {/* leaning in to see */}
          <animateTransform attributeName="transform" type="translate" values="0 0;1.5 -2;0 0" dur={`${dur}s`} begin={`-${(i * 0.37) % dur}s`} repeatCount="indefinite" {...ease2} />
          <path d={`M${bx - 13},${by} C${bx - 16},${by - 24} ${bx - 11},${by - 36} ${bx},${by - 37} C${bx + 11},${by - 36} ${bx + 16},${by - 24} ${bx + 13},${by} Z`} fill={outfit} stroke={INK} strokeWidth="1.2" />
          <circle cx={hx} cy={hy} r="9.6" fill={SKIN[(i * 7) % 6]} stroke={INK} strokeWidth="1.2" />
          {i % 3 === 0 ? (
            <path d={`M${hx - 10},${hy + 7} C${hx - 14},${hy - 14} ${hx + 11},${hy - 17} ${hx + 9.5},${hy - 1} C${hx + 8},${hy + 9} ${hx - 2},${hy + 11} ${hx - 10},${hy + 7} Z`} fill={HAIR[(i * 5) % 6]} stroke={INK} strokeWidth="1" />
          ) : (
            <path d={`M${hx - 9.6},${hy + 1} C${hx - 11},${hy - 13} ${hx + 10},${hy - 14} ${hx + 9.6},${hy - 3} C${hx + 4},${hy + 3} ${hx - 5},${hy + 5} ${hx - 9.6},${hy + 1} Z`} fill={HAIR[(i * 5) % 6]} stroke={INK} strokeWidth="1" />
          )}
        </g>
      )}
      <IsoBox x={x} y={y + 0.64} z={0.55} w={0.72} d={0.09} h={0.72} color={c} u={U} ink={ink} />
    </g>
  );
}

function Couple({ p }: { p: P }) {
  const lean = '0;0.42;0.54;0.68;0.78;1';
  const sp = { calcMode: 'spline', keySplines: '0 0 1 1;0.45 0 0.2 1;0 0 1 1;0.45 0 0.2 1;0 0 1 1' } as const;
  const [ax, ay] = S([5.52, 2.5, 0.12]);
  const [bx, by] = S([6.48, 2.5, 0.12]);
  return (
    <g>
      <Contact x={6} y={2.6} r={0.9} k={0.4} />
      {/* Oskar */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;-9 -5;-9 -5;0 0;0 0" keyTimes={lean} dur={`${LOOP}s`} repeatCount="indefinite" {...sp} />
        <path d={`M${bx - 11},${by} L${bx - 12},${by - 34} C${bx - 14},${by - 62} ${bx + 14},${by - 62} ${bx + 12},${by - 34} L${bx + 11},${by} Z`} fill={shade(p.waterDeep, -0.35)} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={`M${bx - 6},${by - 55} L${bx - 1},${by - 38} L${bx + 3},${by - 56} Z`} fill="#FFFFFF" />
        <circle cx={bx - 5} cy={by - 47} r="2.4" fill={p.pop} />
        <line x1={bx} y1={by} x2={bx} y2={by - 24} stroke={INK} strokeWidth="1.2" />
        <circle cx={bx} cy={by - 69} r="11" fill="#E3B48C" stroke={INK} strokeWidth="1.3" />
        <path d={`M${bx - 6},${by - 78} C${bx},${by - 86} ${bx + 15},${by - 82} ${bx + 11},${by - 64} C${bx + 7},${by - 72} ${bx + 2},${by - 76} ${bx - 6},${by - 78} Z`} fill="#6B3E22" stroke={INK} strokeWidth="1" />
      </g>
      {/* Ines */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;9 5;9 5;0 0;0 0" keyTimes={lean} dur={`${LOOP}s`} repeatCount="indefinite" {...sp} />
        <path d={`M${ax - 8},${ay - 72} C${ax - 26},${ay - 46} ${ax - 34},${ay - 14} ${ax - 38},${ay + 2} L${ax - 4},${ay + 4} Z`} fill="#FFFFFF" opacity="0.75" stroke={INK} strokeWidth="1" />
        <path d={`M${ax - 8},${ay - 56} C${ax - 10},${ay - 38} ${ax - 9},${ay - 34} ${ax - 23},${ay} Q${ax},${ay + 9} ${ax + 22},${ay} C${ax + 9},${ay - 34} ${ax + 10},${ay - 40} ${ax + 8},${ay - 56} Z`} fill="#FFFFFF" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={`M${ax - 12},${ay - 14} Q${ax},${ay - 7} ${ax + 13},${ay - 14}`} fill="none" stroke={shade(p.shell, -0.2)} strokeWidth="1.6" />
        <circle cx={ax} cy={ay - 67} r="10.5" fill="#A56B47" stroke={INK} strokeWidth="1.3" />
        <path d={`M${ax + 6},${ay - 76} C${ax - 2},${ay - 85} ${ax - 16},${ay - 78} ${ax - 12},${ay - 60} C${ax - 5},${ay - 62} ${ax - 1},${ay - 70} ${ax + 6},${ay - 76} Z`} fill="#1E1310" stroke={INK} strokeWidth="1" />
        <circle cx={ax - 11} cy={ay - 78} r="5" fill="#1E1310" stroke={INK} strokeWidth="1" />
        {/* bouquet */}
        {[[10, -38], [16, -42], [13, -33], [19, -35]].map(([dx, dy], i) => (
          <circle key={i} cx={ax + dx} cy={ay + dy} r="5" fill={i % 2 ? p.lamp : p.pop} stroke={INK} strokeWidth="0.9" />
        ))}
      </g>
      {/* hearts let go at the kiss */}
      {[[0, 0, 1], [-26, 0.03, 0.7], [24, 0.05, 0.8], [6, 0.1, 0.55]].map(([dx, d, s], i) => {
        const hx = (ax + bx) / 2 + dx;
        const hy = (ay + by) / 2 - 92;
        const t = (k: number) => (k + d).toFixed(3);
        return (
          <g key={i} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${t(0.53)};${t(0.555)};${t(0.72)};${t(0.86)};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values={`${hx} ${hy + 10};${hx} ${hy + 10};${hx + dx * 0.5} ${hy - 82};${hx + dx * 0.5} ${hy - 82}`} keyTimes={`0;${t(0.53)};${t(0.86)};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <path transform={`scale(${s * 1.25})`} d="M0,8 C-18,-4 -10,-17 0,-8 C10,-17 18,-4 0,8 Z" fill={p.pop} stroke={INK} strokeWidth="1.2" />
          </g>
        );
      })}
    </g>
  );
}

function CakeTable({ p }: { p: P }) {
  const x = 10.5;
  const y = 2.2;
  const [tx, ty] = S([x, y, 2.55]);
  return (
    <g>
      <Contact x={x} y={y + 0.2} r={0.95} />
      <IsoCylinder x={x} y={y} r={0.72} h={0.95} color={shade(p.paper, 0.4)} u={U} ink={ink} />
      <IsoCylinder x={x} y={y} z={0.95} r={0.52} h={0.5} color={p.shell} u={U} ink={ink} />
      <IsoCylinder x={x} y={y} z={1.45} r={0.36} h={0.45} color={shade(p.pop, 0.3)} u={U} ink={ink} />
      <IsoCylinder x={x} y={y} z={1.9} r={0.21} h={0.4} color={shade(p.shell, 0.3)} u={U} ink={ink} />
      <circle cx={tx} cy={ty} r="15" fill={p.glow} opacity="0.4" filter="url(#pu-soft)" />
      <circle cx={tx} cy={ty + 3} r="6" fill="#F4FFFC" stroke={INK} strokeWidth="1.1" />
    </g>
  );
}

function Gifts({ p }: { p: P }) {
  return (
    <g>
      <Contact x={1.4} y={2.5} r={0.95} />
      <IsoBox x={0.9} y={1.5} w={0.95} d={0.95} h={0.85} color={p.pop} u={U} ink={ink} />
      <IsoBox x={1.28} y={1.49} w={0.2} d={0.97} h={0.87} color={p.paper} u={U} ink={ink} />
      <IsoBox x={1.0} y={1.65} z={0.86} w={0.65} d={0.65} h={0.5} color={p.lamp} u={U} ink={ink} />
      <IsoBox x={1.25} y={1.64} z={0.86} w={0.15} d={0.67} h={0.52} color={shade(p.pop, 0.1)} u={U} ink={ink} />
      <IsoBox x={1.9} y={2.05} w={0.7} d={0.7} h={0.5} color={p.waterTop} u={U} ink={ink} />
      <IsoBox x={2.17} y={2.04} w={0.16} d={0.72} h={0.52} color={p.paper} u={U} ink={ink} />
    </g>
  );
}

function Photographer({ p }: { p: P }) {
  const [x, y] = S([3.55, 3.05, 0]);
  return (
    <g>
      <Contact x={3.55} y={3.1} r={0.4} />
      <path d={`M${x - 10},${y} L${x - 11},${y - 30} C${x - 13},${y - 56} ${x + 13},${y - 56} ${x + 11},${y - 30} L${x + 9},${y} Z`} fill={shade(p.floor, -0.45)} stroke={INK} strokeWidth="1.2" />
      <circle cx={x} cy={y - 62} r="10" fill="#8D5A3C" stroke={INK} strokeWidth="1.2" />
      <path d={`M${x - 10},${y - 62} C${x - 12},${y - 77} ${x + 11},${y - 77} ${x + 9},${y - 66} Z`} fill={p.pop} stroke={INK} strokeWidth="1" />
      <rect x={x + 5} y={y - 66} width="15" height="11" rx="2.5" fill="#12242D" stroke={INK} strokeWidth="1" />
      <circle cx={x + 19} cy={y - 60.5} r="4.2" fill="#8FD6E6" stroke={INK} strokeWidth="1" />
      {p.flash && (
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;0.15;0.9;0;0" keyTimes="0;0.545;0.555;0.575;0.59;0.62;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <circle cx={x + 16} cy={y - 68} r="64" fill="#ffffff" opacity="0.6" filter="url(#pu-soft)" />
          <path d={`M${x + 16},${y - 110} L${x + 21},${y - 74} L${x + 58},${y - 68} L${x + 21},${y - 62} L${x + 16},${y - 26} L${x + 11},${y - 62} L${x - 26},${y - 68} L${x + 11},${y - 74} Z`} fill="#ffffff" />
        </g>
      )}
    </g>
  );
}

/** Cut-paper coral standing on the page, with its glue tab. */
function PaperReef({ x, y, w, h, c, k }: { x: number; y: number; w: number; h: number; c: string; k: number }) {
  const W = w * U;
  const H = h * U;
  const n = 4;
  // Fat rounded fingers with round valleys: tube coral cut from card.
  const step = W / n;
  let d = `M0,0`;
  for (let i = 0; i < n; i++) {
    const a = step * i;
    const t = H * (0.62 + 0.38 * rand(i * 3.3 + k));
    const r = step * 0.38;
    d += ` L${a + 1},${-t + r} A${r},${r} 0 0 1 ${a + 1 + r * 2},${-t + r} L${a + 1 + r * 2},${-H * 0.34}`;
    if (i < n - 1) d += ` A${(step - r * 2) / 2},${(step - r * 2) / 2} 0 0 0 ${a + 1 + step},${-H * 0.34}`;
  }
  d += ` L${step * (n - 1) + 1 + step * 0.76},0 Z`;
  return (
    <Standing x={x} y={y}>
      <path d={d} transform="translate(-5 -2)" fill={shade(c, -0.4)} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <path d={d} fill={c} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={W * (0.08 + 0.84 * rand(i * 2.1 + k))} cy={-H * (0.08 + 0.4 * rand(i * 4.7 + k))} r="2.4" fill={shade(c, 0.35)} />
      ))}
    </Standing>
  );
}

function StringLights({ p }: { p: P }) {
  const [ax, ay] = S([0.1, 0, 6.6]);
  const [bx, by] = S([0.15, 8.75, 3.5]);
  const [gx, gy] = S([0.15, 8.75, 0]);
  const cx = (ax + bx) / 2;
  const cy = (ay + by) / 2 + 96;
  const q = (t: number): [number, number] => [(1 - t) ** 2 * ax + 2 * (1 - t) * t * cx + t * t * bx, (1 - t) ** 2 * ay + 2 * (1 - t) * t * cy + t * t * by];
  return (
    <g>
      <line x1={gx} y1={gy} x2={bx} y2={by} stroke={shade(p.paper, -0.35)} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${ax},${ay} Q${cx},${cy} ${bx},${by}`} fill="none" stroke={shade(p.paper, -0.3)} strokeWidth="2" />
      {Array.from({ length: 11 }, (_, i) => {
        const [x, y] = q((i + 0.7) / 11.4);
        return (
          <g key={i}>
            <circle cx={x} cy={y + 9} r="17" fill={p.lamp} opacity="0.34" filter="url(#pu-soft)" />
            <circle cx={x} cy={y + 9} r="6" fill={p.lamp} stroke={INK} strokeWidth="1">
              <Flicker dur={LOOP} seed={i + 2} low={0.45} />
            </circle>
          </g>
        );
      })}
    </g>
  );
}

function Envelope({ p }: { p: P }) {
  // Lies on the table, half under the card.
  const z = -0.3;
  const c = shade(p.pop, dark(p.table) ? -0.08 : 0.08);
  const q = (x: number, y: number): P3 => [x, y, z];
  const [hx, hy] = S([12.95, 5.1, z]);
  return (
    <g>
      <polygon points={poly([q(6.6, 2.2), q(14.6, 2.2), q(14.6, 8.2), q(6.6, 8.2)])} fill="#010C12" opacity="0.45" filter="url(#pu-soft)" transform="translate(-10 18)" />
      <polygon points={poly([q(6.6, 2), q(14.6, 2), q(14.6, 8), q(6.6, 8)])} fill={c} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points={poly([q(14.6, 2), q(12.6, 5.1), q(14.6, 8)])} fill={shade(c, 0.14)} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      <polyline points={poly([q(12.6, 5.1), q(6.6, 8)])} fill="none" stroke={shade(c, -0.25)} strokeWidth="1.5" />
      <ellipse cx={hx} cy={hy} rx="25" ry="15" fill={p.glow} stroke={INK} strokeWidth="1.3" />
      <path transform={`translate(${hx} ${hy + 1}) scale(1.15 0.7)`} d="M0,9 C-18,-4 -10,-17 0,-8 C10,-17 18,-4 0,9 Z" fill={shade(p.glow, -0.45)} />
    </g>
  );
}

/** A jellyfish that has drifted out of the card. */
function Escapee({ x, y, s, c, k }: { x: number; y: number; s: number; c: string; k: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;16 -26;0 0" dur={`${LOOP}s`} begin={`-${k}s`} repeatCount="indefinite" {...ease2} />
        <TankJelly x={0} y={0} s={s} c={c} dur={3} k={k} />
      </g>
    </g>
  );
}

export default function PopUpInvitation(p: P) {
  const onTable = dark(p.table) ? p.glow : p.waterDeep;
  const names = `${p.name1} & ${p.name2}`.toUpperCase();
  const nameSize = Math.min(31, 360 / (names.length * 0.88));
  const rows = [4.35, 5.65, 6.95];
  const left = [1.35, 2.5, 3.65];
  const right = [7.35, 8.5, 9.65];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="pu-table" cx="0.5" cy="0.52" r="0.68">
          <stop offset="0" stopColor={p.tableGlow} />
          <stop offset="1" stopColor={p.table} />
        </radialGradient>
        <linearGradient id="pu-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.waterTop} />
          <stop offset="1" stopColor={p.waterDeep} />
        </linearGradient>
        <radialGradient id="pu-shell" cx="0.5" cy="0.95" r="0.95">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor={shade(p.shell, 0.3)} />
          <stop offset="1" stopColor={shade(p.shell, -0.12)} />
        </radialGradient>
        <radialGradient id="pu-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <clipPath id="pu-tank">
          <rect x={TX} y={TB - TH} width={TW} height={TH} rx="9" />
        </clipPath>
        <filter id="pu-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="pu-soft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="pu-wide" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      {/* ── Table ── */}
      <rect width="1200" height="900" fill="url(#pu-table)" />
      {Array.from({ length: 34 }, (_, i) => {
        const x = rand(i * 3.1) * 1200;
        const y = rand(i * 7.7) * 900;
        const dur = [2, 3, 6][i % 3];
        return (
          <circle key={i} cx={x} cy={y} r={1 + rand(i * 1.9) * 2.6} fill={onTable} opacity="0.4">
            <animate attributeName="opacity" values="0.08;0.6;0.08" dur={`${dur}s`} begin={`-${(rand(i * 5.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="cy" values={`${y};${y - 26};${y}`} dur="6s" begin={`-${(rand(i * 2.3) * 6).toFixed(2)}s`} repeatCount="indefinite" {...ease2} />
          </circle>
        );
      })}

      <g transform={`translate(${OX} ${OY - 10}) scale(0.97)`}>
        <polygon points={poly([[-0.4, -0.2, -0.3], [12.6, -0.2, -0.3], [12.6, 9.8, -0.3], [-0.4, 9.8, -0.3]])} fill="#010C12" opacity="0.6" filter="url(#pu-wide)" transform="translate(-16 30)" />
        <Envelope p={p} />

        {/* ── Back page ── */}
        <IsoBox x={0} y={-0.22} w={12} d={0.22} h={7.55} color={p.paper} u={U} ink={ink} />
        {/* the page itself, lit by the room rather than shaded like a box side */}
        <polygon points={poly([[0, 0, 0], [12, 0, 0], [12, 0, 7.55], [0, 0, 7.55]])} fill={shade(p.paper, -0.07)} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <Standing y={0}>
          <Tank p={p} />
          <text x={6 * U} y={-6.62 * U} textAnchor="middle" fontFamily={FONTS.rubikmono} fontSize={nameSize} letterSpacing="1.5" fill={shade(p.waterDeep, -0.1)}>
            {names}
          </text>
        </Standing>

        {/* ── Floor page ── */}
        <IsoBox x={0} y={0} z={-0.22} w={12} d={9.4} h={0.22} color={p.paper} u={U} ink={ink} />
        <polygon points={poly([[0.45, 0.02, 0.005], [11.55, 0.02, 0.005], [11.55, 8.2, 0.005], [0.45, 8.2, 0.005]])} fill={p.floor} stroke={shade(p.floor, -0.35)} strokeWidth="1.2" />
        <polygon points={poly([[0.45, 0.02, 0.006], [11.55, 0.02, 0.006], [11.55, 1.5, 0.006], [0.45, 1.5, 0.006]])} fill={p.waterTop} opacity="0.3">
          <animate attributeName="opacity" values="0.2;0.4;0.2" dur="3s" repeatCount="indefinite" />
        </polygon>
        {/* parquet */}
        <g stroke={shade(p.floor, 0.16)} strokeWidth="1" opacity="0.5">
          {Array.from({ length: 8 }, (_, i) => (
            <polyline key={i} points={poly([[0.45, i + 0.9, 0.008], [11.55, i + 0.9, 0.008]])} fill="none" />
          ))}
          {Array.from({ length: 40 }, (_, i) => {
            const x = 0.9 + ((i * 2.35) % 10.4);
            const y = Math.floor(i / 5) + 0.9 - 1;
            return y < 0 ? null : <polyline key={`s${i}`} points={poly([[x, y, 0.008], [x, y + 1, 0.008]])} fill="none" />;
          })}
        </g>
        {/* aisle, with petals */}
        <polygon points={poly([[5.2, 2, 0.012], [6.8, 2, 0.012], [6.8, 8.2, 0.012], [5.2, 8.2, 0.012]])} fill={shade(p.paper, -0.03)} stroke={INK} strokeWidth="1.1" />
        <polyline points={poly([[5.34, 2, 0.014], [5.34, 8.2, 0.014]])} stroke={p.pop} strokeWidth="2" fill="none" />
        <polyline points={poly([[6.66, 2, 0.014], [6.66, 8.2, 0.014]])} stroke={p.pop} strokeWidth="2" fill="none" />
        {Array.from({ length: 30 }, (_, i) => {
          const [x, y] = S([5.5 + rand(i * 2.9) * 1.0, 3.4 + rand(i * 6.3) * 4.6, 0.02]);
          return <ellipse key={i} cx={x} cy={y} rx="4.2" ry="2.4" transform={`rotate(${rand(i) * 90 - 45} ${x} ${y})`} fill={i % 3 ? p.pop : shade(p.pop, 0.45)} />;
        })}
        <Printed x={6} y={8.97} size={23} fill={shade(p.waterDeep, -0.1)}>
          {p.date.toUpperCase()}
        </Printed>

        {/* ── Pop-ups, back to front ── */}
        <PaperReef x={2.7} y={0.75} w={1.5} h={1.7} c={shade(p.floor, 0.18)} k={3} />
        <PaperReef x={8.2} y={0.75} w={1.4} h={1.9} c={shade(p.floor, 0.18)} k={8} />
        <Gifts p={p} />
        {(() => {
          const [x, y] = S([6, 2.3, 0]);
          return (
            <ellipse cx={x} cy={y} rx="215" ry="112" fill="url(#pu-pool)">
              <animate attributeName="opacity" values="0.65;1;0.65" dur="3s" repeatCount="indefinite" />
            </ellipse>
          );
        })()}
        <Standing x={6} y={1.45}>
          <ShellArch p={p} />
        </Standing>
        <IsoCylinder x={6} y={2.35} r={1.12} h={0.12} color={p.paper} u={U} ink={ink} />
        <CakeTable p={p} />
        <Couple p={p} />
        <Photographer p={p} />
        {rows.map((y, r) => (
          <g key={y}>
            {[...left, ...right].map((x, c) => {
              const i = r * 6 + c;
              return <Seat key={x} x={x} y={y} i={i} p={p} guest={i !== 9 && i !== 14} />;
            })}
          </g>
        ))}
        <PaperReef x={0.55} y={8.05} w={1.5} h={1.15} c={p.pop} k={1} />
        <PaperReef x={9.9} y={8.05} w={1.55} h={1.25} c={p.pop} k={5} />
        <StringLights p={p} />
      </g>

      {/* ── Drifted out of the page ── */}
      <Escapee x={150} y={210} s={1.7} c={onTable} k={0.6} />
      <Escapee x={318} y={112} s={1.05} c={p.pop} k={2.4} />
      <Escapee x={1096} y={690} s={1.1} c={onTable} k={3.4} />
    </svg>
  );
}
