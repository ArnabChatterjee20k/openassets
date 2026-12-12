import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { FONTS } from '@/lib/fonts';
import { IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Party Line',
  description:
    'Landing-page hero for Housecall: three floating cut-away rooms (a kitchen with a bubbling sink, a laundry nook with a spinning drum, a living room with a sweeping broom) joined by coiled phone cords carrying voices, under a shared sprint clock that bursts into a starburst when the sprint ends.',
  tags: ['hero', 'isometric', 'landing page', 'rooms', 'call', 'cleaning', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  labelA: text('Kitchen label').default('Priya · dishes'),
  labelB: text('Laundry label').default('Theo · laundry'),
  labelC: text('Living room label').default('You · floors'),
  doneText: text('Moment text').default('all clean!'),
  bgTop: color('Background top').default('#F4E9D8'),
  bgBottom: color('Background bottom').default('#EAD7B8'),
  wall: color('Walls').default('#F1E2C8'),
  floor: color('Floor').default('#C9A57A'),
  ink: color('Ink').default('#2E2A24'),
  accent: color('Accent').default('#D96C3D'),
  accent2: color('Cord / teal').default('#2C7873'),
  pop: color('Pop').default('#E9B44C'),
  sky: color('Window sky').default('#A9D3C8'),
  night: toggle('Night (lamps on)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { bgTop: '#F6C9A0', bgBottom: '#E59A73', sky: '#F2A66B', wall: '#F6E3CC', floor: '#B98458' },
  night: { night: true, bgTop: '#1F1A2E', bgBottom: '#3A2A44', sky: '#26304F', wall: '#E2CFB4', floor: '#9C7A57', pop: '#FFD27F' },
  matcha: { bgTop: '#EEF1E6', bgBottom: '#DCE3CC', wall: '#F4F1E6', floor: '#B7A27E', accent: '#E85D3F', accent2: '#6A8D3A', pop: '#C9A227', sky: '#C8E0D8', ink: '#1E2A1A' },
  'nordic-frost': { bgTop: '#E9EEF1', bgBottom: '#D3DDE3', wall: '#F6F7F8', floor: '#BFA88E', accent: '#E4572E', accent2: '#2F6F8F', pop: '#F2B90F', sky: '#BFD9E6', ink: '#17242E', labelC: 'Ines · bathroom' },
};

type P = z.infer<typeof schema>;

const U = 35;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
// The moment: the shared sprint ends at 70% of the loop.
const HIT = 0.7;

/** Blend two hex colours (t = 0 → a, 1 → b). */
function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t).toString(16).padStart(2, '0');
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

/** Coiled cord between two screen points (SVG path). */
function coil(x1: number, y1: number, x2: number, y2: number, loops: number, r: number) {
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const N = loops * 16;
  let d = '';
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * loops * Math.PI * 2;
    const k = Math.min(1, t * 8, (1 - t) * 8);
    const sag = Math.sin(t * Math.PI) * L * 0.12;
    const along = -Math.sin(a) * r * 0.9 * k;
    const across = Math.cos(a) * r * k - r * k + sag;
    d += `${i ? 'L' : 'M'}${(x1 + dx * t + ux * along + nx * across).toFixed(1)},${(y1 + dy * t + uy * along + ny * across).toFixed(1)}`;
  }
  return d;
}

function starburst(R: number, r: number, n = 8) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i / (n * 2)) * Math.PI * 2;
    const k = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * k).toFixed(1)},${(Math.sin(a) * k).toFixed(1)}`;
  }
  return d + 'Z';
}

/** A tiny rotary phone on a surface at world point (x, y, z), with voice rings. */
function Phone({ x, y, z, p, ink, delay }: { x: number; y: number; z: number; p: P; ink: string; delay: number }) {
  const [sx, sy] = S([x, y, z]);
  return (
    <g transform={`translate(${sx} ${sy})`}>
      {[0, 1].map((k) => (
        <ellipse key={k} cx={0} cy={-12} rx={6} ry={3} fill="none" stroke={p.accent2} strokeWidth={2}>
          <animate attributeName="rx" values="8;34" dur="1.5s" begin={`-${(delay + k * 0.75).toFixed(2)}s`} repeatCount="indefinite" />
          <animate attributeName="ry" values="4;17" dur="1.5s" begin={`-${(delay + k * 0.75).toFixed(2)}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.9;0" dur="1.5s" begin={`-${(delay + k * 0.75).toFixed(2)}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      <path d="M-13,0 L-9,-12 Q0,-16 9,-12 L13,0 Z" fill={p.accent} stroke={ink} strokeWidth={1.3} strokeLinejoin="round" />
      <circle cx={0} cy={-6} r={3.4} fill={p.wall} stroke={ink} strokeWidth={1} />
      <path d="M-14,-15 Q-14,-20 -9,-19 L9,-19 Q14,-20 14,-15 Q12,-12 8,-14 L-8,-14 Q-12,-12 -14,-15 Z" fill={shade(p.accent, -0.15)} stroke={ink} strokeWidth={1.2} strokeLinejoin="round" />
    </g>
  );
}

