import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Hot Delivery Run',
  description:
    'Landing-page hero: an isometric street at dusk. A rider leaves the Brasa kitchen with a glowing hot-bag, follows the marching route and pulls up at an apartment door, where the porch light flashes and a "Delivered" ding pops. Smoke, neon, a spinning vent fan and a 70s striped sun keep it alive. Loops seamlessly.',
  tags: ['hero', 'isometric', 'delivery', 'food', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  sign: text('Neon sign').default('BRASA'),
  skyTop: color('Sky top').default('#1A0A06'),
  skyBottom: color('Sky bottom').default('#7A2A12'),
  sun: color('Sun').default('#FFB000'),
  ground: color('Sidewalk').default('#8A5A48'),
  road: color('Road').default('#3A1E16'),
  kitchen: color('Kitchen walls').default('#F2D6BC'),
  apartment: color('Apartment walls').default('#C86A4A'),
  accent: color('Brand / awning').default('#FF4D00'),
  glow: color('Window light').default('#FFC46B'),
  pop: color('Pin / ding').default('#FF2E63'),
  trees: color('Trees').default('#4F6D58'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#0B0614', skyBottom: '#2B1B3E', sun: '#FFE9C9', ground: '#5E5468', road: '#1E1828', kitchen: '#D8CFE0', apartment: '#6B4F7A', trees: '#2F4A45' },
  daylight: { skyTop: '#FFB98A', skyBottom: '#FFEBD2', sun: '#FF7A00', ground: '#D9B99B', road: '#6E5446', kitchen: '#FFF4E6', apartment: '#E4572E', glow: '#FFE6A8', trees: '#6DA34D' },
  'cherry-cola': { skyTop: '#2A0A10', skyBottom: '#6B1A2A', sun: '#F7B32B', ground: '#8C5A5E', road: '#3F1019', kitchen: '#F5C6AA', apartment: '#E3173E', accent: '#E3173E', pop: '#F7B32B' },
  'mid-century': { skyTop: '#2C7873', skyBottom: '#E9B44C', sun: '#F4E9D8', ground: '#C9B08C', road: '#5A4A3A', kitchen: '#F4E9D8', apartment: '#D96C3D', accent: '#2C7873', pop: '#D96C3D', trees: '#2C5F4F' },
};

type P = z.infer<typeof schema>;

const U = 46;
const LOOP = scene.loop;
const OX = 520;
const OY = 225;
const INK = 'rgba(26,8,4,0.6)';
// The delivery run is offset so the poster frame (t = 0) shows the rider mid-route.
const SHIFT = '-1.2s';
const C30 = Math.cos(Math.PI / 6);
// World coordinates: everything in the world is drawn inside one translate(OX, OY) group.
const S = (p: P3): [number, number] => iso(p, U);
const poly = (ps: P3[]) =>
  ps
    .map(S)
    .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
    .join(' ');
/** Matrix that maps a local 2D drawing (x right, y down) onto a left-face plane (y = const) at world point p. */
const leftPlane = (p: P3) => {
  const [x, y] = S(p);
  return `matrix(${C30} 0.5 0 1 ${x.toFixed(1)} ${y.toFixed(1)})`;
};
const rightPlane = (p: P3) => {
  const [x, y] = S(p);
  return `matrix(${-C30} 0.5 0 1 ${x.toFixed(1)} ${y.toFixed(1)})`;
};
const ink = { stroke: INK };

function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.35;
  return <polygon points={poly([[x, y + d, 0.02], [x + w, y + d, 0.02], [x + w - l * 0.4, y + d + l, 0.02], [x - l * 0.4, y + d + l, 0.02]])} fill="#120402" opacity="0.35" filter="url(#hd-blur)" />;
}

