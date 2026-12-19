import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Kiln Works',
  description:
    "Landing-page hero for Kiln: an isometric workshop where raw Claude Code sessions ride a conveyor into a brick kiln and come out as glowing glazed tablets, stacked beside an archive shelf of dated volumes. Fire flickers, smoke rises, the gauge needle sways and every loop the door flashes as a fresh tablet lands.",
  tags: ['hero', 'isometric', 'process', 'archive', 'animated svg', 'kiln'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Neon sign').default('KILN WORKS'),
  counter: text('Wall counter').default('412'),
  counterLabel: text('Counter label').default('DAYS KEPT'),
  wall: color('Wall').default('#2E120B'),
  floor: color('Floor').default('#3A1A10'),
  brick: color('Kiln brick').default('#B8482A'),
  fire: color('Fire').default('#FF4D00'),
  glaze: color('Glazed tablet').default('#FFB000'),
  raw: color('Raw session').default('#B9A79B'),
  neon: color('Neon').default('#FF2E63'),
  metal: color('Machinery').default('#4A3A36'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  daylight: { wall: '#E5CDB2', floor: '#F1E4D3', brick: '#C8553D', fire: '#F2A541', glaze: '#4F6D58', raw: '#FFFFFF', neon: '#C8553D', metal: '#7A6456' },
  gold: { wall: '#1C1C20', floor: '#26262B', brick: '#6E6A62', fire: '#C9A45C', glaze: '#E8D9B5', raw: '#8C8C88', neon: '#C9A45C', metal: '#3A3A40' },
  acid: { wall: '#121212', floor: '#1A1A1A', brick: '#3C3C3C', fire: '#C6FF00', glaze: '#00F0FF', raw: '#8A8A8A', neon: '#FF00E5', metal: '#2A2A2A' },
  ultraviolet: { wall: '#24003D', floor: '#2E0A4A', brick: '#7A2E8C', fire: '#FF2E88', glaze: '#FFD600', raw: '#B6A3C8', neon: '#B026FF', metal: '#3A1A52' },
};

type P = z.infer<typeof schema>;

const U = 45;
const LOOP = scene.loop;
const OX = 525;
const OY = 300;
const WALL = 5.6;
const INK = 'rgba(14,4,2,0.65)';
const C30 = Math.cos(Math.PI / 6);

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
/** Screen offset for a move of (dx, dy, dz) world units. */
const delta = (dx: number, dy: number, dz = 0) => {
  const [a, b] = iso([dx, dy, dz], U);
  return `${a.toFixed(1)} ${b.toFixed(1)}`;
};

/** A thin tablet (session) with two lines of "text" on top. */
function Tablet({ x, y, z, c, lines, glow }: { x: number; y: number; z: number; c: string; lines: string; glow?: boolean }) {
  return (
    <g filter={glow ? 'url(#kw-glow)' : undefined}>
      <IsoBox x={x} y={y} z={z} w={0.9} d={0.9} h={0.16} color={c} u={U} ink={{ stroke: INK, strokeWidth: 1 }} />
      <polyline points={poly([[x + 0.2, y + 0.25, z + 0.17], [x + 0.75, y + 0.25, z + 0.17]])} stroke={lines} strokeWidth="2" strokeLinecap="round" fill="none" />
      <polyline points={poly([[x + 0.2, y + 0.5, z + 0.17], [x + 0.55, y + 0.5, z + 0.17]])} stroke={lines} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
    </g>
  );
}

/** Conveyor running along x at y..y+d with legs and a moving belt seam. */
function Conveyor({ x, y, w, d, p }: { x: number; y: number; w: number; d: number; p: P }) {
  const legs: ReactNode[] = [];
  for (let i = 0; i <= Math.floor(w / 1.4); i++) {
    const lx = x + 0.2 + i * 1.4;
    legs.push(<IsoBox key={`a${i}`} x={lx} y={y + d - 0.25} w={0.15} d={0.15} h={0.6} color={shade(p.metal, -0.2)} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />);
  }
  return (
    <g>
      {legs}
      <IsoBox x={x} y={y} z={0.6} w={w} d={d} h={0.3} color={p.metal} u={U} ink={{ stroke: INK }} />
      <polygon points={poly([[x, y + 0.12, 0.905], [x + w, y + 0.12, 0.905], [x + w, y + d - 0.12, 0.905], [x, y + d - 0.12, 0.905]])} fill={shade(p.metal, -0.45)} />
      <polyline points={poly([[x, y + d / 2, 0.91], [x + w, y + d / 2, 0.91]])} stroke={shade(p.metal, 0.35)} strokeWidth="2" strokeDasharray="6 10" fill="none">
        <animate attributeName="stroke-dashoffset" values="0;-32" dur="1s" repeatCount="indefinite" />
      </polyline>
      {/* roller caps on the front face */}
      {Array.from({ length: Math.floor(w / 0.6) }, (_, i) => {
        const [cx, cy] = S([x + 0.3 + i * 0.6, y + d, 0.75]);
        return <circle key={i} cx={cx} cy={cy} r="3" fill={shade(p.metal, 0.3)} />;
      })}
    </g>
  );
}

function Bricks({ x, y, w, d, h, p }: { x: number; y: number; w: number; d: number; h: number; p: P }) {
  const out: ReactNode[] = [];
  const rows = Math.round(h / 0.4);
  for (let r = 1; r < rows; r++) {
    const zz = r * (h / rows);
    out.push(<polyline key={`l${r}`} points={poly([[x, y + d, zz], [x + w, y + d, zz]])} />);
    out.push(<polyline key={`r${r}`} points={poly([[x + w, y, zz], [x + w, y + d, zz]])} />);
    for (let k = 0; k < Math.ceil(w / 0.8); k++) {
      const a = x + k * 0.8 + (r % 2) * 0.4;
      if (a > x + w - 0.1) continue;
      out.push(<polyline key={`lv${r}-${k}`} points={poly([[a, y + d, zz], [a, y + d, zz - h / rows]])} />);
    }
    for (let k = 0; k < Math.ceil(d / 0.8); k++) {
      const a = y + k * 0.8 + (r % 2) * 0.4;
      if (a > y + d - 0.1) continue;
      out.push(<polyline key={`rv${r}-${k}`} points={poly([[x + w, a, zz], [x + w, a, zz - h / rows]])} />);
    }
  }
  return (
    <g stroke={shade(p.brick, -0.45)} strokeWidth="1" fill="none" opacity="0.7">
      {out}
    </g>
  );
}

export default function KilnWorks(p: P) {
  const dark = !/^#[c-fC-F]/.test(p.wall);
  const flashKT = '0;0.48;0.5;0.53;0.56;0.62;1';
  const flashV = '0;0;1;0.35;0.85;0;0';

  // Kiln block
  const K = { x: 4.6, y: 3.6, w: 4, d: 4.2, h: 3.8 };
  const [chX, chY] = S([5.6, 4.6, 6.6]); // chimney top
  const [gX, gY] = S([7.4, K.y + K.d, 2.7]); // gauge centre on left face
  const doorPlane = K.x + K.w;
  const [doorCX, doorCY] = S([doorPlane, 6.2, 1.6]);
  const signAt = S([0.02, 8.6, 3.6]); // left wall, right-facing plane
  const ctrAt = S([6.0, 0.02, 4.9]); // back wall plate, right of the chimney

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="kw-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.wall, dark ? -0.55 : -0.1)} />
          <stop offset="1" stopColor={shade(p.wall, dark ? -0.2 : 0.2)} />
        </linearGradient>
        <radialGradient id="kw-heat">
          <stop offset="0" stopColor={p.fire} stopOpacity="0.55" />
          <stop offset="0.5" stopColor={p.fire} stopOpacity="0.16" />
          <stop offset="1" stopColor={p.fire} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kw-pool">
          <stop offset="0" stopColor={p.glaze} stopOpacity="0.5" />
          <stop offset="1" stopColor={p.glaze} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kw-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE6C2" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FFE6C2" stopOpacity="0" />
        </linearGradient>
        <filter id="kw-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="kw-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      <rect width="1200" height="900" fill="url(#kw-bg)" />
      {/* hot haze behind everything */}
      <circle cx={OX + doorCX} cy={OY + doorCY - 80} r="420" fill="url(#kw-heat)">
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite" />
      </circle>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Room: two back walls and the floor ── */}
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 0, WALL], [0, 0, WALL]])} fill={shade(p.wall, dark ? 0.12 : 0)} stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[0, 0, 0], [0, 10, 0], [0, 10, WALL], [0, 0, WALL]])} fill={shade(p.wall, dark ? 0.02 : -0.12)} stroke={INK} strokeWidth="1.2" />
        {/* wall planks + top trim + skirting */}
        <g stroke={shade(p.wall, -0.35)} strokeWidth="1" opacity="0.7">
          {Array.from({ length: 13 }, (_, i) => (
            <polyline key={`w${i}`} points={poly([[i + 1, 0, 0], [i + 1, 0, WALL]])} fill="none" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <polyline key={`v${i}`} points={poly([[0, i + 1, 0], [0, i + 1, WALL]])} fill="none" />
          ))}
        </g>
        <polygon points={poly([[0, 0, WALL - 0.25], [14, 0, WALL - 0.25], [14, 0, WALL], [0, 0, WALL]])} fill={shade(p.wall, -0.35)} />
        <polygon points={poly([[0, 0, WALL - 0.25], [0, 10, WALL - 0.25], [0, 10, WALL], [0, 0, WALL]])} fill={shade(p.wall, -0.45)} />
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 0, 0.3], [0, 0, 0.3]])} fill={shade(p.wall, -0.4)} />
        <polygon points={poly([[0, 0, 0], [0, 10, 0], [0, 10, 0.3], [0, 0, 0.3]])} fill={shade(p.wall, -0.5)} />
        <IsoBox x={0} y={0} z={-0.35} w={14} d={10} h={0.35} color={p.floor} u={U} ink={{ stroke: INK }} />
        <g stroke={shade(p.floor, -0.3)} strokeWidth="1" opacity="0.5">
          {Array.from({ length: 13 }, (_, i) => (
            <polyline key={`fx${i}`} points={poly([[i + 1, 0, 0.005], [i + 1, 10, 0.005]])} fill="none" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <polyline key={`fy${i}`} points={poly([[0, i + 1, 0.005], [14, i + 1, 0.005]])} fill="none" />
          ))}
        </g>

        {/* ── Neon sign on the left wall ── */}
        <g transform={`translate(${signAt[0]} ${signAt[1]}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
          <rect x="-10" y="-34" width={p.sign.length * 22 + 20} height="46" rx="6" fill={shade(p.wall, -0.5)} stroke={INK} />
          <text x="0" y="0" fontFamily="'Dela Gothic One','Familjen Grotesk',system-ui,sans-serif" fontSize="26" letterSpacing="1" fill={p.neon} filter="url(#kw-glow)">
            {p.sign}
            <animate attributeName="opacity" values="1;1;0.3;1;0.45;1;1" keyTimes="0;0.8;0.81;0.83;0.84;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </text>
        </g>
        {/* ── Days-kept counter on the back wall ── */}
        <g transform={`translate(${ctrAt[0]} ${ctrAt[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <rect x="0" y="-6" width="150" height="74" rx="6" fill={shade(p.wall, -0.55)} stroke={INK} />
          <text x="12" y="12" fontFamily="'Chakra Petch',system-ui,sans-serif" fontWeight="700" fontSize="11" letterSpacing="3" fill={shade(p.glaze, -0.1)}>
            {p.counterLabel}
          </text>
          <text x="12" y="56" fontFamily="'Chakra Petch',system-ui,sans-serif" fontWeight="700" fontSize="40" fill={p.glaze} filter="url(#kw-glow)">
            {p.counter}
            <animate attributeName="opacity" values="0.85;1;0.85" dur="2s" repeatCount="indefinite" />
          </text>
          <rect x="96" y="22" width="4" height="34" fill={p.glaze} opacity="0.8">
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" repeatCount="indefinite" />
          </rect>
        </g>

        {/* ── Archive shelf (back right) ── */}
        <IsoBox x={9.4} y={0.2} w={4.2} d={1.3} h={4.6} color={shade(p.metal, 0.1)} u={U} ink={{ stroke: INK }} />
        {[0.35, 1.85, 3.35].map((zz, s) => (
          <g key={s}>
            <IsoWindow face="left" plane={1.5} a={9.55} z={zz - 0.1} w={3.9} h={1.3} fill={shade(p.metal, -0.45)} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
            {Array.from({ length: 11 }, (_, i) => {
              const hh = 0.9 + rand(s * 17 + i) * 0.3;
              const c = [p.glaze, shade(p.glaze, -0.2), p.fire, shade(p.glaze, 0.25)][Math.floor(rand(i * 5.3 + s) * 4)];
              return <IsoWindow key={i} face="left" plane={1.51} a={9.65 + i * 0.34} z={zz} w={0.28} h={hh} fill={c} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />;
            })}
          </g>
        ))}

        {/* ── Input conveyor: raw sessions ride into the kiln ── */}
        <Conveyor x={0.6} y={5.5} w={4.2} d={1.3} p={p} />
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${delta(3.6, 0)}`} dur={`${LOOP}s`} begin={`-${k * 2}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;1" keyTimes="0;0.08;0.9;1" dur={`${LOOP}s`} begin={`-${k * 2}s`} repeatCount="indefinite" />
            <Tablet x={0.75} y={5.7} z={0.9} c={p.raw} lines={shade(p.raw, -0.4)} />
          </g>
        ))}

        {/* soft shadow + heat pool on the floor */}
        <polygon points={poly([[K.x, K.y + K.d, 0.01], [K.x + K.w, K.y + K.d, 0.01], [K.x + K.w + 0.8, K.y + K.d + 1.4, 0.01], [K.x + 0.8, K.y + K.d + 1.4, 0.01]])} fill="#000" opacity="0.35" filter="url(#kw-blur)" />

        {/* ── Kiln ── */}
        <IsoBox x={K.x - 0.15} y={K.y - 0.15} w={K.w + 0.3} d={K.d + 0.3} h={0.35} color={shade(p.brick, -0.35)} u={U} ink={{ stroke: INK }} />
        <IsoBox x={K.x} y={K.y} z={0.35} w={K.w} d={K.d} h={K.h - 0.35} color={p.brick} u={U} ink={{ stroke: INK }} />
        <g transform={`translate(0 ${(-0.35 * U).toFixed(1)})`}>
          <Bricks x={K.x} y={K.y} w={K.w} d={K.d} h={K.h - 0.35} p={p} />
        </g>
        {/* crown slab */}
        <IsoBox x={K.x - 0.2} y={K.y - 0.2} z={K.h} w={K.w + 0.4} d={K.d + 0.4} h={0.3} color={shade(p.brick, -0.3)} u={U} ink={{ stroke: INK }} />
        {/* chimney + smoke */}
        <IsoCylinder x={5.6} y={4.6} z={K.h + 0.3} r={0.42} h={2.5} color={shade(p.brick, -0.1)} u={U} ink={{ stroke: INK }} />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={chX} cy={chY} r="8" fill={dark ? '#E9D8CC' : '#FFFFFF'} opacity="0">
            <animate attributeName="cy" values={`${chY};${chY - 120}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animate attributeName="cx" values={`${chX};${chX + 40}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="8;30" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.45;0" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {/* embers from the chimney */}
        {Array.from({ length: 6 }, (_, i) => {
          const dur = [2, 3][i % 2];
          const dx = (rand(i * 3.3) - 0.5) * 60;
          return (
            <circle key={i} cx={chX} cy={chY} r={1.5 + rand(i) * 1.5} fill={p.glaze} filter="url(#kw-glow)">
              <animate attributeName="cy" values={`${chY};${chY - 90 - rand(i * 7) * 60}`} dur={`${dur}s`} begin={`-${(rand(i * 9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
              <animate attributeName="cx" values={`${chX};${chX + dx}`} dur={`${dur}s`} begin={`-${(rand(i * 9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0" dur={`${dur}s`} begin={`-${(rand(i * 9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
            </circle>
          );
        })}

        {/* peepholes on the left face */}
        {[5.3, 6.3].map((a, i) => {
          const [hx, hy] = S([a, K.y + K.d, 2.9]);
          return (
            <g key={a}>
              <ellipse cx={hx} cy={hy} rx="11" ry="13" fill={shade(p.brick, -0.6)} stroke={INK} />
              <ellipse cx={hx} cy={hy} rx="7" ry="9" fill={p.fire} filter="url(#kw-glow)">
                <Flicker dur={LOOP} seed={i + 2} low={0.45} />
              </ellipse>
            </g>
          );
        })}
        {/* temperature gauge */}
        <g>
          <ellipse cx={gX} cy={gY} rx="22" ry="25" fill={shade(p.metal, -0.4)} stroke={INK} strokeWidth="1.5" />
          <ellipse cx={gX} cy={gY} rx="17" ry="20" fill="#F7EBDD" />
          <path d={`M${gX - 13},${gY + 6} A15,17 0 0 1 ${gX + 13},${gY + 6}`} stroke={p.fire} strokeWidth="3" fill="none" />
          <g transform={`translate(${gX} ${gY + 3})`}>
            <line x1="0" y1="0" x2="0" y2="-15" stroke="#1A0A06" strokeWidth="2.2" strokeLinecap="round">
              <animateTransform attributeName="transform" type="rotate" values="-35;40;25;55;-35" keyTimes="0;0.3;0.45;0.55;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            </line>
            <circle r="2.5" fill="#1A0A06" />
          </g>
        </g>

        {/* door on the right face: frame, fire, flash */}
        <IsoWindow face="right" plane={doorPlane} a={5.1} z={0.75} w={1.9} h={2.1} fill={shade(p.brick, -0.6)} u={U} ink={{ stroke: INK }} />
        <IsoWindow face="right" plane={doorPlane + 0.01} a={5.3} z={0.9} w={1.5} h={1.7} fill={p.fire} u={U} ink={{ strokeWidth: 0 }}>
          <Flicker dur={LOOP} seed={7} low={0.75} />
        </IsoWindow>
        <IsoWindow face="right" plane={doorPlane + 0.02} a={5.6} z={1.05} w={0.9} h={1.0} fill={shade(p.glaze, 0.4)} u={U} ink={{ strokeWidth: 0 }}>
          <animate attributeName="opacity" values="0.5;0.85;0.5" dur="1s" repeatCount="indefinite" />
        </IsoWindow>
        {/* light spilling onto the floor from the door */}
        <polygon points={poly([[doorPlane, 5.2, 0.02], [doorPlane, 7.1, 0.02], [doorPlane + 2.6, 7.8, 0.02], [doorPlane + 2.6, 4.6, 0.02]])} fill={p.fire} opacity="0.28" filter="url(#kw-blur)">
          <animate attributeName="opacity" values="0.22;0.34;0.22" dur="2s" repeatCount="indefinite" />
        </polygon>

        {/* ── Output conveyor: glazed tablets roll out ── */}
        <Conveyor x={doorPlane} y={5.5} w={3.2} d={1.3} p={p} />
        {[0, 1].map((k) => (
          <g key={k}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${delta(2.4, 0)}`} dur="3s" begin={`-${k * 1.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.9;1" dur="3s" begin={`-${k * 1.5}s`} repeatCount="indefinite" />
            <Tablet x={doorPlane + 0.05} y={5.7} z={0.9} c={p.glaze} lines={shade(p.glaze, -0.55)} glow />
          </g>
        ))}

        {/* ── Stack of finished tablets on a pallet ── */}
        <ellipse cx={S([12.9, 6.3, 0])[0]} cy={S([12.9, 6.3, 0])[1]} rx="70" ry="30" fill="url(#kw-pool)" />
        <IsoBox x={12.1} y={5.4} w={1.5} d={1.5} h={0.25} color={shade(p.metal, 0.15)} u={U} ink={{ stroke: INK }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Tablet key={i} x={12.4 + (i % 2) * 0.06} y={5.7 - (i % 2) * 0.05} z={0.25 + i * 0.17} c={i % 3 === 1 ? shade(p.glaze, -0.12) : p.glaze} lines={shade(p.glaze, -0.55)} />
        ))}
        {/* the moment: a fresh tablet pops onto the stack with a spark */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.5;0.52;0.95;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values={`0 -30;0 -30;0 0;0 0`} keyTimes="0;0.5;0.56;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <Tablet x={12.43} y={5.68} z={0.25 + 5 * 0.17} c={shade(p.glaze, 0.15)} lines={shade(p.glaze, -0.55)} glow />
        </g>
        {(() => {
          const [sx, sy] = S([12.9, 6.1, 1.6]);
          return (
            <g opacity="0">
              <animate attributeName="opacity" values={flashV} keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <line key={i} x1={sx + Math.cos(a) * 14} y1={sy + Math.sin(a) * 14} x2={sx + Math.cos(a) * 30} y2={sy + Math.sin(a) * 30} stroke={shade(p.glaze, 0.4)} strokeWidth="3" strokeLinecap="round" />;
              })}
            </g>
          );
        })()}

        {/* pendant lamps with light cones */}
        {[
          [2.6, 6.1],
          [11.2, 3.2],
        ].map(([lx, ly], i) => {
          const [ax, ay] = S([lx, ly, 6.4]);
          const [bx, by] = S([lx, ly, 4.6]);
          return (
            <g key={i}>
              <polygon points={`${bx - 14},${by + 6} ${bx + 14},${by + 6} ${bx + 90},${by + 200} ${bx - 90},${by + 200}`} fill="url(#kw-cone)">
                <animate attributeName="opacity" values="0.8;1;0.8" dur="3s" begin={`-${i * 1.5}s`} repeatCount="indefinite" />
              </polygon>
              <line x1={ax} y1={ay - 400} x2={bx} y2={by} stroke="#120604" strokeWidth="2" />
              <path d={`M${bx - 16},${by + 6} Q${bx},${by - 18} ${bx + 16},${by + 6} Z`} fill={shade(p.metal, 0.2)} stroke={INK} />
              <ellipse cx={bx} cy={by + 6} rx="9" ry="4" fill="#FFE6C2" filter="url(#kw-glow)" />
            </g>
          );
        })}
      </g>

      {/* door flash: a white-hot burst of rays from the kiln mouth */}
      <g opacity="0" style={{ mixBlendMode: 'screen' }}>
        <animate attributeName="opacity" values={flashV} keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
        <circle cx={OX + doorCX} cy={OY + doorCY} r="90" fill={shade(p.glaze, 0.5)} opacity="0.55" filter="url(#kw-blur)" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = -Math.PI * 0.85 + (i / 9) * Math.PI * 1.1;
          const r0 = 40;
          const r1 = 110 + rand(i * 4.1) * 70;
          const cx = OX + doorCX;
          const cy = OY + doorCY;
          return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={shade(p.glaze, 0.45)} strokeWidth="3" strokeLinecap="round" />;
        })}
      </g>
    </svg>
  );
}
