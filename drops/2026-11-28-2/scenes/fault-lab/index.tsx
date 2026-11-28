import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Fault Lab',
  description:
    'Coldrun landing hero: an isometric frosted lab slab where four services (API, QUEUE, DB, PAY) trade packets around a ring of rails, a seed core tower counts runs, a replay tape spools, and a fault-injector drone zaps one link: orange flash, a bug tag pops with its seed. Loops seamlessly.',
  tags: ['hero', 'isometric', 'network', 'simulation', 'testing', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  seed: text('Seed tag').default('BUG · SEED 0x5F3A'),
  runs: text('Run counter').default('1,204,388'),
  skyTop: color('Sky top').default('#CFDDE6'),
  skyBottom: color('Sky bottom').default('#EEF3F6'),
  slab: color('Lab floor').default('#E9EEF1'),
  node: color('Service boxes').default('#F6F9FB'),
  accent: color('Accent').default('#2F6F8F'),
  ice: color('Ice').default('#A7C4D4'),
  led: color('Status lights').default('#4FB3D9'),
  pop: color('Fault').default('#E4572E'),
  ink: color('Outline').default('#17242E'),
  snow: toggle('Snowfall').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#0B1620', skyBottom: '#1D3342', slab: '#B9C8D2', node: '#DCE5EB', led: '#7FE7FF', ice: '#5E8DA6' },
  dusk: { skyTop: '#3B2E4F', skyBottom: '#F2A27E', slab: '#E6DDE3', node: '#FBF4F1', ice: '#C7A9C0', led: '#FFC857', accent: '#5B3E78' },
  blueprint: { skyTop: '#0B2F72', skyBottom: '#1A55B8', slab: '#2B66C4', node: '#EAF2FF', accent: '#0F3B8C', ice: '#7FB2FF', led: '#FFDD00', pop: '#FFDD00', ink: '#06204F', snow: false },
  riso: { skyTop: '#F4EFE6', skyBottom: '#FBF8F2', slab: '#F4EFE6', node: '#FFFFFF', accent: '#0078BF', ice: '#9CC8E6', led: '#0078BF', pop: '#FF48B0', ink: '#1F2A6B' },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 600;
const OY = 215;
const C30 = Math.cos(Math.PI / 6);
// World-space helpers: everything on the slab is drawn inside one translate(OX OY) group,
// the same space the kit's IsoBox / IsoCylinder draw in.
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const MOMENT = 0.55; // fraction of the loop when the fault fires
const kt = (...ts: number[]) => ts.map((t) => t.toFixed(3)).join(';');

/** Text painted on a box face. `left` = plane y=const (reads along +x); `right` = plane x=const (reads along -y). */
function FaceText({ at, face, size, fill, children, weight = 700, family = "'Space Mono', monospace", anchor = 'start', spacing = 1 }: { at: P3; face: 'left' | 'right'; size: number; fill: string; children: ReactNode; weight?: number; family?: string; anchor?: 'start' | 'middle'; spacing?: number }) {
  const [x, y] = S(at);
  const m = face === 'left' ? `matrix(${C30} 0.5 0 1 ${x} ${y})` : `matrix(${C30} -0.5 0 1 ${x} ${y})`;
  return (
    <text transform={m} fontFamily={family} fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} letterSpacing={spacing}>
      {children}
    </text>
  );
}