/** Floor slab, checker or plank floor, two cut-away back walls and a hanging label. */
function Room({ p, ink, label, floorKind, window: win, tint, children }: { p: P; ink: string; label: string; floorKind: 'checker' | 'planks'; window: 'left' | 'right'; tint: string; children: ReactNode }) {
  // Walls: the room's colour washed into the paper, lighter on the lit wall.
  const wallL = mixHex(p.wall, tint, 0.38);
  const wallR = mixHex(p.wall, tint, 0.22);
  const inkL = { stroke: ink, strokeWidth: 1.3 };
  const tiles: ReactNode[] = [];
  if (floorKind === 'checker') {
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++)
        if ((i + j) % 2 === 0) tiles.push(<polygon key={`${i}-${j}`} points={poly([[i, j, 0.01], [i + 1, j, 0.01], [i + 1, j + 1, 0.01], [i, j + 1, 0.01]])} fill={shade(p.floor, 0.45)} />);
  } else {
    for (let j = 1; j < 12; j++) tiles.push(<polyline key={j} points={poly([[0, j * 0.5, 0.01], [6, j * 0.5, 0.01]])} stroke={shade(p.floor, -0.2)} strokeWidth={1} fill="none" />);
  }
  const [lx, ly] = S([6, 6, -0.8]);
  return (
    <g>
      {/* slab underside + floor */}
      <IsoBox x={0} y={0} z={-0.6} w={6} d={6} h={0.6} color={shade(p.floor, -0.35)} u={U} ink={inkL} />
      <polygon points={poly([[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0]])} fill={p.floor} stroke={ink} strokeWidth={1.3} />
      {tiles}
      {/* back walls (cut-away) */}
      <IsoBox x={0} y={0} w={0.3} d={6} h={4.6} color={shade(wallL, 0.16)} u={U} ink={inkL} />
      <IsoBox x={0} y={0} w={6} d={0.3} h={4.6} color={shade(wallR, 0.4)} u={U} ink={inkL} />
      {/* wallpaper dots on both walls */}
      {Array.from({ length: 5 }, (_, i) =>
        Array.from({ length: 4 }, (_, j) => {
          const a = 0.8 + i * 1.1, z = 0.9 + j * 0.95 + (i % 2) * 0.45;
          const [x1, y1] = S([0.31, a, z]);
          const [x2, y2] = S([a, 0.31, z]);
          return (
            <g key={`${i}-${j}`} fill={shade(tint, -0.05)} opacity={0.35}>
              <circle cx={x1} cy={y1} r={2.2} />
              <circle cx={x2} cy={y2} r={2.2} />
            </g>
          );
        }),
      )}
      {/* skirting */}
      <polyline points={poly([[0.3, 6, 0.3], [0.3, 0.3, 0.3], [6, 0.3, 0.3]])} stroke={shade(p.wall, -0.35)} strokeWidth={2} fill="none" />
      {/* a window with sky */}
      {win === 'left' ? (
        <g>
          <IsoWindow face="right" plane={0.3} a={1.6} z={2} w={2.2} h={1.6} fill={shade(p.wall, -0.45)} u={U} ink={inkL} />
          <IsoWindow face="right" plane={0.31} a={1.75} z={2.12} w={1.9} h={1.36} fill={p.sky} u={U} ink={{ strokeWidth: 0 }} />
          <polyline points={poly([[0.32, 2.7, 2.12], [0.32, 2.7, 3.48]])} stroke={shade(p.wall, -0.45)} strokeWidth={2} />
        </g>
      ) : (
        <g>
          <IsoWindow face="left" plane={0.3} a={2.2} z={2} w={2.2} h={1.6} fill={shade(p.wall, -0.45)} u={U} ink={inkL} />
          <IsoWindow face="left" plane={0.31} a={2.35} z={2.12} w={1.9} h={1.36} fill={p.sky} u={U} ink={{ strokeWidth: 0 }} />
          <polyline points={poly([[3.3, 0.32, 2.12], [3.3, 0.32, 3.48]])} stroke={shade(p.wall, -0.45)} strokeWidth={2} />
        </g>
      )}
      {children}
      {/* label tag hanging off the front corner */}
      <g transform={`translate(${lx} ${ly + 28})`}>
        <rect x={3} y={-19} width={label.length * 12.4 + 32} height={42} rx={21} fill={ink} transform={`translate(${-label.length * 6.2 - 16} 0)`} />
        <rect x={-label.length * 6.2 - 16} y={-22} width={label.length * 12.4 + 32} height={42} rx={21} fill={p.wall} stroke={ink} strokeWidth={2} />
        <text x={0} y={8} textAnchor="middle" fontFamily={FONTS.caveat} fontWeight={700} fontSize={30} fill={ink}>
          {label}
        </text>
      </g>
    </g>
  );
}

