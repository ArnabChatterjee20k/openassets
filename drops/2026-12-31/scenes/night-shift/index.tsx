import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Night Shift Groomer',
  description:
    'Landing-page hero: a snow groomer rolls through a slice of forest, rough snow under her blade and ribbed trail behind, while spruces, lamps and a warming hut slide past. A skier takes the fresh tracks and the map pin pings when the trail is done. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'snow groomer', 'ski trail', 'winter', 'animated svg'],
};

// Every SMIL duration divides this loop.
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  ping: text('Pin label').default('Mill Loop groomed'),
  pingNote: text('Pin label, second line').default('just now, 5 km'),
  skyTop: color('Sky top').default('#A9C6D6'),
  skyBottom: color('Sky bottom').default('#EEF3F6'),
  rings: color('Sun and rings').default('#FFF6EA'),
  snow: color('Snow').default('#F2F7FA'),
  grooves: color('Grooves').default('#5D97B4'),
  ground: color('Ground under the snow').default('#2B5268'),
  trees: color('Trees').default('#2A5A6E'),
  machine: color('Groomer').default('#E4572E'),
  steel: color('Blade and tiller').default('#B9CEDA'),
  lamps: color('Lamps').default('#FFC24A'),
  skier: color('Skier').default('#17242E'),
  night: toggle('Night: stars and lamplight').default(false),
  showPin: toggle('Map pin').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'two-in-the-morning': { night: true, skyTop: '#071217', skyBottom: '#1F4652', rings: '#CFEDE8', snow: '#A9C9D6', grooves: '#2C6075', ground: '#10252E', trees: '#1B4A50', machine: '#FF6A3A', steel: '#8FB0BE', skier: '#0A1A20', ping: 'Berta is on Mill Loop', pingNote: '02:10, 3 km to go' },
  'first-light': { skyTop: '#F09A84', skyBottom: '#FFEBDD', rings: '#FFFAF0', snow: '#FFF3EC', grooves: '#D98A8C', ground: '#6B2C4F', trees: '#6A3558', machine: '#E4452E', steel: '#E3BFB6', skier: '#3D0E2A' },
  'blue-hour': { night: true, skyTop: '#1E2A5E', skyBottom: '#7F8FD0', rings: '#FFE3C2', snow: '#CBD3F3', grooves: '#5763B0', ground: '#1C2452', trees: '#2B3A7C', machine: '#FF7A4D', steel: '#97A3DA', skier: '#141A3C', ping: 'Lights on until ten', pingNote: 'Lake Loop, 7.5 km' },
  'spring-snow': { skyTop: '#BFD9A8', skyBottom: '#F6F8E8', rings: '#FFF6CF', snow: '#FBFBF1', grooves: '#9BB974', ground: '#6B4A32', trees: '#3F7040', machine: '#E85D3F', steel: '#CFCBB4', skier: '#1E2A1A', showPin: false },
};

type P = z.infer<typeof schema>;

const U = 44;
const LOOP = scene.loop;
const OX = 512;
const OY = 262;
const C30 = Math.cos(Math.PI / 6);
const SX = 14; // slab length, along the direction of travel (x)
const SY = 9;
const INK = 'rgba(12,28,38,0.55)';
const ink = { stroke: INK, strokeWidth: 1.2 };

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const rep = { repeatCount: 'indefinite' } as const;
/** Draw in the plane y = const (the machine's near side); local units are world units, z up is negative. */
const sidePlane = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `translate(${a} ${b}) matrix(${C30 * U} ${0.5 * U} 0 ${U} 0 0)`;
};
/** Draw in the plane x = const (the machine's nose), left to right as seen. */
const nosePlane = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `translate(${a} ${b}) matrix(${C30 * U} ${-0.5 * U} 0 ${U} 0 0)`;
};

/**
 * Something standing beside the trail. It slides back along the slab as the
 * groomer drives, rising out of the snow at the front edge and sinking at the back.
 */
function Passing({ y, phase, dur = LOOP, children }: { y: number; phase: number; dur?: number; children: ReactNode }) {
  const from = S([SX - 0.5, y, 0]);
  const to = S([0.5, y, 0]);
  const begin = `${(-phase * dur).toFixed(3)}s`;
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`${from.map((v) => v.toFixed(1)).join(' ')};${to.map((v) => v.toFixed(1)).join(' ')}`} dur={`${dur}s`} begin={begin} {...rep} />
      <g>
        <animateTransform attributeName="transform" type="scale" values="0.6 0;1 1.07;1 1;1 1;0.6 0" keyTimes="0;0.045;0.07;0.95;1" dur={`${dur}s`} begin={begin} {...rep} />
        {children}
      </g>
    </g>
  );
}