/** A service: a rounded-looking box with a label plate, LED rows and a snow cap. */
function Service({ x, y, w = 1.8, d = 1.8, h, label, p, seed }: { x: number; y: number; w?: number; d?: number; h: number; label: string; p: P; seed: number }) {
  const ink = { stroke: shade(p.ink, 0.1), strokeWidth: 1.2 };
  const leds = Math.max(2, Math.floor(h / 0.55));
  return (
    <g>
      <polygon points={poly([[x, y + d, 0], [x + w, y + d, 0], [x + w + h * 0.35, y + d + h * 0.45, 0], [x + h * 0.35, y + d + h * 0.45, 0]])} fill={p.ink} opacity="0.14" filter="url(#fl-blur)" />
      <IsoBox x={x} y={y} w={w} d={d} h={h} color={p.node} u={U} ink={ink} />
      {/* base plinth band */}
      <polygon points={poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, 0.18], [x, y + d, 0.18]])} fill={p.accent} opacity="0.85" />
      <polygon points={poly([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, 0.18], [x + w, y, 0.18]])} fill={shade(p.accent, -0.2)} opacity="0.85" />
      {/* LED rows on the left face */}
      {Array.from({ length: leds }, (_, i) => {
        const z = 0.45 + i * 0.5;
        if (z > h - 0.55) return null;
        return (
          <g key={i}>
            <polygon points={poly([[x + 0.25, y + d, z], [x + 1.15, y + d, z], [x + 1.15, y + d, z + 0.16], [x + 0.25, y + d, z + 0.16]])} fill={shade(p.node, -0.25)} />
            <polygon points={poly([[x + 1.35, y + d, z], [x + 1.5, y + d, z], [x + 1.5, y + d, z + 0.16], [x + 1.35, y + d, z + 0.16]])} fill={p.led}>
              <Flicker dur={[1, 1.5, 2, 3][(seed + i) % 4]} seed={seed * 7 + i} low={0.2} />
            </polygon>
          </g>
        );
      })}
      {/* label on the right face */}
      <polygon points={poly([[x + w, y + 0.2, h - 0.62], [x + w, y + d - 0.2, h - 0.62], [x + w, y + d - 0.2, h - 0.16], [x + w, y + 0.2, h - 0.16]])} fill={p.ink} />
      <FaceText at={[x + w, y + d - 0.32, h - 0.27]} face="right" size={12} fill={p.node} spacing={1.5}>
        {label}
      </FaceText>
      {/* snow cap */}
      <polygon points={poly([[x + 0.08, y + 0.08, h + 0.02], [x + w - 0.08, y + 0.08, h + 0.02], [x + w - 0.08, y + d - 0.08, h + 0.02], [x + 0.08, y + d - 0.08, h + 0.02]])} fill="#FFFFFF" opacity="0.85" />
    </g>
  );
}

function Tree({ x, y, s, p }: { x: number; y: number; s: number; p: P }) {
  const [cx, by] = S([x, y, 0]);
  const tier = (base: number, r: number, h: number, k: number) => {
    const yb = by - base * U;
    const rx = r * U * 1.22;
    const ry = r * U * 0.7;
    return (
      <g key={k}>
        <path d={`M${cx - rx},${yb} A${rx},${ry} 0 0 0 ${cx + rx},${yb} L${cx},${yb - h * U} Z`} fill={shade(p.accent, -0.25)} stroke={p.ink} strokeOpacity="0.4" strokeWidth="1" />
        <path d={`M${cx},${yb - h * U} L${cx - rx * 0.45},${yb - h * U * 0.55} L${cx - rx * 0.1},${yb - h * U * 0.6} L${cx + rx * 0.3},${yb - h * U * 0.5} Z`} fill="#FFFFFF" opacity="0.92" />
      </g>
    );
  };
  return (
    <g>
      <IsoCylinder x={x} y={y} r={0.08 * s} h={0.5 * s} color="#6B5446" u={U} ink={{ stroke: p.ink, strokeWidth: 0.8 }} />
      {tier(0.35 * s, 0.7 * s, 1.3 * s, 0)}
      {tier(1.05 * s, 0.5 * s, 1.0 * s, 1)}
    </g>
  );
}