function Kitchen({ p, ink }: { p: P; ink: string }) {
  const inkL = { stroke: ink, strokeWidth: 1.2 };
  const [bx, by] = S([2.6, 0.95, 1.8]);
  return (
    <Room p={p} ink={ink} label={p.labelA} floorKind="checker" window="left" tint={p.accent2}>
      {/* upper cabinets */}
      <IsoBox x={2.2} y={0.3} z={3} w={3.4} d={0.8} h={1.1} color={p.accent} u={U} ink={inkL} />
      {/* counter + sink */}
      <IsoBox x={0.3} y={0.3} w={5.4} d={1.3} h={1.6} color={shade(p.floor, -0.1)} u={U} ink={inkL} />
      {[1.2, 2.8, 4.4].map((a) => (
        <IsoWindow key={a} face="left" plane={1.6} a={a - 0.6} z={0.25} w={1.3} h={1.1} fill={shade(p.floor, 0.05)} u={U} ink={inkL} />
      ))}
      <IsoBox x={0.25} y={0.25} z={1.6} w={5.55} d={1.45} h={0.16} color={shade(p.wall, 0.3)} u={U} ink={inkL} />
      <polygon points={poly([[2, 0.55, 1.77], [3.3, 0.55, 1.77], [3.3, 1.4, 1.77], [2, 1.4, 1.77]])} fill={shade(p.sky, -0.25)} stroke={ink} strokeWidth={1.2} />
      <IsoCylinder x={2.65} y={0.45} z={1.76} r={0.07} h={0.7} color="#B9B4AA" u={U} ink={inkL} />
      {/* soap bubbles rising from the sink */}
      {Array.from({ length: 7 }, (_, i) => {
        const dur = i % 2 ? 2 : 3;
        const x0 = bx + (rand(i * 3.1) - 0.5) * 30;
        return (
          <circle key={i} cx={x0} cy={by} r={3 + rand(i * 1.7) * 5} fill="#FFFFFF" fillOpacity={0.55} stroke={shade(p.sky, -0.3)} strokeWidth={1}>
            <animate attributeName="cy" values={`${by};${by - 70}`} dur={`${dur}s`} begin={`-${(rand(i * 5.3) * dur).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="cx" values={`${x0};${x0 + 8};${x0 - 4}`} dur={`${dur}s`} begin={`-${(rand(i * 5.3) * dur).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.7;1" dur={`${dur}s`} begin={`-${(rand(i * 5.3) * dur).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
      {/* plate stack + phone */}
      <IsoCylinder x={4.0} y={0.95} z={1.76} r={0.42} h={0.32} color="#FBF5EA" u={U} ink={inkL} />
      <Phone x={5.1} y={1.0} z={1.76} p={p} ink={ink} delay={0} />
      {/* mop bucket on the floor */}
      <IsoCylinder x={4.4} y={4.3} r={0.55} h={0.8} color={p.accent2} u={U} ink={inkL} />
      <line x1={S([4.4, 4.3, 0.8])[0] + 4} y1={S([4.4, 4.3, 0.8])[1]} x2={S([4.4, 4.3, 0.8])[0] + 30} y2={S([4.4, 4.3, 0.8])[1] - 92} stroke={shade(p.floor, -0.4)} strokeWidth={4} strokeLinecap="round" />
    </Room>
  );
}

function Laundry({ p, ink }: { p: P; ink: string }) {
  const inkL = { stroke: ink, strokeWidth: 1.2 };
  const drum = (cxw: number) => {
    const [dx, dy] = S([cxw, 2.2, 1.0]);
    return (
      <g transform={`translate(${dx} ${dy}) matrix(${C30} 0.5 0 1 0 0)`}>
        <circle r={20} fill={shade(p.wall, -0.5)} stroke={ink} strokeWidth={1.4} />
        <circle r={16} fill={shade(p.sky, -0.1)} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
          <circle cx={7} cy={0} r={6} fill={p.accent} />
          <circle cx={-6} cy={4} r={5} fill={p.pop} />
          <circle cx={-2} cy={-8} r={4} fill={p.accent2} />
        </g>
        <circle r={16} fill="#FFFFFF" fillOpacity={0.25} stroke={ink} strokeWidth={1.2} />
      </g>
    );
  };
  return (
    <Room p={p} ink={ink} label={p.labelB} floorKind="planks" window="right" tint={p.pop}>
      {/* clothesline with swinging socks on the left wall */}
      <polyline points={poly([[0.32, 1, 3.9], [0.32, 5.2, 3.7]])} stroke={ink} strokeWidth={1.4} fill="none" />
      {[1.8, 2.9, 4.1].map((a, i) => {
        const [sx, sy] = S([0.34, a, 3.85]);
        const c = [p.accent, p.accent2, p.pop][i];
        return (
          <g key={a} transform={`translate(${sx} ${sy})`}>
            <g>
              <animateTransform attributeName="transform" type="rotate" values="-8;8;-8" dur="2s" begin={`-${i * 0.6}s`} repeatCount="indefinite" {...spline} />
              <path d="M-5,0 L5,0 L5,22 Q5,30 13,30 L13,36 L-2,36 Q-5,36 -5,30 Z" fill={c} stroke={ink} strokeWidth={1.2} strokeLinejoin="round" transform="skewY(-30)" />
            </g>
          </g>
        );
      })}
      {/* washer + dryer; the washer jiggles while it spins */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;1.2 -0.6;0 0;-1.2 0.6;0 0" dur="0.5s" repeatCount="indefinite" />
        <IsoBox x={0.6} y={0.6} w={1.6} d={1.6} h={2.1} color="#F6F1E8" u={U} ink={inkL} />
        {drum(1.4)}
        <polygon points={poly([[0.7, 2.2, 1.75], [2.1, 2.2, 1.75], [2.1, 2.2, 1.95], [0.7, 2.2, 1.95]])} fill={p.accent2} />
      </g>
      <IsoBox x={2.4} y={0.6} w={1.6} d={1.6} h={2.1} color="#F6F1E8" u={U} ink={inkL} />
      {(() => {
        const [dx, dy] = S([3.2, 2.2, 1.0]);
        return (
          <g transform={`translate(${dx} ${dy}) matrix(${C30} 0.5 0 1 0 0)`}>
            <circle r={18} fill={shade(p.wall, -0.2)} stroke={ink} strokeWidth={1.4} />
            <circle r={12} fill={shade(p.wall, -0.05)} stroke={ink} strokeWidth={1} />
          </g>
        );
      })()}
      <Phone x={3.2} y={1.4} z={2.1} p={p} ink={ink} delay={0.5} />
      {/* basket of folded laundry */}
      <IsoBox x={3.6} y={3.6} w={1.6} d={1.2} h={0.7} color={shade(p.floor, 0.15)} u={U} ink={inkL} />
      <IsoBox x={3.8} y={3.75} z={0.7} w={1.2} d={0.9} h={0.18} color={p.accent} u={U} ink={inkL} />
      <IsoBox x={3.85} y={3.8} z={0.88} w={1.1} d={0.8} h={0.16} color={p.sky} u={U} ink={inkL} />
      <IsoBox x={3.9} y={3.85} z={1.04} w={1.0} d={0.7} h={0.14} color={p.pop} u={U} ink={inkL} />
    </Room>
  );
}

function Living({ p, ink }: { p: P; ink: string }) {
  const inkL = { stroke: ink, strokeWidth: 1.2 };
  const [rx, ry] = S([3.6, 3.6, 0.02]);
  const [hx, hy] = S([4.2, 3.4, 2.6]); // broom handle top (pivot)
  const [lampX, lampY] = S([0.9, 0.9, 2.9]);
  return (
    <Room p={p} ink={ink} label={p.labelC} floorKind="planks" window="right" tint={p.accent}>
      {/* rug */}
      <ellipse cx={rx} cy={ry} rx={78} ry={42} fill={p.accent2} stroke={ink} strokeWidth={1.3} />
      <ellipse cx={rx} cy={ry} rx={58} ry={30} fill="none" stroke={p.pop} strokeWidth={3} strokeDasharray="6 6" />
      {/* floor lamp */}
      <circle cx={lampX} cy={lampY + 4} r={p.night ? 70 : 40} fill={p.pop} opacity={p.night ? 0.35 : 0.18} filter="url(#pl-blur)">
        <animate attributeName="opacity" values={p.night ? '0.3;0.42;0.3' : '0.14;0.22;0.14'} dur="3s" repeatCount="indefinite" />
      </circle>
      <IsoCylinder x={0.9} y={0.9} r={0.06} h={2.8} color={p.ink} u={U} ink={inkL} />
      <path d={`M${lampX - 18},${lampY + 6} L${lampX - 9},${lampY - 20} L${lampX + 9},${lampY - 20} L${lampX + 18},${lampY + 6} Z`} fill={p.pop} stroke={ink} strokeWidth={1.3} strokeLinejoin="round" />
      {/* couch against the left wall */}
      <IsoBox x={0.35} y={1.6} w={0.6} d={3.2} h={1.9} color={p.accent} u={U} ink={inkL} />
      <IsoBox x={0.35} y={1.6} w={1.7} d={3.2} h={0.9} color={p.accent} u={U} ink={inkL} />
      <IsoBox x={1.0} y={1.8} z={0.9} w={0.9} d={1.3} h={0.28} color={shade(p.accent, 0.2)} u={U} ink={inkL} />
      <IsoBox x={1.0} y={3.3} z={0.9} w={0.9} d={1.3} h={0.28} color={shade(p.accent, 0.2)} u={U} ink={inkL} />
      {/* side table + phone */}
      <IsoBox x={0.5} y={5.0} w={0.9} d={0.8} h={1.0} color={shade(p.floor, -0.15)} u={U} ink={inkL} />
      <Phone x={0.95} y={5.4} z={1.0} p={p} ink={ink} delay={1} />
      {/* plant */}
      <IsoCylinder x={5.1} y={1.1} r={0.4} h={0.7} color={p.accent} u={U} ink={inkL} />
      {(() => {
        const [px, py] = S([5.1, 1.1, 0.7]);
        return (
          <g stroke={ink} strokeWidth={1.2}>
            <animateTransform attributeName="transform" type="rotate" values={`-2 ${px} ${py};2 ${px} ${py};-2 ${px} ${py}`} dur="3s" repeatCount="indefinite" {...spline} />
            <ellipse cx={px - 10} cy={py - 22} rx={8} ry={20} transform={`rotate(-25 ${px - 10} ${py - 22})`} fill={shade(p.accent2, 0.15)} />
            <ellipse cx={px + 10} cy={py - 24} rx={8} ry={22} transform={`rotate(25 ${px + 10} ${py - 24})`} fill={p.accent2} />
            <ellipse cx={px} cy={py - 32} rx={7} ry={22} fill={shade(p.accent2, -0.1)} />
          </g>
        );
      })()}
      {/* dust puffs kicked up by the broom */}
      {[0, 1, 2].map((k) => {
        const [dx, dy] = S([4.6, 4.4, 0.1]);
        return (
          <circle key={k} cx={dx + (k - 1) * 14} cy={dy} r={4} fill={shade(p.floor, 0.4)}>
            <animate attributeName="r" values="2;9" dur="1s" begin={`-${(k * 0.33).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="cy" values={`${dy};${dy - 18}`} dur="1s" begin={`-${(k * 0.33).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0" dur="1s" begin={`-${(k * 0.33).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
      {/* broom sweeping, pivoting at the top of its handle */}
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-10 ${hx} ${hy};12 ${hx} ${hy};-10 ${hx} ${hy}`} dur="1s" repeatCount="indefinite" {...spline} />
        <line x1={hx} y1={hy} x2={hx + 10} y2={hy + 84} stroke={shade(p.floor, -0.45)} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${hx + 2},${hy + 82} L${hx + 20},${hy + 82} L${hx + 30},${hy + 106} L${hx - 10},${hy + 106} Z`} fill={p.pop} stroke={ink} strokeWidth={1.3} strokeLinejoin="round" />
        <path d={`M${hx - 4},${hy + 98} L${hx + 24},${hy + 98}`} stroke={ink} strokeWidth={1} />
      </g>
    </Room>
  );
}

export default function PartyLine(p: P) {
  const ink = p.ink;
  const dark = p.night;
  // Room placements (screen-space origin of each room's local iso grid).
  const A: [number, number] = [215, 322];
  const B: [number, number] = [985, 322];
  const C: [number, number] = [600, 496];
  const clock: [number, number] = [600, 168];
  // Cord anchors (each room's phone, plus the clock).
  const phoneA: [number, number] = [A[0] + S([5.1, 1.0, 2.1])[0], A[1] + S([5.1, 1.0, 2.1])[1]];
  const phoneB: [number, number] = [B[0] + S([3.2, 1.4, 2.4])[0], B[1] + S([3.2, 1.4, 2.4])[1]];
  // Room C's line comes in through jacks high on its two back walls.
  const jackC: [number, number] = [C[0] + S([0.15, 1.2, 4.2])[0], C[1] + S([0.15, 1.2, 4.2])[1]];
  const jackC2: [number, number] = [C[0] + S([4.8, 0.15, 4.2])[0], C[1] + S([4.8, 0.15, 4.2])[1]];
  const cords: [number, number, number, number][] = [
    [phoneA[0] + 14, phoneA[1] - 10, clock[0] - 70, clock[1] + 20],
    [clock[0] + 70, clock[1] + 20, phoneB[0] - 14, phoneB[1] - 10],
    [phoneA[0] + 10, phoneA[1] + 10, jackC[0] - 4, jackC[1]],
    [jackC2[0] + 4, jackC2[1], phoneB[0] - 10, phoneB[1] + 10],
  ];
  const kt = `0;${HIT - 0.02};${HIT};${HIT + 0.06};${HIT + 0.14};1`;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="pl-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bgTop} />
          <stop offset="1" stopColor={p.bgBottom} />
        </linearGradient>
        <pattern id="pl-dots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="1.6" fill={ink} opacity={dark ? 0.25 : 0.12} />
        </pattern>
        <filter id="pl-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="pl-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      {/* ── Backdrop: gradient, Girard dots, big kraft sun, twinkles ── */}
      <rect width="1200" height="900" fill="url(#pl-bg)" />
      <rect width="1200" height="900" fill="url(#pl-dots)">
        <animate attributeName="y" values="0;-28" dur="6s" repeatCount="indefinite" />
      </rect>
      <circle cx="600" cy="500" r="390" fill={dark ? shade(p.bgBottom, 0.08) : shade(p.bgBottom, -0.04)} />
      {Array.from({ length: 14 }, (_, i) => {
        const dur = [2, 3, 6][i % 3];
        const x = 40 + rand(i * 2.7) * 1120;
        const y = 30 + rand(i * 6.1) * 840;
        return (
          <path key={i} d={`M${x},${y - 9} Q${x},${y} ${x + 9},${y} Q${x},${y} ${x},${y + 9} Q${x},${y} ${x - 9},${y} Q${x},${y} ${x},${y - 9} Z`} fill={i % 2 ? p.pop : p.accent}>
            <animate attributeName="opacity" values="0.15;1;0.15" dur={`${dur}s`} begin={`-${(rand(i * 9.1) * dur).toFixed(2)}s`} repeatCount="indefinite" />
          </path>
        );
      })}

      {/* ── Shadows under the floating rooms ── */}
      {[A, B, C].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y + 300} rx={150} ry={24} fill={ink} opacity={0.16} filter="url(#pl-blur)">
          <animate attributeName="rx" values="150;136;150" dur="3s" begin={`-${i}s`} repeatCount="indefinite" {...spline} />
        </ellipse>
      ))}

      {/* ── Rooms, each bobbing on its own phase ── */}
      {[
        { at: A, el: <Kitchen p={p} ink={ink} />, b: 0 },
        { at: B, el: <Laundry p={p} ink={ink} />, b: 1 },
        { at: C, el: <Living p={p} ink={ink} />, b: 2 },
      ].map(({ at, el, b }) => (
        <g key={b}>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="3s" begin={`-${b}s`} repeatCount="indefinite" {...spline} />
          <g transform={`translate(${at[0]} ${at[1]})`}>{el}</g>
          {/* done check pops above each room at the moment */}
          <g transform={`translate(${at[0] + 120} ${at[1] - 185})`}>
            <g opacity="0" transform="scale(0)">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="scale" values="0;0;1.25;1;0;0" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
              <path d={starburst(34, 14)} fill={p.pop} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
              <path d="M-9,0 L-3,7 L10,-8" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </g>
      ))}

      {/* ── Coiled cords carrying voices ── */}
      {cords.map(([x1, y1, x2, y2], i) => {
        const L = Math.hypot(x2 - x1, y2 - y1);
        return (
          <g key={i}>
            <path d={coil(x1, y1, x2, y2, Math.max(6, Math.round(L / 22)), 7)} fill="none" stroke={p.accent2} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            {[0, 1].map((k) => (
              <circle key={k} r={5} fill={p.pop} stroke={ink} strokeWidth={1.4}>
                <animateMotion dur="2s" begin={`-${(k + i * 0.5).toFixed(2)}s`} repeatCount="indefinite" path={`M${x1},${y1} Q${(x1 + x2) / 2 - (y2 - y1) * 0.12},${(y1 + y2) / 2 + (x2 - x1) * 0.12} ${x2},${y2}`} keyPoints={i % 2 ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear" />
              </circle>
            ))}
          </g>
        );
      })}

      {/* ── Shared sprint clock with the moment's starburst ── */}
      <g transform={`translate(${clock[0]} ${clock[1]})`}>
        <animateTransform attributeName="transform" type="translate" values={`${clock[0]} ${clock[1]};${clock[0]} ${clock[1] - 6};${clock[0]} ${clock[1]}`} dur="2s" repeatCount="indefinite" {...spline} />
        <g transform="scale(0.5)">
          <animateTransform attributeName="transform" type="scale" values="0.5;0.5;1.15;1;0.5;0.5" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;45" dur="6s" repeatCount="indefinite" />
            <path d={starburst(120, 34)} fill={p.pop} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
          </g>
        </g>
        <circle r={110} fill="none" stroke={p.accent} strokeWidth={4} opacity="0">
          <animate attributeName="r" values="60;60;60;150;150;150" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;0.9;0;0;0" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <circle cx={5} cy={5} r={58} fill={ink} />
        <circle r={58} fill={dark ? shade(p.wall, -0.05) : '#FBF5EA'} stroke={ink} strokeWidth={3} />
        <circle r={46} fill="none" stroke={p.accent2} strokeOpacity={0.2} strokeWidth={9} />
        {/* the sprint arc drains over 70% of the loop, then refills */}
        <circle r={46} fill="none" stroke={p.accent} strokeWidth={9} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" transform="rotate(-90)">
          <animate attributeName="stroke-dashoffset" values="0;100;100;0" keyTimes={`0;${HIT};${HIT + 0.2};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={Math.cos(a) * 32} y1={Math.sin(a) * 32} x2={Math.cos(a) * 36} y2={Math.sin(a) * 36} stroke={ink} strokeWidth={2} strokeLinecap="round" />;
        })}
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur="3s" repeatCount="indefinite" />
          <line x1={0} y1={0} x2={0} y2={-28} stroke={ink} strokeWidth={3.5} strokeLinecap="round" />
        </g>
        <circle r={5} fill={p.accent} stroke={ink} strokeWidth={1.5} />
        <g opacity="0" transform="translate(96 -62) rotate(-8)">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
          <rect x={3} y={-25} width={p.doneText.length * 15 + 30} height={46} rx={23} fill={ink} />
          <rect x={0} y={-28} width={p.doneText.length * 15 + 30} height={46} rx={23} fill={p.accent} stroke={ink} strokeWidth={2} />
          <text x={15 + p.doneText.length * 7.5} y={4} textAnchor="middle" fontFamily={FONTS.caveat} fontWeight={700} fontSize={34} fill="#FBF5EA">
            {p.doneText}
          </text>
        </g>
      </g>

      {/* the moment's warm flash */}
      <rect width="1200" height="900" fill={p.pop} opacity="0">
        <animate attributeName="opacity" values="0;0;0.18;0;0;0" keyTimes={kt} dur={`${LOOP}s`} repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