function Spruce({ h, p }: { h: number; p: P }) {
  const tier = (base: number, r: number, hh: number) => {
    const by = -base * U, rx = r * U * 1.2, ry = r * U * 0.62, top = by - hh * U;
    return (
      <g key={base}>
        <path d={`M${-rx},${by} A${rx},${ry} 0 0 0 ${rx},${by} L0,${top} Z`} fill={shade(p.trees, -0.22)} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        <path d={`M0,${top} L${rx},${by} A${rx},${ry} 0 0 1 ${rx * 0.1},${by + ry} Z`} fill={shade(p.trees, 0.08)} />
        {/* Snow resting on the left side */}
        <path d={`M0,${top} L${-rx},${by} Q${-rx * 0.78},${by + ry * 0.1} ${-rx * 0.62},${by - ry * 0.05} Q${-rx * 0.42},${by + ry * 0.22} ${-rx * 0.28},${by - ry * 0.4} Z`} fill={p.snow} opacity="0.94" />
      </g>
    );
  };
  return (
    <g>
      <ellipse cx={-0.35 * U} cy={0.12 * U} rx={h * 0.36 * U} ry={h * 0.17 * U} fill={p.grooves} opacity="0.4" filter="url(#ns-blur)" />
      <IsoCylinder x={0} y={0} r={0.1} h={0.5} color="#6B4A3C" u={U} ink={ink} />
      {tier(h * 0.12, h * 0.25, h * 0.42)}
      {tier(h * 0.34, h * 0.2, h * 0.38)}
      {tier(h * 0.56, h * 0.14, h * 0.36)}
    </g>
  );
}

function LampPost({ p, seed }: { p: P; seed: number }) {
  return (
    <g>
      <ellipse cx={0} cy={0.5 * U} rx={2.2 * U} ry={1.1 * U} fill="url(#ns-pool)" opacity={p.night ? 1 : 0.35} />
      <IsoCylinder x={0} y={0} r={0.06} h={3.3} color="#2A3A45" u={U} ink={ink} />
      <line x1={0} y1={-3.3 * U} x2={-0.52 * U} y2={-3.05 * U} stroke="#2A3A45" strokeWidth="5" strokeLinecap="round" />
      <circle cx={-0.58 * U} cy={-2.92 * U} r={p.night ? 24 : 12} fill={p.lamps} opacity={p.night ? 0.5 : 0.3} filter="url(#ns-blur)" />
      <path d={`M${-0.86 * U},${-2.94 * U} Q${-0.58 * U},${-3.34 * U} ${-0.3 * U},${-2.94 * U} Z`} fill="#2A3A45" stroke={INK} />
      <ellipse cx={-0.58 * U} cy={-2.93 * U} rx={0.24 * U} ry={0.09 * U} fill={p.lamps}><Flicker dur={LOOP / 2} seed={seed} low={0.7} /></ellipse>
    </g>
  );
}

/** Warming hut: logs, snow roof, lit window, smoke. */
function Hut({ p }: { p: P }) {
  const wall = '#A8623F';
  const x0 = -1.05, y0 = -0.85, w = 2.1, d = 1.6, h = 1.15, r = 0.85;
  const ry = y0 + d / 2;
  const [cx, cy] = S([-0.5, y0 + 0.45, h + 1.12]);
  return (
    <g>
      <polygon points={poly([[x0, y0 + d, 0], [x0 + w, y0 + d, 0], [x0 + w - 0.3, y0 + d + 0.8, 0], [x0 - 0.3, y0 + d + 0.8, 0]])} fill={p.grooves} opacity="0.4" filter="url(#ns-blur)" />
      <IsoBox x={x0} y={y0} w={w} d={d} h={h} color={wall} u={U} ink={ink} />
      {[0.23, 0.46, 0.69, 0.92].map((z) => <polyline key={z} points={poly([[x0, y0 + d, z], [x0 + w, y0 + d, z], [x0 + w, y0, z]])} fill="none" stroke={shade(wall, -0.5)} strokeWidth="1.3" />)}
      {/* Door and window, with frames */}
      <polygon points={poly([[-0.75, y0 + d, 0], [-0.3, y0 + d, 0], [-0.3, y0 + d, 0.86], [-0.75, y0 + d, 0.86]])} fill={shade(p.machine, -0.1)} stroke={INK} />
      <polygon points={poly([[0.05, y0 + d, 0.34], [0.75, y0 + d, 0.34], [0.75, y0 + d, 0.86], [0.05, y0 + d, 0.86]])} fill={p.lamps} stroke="#F7EFE4" strokeWidth="3"><Flicker dur={LOOP / 2} seed={5} low={0.8} /></polygon>
      <polyline points={poly([[0.4, y0 + d, 0.34], [0.4, y0 + d, 0.86]])} stroke="#F7EFE4" strokeWidth="2" />
      <polygon points={poly([[x0 + w, y0, h], [x0 + w, y0 + d, h], [x0 + w, ry, h + r]])} fill={shade(wall, -0.12)} stroke={INK} strokeWidth="1.2" />
      {/* Chimney sits behind the ridge */}
      <IsoBox x={-0.62} y={y0 + 0.32} z={h + 0.3} w={0.28} d={0.28} h={0.8} color="#7D8F99" u={U} ink={ink} />
      {/* Snow-loaded roof, thick at the eave */}
      <polygon points={poly([[x0 - 0.14, y0 + d + 0.16, h - 0.14], [x0 + w + 0.14, y0 + d + 0.16, h - 0.14], [x0 + w + 0.14, ry, h + r + 0.1], [x0 - 0.14, ry, h + r + 0.1]])} fill={shade(p.snow, 0.35)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points={poly([[x0 - 0.14, y0 + d + 0.16, h - 0.14], [x0 + w + 0.14, y0 + d + 0.16, h - 0.14], [x0 + w + 0.14, y0 + d + 0.16, h - 0.3], [x0 - 0.14, y0 + d + 0.16, h - 0.3]])} fill={shade(p.snow, -0.14)} stroke={INK} strokeWidth="1" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={cx} cy={cy} r="6" fill={shade(p.snow, 0.4)} opacity="0">
          <animate attributeName="cy" values={`${cy};${cy - 62}`} dur="4s" begin={`-${(k * 4) / 3}s`} {...rep} />
          <animate attributeName="cx" values={`${cx};${cx - 34}`} dur="4s" begin={`-${(k * 4) / 3}s`} {...rep} />
          <animate attributeName="r" values="5;17" dur="4s" begin={`-${(k * 4) / 3}s`} {...rep} />
          <animate attributeName="opacity" values="0;0.8;0" keyTimes="0;0.2;1" dur="4s" begin={`-${(k * 4) / 3}s`} {...rep} />
        </circle>
      ))}
    </g>
  );
}