function Tree({ x, y, s, p }: { x: number; y: number; s: number; p: P }) {
  const [gx, gy] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={gx - 10} cy={gy + 6} rx={30 * s} ry={13 * s} fill="#120402" opacity="0.3" filter="url(#hd-blur)" />
      <IsoCylinder x={x} y={y} r={0.1 * s} h={0.7 * s} color="#5A3A2A" u={U} ink={ink} />
      <IsoCylinder x={x} y={y} z={0.6 * s} r={0.62 * s} h={0.15} color={p.trees} u={U} ink={ink} cone={{ h: 1.7 * s, color: p.trees }} />
    </g>
  );
}

function Lamp({ x, y, p, begin }: { x: number; y: number; p: P; begin: string }) {
  const [gx, gy] = S([x, y, 0]);
  const [hx, hy] = S([x, y, 2.3]);
  return (
    <g>
      <ellipse cx={gx} cy={gy} rx={1.7 * U} ry={0.9 * U} fill="url(#hd-pool)">
        <animate attributeName="opacity" values="0.75;1;0.75" dur="3s" begin={begin} repeatCount="indefinite" />
      </ellipse>
      <IsoCylinder x={x} y={y} r={0.05} h={2.2} color="#2A1410" u={U} ink={ink} />
      <circle cx={hx} cy={hy} r={16} fill={p.glow} opacity="0.4" filter="url(#hd-glow)" />
      <circle cx={hx} cy={hy} r={7} fill={p.glow} stroke={INK} strokeWidth="1.2" />
    </g>
  );
}

/** A framed glowing window on the left face of a box. */
function LWin({ plane, a, z, w, h, p, seed }: { plane: number; a: number; z: number; w: number; h: number; p: P; seed: number }) {
  const frame = '#3A1A10';
  return (
    <g>
      <IsoWindow face="left" plane={plane} a={a - 0.07} z={z - 0.07} w={w + 0.14} h={h + 0.14} fill={frame} u={U} ink={{ strokeWidth: 0 }} />
      <polygon points={poly([[a, plane, z], [a + w, plane, z], [a + w, plane, z + h], [a, plane, z + h]])} fill={p.glow}>
        <Flicker dur={LOOP} seed={seed} low={0.6} />
      </polygon>
      <polyline points={poly([[a + w / 2, plane, z], [a + w / 2, plane, z + h]])} stroke={frame} strokeWidth="1.5" fill="none" />
    </g>
  );
}
function RWin({ plane, a, z, w, h, p, seed }: { plane: number; a: number; z: number; w: number; h: number; p: P; seed: number }) {
  const frame = '#3A1A10';
  return (
    <g>
      <IsoWindow face="right" plane={plane} a={a - 0.07} z={z - 0.07} w={w + 0.14} h={h + 0.14} fill={frame} u={U} ink={{ strokeWidth: 0 }} />
      <polygon points={poly([[plane, a, z], [plane, a + w, z], [plane, a + w, z + h], [plane, a, z + h]])} fill={shade(p.glow, -0.1)}>
        <Flicker dur={LOOP} seed={seed} low={0.55} />
      </polygon>
    </g>
  );
}

