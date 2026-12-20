import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Keystroke Foundry',
  description:
    'Landing-page hero for Torque: keystrokes leave a keyboard as glowing packets, a machine with a spinning cog and a frame-rate gauge turns them into frames, and finished frames roll down a conveyor beside a monitor reading 120 FPS. Lasers sweep, keys press, the beacon flashes once per loop.',
  tags: ['hero', 'isometric', 'developer', 'machine', 'animated svg', 'rave'],
};

// Every SMIL duration divides 4 s (4, 2, 1, 0.5, 0.25).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 4 };

export const schema = z.object({
  sign: text('Machine sign').default('TORQUE'),
  counter: text('Monitor counter').default('120 FPS'),
  bgTop: color('Backdrop top').default('#0B0B0B'),
  bgBottom: color('Backdrop bottom').default('#1C1C1C'),
  floor: color('Floor').default('#232323'),
  machine: color('Machine').default('#2E2E2E'),
  keys: color('Keycaps').default('#F0FFE0'),
  accent: color('Acid light').default('#C6FF00'),
  accent2: color('Magenta light').default('#FF00E5'),
  pop: color('Cyan light').default('#00F0FF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  ultraviolet: { bgTop: '#0A0014', bgBottom: '#24003D', floor: '#2A0848', machine: '#3A1060', keys: '#FBEFFF', accent: '#B026FF', accent2: '#FF2E88', pop: '#FFD600' },
  lava: { bgTop: '#120503', bgBottom: '#3A140A', floor: '#3A1A10', machine: '#4A2216', keys: '#FFEDE0', accent: '#FF4D00', accent2: '#FFB000', pop: '#FF2E63' },
  studio: { bgTop: '#D7DEE4', bgBottom: '#F4F7F9', floor: '#C3CCD4', machine: '#F4F6F8', keys: '#FFFFFF', accent: '#3D5AFE', accent2: '#FF3DB4', pop: '#00B3C7' },
  blueprint: { bgTop: '#082A66', bgBottom: '#134AA8', floor: '#0F3B8C', machine: '#1A57C0', keys: '#EAF2FF', accent: '#FFDD00', accent2: '#7FB2FF', pop: '#FFFFFF', counter: '140 MB' },
};

type P = z.infer<typeof schema>;

const U = 46;
const OX = 452;
const OY = 190;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const INK = 'rgba(0,0,0,0.55)';
const ink = { stroke: INK, strokeWidth: 1.2 };
const MOMENT = 0.75; // the beacon flash, at 3 s

/** Transform for drawing in a left-face plane (y = const): local x runs along +x, local y runs down. */
const leftPlane = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `translate(${a.toFixed(1)} ${b.toFixed(1)}) matrix(${C30}, 0.5, 0, 1, 0, 0)`;
};
/** Transform for a right-face plane (x = const): local x runs along −y (toward screen right). */
const rightPlane = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `translate(${a.toFixed(1)} ${b.toFixed(1)}) matrix(${C30}, -0.5, 0, 1, 0, 0)`;
};

const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150;
};