function Marker({ p }: { p: P }) {
  return (
    <g>
      <ellipse cx={-6} cy={3} rx={13} ry={6} fill={p.grooves} opacity="0.45" />
      <IsoCylinder x={0} y={0} r={0.045} h={1.15} color="#E8EEF1" u={U} ink={ink} />
      <circle cx={0} cy={-1.22 * U} r={12} fill={p.machine} stroke={INK} strokeWidth="1.2" />
      {[-4, 0, 4].map((x) => <line key={x} x1={x} y1={-1.22 * U - 5.5} x2={x} y2={-1.22 * U + 5.5} stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />)}
    </g>
  );
}

function Drift({ p, s = 1 }: { p: P; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M-34,4 Q-26,-15 -7,-13 Q6,-25 20,-10 Q36,-8 36,5 Q10,17 -34,4 Z" fill={shade(p.snow, 0.5)} stroke={p.grooves} strokeWidth="1.1" strokeOpacity="0.7" />
      <path d="M-34,4 Q-10,9 6,2 Q22,1 36,5 Q10,17 -34,4 Z" fill={p.grooves} opacity="0.3" />
    </g>
  );
}

/** A skier in classic tracks, seen from the side plane, poling. */
function Skier({ p }: { p: P }) {
  const jacket = p.machine;
  return (
    <g>
      <ellipse cx={-6} cy={6} rx={46} ry={13} fill={p.grooves} opacity="0.5" filter="url(#ns-blur)" transform="rotate(30)" />
      {/* Skis, one sliding past the other */}
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${k ? -7 : 7} ${k ? 4 : -4})`}>
          <g>
            <animateTransform attributeName="transform" type="translate" values={k ? '-9 -5.2;9 5.2;-9 -5.2' : '9 5.2;-9 -5.2;9 5.2'} dur="1s" {...rep} />
            <path d="M-36,-20.8 L32,18.5 Q39,21 40,15" fill="none" stroke={p.skier} strokeWidth="4" strokeLinecap="round" />
            <line x1={0} y1={-1} x2={k ? -3 : 4} y2={-26} stroke={p.skier} strokeWidth="7.5" strokeLinecap="round" />
          </g>
        </g>
      ))}
      <path d="M-7,-26 L-5,-52 Q4,-62 13,-54 L9,-25 Z" fill={jacket} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx={12} cy={-68} r={9} fill="#F3C9A8" stroke={INK} />
      <path d="M3,-70 Q4,-82 15,-80 Q22,-77 21,-70 Z" fill={p.grooves} stroke={INK} />
      <circle cx={11} cy={-83} r={4} fill={shade(p.snow, 0.5)} stroke={INK} />
      {/* Arm and pole swing */}
      <g>
        <animateTransform attributeName="transform" type="rotate" values="24 4 -50;-30 4 -50;24 4 -50" dur="1s" {...rep} />
        <line x1={4} y1={-50} x2={20} y2={-34} stroke={shade(jacket, -0.25)} strokeWidth="7.5" strokeLinecap="round" />
        <line x1={20} y1={-38} x2={6} y2={8} stroke={p.skier} strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** A hare in its winter coat, racing the groomer. */
function Hare({ p }: { p: P }) {
  const fur = shade(p.snow, 0.45);
  return (
    <g>
      <ellipse cx={0} cy={4} rx={19} ry={7} fill={p.grooves} opacity="0.5">
        <animate attributeName="rx" values="19;12;19" dur="0.5s" {...rep} />
      </ellipse>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;5 -17;0 0" dur="0.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.2 0.6 0.4 1;0.6 0 0.8 0.4" {...rep} />
        <g transform="rotate(14)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M-18,-6 Q-24,3 -13,3 L-5,1 Z M9,-6 Q20,1 15,4 L5,1 Z" fill={shade(fur, -0.1)} />
          <path d="M9,-24 Q-4,-42 -7,-38 Q-7,-30 7,-19 Z M13,-25 Q5,-46 1,-43 Q0,-35 9,-21 Z" fill={fur} />
          <path d="M-21,-7 Q-20,-21 -3,-20 Q7,-27 17,-22 Q26,-17 21,-11 Q14,-7 9,-3 Q-8,3 -21,-7 Z" fill={fur} />
          <circle cx={-21} cy={-11} r={4.5} fill={fur} />
        </g>
        <circle cx={18} cy={-13} r={1.9} fill="#17242E" />
      </g>
    </g>
  );
}

const GY = 3.2; // machine's far side
const Y1 = GY + 2.6; // near side
/** Track outline in the side plane: a long rounded loop, z up is negative. */
const LOOP_D = 'M0.42,-0.84 L2.7,-0.84 A0.42,0.42 0 0 1 2.7,0 L0.42,0 A0.42,0.42 0 0 1 0.42,-0.84 Z';

function Groomer({ p }: { p: P }) {
  const dark = '#22323E';
  const body = p.machine;
  const track = (y0: number, y1: number, near: boolean) => (
    <g>
      {Array.from({ length: 18 }, (_, i) => {
        const y = y0 + ((y1 - y0) * i) / 17;
        return <path key={i} transform={sidePlane(6.6, y, 0)} d={LOOP_D} fill={i % 2 ? dark : shade(dark, 0.06)} />;
      })}
      {/* Cleats crossing the top run, crawling forward */}
      <clipPath id={`ns-top${near ? 1 : 0}`}><polygon points={poly([[6.85, y0, 0.85], [9.5, y0, 0.85], [9.5, y1, 0.85], [6.85, y1, 0.85]])} /></clipPath>
      <g clipPath={`url(#ns-top${near ? 1 : 0})`}>
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${(0.3 * C30 * U).toFixed(2)} ${(0.15 * U).toFixed(2)}`} dur="0.5s" {...rep} />
          {Array.from({ length: 12 }, (_, i) => <polyline key={i} points={poly([[6.4 + i * 0.3, y0, 0.86], [6.4 + i * 0.3, y1, 0.86]])} stroke={shade(dark, 0.42)} strokeWidth="4.5" />)}
        </g>
      </g>
      {near && (
        <g transform={sidePlane(6.6, y1, 0)}>
          <path d={LOOP_D} fill={dark} stroke={shade(dark, 0.42)} strokeWidth="0.09" strokeDasharray="0.15 0.15" strokeDashoffset="0">
            <animate attributeName="stroke-dashoffset" values="0;-0.3" dur="0.5s" {...rep} />
          </path>
          <path d="M0.44,-0.7 L2.68,-0.7 A0.28,0.28 0 0 1 2.68,-0.14 L0.44,-0.14 A0.28,0.28 0 0 1 0.44,-0.7 Z" fill={shade(dark, -0.3)} />
          {[0.46, 1.03, 1.6, 2.17, 2.68].map((x) => (
            <g key={x} transform={`translate(${x} -0.42)`}>
              <circle r="0.25" fill={p.steel} stroke={INK} strokeWidth="0.03" />
              <circle r="0.09" fill={dark} />
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="2s" {...rep} />
                {[0, 120, 240].map((a) => <circle key={a} transform={`rotate(${a})`} cx="0.165" r="0.034" fill={dark} />)}
              </g>
            </g>
          ))}
        </g>
      )}
    </g>
  );
  const side: P3[] = [[7.75, 5.4, 1.15], [9.45, 5.4, 1.15], [9.45, 5.4, 1.55], [9.05, 5.4, 2.75], [7.75, 5.4, 2.75]];
  return (
    <g>
      {/* Shadow and beams on the snow */}
      <polygon points={poly([[5.6, 5.9, 0], [10, 6.2, 0], [9.6, 7.3, 0], [5.3, 7.3, 0]])} fill={p.grooves} opacity="0.65" filter="url(#ns-blur)" />
      <polygon points={poly([[10.2, 3.4, 0.02], [14, 2.2, 0.02], [14, 6.9, 0.02], [10.2, 5.6, 0.02]])} fill="url(#ns-beam)" opacity={p.night ? 0.95 : 0.4}>
        <animate attributeName="opacity" values={p.night ? '0.95;0.75;0.95' : '0.45;0.3;0.45'} dur="1s" {...rep} />
      </polygon>

      {/* Tiller, dragging its comb */}
      <IsoBox x={6.25} y={4.1} z={0.35} w={0.5} d={0.8} h={0.2} color={dark} u={U} ink={ink} />
      <IsoBox x={5.55} y={2.62} z={0} w={0.2} d={3.76} h={0.2} color={dark} u={U} ink={ink} />
      <IsoBox x={5.72} y={2.62} z={0.1} w={0.55} d={3.76} h={0.42} color={p.steel} u={U} ink={ink} />
      {Array.from({ length: 5 }, (_, i) => <polyline key={i} points={poly([[5.72, 3.2 + i * 0.65, 0.53], [6.27, 3.2 + i * 0.65, 0.53]])} stroke={shade(p.steel, -0.35)} strokeWidth="2" />)}

      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.8;0 0;0 -1;0 0" dur="0.5s" {...rep} />
        {track(GY, GY + 0.7, false)}
        <IsoBox x={6.75} y={3.75} z={0.3} w={2.85} d={1.5} h={0.75} color={shade(body, -0.25)} u={U} ink={ink} />
        {track(Y1 - 0.7, Y1, true)}
        {/* Deck */}
        <IsoBox x={6.7} y={GY + 0.05} z={0.98} w={2.95} d={2.5} h={0.17} color={body} u={U} ink={ink} />
        {/* Engine housing with louvres */}
        <IsoBox x={6.82} y={3.6} z={1.15} w={0.95} d={1.8} h={0.62} color={body} u={U} ink={ink} />
        {[0, 1, 2, 3].map((i) => <polyline key={i} points={poly([[7.0, 3.95 + i * 0.36, 1.78], [7.6, 3.95 + i * 0.36, 1.78]])} stroke={shade(body, -0.5)} strokeWidth="4" strokeLinecap="round" />)}
        {[0, 1, 2].map((i) => <polyline key={`s${i}`} points={poly([[6.98, 5.4, 1.32 + i * 0.15], [7.6, 5.4, 1.32 + i * 0.15]])} stroke={shade(body, -0.6)} strokeWidth="3" strokeLinecap="round" />)}
        {/* Exhaust */}
        <IsoCylinder x={7.05} y={3.85} z={1.77} r={0.09} h={0.75} color="#7D8F99" u={U} ink={ink} />
        {[0, 1, 2].map((k) => {
          const [ex, ey] = S([7.05, 3.85, 2.6]);
          const b = `-${(k * 2) / 3}s`;
          return (
            <circle key={k} cx={ex} cy={ey} r="4" fill={shade(p.snow, 0.3)} opacity="0">
              <animate attributeName="cx" values={`${ex};${ex - 46}`} dur="2s" begin={b} {...rep} />
              <animate attributeName="cy" values={`${ey};${ey - 40}`} dur="2s" begin={b} {...rep} />
              <animate attributeName="r" values="4;15" dur="2s" begin={b} {...rep} />
              <animate attributeName="opacity" values="0;0.75;0" keyTimes="0;0.2;1" dur="2s" begin={b} {...rep} />
            </circle>
          );
        })}

        {/* Cab */}
        <polygon points={poly(side)} fill={shade(body, -0.26)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points={poly([[7.92, 5.41, 1.75], [8.5, 5.41, 1.75], [8.5, 5.41, 2.6], [7.92, 5.41, 2.6]])} fill={p.night ? p.lamps : '#CFE6F0'} stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[8.62, 5.41, 1.75], [9.25, 5.41, 1.75], [8.97, 5.41, 2.6], [8.62, 5.41, 2.6]])} fill={p.night ? p.lamps : '#CFE6F0'} stroke={INK} strokeWidth="1.2" />
        <polyline points={poly([[8.56, 5.41, 1.2], [8.56, 5.41, 2.7]])} stroke={shade(body, -0.5)} strokeWidth="1.6" />
        <polyline points={poly([[8.68, 5.41, 1.56], [8.86, 5.41, 1.56]])} stroke="#F4F8FA" strokeWidth="3" strokeLinecap="round" />
        <polygon points={poly([[9.45, 3.6, 1.15], [9.45, 5.4, 1.15], [9.45, 5.4, 1.55], [9.45, 3.6, 1.55]])} fill={shade(body, -0.08)} stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[9.45, 3.6, 1.55], [9.45, 5.4, 1.55], [9.05, 5.4, 2.75], [9.05, 3.6, 2.75]])} fill={shade(body, 0.08)} stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[9.41, 3.74, 1.7], [9.41, 5.26, 1.7], [9.1, 5.26, 2.64], [9.1, 3.74, 2.64]])} fill={p.night ? shade(p.lamps, 0.45) : '#E6F3F9'} stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[9.41, 4.0, 1.7], [9.41, 4.3, 1.7], [9.1, 3.95, 2.64], [9.1, 3.74, 2.64], [9.18, 3.74, 2.4]])} fill="#ffffff" opacity="0.65" />
        {/* Eyes; she blinks twice a loop */}
        {[4.82, 4.18].map((y) => {
          const [ex, ey] = S([9.28, y, 2.14]);
          return (
            <ellipse key={y} cx={ex} cy={ey} rx="5.4" ry="9" fill="#17242E">
              <animate attributeName="ry" values="9;9;1;9;9;1;9;9" keyTimes="0;0.3;0.315;0.33;0.8;0.815;0.83;1" dur={`${LOOP}s`} {...rep} />
            </ellipse>
          );
        })}
        {/* Grille and nose lamps */}
        <g transform={nosePlane(9.46, 5.4, 1.35)}>
          {[0.62, 0.8, 0.98, 1.16].map((x) => <line key={x} x1={x} y1="-0.08" x2={x} y2="0.1" stroke={shade(body, -0.5)} strokeWidth="0.07" strokeLinecap="round" />)}
          {[0.26, 1.54].map((x) => <circle key={x} cx={x} cy="0" r="0.13" fill={p.lamps} stroke={INK} strokeWidth="0.03" />)}
        </g>
        {/* Roof, lamp bar, beacon */}
        <IsoBox x={7.62} y={3.48} z={2.75} w={1.6} d={2.04} h={0.15} color={p.steel} u={U} ink={ink} />
        {[5.2, 4.75, 4.25, 3.8].map((y) => {
          const [lx, ly] = S([9.18, y, 3.04]);
          return (
            <g key={y}>
              <circle cx={lx} cy={ly} r={p.night ? 17 : 10} fill={p.lamps} opacity="0.45" filter="url(#ns-blur)" />
              <circle cx={lx} cy={ly} r="6.6" fill={shade(p.lamps, 0.45)} stroke="#22323E" strokeWidth="2.6" />
            </g>
          );
        })}
        {(() => {
          const [bx, by] = S([8.1, 4.5, 2.9]);
          return (
            <g>
              <circle cx={bx} cy={by - 12} r="26" fill={p.lamps} filter="url(#ns-blur)" opacity="0">
                <animate attributeName="opacity" values="0.1;0.85;0.1" dur="1s" {...rep} />
              </circle>
              <ellipse cx={bx} cy={by} rx="11" ry="5.5" fill="#22323E" />
              <path d={`M${bx - 8},${by - 2} L${bx - 8},${by - 13} A8,8 0 0 1 ${bx + 8},${by - 13} L${bx + 8},${by - 2} A8,4 0 0 1 ${bx - 8},${by - 2} Z`} fill={p.lamps} stroke={INK} strokeWidth="1.2" />
              <ellipse cx={bx} cy={by - 11} rx="2.6" ry="5" fill="#FFFBEF">
                <animate attributeName="cx" values={`${bx - 5};${bx + 5};${bx - 5}`} dur="1s" {...rep} />
              </ellipse>
            </g>
          );
        })()}
      </g>

      {/* Blade on its arms, with the bow wave it pushes */}
      <IsoBox x={9.55} y={3.9} z={0.35} w={0.55} d={0.2} h={0.18} color={dark} u={U} ink={ink} />
      <IsoBox x={9.55} y={4.9} z={0.35} w={0.55} d={0.2} h={0.18} color={dark} u={U} ink={ink} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="2s" {...rep} />
        <polygon points={poly([[10.2, 6.4, 0], [10.42, 6.4, 0], [10.2, 6.4, 0.5], [10.42, 6.4, 1.02], [10.26, 6.4, 1.06], [10.0, 6.4, 0.5]])} fill={shade(p.steel, -0.3)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points={poly([[10.26, 2.6, 1.06], [10.42, 2.6, 1.02], [10.42, 6.4, 1.02], [10.26, 6.4, 1.06]])} fill={shade(p.steel, 0.45)} stroke={INK} strokeWidth="1.1" />
        <polygon points={poly([[10.42, 2.6, 1.02], [10.42, 6.4, 1.02], [10.2, 6.4, 0.5], [10.2, 2.6, 0.5]])} fill={shade(p.steel, -0.12)} />
        <polygon points={poly([[10.2, 2.6, 0.5], [10.2, 6.4, 0.5], [10.42, 6.4, 0], [10.42, 2.6, 0]])} fill={shade(p.steel, 0.12)} />
        <polyline points={poly([[10.42, 2.6, 0], [10.42, 2.6, 1.02], [10.42, 6.4, 1.02], [10.2, 6.4, 0.5]])} fill="none" stroke={INK} strokeWidth="1.2" />
      </g>
      {Array.from({ length: 9 }, (_, i) => {
        const [bx, by] = S([10.72 + (i % 2) * 0.14, 2.75 + i * 0.44, 0.1]);
        const r = 13 + rand(i * 3.1) * 8;
        return (
          <circle key={i} cx={bx} cy={by} r={r} fill={i % 2 ? shade(p.snow, 0.5) : p.snow} stroke={p.grooves} strokeOpacity="0.5" strokeWidth="1">
            <animate attributeName="r" values={`${r};${r + 4};${r}`} dur="1s" begin={`-${(rand(i * 7.7)).toFixed(2)}s`} {...rep} />
          </circle>
        );
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const [bx, by] = S([10.6, 2.7 + rand(i * 4.3) * 3.7, 0.4]);
        const b = `-${rand(i * 9.1).toFixed(2)}s`;
        const dx = 26 + rand(i * 2.2) * 40;
        const up = 26 + rand(i * 6.4) * 44;
        return (
          <circle key={i} r={2.4 + rand(i) * 3.4} fill={shade(p.snow, 0.6)} stroke={p.grooves} strokeOpacity="0.35" strokeWidth="0.8" opacity="0">
            <animateMotion dur="1s" begin={b} {...rep} path={`M${bx.toFixed(1)},${by.toFixed(1)} q${(dx * 0.5).toFixed(1)},${(-up).toFixed(1)} ${dx.toFixed(1)},${(dx * 0.5).toFixed(1)}`} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.75;1" dur="1s" begin={b} {...rep} />
          </circle>
        );
      })}
    </g>
  );
}

export default function NightShift(p: P) {
  const [pinX, pinY] = S([8.3, 4.5, 4.65]);
  const top = shade(p.snow, 0.15);
  const ping = '0;0.5;0.53;0.56;0.9;0.94;1';
  const labelW = Math.max(p.ping.length * 13.4, p.pingNote.length * 11.4) + 44;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ns-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="ns-pool">
          <stop offset="0" stopColor={p.lamps} stopOpacity="0.7" />
          <stop offset="1" stopColor={p.lamps} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ns-beam" gradientUnits="userSpaceOnUse" x1={S([10.2, 4.5, 0])[0]} y1={S([10.2, 4.5, 0])[1]} x2={S([14, 4.5, 0])[0]} y2={S([14, 4.5, 0])[1]}>
          <stop offset="0" stopColor={shade(p.lamps, 0.4)} />
          <stop offset="1" stopColor={shade(p.lamps, 0.4)} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ns-under" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.ground} stopOpacity="0.45" />
          <stop offset="1" stopColor={p.ground} stopOpacity="0" />
        </linearGradient>
        <filter id="ns-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="ns-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22" /></filter>
        <clipPath id="ns-ahead"><polygon points={poly([[10.3, 2.6, 0], [SX, 2.6, 0], [SX, 6.4, 0], [10.3, 6.4, 0]])} /></clipPath>
      </defs>

      {/* ── Sky: a low sun, ringed like the lettering ── */}
      <rect width="1200" height="900" fill="url(#ns-sky)" />
      {p.night && Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 420} r={0.8 + rand(i * 1.3) * 1.6} fill="#ffffff">
          <animate attributeName="opacity" values="0.15;1;0.15" dur={`${[2, 4, 8][i % 3]}s`} begin={`-${(rand(i * 5.9) * 8).toFixed(2)}s`} {...rep} />
        </circle>
      ))}
      <g transform="translate(850 262)">
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <circle key={k} r={92 + k * 44} fill="none" stroke={p.rings} strokeWidth="13" opacity={(0.62 - k * 0.085) * (p.night ? 0.55 : 1)}>
            <animate attributeName="r" values={`${92 + k * 44};${100 + k * 44};${92 + k * 44}`} dur="4s" begin={`-${(k * 0.4).toFixed(1)}s`} {...rep} />
          </circle>
        ))}
        <circle r="88" fill={p.rings} opacity={p.night ? 0.92 : 1} />
      </g>
      {/* Far forest, two bands */}
      {[[470, 58, 0.62, 5], [520, 78, 0.35, 9]].map(([base, h, t, seed]) => (
        <path
          key={base}
          d={`M0,900 L0,${base} ${Array.from({ length: 41 }, (_, i) => {
            const hh = h * (0.5 + rand(i * 2.3 + seed) * 0.7);
            const y = base - Math.sin((i / 40) * Math.PI * 2 + seed) * 22;
            return `L${i * 30},${y.toFixed(0)} L${i * 30 + 15},${(y - hh).toFixed(0)}`;
          }).join(' ')} L1230,${base} L1230,900 Z`}
          fill={p.night ? shade(p.trees, -t * 0.7) : shade(p.trees, t)}
          opacity={p.night ? 0.8 : 0.55}
        />
      ))}
      <rect y="470" width="1200" height="430" fill={p.skyBottom} opacity={p.night ? 0.55 : 0.86} />
      <ellipse cx="600" cy="800" rx="470" ry="66" fill={p.ground} opacity="0.35" filter="url(#ns-soft)" />

      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur={`${LOOP}s`} calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" {...rep} />
        <g transform={`translate(${OX} ${OY})`}>
          {/* ── Slab: snow over frozen ground ── */}
          <IsoBox x={0.12} y={0.12} z={-1.7} w={SX - 0.24} d={SY - 0.24} h={1.2} color={p.ground} u={U} ink={ink} top={false} />
          {Array.from({ length: 26 }, (_, i) => {
            const left = i < 15;
            const a = rand(i * 3.9) * (left ? SX - 1 : SY - 1) + 0.5;
            const [sx, sy] = left ? S([a, SY - 0.12, -0.8 - rand(i * 5.3) * 0.7]) : S([SX - 0.12, a, -0.8 - rand(i * 5.3) * 0.7]);
            return <ellipse key={i} cx={sx} cy={sy} rx={5 + rand(i) * 8} ry={3 + rand(i * 2) * 4} transform={`rotate(${left ? 28 : -28} ${sx} ${sy})`} fill={shade(p.ground, i % 3 ? 0.22 : -0.25)} />;
          })}
          <IsoBox x={0} y={0} z={-0.62} w={SX} d={SY} h={0.62} color={p.snow} u={U} ink={{ stroke: INK, strokeWidth: 1.2 }} />
          <polygon points={poly([[0, 0, 0], [SX, 0, 0], [SX, SY, 0], [0, SY, 0]])} fill={top} />
          {/* Layers from earlier snowfalls */}
          {[0.2, 0.4].map((z) => <polyline key={z} points={poly([[0, SY, -z], [SX, SY, -z], [SX, 0, -z]])} fill="none" stroke={p.grooves} strokeWidth="1.6" strokeDasharray="30 7 12 9" opacity="0.65" />)}

          {/* ── Rough snow ahead ── */}
          <polygon points={poly([[10.3, 2.6, 0], [SX, 2.6, 0], [SX, 6.4, 0], [10.3, 6.4, 0]])} fill={p.grooves} opacity="0.2" />
          <g clipPath="url(#ns-ahead)">
            {Array.from({ length: 20 }, (_, i) => {
              const a = S([15, 2.7 + rand(i * 4.7) * 3.6, 0]);
              const b = S([9, 2.7 + rand(i * 4.7) * 3.6, 0]);
              return (
                <g key={i}>
                  <animateTransform attributeName="transform" type="translate" values={`${a.map((v) => v.toFixed(1)).join(' ')};${b.map((v) => v.toFixed(1)).join(' ')}`} dur="4s" begin={`-${(rand(i * 8.3 + 1) * 4).toFixed(2)}s`} {...rep} />
                  <Drift p={p} s={0.34 + rand(i * 2.9) * 0.4} />
                </g>
              );
            })}
          </g>

          {/* ── Corduroy behind: the ribs run with the travel, so they hold still ── */}
          <polygon points={poly([[0, 2.55, 0], [5.8, 2.55, 0], [5.8, 6.45, 0], [0, 6.45, 0]])} fill={shade(p.snow, 0.5)} />
          {Array.from({ length: 19 }, (_, i) => {
            const y = 2.68 + i * 0.2;
            return <polygon key={i} points={poly([[0, y, 0.01], [5.7, y, 0.01], [5.7, y + 0.1, 0.01], [0, y + 0.1, 0.01]])} fill={p.grooves} />;
          })}
          {/* Light running along the ribs */}
          {Array.from({ length: 9 }, (_, i) => {
            const y = 2.83 + (Math.floor(rand(i * 5.7) * 18)) * 0.2;
            const a = S([5.4, y, 0.02]), b = S([0.2, y, 0.02]);
            const beg = `-${(rand(i * 3.3) * 4).toFixed(2)}s`;
            return (
              <g key={i} opacity="0">
                <animateTransform attributeName="transform" type="translate" values={`${a.map((v) => v.toFixed(1)).join(' ')};${b.map((v) => v.toFixed(1)).join(' ')}`} dur="4s" begin={beg} {...rep} />
                <animate attributeName="opacity" values="0;1;0" dur="4s" begin={beg} {...rep} />
                <path d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z" fill="#ffffff" stroke={p.grooves} strokeWidth="0.7" />
              </g>
            );
          })}

          {/* ── Far side of the trail ── */}
          {[0.1, 0.43, 0.77].map((ph, i) => <Passing key={i} y={0.55} phase={ph}><Spruce h={2.5 + (i % 2) * 0.7} p={p} /></Passing>)}
          <Passing y={1.45} phase={0.93}><Spruce h={3.9} p={p} /></Passing>
          <Passing y={1.5} phase={0.76}><LampPost p={p} seed={3} /></Passing>
          <Passing y={1.5} phase={0.58}><Hut p={p} /></Passing>
          <Passing y={1.5} phase={0.38}><Spruce h={3.4} p={p} /></Passing>
          <Passing y={1.5} phase={0.25}><LampPost p={p} seed={8} /></Passing>
          <Passing y={1.4} phase={0.1}><Spruce h={4.1} p={p} /></Passing>

          {/* ── Skier in the fresh tracks ── */}
          <g>
            <animateTransform attributeName="transform" type="translate" values={[2.2, 3.3, 2.2].map((x) => S([x, 5.2, 0]).map((v) => v.toFixed(1)).join(' ')).join(';')} dur={`${LOOP}s`} calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" {...rep} />
            <Skier p={p} />
          </g>

          <Groomer p={p} />

          {/* ── Near side: low things only, so the machine stays clear ── */}
          {[0.06, 0.4, 0.72].map((ph) => <Passing key={ph} y={7.05} phase={ph}><Marker p={p} /></Passing>)}
          {[0.2, 0.55, 0.9].map((ph, i) => <Passing key={ph} y={8.3} phase={ph}><Spruce h={1.25 + (i % 2) * 0.35} p={p} /></Passing>)}
          {[0.33, 0.66, 0.99].map((ph, i) => <Passing key={ph} y={7.8} phase={ph}><Drift p={p} s={0.8 + i * 0.15} /></Passing>)}
          <g>
            <animateTransform attributeName="transform" type="translate" values={[8.6, 10.4, 8.6].map((x) => S([x, 7.75, 0]).map((v) => v.toFixed(1)).join(' ')).join(';')} dur={`${LOOP}s`} {...rep} />
            <Hare p={p} />
          </g>

          {/* ── Map pin over the machine; the moment is its ping ── */}
          {p.showPin && (
            <g transform={`translate(${pinX} ${pinY})`}>
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0;0 -9;0 0" dur="2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" {...rep} />
                {[0, 0.05].map((o) => (
                  <circle key={o} cx="0" cy="-46" r="30" fill="none" stroke={p.machine} strokeWidth="5" opacity="0">
                    <animate attributeName="r" values="30;30;110;110" keyTimes={`0;${0.5 + o};${0.66 + o};1`} dur={`${LOOP}s`} {...rep} />
                    <animate attributeName="opacity" values="0;0;0.95;0;0" keyTimes={`0;${0.5 + o};${0.51 + o};${0.66 + o};1`} dur={`${LOOP}s`} {...rep} />
                  </circle>
                ))}
                <g>
                  <animateTransform attributeName="transform" type="scale" values="0 1;0 1;1.06 1;1 1;1 1;0 1;0 1" keyTimes={ping} dur={`${LOOP}s`} {...rep} />
                  <rect x="20" y="-82" width={labelW} height="72" rx="14" fill={p.skier} />
                  <text x="46" y="-51" fontFamily={FONTS.syne} fontWeight="700" fontSize="23" fill="#ffffff">{p.ping}</text>
                  <text x="46" y="-25" fontFamily={FONTS.spacemono} fontSize="18" fill="#ffffff" opacity="0.85">{p.pingNote}</text>
                </g>
                <path d="M0,0 C-10,-17 -31,-27 -31,-47 A31,31 0 1 1 31,-47 C31,-27 10,-17 0,0 Z" fill={p.machine} stroke={INK} strokeWidth="1.4" />
                <circle cy="-47" r="19" fill="#ffffff" />
                {[-9, 0, 9].map((x) => <rect key={x} x={x - 2.6} y={x ? -56 : -59} width="5.2" height={x ? 18 : 24} rx="2.6" fill={p.grooves} />)}
              </g>
            </g>
          )}
        </g>
      </g>

      {/* ── Snowfall ── */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = rand(i * 2.7) * 1200;
        const dur = [4, 8][i % 2];
        const b = `-${(rand(i * 6.1) * dur).toFixed(2)}s`;
        return (
          <circle key={i} cx={x} cy="-10" r={2 + rand(i * 4.9) * 3} fill="#ffffff" opacity="0.9">
            <animate attributeName="cy" values="-10;910" dur={`${dur}s`} begin={b} {...rep} />
            <animate attributeName="cx" values={`${x};${x - 26};${x - 50}`} dur={`${dur}s`} begin={b} {...rep} />
          </circle>
        );
      })}
    </svg>
  );
}