export default function FaultLab(p: P) {
  const dark = /^#[0-3]/.test(p.skyTop);
  const ink = { stroke: shade(p.ink, 0.1), strokeWidth: 1.2 };

  // Ring rail through the four services, in screen space (packets travel it).
  // Service centres: API (back-left), QUEUE (back-right), PAY (front-right), DB (front-left).
  const API: [number, number] = [1.9, 4.9];
  const QUEUE: [number, number] = [9.6, 2.4];
  const PAY: [number, number] = [9.6, 9.6];
  const DB: [number, number] = [3, 10.2];
  const ringPts: P3[] = [API, QUEUE, PAY, DB].map(([x, y]): P3 => [x, y, 0.05]);
  const ringPath = 'M' + ringPts.map((q) => S(q).map((v) => v.toFixed(1)).join(',')).join(' L') + ' Z';
  const along = (t: number): P3 => [DB[0] + (PAY[0] - DB[0]) * t, DB[1] + (PAY[1] - DB[1]) * t, 0.05];
  // Fault point: halfway along the front rail between DB and PAY.
  const fault = along(0.5);
  const [fx, fy] = S(fault);
  const droneAt = S([fault[0], fault[1], 4.2]);
  const [coreX, coreTopY] = S([6, 6, 4.4]);
  const flashKT = kt(0, MOMENT - 0.01, MOMENT, MOMENT + 0.012, MOMENT + 0.024, MOMENT + 0.05, 1);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="fl-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="fl-sun">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={dark ? 0.5 : 0.9} />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity={dark ? 0.12 : 0.3} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fl-pop">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.9" />
          <stop offset="0.5" stopColor={p.pop} stopOpacity="0.25" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fl-led">
          <stop offset="0" stopColor={p.led} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.led} stopOpacity="0" />
        </radialGradient>
        <filter id="fl-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="fl-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Sky, sun halo, distant fjord mountains ── */}
      <rect width="1200" height="900" fill="url(#fl-sky)" />
      <circle cx="930" cy="170" r="190" fill="url(#fl-sun)" />
      <circle cx="930" cy="170" r="44" fill={dark ? '#EAF2F7' : '#FFFFFF'} opacity={dark ? 0.9 : 0.95} />
      <path d="M0 520 L120 400 L210 470 L330 340 L450 455 L560 380 L700 470 L820 360 L950 450 L1060 390 L1200 470 L1200 900 L0 900 Z" fill={shade(p.ice, dark ? -0.45 : 0.25)} opacity="0.75" />
      <path d="M330 340 L300 370 L322 366 L340 380 L356 362 Z M820 360 L792 388 L812 384 L830 396 L846 380 Z M120 400 L100 420 L118 418 L132 428 Z" fill="#FFFFFF" opacity="0.85" />
      <path d="M0 600 L160 520 L300 580 L470 500 L640 590 L800 520 L980 585 L1200 520 L1200 900 L0 900 Z" fill={shade(p.ice, dark ? -0.3 : 0.45)} opacity="0.85" />
      {/* drifting cloud band */}
      <g opacity={dark ? 0.25 : 0.7}>
        <animateTransform attributeName="transform" type="translate" values="0 0;40 0;0 0" dur={`${LOOP}s`} repeatCount="indefinite" />
        <ellipse cx="260" cy="200" rx="150" ry="22" fill="#FFFFFF" />
        <ellipse cx="330" cy="186" rx="80" ry="20" fill="#FFFFFF" />
        <ellipse cx="760" cy="270" rx="120" ry="16" fill="#FFFFFF" />
      </g>

      {/* ── Lab slab (world group) ── */}
      <g transform={`translate(${OX} ${OY})`}>
      <ellipse cx={0} cy={540} rx="500" ry="70" fill={p.ink} opacity="0.12" filter="url(#fl-blur)" />
      <IsoBox x={0} y={0} z={-0.9} w={12} d={12} h={0.9} color={shade(p.slab, -0.06)} u={U} ink={ink} top={false} />
      <polygon points={poly([[0, 0, 0], [12, 0, 0], [12, 12, 0], [0, 12, 0]])} fill={p.slab} stroke={shade(p.ink, 0.1)} strokeWidth="1.2" />
      {/* accent trim band */}
      <polygon points={poly([[0, 12, -0.25], [12, 12, -0.25], [12, 12, -0.4], [0, 12, -0.4]])} fill={p.accent} />
      <polygon points={poly([[12, 0, -0.25], [12, 12, -0.25], [12, 12, -0.4], [12, 0, -0.4]])} fill={shade(p.accent, -0.2)} />
      {/* engraved floor grid */}
      <g stroke={p.ice} strokeWidth="1" opacity="0.55">
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <polyline points={poly([[i + 1, 0.3, 0], [i + 1, 11.7, 0]])} fill="none" />
            <polyline points={poly([[0.3, i + 1, 0], [11.7, i + 1, 0]])} fill="none" />
          </g>
        ))}
      </g>
      {/* snow drifts on the slab edges */}
      {[[1.2, 11.6, 1.4], [7.8, 11.7, 1.1], [11.6, 4.2, 1.2], [11.7, 9.8, 0.8]].map(([x, y, s], i) => {
        const [cx, cy] = S([x, y, 0]);
        return <ellipse key={i} cx={cx} cy={cy - 2} rx={30 * s} ry={9 * s} fill="#FFFFFF" opacity="0.9" />;
      })}

      {/* frosted trees on the back-left edge (drawn early: they sit behind the services) */}
      <Tree x={0.6} y={1.2} s={1.1} p={p} />
      <Tree x={0.5} y={7.4} s={0.75} p={p} />

      {/* ── Rails: the ring + spokes to the core ── */}
      <path d={ringPath} fill="none" stroke={shade(p.ice, -0.15)} strokeWidth="9" strokeLinejoin="round" opacity="0.55" />
      <path d={ringPath} fill="none" stroke={p.accent} strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round">
        <animate attributeName="stroke-dashoffset" values="0;-22" dur="1s" repeatCount="indefinite" />
      </path>
      {[API, QUEUE, DB, PAY].map(([x, y], i) => {
        const [a, b] = S([x, y, 0.05]);
        const [c, d] = S([6, 6, 0.05]);
        return (
          <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={p.accent} strokeWidth="2" strokeDasharray="6 8" opacity="0.6">
            <animate attributeName="stroke-dashoffset" values="0;28" dur="1.5s" begin={`-${i * 0.37}s`} repeatCount="indefinite" />
          </line>
        );
      })}
      {/* the fault: the front rail segment flares orange from the moment until the loop resets */}
      <line x1={S(along(0.25))[0]} y1={S(along(0.25))[1]} x2={S(along(0.75))[0]} y2={S(along(0.75))[1]} stroke={p.pop} strokeWidth="6" strokeLinecap="round" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0.6;0.6;0" keyTimes={kt(0, MOMENT, MOMENT + 0.01, MOMENT + 0.08, 0.93, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
      </line>

      {/* packets riding the ring (they vanish into each service as they pass through it) */}
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <animateMotion dur={`${LOOP}s`} begin={`-${((i * LOOP) / 7).toFixed(2)}s`} repeatCount="indefinite" path={ringPath} />
          <ellipse cx="0" cy="0" rx="12" ry="6" fill="url(#fl-led)" />
          <polygon points="-6,-3 0,-6 6,-3 6,1 0,4 -6,1" fill={i === 3 ? p.pop : p.led} stroke={p.ink} strokeWidth="0.8" />
        </g>
      ))}

      {/* ── Services and core, back to front ── */}
      <Service x={API[0] - 0.9} y={API[1] - 0.9} h={2.4} label="API" p={p} seed={1} />
      <Service x={8.7} y={1.5} h={1.8} label="QUEUE" p={p} seed={2} />

      {/* Seed core: the simulator. A tower with a run counter, a seed readout and a spinning seed ring. */}
      <IsoBox x={5} y={5} w={2} d={2} h={3.6} color={p.node} u={U} ink={ink} />
      <polygon points={poly([[5, 7, 0], [7, 7, 0], [7, 7, 0.25], [5, 7, 0.25]])} fill={p.accent} />
      <polygon points={poly([[7, 5, 0], [7, 7, 0], [7, 7, 0.25], [7, 5, 0.25]])} fill={shade(p.accent, -0.2)} />
      {/* screen on the left face: label + counter + mini run grid */}
      <polygon points={poly([[5.15, 7, 1.0], [6.85, 7, 1.0], [6.85, 7, 3.3], [5.15, 7, 3.3]])} fill={p.ink} />
      <FaceText at={[5.3, 7, 3.0]} face="left" size={9} fill={p.ice} spacing={1.4}>
        RUNS
      </FaceText>
      <FaceText at={[5.3, 7, 2.55]} face="left" size={13} fill="#FFFFFF">
        {p.runs}
      </FaceText>
      {Array.from({ length: 18 }, (_, i) => {
        const c = i % 6;
        const r = Math.floor(i / 6);
        const a = 5.3 + c * 0.25;
        const z = 1.15 + (2 - r) * 0.3;
        const isFail = i === 10;
        return (
          <polygon key={i} points={poly([[a, 7, z], [a + 0.18, 7, z], [a + 0.18, 7, z + 0.22], [a, 7, z + 0.22]])} fill={isFail ? p.pop : rand(i * 2.7) > 0.3 ? p.ice : p.led} opacity={isFail ? 1 : 0.9}>
            {isFail ? (
              <animate attributeName="opacity" values="0.25;0.25;1;1;0.25" keyTimes={kt(0, MOMENT, MOMENT + 0.01, 0.93, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
            ) : (
              <animate attributeName="opacity" values="0.35;1;0.35" dur={`${[1, 1.5, 2, 3][i % 4]}s`} begin={`-${(rand(i * 1.9) * 2).toFixed(2)}s`} repeatCount="indefinite" />
            )}
          </polygon>
        );
      })}
      {/* seed readout on the right face */}
      <polygon points={poly([[7, 5.2, 2.5], [7, 6.8, 2.5], [7, 6.8, 3.3], [7, 5.2, 3.3]])} fill={p.accent} />
      <FaceText at={[7, 6.65, 2.78]} face="right" size={11} fill="#FFFFFF" spacing={1}>
        SEED
      </FaceText>
      {[1.1, 1.5, 1.9].map((z, i) => (
        <polygon key={z} points={poly([[7, 5.3, z], [7, 6.7, z], [7, 6.7, z + 0.14], [7, 5.3, z + 0.14]])} fill={shade(p.node, -0.22)}>
          <Flicker dur={2} seed={40 + i} low={0.55} />
        </polygon>
      ))}
      {/* snow on the core roof + spinning seed ring + beacon */}
      <polygon points={poly([[5.08, 5.08, 3.62], [6.92, 5.08, 3.62], [6.92, 6.92, 3.62], [5.08, 6.92, 3.62]])} fill="#FFFFFF" opacity="0.85" />
      <g transform={`translate(${coreX} ${coreTopY + 10}) scale(1 0.5)`}>
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur="3s" repeatCount="indefinite" />
          <circle r="46" fill="none" stroke={p.accent} strokeWidth="5" strokeDasharray="18 10" />
          <circle r="46" fill="none" stroke={p.led} strokeWidth="5" strokeDasharray="6 82" />
        </g>
      </g>
      <line x1={coreX} y1={coreTopY + 6} x2={coreX} y2={coreTopY - 30} stroke={p.ink} strokeWidth="2.5" />
      <circle cx={coreX} cy={coreTopY - 32} r="6" fill={p.led} filter="url(#fl-glow)">
        <animate attributeName="opacity" values="1;1;0.2;0.2;1" keyTimes="0;0.4;0.5;0.9;1" dur="1.5s" repeatCount="indefinite" />
      </circle>

      {/* Replay tape console, right side: two reels spinning in the box's top plane */}
      <IsoBox x={10.3} y={5.2} w={1.2} d={1.9} h={0.7} color={p.node} u={U} ink={ink} />
      {[5.7, 6.6].map((yy, i) => {
        const [rx, ry] = S([10.9, yy, 0.72]);
        return (
          <g key={yy} transform={`translate(${rx} ${ry}) scale(1 0.55)`}>
            <circle r="12" fill={p.ink} />
            <g>
              <animateTransform attributeName="transform" type="rotate" values={i ? '0;-360' : '0;-360'} dur="2s" repeatCount="indefinite" />
              {[0, 120, 240].map((a) => (
                <line key={a} x1="0" y1="0" x2="10" y2="0" transform={`rotate(${a})`} stroke={p.ice} strokeWidth="2.5" />
              ))}
            </g>
          </g>
        );
      })}
      <FaceText at={[10.4, 7.1, 0.25]} face="left" size={8} fill={p.ink} spacing={1}>
        REPLAY
      </FaceText>

      <IsoCylinder x={3} y={10.2} r={0.95} h={2.2} color={p.node} u={U} ink={ink} />
      {[0.6, 1.2, 1.8].map((z) => {
        const [l, yl] = S([3, 10.2, z]);
        return <ellipse key={z} cx={l} cy={yl} rx={0.95 * U * 1.2247} ry={0.95 * U * 0.7071} fill="none" stroke={p.accent} strokeWidth="1.6" opacity="0.7" />;
      })}
      {(() => {
        const [lx, ly] = S([3.95, 10.95, 1.0]);
        return (
          <g>
            <rect x={lx - 30} y={ly - 9} width="34" height="15" rx="3" fill={p.ink} />
            <text x={lx - 13} y={ly + 2.5} textAnchor="middle" fontFamily="'Space Mono', monospace" fontWeight="700" fontSize="10" fill={p.node}>
              DB
            </text>
            <circle cx={lx + 10} cy={ly - 2} r="3" fill={p.led}>
              <Flicker dur={1.5} seed={77} low={0.2} />
            </circle>
          </g>
        );
      })()}
      <Service x={8.7} y={8.7} h={1.9} label="PAY" p={p} seed={4} />


      {/* ── Fault injector drone hovering over the front rail ── */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="2s" repeatCount="indefinite" />
        <line x1={droneAt[0]} y1={droneAt[1] + 10} x2={droneAt[0]} y2={droneAt[1] + 46} stroke={p.ink} strokeWidth="2" />
        <circle cx={droneAt[0]} cy={droneAt[1] + 48} r="4" fill={p.pop} />
        <rect x={droneAt[0] - 26} y={droneAt[1] - 6} width="52" height="16" rx="8" fill={p.node} stroke={p.ink} strokeWidth="1.4" />
        <rect x={droneAt[0] - 10} y={droneAt[1] - 1} width="20" height="5" rx="2" fill={p.pop}>
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1s" repeatCount="indefinite" />
        </rect>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${droneAt[0] + s * 34} ${droneAt[1] - 10}) scale(1 0.3)`}>
            <line x1="-16" y1="0" x2="16" y2="0" stroke={p.ink} strokeWidth="5" strokeLinecap="round">
              <animateTransform attributeName="transform" type="rotate" values="0;360" dur="0.5s" repeatCount="indefinite" />
            </line>
          </g>
        ))}
        <line x1={droneAt[0] - 34} y1={droneAt[1] - 10} x2={droneAt[0] - 22} y2={droneAt[1]} stroke={p.ink} strokeWidth="2" />
        <line x1={droneAt[0] + 34} y1={droneAt[1] - 10} x2={droneAt[0] + 22} y2={droneAt[1]} stroke={p.ink} strokeWidth="2" />
      </g>

      {/* ── The moment: a zap from the probe to the rail, burst rings, the bug tag pops ── */}
      <path d={`M${droneAt[0]},${droneAt[1] + 50} L${droneAt[0] - 10},${(droneAt[1] + fy) / 2} L${droneAt[0] + 8},${(droneAt[1] + fy) / 2 + 12} L${fx},${fy}`} fill="none" stroke={p.pop} strokeWidth="4" strokeLinejoin="round" filter="url(#fl-glow)" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0.2;1;0;0" keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
      </path>
      <ellipse cx={fx} cy={fy} rx="80" ry="40" fill="url(#fl-pop)" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0.4;0" keyTimes={kt(0, MOMENT, MOMENT + 0.01, MOMENT + 0.08, MOMENT + 0.2)} dur={`${LOOP}s`} repeatCount="indefinite" />
      </ellipse>
      <ellipse cx={fx} cy={fy} rx="6" ry="3" fill="none" stroke={p.pop} strokeWidth="3" opacity="0">
        <animate attributeName="rx" values="6;6;110;110" keyTimes={kt(0, MOMENT, MOMENT + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="ry" values="3;3;55;55" keyTimes={kt(0, MOMENT, MOMENT + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={kt(0, MOMENT, MOMENT + 0.005, MOMENT + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
      </ellipse>
      {/* bug tag */}
      <g transform={`translate(${fx + 120} ${fy + 78})`} opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(0, MOMENT + 0.02, MOMENT + 0.04, 0.9, 0.95, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="scale" values="0.4;0.4;1.12;1;1" keyTimes={kt(0, MOMENT + 0.02, MOMENT + 0.06, MOMENT + 0.09, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
          <line x1="-104" y1="-62" x2="-40" y2="-14" stroke={p.ink} strokeWidth="1.6" />
          <rect x="-100" y="-16" width="200" height="34" rx="9" fill={p.ink} />
          <circle cx="-82" cy="1" r="5" fill={p.pop} />
          <text x="-70" y="6" fontFamily="'Space Mono', monospace" fontWeight="700" fontSize="13" fill="#FFFFFF" letterSpacing="0.5">
            {p.seed}
          </text>
        </g>
      </g>
      </g>

      {/* ── Snowfall ── */}
      {p.snow && (
        <g fill="#FFFFFF">
          {Array.from({ length: 60 }, (_, i) => {
            const x = rand(i * 3.3) * 1200;
            const y0 = rand(i * 7.1) * 900;
            const dur = [3, 6][i % 2];
            const r = 1.2 + rand(i * 2.2) * 2.4;
            return (
              <circle key={i} cx={x} cy={y0} r={r} opacity={0.55 + rand(i * 5.1) * 0.4}>
                <animateTransform attributeName="transform" type="translate" values={`0 -${y0 + 20};${(rand(i) - 0.5) * 60} ${900 - y0 + 20}`} dur={`${dur}s`} begin={`-${(rand(i * 9.9) * dur).toFixed(2)}s`} repeatCount="indefinite" />
              </circle>
            );
          })}
        </g>
      )}
    </svg>
  );
}