/** Rider on a moped with a glowing hot-bag, drawn in the road's left-face plane so it travels along +x. */
function Rider({ p }: { p: P }) {
  return (
    <g>
      {/* soft shadow under the moped */}
      <ellipse cx={0} cy={2} rx={30} ry={9} fill="#120402" opacity="0.4" filter="url(#hd-blur)" />
      <g transform={`matrix(${C30} 0.5 0 1 0 0)`}>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="0.5s" repeatCount="indefinite" />
          {/* wheels */}
          <circle cx={-20} cy={-9} r={9} fill="#1A0A06" />
          <circle cx={-20} cy={-9} r={3.5} fill="#8A6A5A" />
          <circle cx={22} cy={-9} r={9} fill="#1A0A06" />
          <circle cx={22} cy={-9} r={3.5} fill="#8A6A5A" />
          {/* body */}
          <path d="M-30,-14 Q-28,-30 -10,-30 L4,-30 L10,-16 L22,-16 Q28,-16 30,-12 L-30,-12 Z" fill={p.accent} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M14,-18 L20,-46 L28,-46" fill="none" stroke="#2A1410" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={29} cy={-40} r={3} fill={p.glow} />
          {/* rider */}
          <path d="M-8,-30 L4,-56 L12,-56 L14,-34" fill="#2E120B" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M8,-50 L22,-44" stroke="#2E120B" strokeWidth="6" strokeLinecap="round" />
          <circle cx={8} cy={-64} r={9} fill={p.accent} stroke={INK} strokeWidth="1.4" />
          <path d="M8,-66 L18,-66" stroke={p.glow} strokeWidth="3" strokeLinecap="round" />
          {/* hot-bag */}
          <rect x={-32} y={-62} width={26} height={26} rx={4} fill={p.sun} stroke={INK} strokeWidth="1.4" />
          <rect x={-32} y={-62} width={26} height={26} rx={4} fill={p.sun} opacity="0.6" filter="url(#hd-glow)">
            <animate attributeName="opacity" values="0.35;0.75;0.35" dur="1s" repeatCount="indefinite" />
          </rect>
          <path d="M-26,-50 q3,-4 0,-8 M-19,-50 q3,-4 0,-8 M-12,-50 q3,-4 0,-8" stroke={p.accent} strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* steam from the bag */}
          {[0, 1].map((k) => (
            <path key={k} d={`M${-24 + k * 10},-66 q-5,-7 0,-14 q5,-7 0,-14`} stroke="#FFF1E2" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0.8;0" dur="1.5s" begin={`-${k * 0.75}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 4;0 -8" dur="1.5s" begin={`-${k * 0.75}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>
      </g>
    </g>
  );
}

export default function HotDeliveryRun(p: P) {
  const ROAD_Y = 5.6;
  const A = S([2.6, ROAD_Y, 0]);
  const B = S([10.5, ROAD_Y, 0]);
  const C = S([15, ROAD_Y, 0]);
  const door = S([10.85, 4, 1.55]);
  const pin = S([11, 2.5, 6.4]);
  const sp = { calcMode: 'spline' as const, keySplines: '0.45 0 0.3 1;0 0 1 1;0.6 0 0.9 0.6;0 0 1 1' };

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${scene.width} ${scene.height}`}>
      <defs>
        <linearGradient id="hd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="hd-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.sun, 0.25)} />
          <stop offset="1" stopColor={p.accent} />
        </linearGradient>
        <radialGradient id="hd-halo">
          <stop offset="0" stopColor={p.sun} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hd-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <filter id="hd-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="hd-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id="hd-sunclip">
          {/* 70s sun: horizontal bands cut out of the lower half */}
          <rect x={870} y={40} width={280} height={170} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={870} y={216 + i * 22} width={280} height={17 - i * 3} />
          ))}
        </clipPath>
      </defs>

      {/* sky */}
      <rect width={scene.width} height={scene.height} fill="url(#hd-sky)" />
      {[[120, 90], [260, 160], [420, 70], [640, 120], [1120, 140], [1040, 420], [90, 330]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 2.4} fill="#FFF1E2">
          <animate attributeName="opacity" values="0.2;1;0.2" dur={i % 2 ? '2s' : '3s'} begin={`-${i * 0.4}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx={1010} cy={190} r={240} fill="url(#hd-halo)">
        <animate attributeName="opacity" values="0.8;1;0.8" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx={1010} cy={190} r={130} fill="url(#hd-sun)" clipPath="url(#hd-sunclip)" />
      {/* drifting clouds */}
      <g opacity="0.5" fill={shade(p.skyBottom, 0.2)}>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;36 0;0 0" dur="6s" repeatCount="indefinite" />
          <ellipse cx={250} cy={250} rx={80} ry={16} />
          <ellipse cx={290} cy={238} rx={46} ry={14} />
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;-28 0;0 0" dur="6s" repeatCount="indefinite" />
          <ellipse cx={1010} cy={330} rx={90} ry={14} />
        </g>
      </g>

      <g transform={`translate(${OX} ${OY})`}>
      {/* ground slab */}
      <IsoBox x={0} y={0} z={-0.7} w={14} d={10} h={0.7} color={p.ground} u={U} ink={ink} />
        {/* paving grid */}
        <g stroke={shade(p.ground, -0.18)} strokeWidth="1" opacity="0.5">
          {Array.from({ length: 15 }, (_, i) => {
            const [a1, b1] = iso([i, 0, 0], U);
            const [a2, b2] = iso([i, 10, 0], U);
            return <line key={`x${i}`} x1={a1} y1={b1} x2={a2} y2={b2} />;
          })}
          {Array.from({ length: 11 }, (_, j) => {
            const [a1, b1] = iso([0, j, 0], U);
            const [a2, b2] = iso([14, j, 0], U);
            return <line key={`y${j}`} x1={a1} y1={b1} x2={a2} y2={b2} />;
          })}
        </g>
      {/* road with curbs, crosswalk and centre dashes */}
      <polygon points={poly([[0, 4.6, 0.01], [14, 4.6, 0.01], [14, 6.6, 0.01], [0, 6.6, 0.01]])} fill={p.road} stroke={INK} strokeWidth="1.2" />
      <polyline points={poly([[0, 4.6, 0.02], [14, 4.6, 0.02]])} stroke={shade(p.ground, 0.25)} strokeWidth="3" fill="none" />
      <polyline points={poly([[0, 6.6, 0.02], [14, 6.6, 0.02]])} stroke={shade(p.ground, 0.25)} strokeWidth="3" fill="none" />
      {Array.from({ length: 5 }, (_, i) => (
        <polygon key={i} points={poly([[6.6 + i * 0.3, 4.75, 0.02], [6.75 + i * 0.3, 4.75, 0.02], [6.75 + i * 0.3, 6.45, 0.02], [6.6 + i * 0.3, 6.45, 0.02]])} fill="#FFF1E2" opacity="0.5" />
      ))}

      {/* building shadows */}
      <Shadow x={1} y={1} w={4.2} d={3} h={3.4} />
      <Shadow x={9} y={1} w={4} d={3} h={4.8} />

      {/* ---- Brasa kitchen (back-left) ---- */}
      <IsoBox x={1} y={1} w={4.2} d={3} h={3.4} color={p.kitchen} u={U} ink={ink} />
      {/* parapet + chimney */}
      <IsoBox x={1} y={1} z={3.4} w={4.2} d={3} h={0.18} color={shade(p.kitchen, -0.1)} u={U} ink={ink} />
      <IsoBox x={1.6} y={1.5} z={3.58} w={0.7} d={0.7} h={1.1} color="#6B3A2A" u={U} ink={ink} />
      {[0, 1, 2].map((k) => {
        const [sx, sy] = S([1.95, 1.85, 4.8]);
        return (
          <circle key={k} cx={sx} cy={sy} r={8} fill="#D9C2B5" opacity="0">
            <animate attributeName="cy" values={`${sy};${sy - 90}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animate attributeName="cx" values={`${sx};${sx - 26}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="7;22" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.6;0" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
          </circle>
        );
      })}
      {/* shop window + door */}
      <LWin plane={4} a={1.5} z={0.35} w={2.1} h={1.5} p={p} seed={3} />
      <IsoWindow face="left" plane={4} a={4} z={0} w={0.8} h={1.9} fill="#3A1A10" u={U} ink={ink} />
      <IsoWindow face="left" plane={4} a={4.08} z={0.08} w={0.64} h={1.75} fill={shade(p.glow, -0.15)} u={U} ink={{ strokeWidth: 0 }} />
      {/* window light spilling onto the pavement */}
      <polygon points={poly([[1.5, 4, 0.03], [3.6, 4, 0.03], [3.9, 5.4, 0.03], [1.2, 5.4, 0.03]])} fill={p.glow} opacity="0.22" filter="url(#hd-blur)" />
      {/* striped awning */}
      {Array.from({ length: 8 }, (_, i) => {
        const a0 = 1.3 + i * 0.45;
        return <polygon key={i} points={poly([[a0, 4, 2.25], [a0 + 0.45, 4, 2.25], [a0 + 0.45, 4.75, 1.85], [a0, 4.75, 1.85]])} fill={i % 2 ? '#FFF1E2' : p.accent} stroke={INK} strokeWidth="0.8" />;
      })}
      {/* neon sign plate */}
      <polygon points={poly([[1.5, 4, 2.45], [4.7, 4, 2.45], [4.7, 4, 3.2], [1.5, 4, 3.2]])} fill="#2A0E08" stroke={INK} strokeWidth="1.2" />
      <g transform={leftPlane([3.1, 4, 2.58])}>
        <text x={0} y={0} textAnchor="middle" fontFamily={FONTS.shrikhand} fontSize={24} fill={p.glow} filter="url(#hd-glow)" opacity="0.9">
          {p.sign}
          <Flicker dur={3} seed={5} low={0.4} />
        </text>
        <text x={0} y={0} textAnchor="middle" fontFamily={FONTS.shrikhand} fontSize={24} fill={shade(p.glow, 0.4)}>
          {p.sign}
          <Flicker dur={3} seed={5} low={0.5} />
        </text>
      </g>
      {/* side window + spinning vent fan on the right face */}
      <RWin plane={5.2} a={1.5} z={1.2} w={0.9} h={0.9} p={p} seed={6} />
      <g transform={rightPlane([5.2, 3.2, 2.3])}>
        <circle r={14} fill="#3A1A10" stroke={INK} strokeWidth="1.2" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
          {[0, 90, 180, 270].map((r) => (
            <path key={r} d="M0,0 C4,-4 10,-6 12,-2 Z" fill="#C9A08A" transform={`rotate(${r})`} />
          ))}
        </g>
        <circle r={2.5} fill="#C9A08A" />
      </g>

      {/* ---- apartment (back-right) ---- */}
      <IsoBox x={9} y={1} w={4} d={3} h={4.8} color={p.apartment} u={U} ink={ink} />
      <IsoBox x={8.9} y={0.9} z={4.8} w={4.2} d={3.2} h={0.2} color={shade(p.apartment, -0.25)} u={U} ink={ink} />
      <IsoCylinder x={12} y={2} z={5} r={0.45} h={0.9} color="#8A6A5A" u={U} ink={ink} cone={{ h: 0.35, color: '#5A3A2A' }} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <LWin key={`${r}${c}`} plane={4} a={9.35 + c * 1.25} z={1.95 + r * 0.95} w={0.6} h={0.62} p={p} seed={10 + r * 3 + c} />),
      )}
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => <RWin key={`${r}${c}`} plane={13} a={1.45 + c * 1.3} z={1.95 + r * 0.95} w={0.55} h={0.62} p={p} seed={30 + r * 2 + c} />),
      )}
      {/* door, step, porch lamp */}
      <IsoWindow face="left" plane={4} a={10.45} z={0} w={0.8} h={1.4} fill="#3A1A10" u={U} ink={ink} />
      <IsoWindow face="left" plane={4} a={10.52} z={0.06} w={0.66} h={1.28} fill={shade(p.apartment, -0.45)} u={U} ink={{ strokeWidth: 0 }} />
      <IsoBox x={10.3} y={4} w={1.1} d={0.4} h={0.12} color={shade(p.ground, 0.15)} u={U} ink={ink} />
      {/* the moment: porch light flashes as the order lands */}
      <circle cx={door[0]} cy={door[1] - 6} r={30} fill={p.glow} filter="url(#hd-glow)" opacity="0.25">
        <animate attributeName="opacity" values="0.25;0.25;1;0.55;0.25" keyTimes="0;0.6;0.63;0.78;1" dur={`${LOOP}s`} begin={SHIFT} repeatCount="indefinite" />
      </circle>
      <circle cx={door[0]} cy={door[1] - 6} r={5} fill={p.glow} stroke={INK} strokeWidth="1" />
      <circle cx={door[0]} cy={door[1] - 6} r={10} fill="none" stroke={p.pop} strokeWidth="3" opacity="0">
        <animate attributeName="r" values="10;10;10;90;90" keyTimes="0;0.6;0.61;0.75;1" dur={`${LOOP}s`} begin={SHIFT} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.6;0.61;0.75;1" dur={`${LOOP}s`} begin={SHIFT} repeatCount="indefinite" />
      </circle>
      {/* "Delivered" ding bubble */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.61;0.64;0.8;0.85;1" dur={`${LOOP}s`} begin={SHIFT} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values={`0 14;0 14;0 0;0 -6;0 -6`} keyTimes="0;0.61;0.65;0.85;1" dur={`${LOOP}s`} begin={SHIFT} repeatCount="indefinite" />
        <g transform={`translate(${door[0] - 83} ${door[1] - 120}) scale(1.3)`}>
          <rect width={128} height={38} rx={19} fill={p.pop} stroke={INK} strokeWidth="1.4" />
          <path d="M60,38 L64,48 L70,38 Z" fill={p.pop} />
          <path d="M16,19 l6,6 l11,-12" stroke="#FFF6EE" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={42} y={25} fontFamily={FONTS.outfit} fontWeight={800} fontSize={15} fill="#FFF6EE">
            Delivered
          </text>
        </g>
      </g>

      {/* map pin bobbing over the apartment, pulsing on the roof */}
      <ellipse cx={S([11, 2.5, 5])[0]} cy={S([11, 2.5, 5])[1]} rx={18} ry={9} fill="none" stroke={p.pop} strokeWidth="2.5">
        <animate attributeName="rx" values="10;34" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="ry" values="5;17" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0" dur="1.5s" repeatCount="indefinite" />
      </ellipse>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -10;0 0" dur="1.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
        <g transform={`translate(${pin[0]} ${pin[1]})`}>
          <path d="M0,0 C-8,-14 -24,-24 -24,-42 A24,24 0 1 1 24,-42 C24,-24 8,-14 0,0 Z" fill={p.pop} stroke={INK} strokeWidth="1.6" />
          <circle cx={0} cy={-42} r={9} fill="#FFF6EE" />
        </g>
      </g>

      {/* marching route on the road */}
      <polyline points={`${A[0]},${A[1]} ${B[0]},${B[1]}`} stroke={p.accent} strokeWidth="5" strokeDasharray="10 12" strokeLinecap="round" fill="none" opacity="0.9">
        <animate attributeName="stroke-dashoffset" values="0;-44" dur="1s" repeatCount="indefinite" />
      </polyline>
      <circle cx={A[0]} cy={A[1]} r={7} fill={p.sun} stroke={INK} strokeWidth="1.2" />

      {/* the rider: kitchen → door (pause) → off to the next order */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.05;0.86;0.92;1" dur={`${LOOP}s`} begin={SHIFT} repeatCount="indefinite" />
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`${A[0]} ${A[1]};${B[0]} ${B[1]};${B[0]} ${B[1]};${C[0]} ${C[1]};${C[0]} ${C[1]}`}
          keyTimes="0;0.6;0.76;0.92;1"
          dur={`${LOOP}s`} begin={SHIFT}
          repeatCount="indefinite"
          {...sp}
        />
        <g transform="scale(1.35)">
          <Rider p={p} />
        </g>
      </g>

      {/* foreground: lamps and trees along the front pavement */}
      <Lamp x={4.6} y={7.1} p={p} begin="0s" />
      <Lamp x={10.2} y={7.1} p={p} begin="-1.5s" />
      <Tree x={1.6} y={8.4} s={1} p={p} />
      <Tree x={7.4} y={8.6} s={0.85} p={p} />
      <Tree x={12.6} y={8.2} s={1.1} p={p} />
      {/* a crate of produce waiting by the kitchen */}
      <IsoBox x={0.4} y={3.1} w={0.5} d={0.5} h={0.4} color="#B07A4A" u={U} ink={ink} />
      </g>
    </svg>
  );
}