function Lasers({ p }: { p: P }) {
  const beam = (x: number, c: string, from: number, to: number, dur: number) => (
    <g style={{ mixBlendMode: 'screen' }}>
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`${from} ${x} -40;${to} ${x} -40;${from} ${x} -40`} dur={`${dur}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
        <polygon points={`${x - 2},-40 ${x + 2},-40 ${x + 70},900 ${x - 70},900`} fill={`url(#kf-beam-${c === p.accent ? 'a' : 'b'})`} opacity="0.55" />
      </g>
    </g>
  );
  return (
    <g>
      {beam(160, p.accent, -24, 6, 4)}
      {beam(1040, p.accent2, 26, -4, 4)}
      {beam(620, p.accent, -8, 10, 2)}
    </g>
  );
}

function Haze() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 36; i++) {
    const x = rand(i * 3.3) * 1200;
    const y = 200 + rand(i * 5.1) * 650;
    const dur = [4, 2][i % 2];
    out.push(
      <circle key={i} cx={x} cy={y} r={0.8 + rand(i * 1.7) * 1.8} fill="#ffffff">
        <animate attributeName="cy" values={`${y};${y - 50}`} dur={`${dur}s`} begin={`-${(rand(i * 9.2) * dur).toFixed(2)}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.6;0" dur={`${dur}s`} begin={`-${(rand(i * 9.2) * dur).toFixed(2)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

/** Soft cast shadow on the floor, toward +y (light from back-right). */
function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.35;
  return <polygon points={poly([[x, y + d, 0.01], [x + w, y + d, 0.01], [x + w + l * 0.2, y + d + l, 0.01], [x + l * 0.2, y + d + l, 0.01]])} fill="#000" opacity="0.4" filter="url(#kf-blur)" />;
}

function Keyboard({ p }: { p: P }) {
  const x0 = 0.6;
  const y0 = 6;
  const cols = 7;
  const rows = 3;
  const k = 0.5;
  const keys: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + 0.25 + c * 0.55;
      const y = y0 + 0.25 + r * 0.6;
      const i = r * cols + c;
      const special = i === 6 || i === 13;
      const presses = [2, 9, 11, 16, 4, 18].indexOf(i);
      keys.push(
        <g key={i}>
          {presses >= 0 && (
            <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 3;0 0;0 0" keyTimes={`0;${(presses / 6).toFixed(3)};${(presses / 6 + 0.03).toFixed(3)};${(presses / 6 + 0.08).toFixed(3)};1`} dur="2s" repeatCount="indefinite" />
          )}
          <IsoBox x={x} y={y} z={0.5} w={k} d={k} h={0.18} color={special ? p.accent : presses >= 0 ? shade(p.keys, -0.05) : p.keys} u={U} ink={ink} />
          {presses >= 0 && (
            <polygon points={poly([[x, y, 0.69], [x + k, y, 0.69], [x + k, y + k, 0.69], [x, y + k, 0.69]])} fill={p.accent} opacity="0">
              <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${(presses / 6).toFixed(3)};${(presses / 6 + 0.03).toFixed(3)};${(presses / 6 + 0.12).toFixed(3)};1`} dur="2s" repeatCount="indefinite" />
            </polygon>
          )}
        </g>,
      );
    }
  }
  return (
    <g>
      <Shadow x={x0} y={y0} w={4.2} d={2.1} h={1.4} />
      <IsoBox x={x0} y={y0} w={4.2} d={2.1} h={0.5} color={p.machine} u={U} ink={ink} />
      {/* spacebar row */}
      <IsoBox x={x0 + 1.1} y={y0 + 1.85 - 0.05} z={0.5} w={2} d={0.0001} h={0.0001} color={p.machine} u={U} ink={{ strokeWidth: 0 }} />
      {keys}
      {/* RGB underglow strip on the front edge */}
      <polyline points={poly([[x0, y0 + 2.1, 0.05], [x0 + 4.2, y0 + 2.1, 0.05]])} stroke={p.accent2} strokeWidth="3" filter="url(#kf-glow)">
        <animate attributeName="stroke" values={`${p.accent2};${p.pop};${p.accent};${p.accent2}`} dur="4s" repeatCount="indefinite" />
      </polyline>
    </g>
  );
}

function Machine({ p }: { p: P }) {
  const x = 6;
  const y = 2.4;
  const w = 4;
  const d = 3.6;
  const h = 3.2;
  const Y = y + d; // left face plane
  const X = x + w; // right face plane
  const dark = shade(p.machine, -0.45);
  const [bx, by] = S([x + 1.2, y + 1.2, h + 0.9]); // beacon
  return (
    <g>
      <Shadow x={x} y={y} w={w} d={d} h={h} />
      <IsoBox x={x} y={y} w={w} d={d} h={h} color={p.machine} u={U} ink={ink} />
      {/* plinth */}
      <IsoBox x={x - 0.1} y={y - 0.1} w={w + 0.2} d={d + 0.2} h={0.3} color={shade(p.machine, -0.25)} u={U} ink={ink} />
      {/* hazard band along the plinth front */}
      <g transform={leftPlane(x, Y + 0.1, 0.3)}>
        <clipPath id="kf-haz">
          <rect x="0" y="0" width={w * U + 7} height={0.3 * U} />
        </clipPath>
        <g clipPath="url(#kf-haz)">
          <rect x="0" y="0" width={w * U + 7} height={0.3 * U} fill={p.accent} />
          {Array.from({ length: 16 }, (_, i) => (
            <polygon key={i} points={`${i * 12},0 ${i * 12 + 6},0 ${i * 12 - 4},${0.3 * U} ${i * 12 - 10},${0.3 * U}`} fill="#0B0B0B" />
          ))}
        </g>
      </g>

      {/* Left face: sign band + frame-rate gauge */}
      <g transform={leftPlane(x, Y, h)}>
        <rect x={10} y={10} width={w * U - 20} height={26} fill={dark} stroke={INK} />
        <text x={(w * U) / 2} y={31} textAnchor="middle" fontFamily={FONTS.anton} fontSize="22" letterSpacing="3" fill={p.accent} filter="url(#kf-glow)">
          {p.sign}
          <animate attributeName="opacity" values="1;1;0.35;1;0.5;1;1" keyTimes="0;0.4;0.41;0.43;0.44;0.46;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
        {/* gauge */}
        <circle cx={46} cy={74} r={26} fill={dark} stroke={shade(p.machine, 0.25)} strokeWidth="3" />
        <path d="M26,84 A22,22 0 1 1 66,84" fill="none" stroke={shade(p.machine, 0.35)} strokeWidth="3" strokeDasharray="2 4" />
        <path d="M58,58 A22,22 0 0 1 66,84" fill="none" stroke={p.accent2} strokeWidth="4" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-110 46 74;95 46 74;82 46 74;100 46 74;90 46 74;-110 46 74" keyTimes="0;0.2;0.35;0.5;0.85;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <line x1={46} y1={74} x2={46} y2={54} stroke={p.accent} strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx={46} cy={74} r={4} fill={p.accent} />
        {/* status LEDs */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={92 + i * 12} y={62} width={8} height={8} rx={2} fill={[p.accent, p.pop, p.accent, p.accent2][i]}>
            <Flicker dur={LOOP / 2} seed={i + 3} low={0.25} />
          </rect>
        ))}
        <rect x={90} y={78} width={52} height={5} fill={shade(p.machine, 0.15)} />
        <rect x={90} y={88} width={36} height={5} fill={shade(p.machine, 0.15)} />
      </g>

      {/* Right face: porthole with a spinning cog, and the output slot */}
      <g transform={rightPlane(X, Y, h)}>
        <circle cx={58} cy={44} r={30} fill={dark} stroke={shade(p.machine, 0.3)} strokeWidth="4" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 58 44;360 58 44" dur="2s" repeatCount="indefinite" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={54} y={18} width={8} height={10} rx={1.5} fill={p.accent} transform={`rotate(${i * 45} 58 44)`} />
          ))}
          <circle cx={58} cy={44} r={17} fill={p.accent} />
          <circle cx={58} cy={44} r={7} fill={dark} />
        </g>
        <circle cx={58} cy={44} r={30} fill="url(#kf-glass)" />
        {/* slot where frames leave */}
        <rect x={34} y={h * U - 52} width={58} height={44} rx={3} fill="#050505" stroke={p.accent} strokeWidth="1.5" />
        <rect x={34} y={h * U - 52} width={58} height={44} rx={3} fill={p.accent} opacity="0.15">
          <animate attributeName="opacity" values="0.1;0.35;0.1" dur="1s" repeatCount="indefinite" />
        </rect>
        {/* vents */}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={100} y={20 + i * 10} width={20} height={4} rx={2} fill={dark} />
        ))}
      </g>

      {/* Roof: twin fans + beacon */}
      {[
        [x + 2.6, y + 1.1],
        [x + 2.6, y + 2.6],
      ].map(([fx, fy], i) => {
        const [cx, cy] = S([fx, fy, h]);
        return (
          <g key={i}>
            <ellipse cx={cx} cy={cy} rx={0.62 * U * 1.22} ry={0.62 * U * 0.7} fill={dark} stroke={INK} />
            <g transform={`translate(${cx} ${cy}) scale(1 0.577)`}>
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur={i ? '0.5s' : '1s'} repeatCount="indefinite" />
                {[0, 120, 240].map((a) => (
                  <path key={a} transform={`rotate(${a})`} d="M0,-2 C10,-8 22,-8 25,0 C18,2 8,3 0,2 Z" fill={shade(p.machine, 0.45)} />
                ))}
              </g>
            </g>
            <circle cx={cx} cy={cy} r={3} fill={p.accent} />
          </g>
        );
      })}
      <IsoBox x={x + 0.9} y={y + 0.9} z={h} w={0.6} d={0.6} h={0.5} color={dark} u={U} ink={ink} />
      <g filter="url(#kf-glow)">
        <rect x={bx - 13} y={by - 22} width={26} height={22} rx={4} fill={p.accent2} stroke={INK}>
          <animate attributeName="fill" values={`${p.accent2};${p.accent2};#ffffff;${p.accent};${p.accent2}`} keyTimes={`0;${MOMENT};${MOMENT + 0.02};${MOMENT + 0.08};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </rect>
      </g>
      <ellipse cx={bx} cy={by - 11} rx="10" ry="5" fill="none" stroke={p.accent} strokeWidth="3" opacity="0">
        <animate attributeName="rx" values={`10;10;260;260`} keyTimes={`0;${MOMENT};${MOMENT + 0.15};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="ry" values={`5;5;130;130`} keyTimes={`0;${MOMENT};${MOMENT + 0.15};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="stroke-width" values="6;6;6;1;1" keyTimes={`0;${MOMENT};${MOMENT + 0.01};${MOMENT + 0.15};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.01};${MOMENT + 0.15};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </ellipse>
      {/* sparks from the beacon at the moment */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const dx = Math.cos(a) * 70;
        const dy = Math.sin(a) * 40 - 20;
        return (
          <circle key={i} cx={bx} cy={by - 11} r="3" fill={i % 2 ? p.accent : p.pop} opacity="0">
            <animate attributeName="cx" values={`${bx};${bx};${bx + dx};${bx + dx}`} keyTimes={`0;${MOMENT};${MOMENT + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="cy" values={`${by - 11};${by - 11};${by - 11 + dy};${by - 11 + dy}`} keyTimes={`0;${MOMENT};${MOMENT + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.01};${MOMENT + 0.12};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
    </g>
  );
}

function Monitor({ p }: { p: P }) {
  const x = 10.6;
  const y = 0.3;
  const w = 4.8;
  const d = 0.3;
  const z = 1.4;
  const h = 3.2;
  const Y = y + d;
  const panel = shade(p.machine, -0.2);
  const screen = '#070707';
  const sw = w * U;
  const sh = h * U;
  return (
    <g>
      <IsoBox x={x + 2.1} y={y - 0.2} w={0.6} d={0.6} h={z} color={panel} u={U} ink={ink} />
      <IsoBox x={x + 1.4} y={y - 0.5} w={2} d={1.2} h={0.12} color={panel} u={U} ink={ink} />
      <IsoBox x={x} y={y} z={z} w={w} d={d} h={h} color={panel} u={U} ink={ink} />
      <g transform={leftPlane(x, Y, z + h)}>
        <rect x={8} y={8} width={sw - 16} height={sh - 16} rx={4} fill={screen} />
        {/* code rows, scrolling smoothly */}
        <clipPath id="kf-scr">
          <rect x={8} y={8} width={sw - 16} height={sh - 16} rx={4} />
        </clipPath>
        <g clipPath="url(#kf-scr)">
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -14" dur="0.5s" repeatCount="indefinite" />
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i}>
                {Array.from({ length: 1 + Math.floor(rand(i * 2.3) * 3) }, (_, k) => (
                  <rect key={k} x={18 + Math.floor(rand(i * 4.1) * 3) * 10 + k * 34} y={16 + i * 14} width={12 + rand(i * 7 + k) * 22} height={5} rx={2} fill={[p.accent, p.accent2, p.pop, '#8C8C8C'][Math.floor(rand(i * 3 + k * 5) * 4)]} opacity="0.85" />
                ))}
              </g>
            ))}
          </g>
          <rect x={8} y={sh * 0.46} width={sw - 16} height={sh * 0.46} fill={screen} opacity="0.85" />
        </g>
        <text x={18} y={sh - 22} fontFamily={FONTS.anton} fontSize="44" fill={p.accent} filter="url(#kf-glow)">
          {p.counter}
        </text>
        <rect x={18 + p.counter.length * 19.5} y={sh - 58} width={12} height={38} fill={p.pop}>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.51;1" dur="0.5s" repeatCount="indefinite" />
        </rect>
        {/* flash at the moment */}
        <rect x={8} y={8} width={sw - 16} height={sh - 16} rx={4} fill={p.accent} opacity="0">
          <animate attributeName="opacity" values="0;0;0.45;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.01};${MOMENT + 0.08};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </rect>
      </g>
    </g>
  );
}

/** Conveyor from the machine's slot to the output stack, with frames riding on it. */
function Conveyor({ p }: { p: P }) {
  const x0 = 10;
  const x1 = 15.4;
  const y0 = 4.2;
  const y1 = 5.4;
  const zt = 0.55;
  const belt = shade(p.machine, -0.35);
  const frames = [0, 1, 2, 3];
  const dx = 4.0; // world units travelled
  const [ddx, ddy] = [dx * C30 * U, dx * 0.5 * U];
  return (
    <g>
      <Shadow x={x0} y={y0} w={x1 - x0} d={y1 - y0} h={1} />
      {/* legs */}
      {[10.6, 12.6, 14.6].map((lx) => (
        <IsoBox key={lx} x={lx} y={y1 - 0.25} w={0.15} d={0.15} h={zt} color={shade(p.machine, -0.2)} u={U} ink={ink} />
      ))}
      <IsoBox x={x0} y={y0} z={zt - 0.2} w={x1 - x0} d={y1 - y0} h={0.2} color={shade(p.machine, 0.05)} u={U} ink={ink} top={false} />
      <polygon points={poly([[x0, y0, zt], [x1, y0, zt], [x1, y1, zt], [x0, y1, zt]])} fill={belt} stroke={INK} />
      {/* belt treads moving along +x */}
      {[0.3, 0.6, 0.9].map((t) => (
        <polyline key={t} points={poly([[x0, y0 + (y1 - y0) * t, zt + 0.005], [x1, y0 + (y1 - y0) * t, zt + 0.005]])} stroke={shade(p.machine, 0.2)} strokeWidth="1.5" strokeDasharray="5 9" fill="none">
          <animate attributeName="stroke-dashoffset" values="0;-14" dur="0.25s" repeatCount="indefinite" />
        </polyline>
      ))}
      {/* frames: upright screens riding the belt, two seconds each, staggered */}
      {frames.map((i) => {
        const fx = x0 + 0.2;
        const fy = y0 + 0.6;
        const begin = `-${i}s`;
        return (
          <g key={i} opacity="0">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.9;1" dur="4s" begin={begin} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values={`0 0;${ddx.toFixed(1)} ${ddy.toFixed(1)}`} dur="4s" begin={begin} repeatCount="indefinite" />
            <g transform={leftPlane(fx, fy, zt + 1.05)}>
              <rect x={0} y={0} width={1.1 * U} height={0.95 * U} rx={3} fill="#0A0A0A" stroke={[p.accent, p.accent2, p.pop, p.accent][i]} strokeWidth="2.5" />
              {[0, 1, 2].map((r) => (
                <rect key={r} x={5 + (r % 2) * 5} y={6 + r * 8} width={10 + rand(i * 3 + r) * 16} height={3.5} rx={1.5} fill={[p.accent, p.pop, p.accent2][(r + i) % 3]} />
              ))}
              <rect x={1.1 * U - 9} y={0.95 * U - 9} width={5} height={5} fill={p.accent} />
            </g>
          </g>
        );
      })}
      {/* output stack at the end */}
      {[0, 1, 2, 3, 4].map((i) => (
        <IsoBox key={i} x={x1 + 0.05} y={y0 + 0.05} z={i * 0.16} w={1.15 - (i % 2) * 0.05} d={1.1} h={0.13} color={i === 4 ? p.accent : '#151515'} u={U} ink={ink} />
      ))}
    </g>
  );
}

/** A rave speaker stack: two cabinets whose cones thump on every beat (120 BPM = 0.5 s). */
function Speakers({ x, y, p }: { x: number; y: number; p: P }) {
  const w = 1.5;
  const d = 1.3;
  const cab = shade(p.machine, -0.3);
  return (
    <g>
      <Shadow x={x} y={y} w={w} d={d} h={3} />
      {[0, 1.45].map((z, k) => (
        <g key={k}>
          <IsoBox x={x} y={y} z={z} w={w} d={d} h={1.4} color={cab} u={U} ink={ink} />
          <g transform={leftPlane(x, y + d, z + 1.4)}>
            {[
              [w * U * 0.5, 1.4 * U * 0.42, 0.3 * U],
              [w * U * 0.5, 1.4 * U * 0.84, 0.1 * U],
            ].map(([cx, cy, r], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r={r + 4} fill="#050505" stroke={shade(p.machine, 0.2)} strokeWidth="1.5" />
                <circle cx={cx} cy={cy} r={r} fill={shade(p.machine, -0.1)}>
                  <animate attributeName="r" values={`${r};${r * 1.12};${r}`} keyTimes="0;0.15;1" dur="0.5s" begin={`-${k * 0.05}s`} repeatCount="indefinite" />
                </circle>
                <circle cx={cx} cy={cy} r={r * 0.35} fill={i ? p.pop : p.accent2} />
              </g>
            ))}
          </g>
        </g>
      ))}
    </g>
  );
}

/** Crate of finished frames + a hazard cone, front right. */
function Crate({ x, y, p }: { x: number; y: number; p: P }) {
  const [cx, cy] = S([x + 2.3, y + 0.7, 0]);
  return (
    <g>
      <Shadow x={x} y={y} w={1.6} d={1.2} h={1.2} />
      <IsoBox x={x} y={y} w={1.6} d={1.2} h={0.8} color="#6B5A3A" u={U} ink={ink} />
      {[0.25, 0.55].map((z) => (
        <polyline key={z} points={poly([[x, y + 1.2, z], [x + 1.6, y + 1.2, z]])} stroke="#3E321E" strokeWidth="1.5" fill="none" />
      ))}
      <g transform={leftPlane(x, y + 1.2, 0.8)}>
        <text x={1.6 * U * 0.5} y={0.8 * U * 0.62} textAnchor="middle" fontFamily={FONTS.mono} fontWeight="700" fontSize="11" letterSpacing="1.5" fill="#1E170C">
          FRAMES
        </text>
      </g>
      {/* frames sticking out of the crate */}
      {[0.2, 0.6, 1.0].map((fx, i) => (
        <g key={i} transform={leftPlane(x + fx, y + 0.5, 1.25 - i * 0.05)}>
          <rect x={0} y={0} width={0.5 * U} height={0.5 * U} rx={2} fill="#0A0A0A" stroke={[p.accent, p.pop, p.accent2][i]} strokeWidth="2" />
        </g>
      ))}
      {/* hazard cone */}
      <path d={`M${cx - 14},${cy} L${cx},${cy - 44} L${cx + 14},${cy} Z`} fill={p.accent} stroke={INK} strokeWidth="1.2" />
      <path d={`M${cx - 9},${cy - 14} L${cx + 9},${cy - 14} L${cx + 6},${cy - 24} L${cx - 6},${cy - 24} Z`} fill="#0B0B0B" />
      <ellipse cx={cx} cy={cy + 1} rx="20" ry="9" fill={shade(p.accent, -0.35)} stroke={INK} strokeWidth="1" />
      <path d={`M${cx - 14},${cy} L${cx},${cy - 44} L${cx + 14},${cy} Z`} fill={p.accent} stroke={INK} strokeWidth="1.2" />
      <path d={`M${cx - 9},${cy - 14} L${cx + 9},${cy - 14} L${cx + 6},${cy - 24} L${cx - 6},${cy - 24} Z`} fill="#0B0B0B" />
    </g>
  );
}

/** Data cable from the keyboard to the machine, with keystroke packets running along it. */
function Cable({ p }: { p: P }) {
  const a = S([4.8, 7, 0.06]);
  const b = S([5.6, 6.6, 0.06]);
  const c = S([5.9, 6.2, 0.06]);
  const e = S([6.4, 6.0, 0.5]);
  const d = `M${a[0]},${a[1]} C${b[0]},${b[1] + 8} ${c[0]},${c[1] + 6} ${e[0]},${e[1]}`;
  return (
    <g>
      <path d={d} fill="none" stroke="#050505" strokeWidth="7" strokeLinecap="round" />
      <path d={d} fill="none" stroke={p.accent} strokeWidth="2" strokeDasharray="3 9" opacity="0.8">
        <animate attributeName="stroke-dashoffset" values="0;-12" dur="0.25s" repeatCount="indefinite" />
      </path>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-5} y={-5} width={10} height={10} rx={2} fill={[p.accent, p.pop, p.accent2, p.accent][i]} filter="url(#kf-glow)">
          <animateMotion path={d} dur="1s" begin={`-${i * 0.25}s`} repeatCount="indefinite" />
        </rect>
      ))}
    </g>
  );
}

export default function KeystrokeFoundry(p: P) {
  const light = isLight(p.bgBottom);
  // stage slab
  const SX = 16.6;
  const SY = 9;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="kf-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bgTop} />
          <stop offset="1" stopColor={p.bgBottom} />
        </linearGradient>
        <radialGradient id="kf-pool">
          <stop offset="0" stopColor={p.accent} stopOpacity={light ? 0.25 : 0.32} />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kf-pool2">
          <stop offset="0" stopColor={p.accent2} stopOpacity={light ? 0.2 : 0.3} />
          <stop offset="1" stopColor={p.accent2} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kf-beam-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="kf-beam-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent2} stopOpacity="0.9" />
          <stop offset="1" stopColor={p.accent2} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="kf-glass" cx="0.35" cy="0.3">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <pattern id="kf-dots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill={light ? '#000000' : '#ffffff'} opacity="0.12" />
        </pattern>
        <filter id="kf-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="kf-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="kf-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>

      {/* ── Room ── */}
      <rect width="1200" height="900" fill="url(#kf-bg)" />
      <rect width="1200" height="900" fill="url(#kf-dots)" />
      <Lasers p={p} />
      <ellipse cx="600" cy="520" rx="560" ry="300" fill="url(#kf-pool)">
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="900" cy="620" rx="380" ry="220" fill="url(#kf-pool2)" />
      <rect width="1200" height="900" fill={p.accent} opacity="0">
        <animate attributeName="opacity" values="0;0;0.1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.01};${MOMENT + 0.08};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
      </rect>

      <g transform={`translate(${OX} ${OY})`}>
        {/* Stage slab with hazard edge */}
        <IsoBox x={0} y={0} z={-0.7} w={SX} d={SY} h={0.7} color={shade(p.floor, -0.2)} u={U} ink={ink} top={false} />
        <polygon points={poly([[0, 0, 0], [SX, 0, 0], [SX, SY, 0], [0, SY, 0]])} fill={p.floor} stroke={INK} />
        <g stroke={light ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.07)'} strokeWidth="1">
          {Array.from({ length: Math.floor(SX) + 1 }, (_, i) => (
            <polyline key={`a${i}`} points={poly([[i, 0, 0.001], [i, SY, 0.001]])} fill="none" />
          ))}
          {Array.from({ length: SY + 1 }, (_, j) => (
            <polyline key={`b${j}`} points={poly([[0, j, 0.001], [SX, j, 0.001]])} fill="none" />
          ))}
        </g>
        <g transform={leftPlane(0, SY, 0)}>
          <clipPath id="kf-edge">
            <rect x="0" y="0" width={SX * U} height={0.7 * U} />
          </clipPath>
          <g clipPath="url(#kf-edge)" opacity="0.9">
            {Array.from({ length: 52 }, (_, i) => (
              <polygon key={i} points={`${i * 24},0 ${i * 24 + 12},0 ${i * 24 - 2},${0.7 * U} ${i * 24 - 14},${0.7 * U}`} fill={p.accent} />
            ))}
          </g>
        </g>

        <Speakers x={0.6} y={0.6} p={p} />
        <Monitor p={p} />
        <Machine p={p} />
        <Keyboard p={p} />
        <Cable p={p} />
        <Conveyor p={p} />
        <Crate x={11.4} y={6.6} p={p} />
      </g>

      <Haze />
    </svg>
  );
}
