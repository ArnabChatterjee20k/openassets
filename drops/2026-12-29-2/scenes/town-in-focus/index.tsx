// Giant glasses stand on a table with a model town between their arms. The town is
// drawn twice: once grey and blurred, and once sharp, clipped to the two lenses.
import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoGable, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Town in Focus',
  description:
    'Landing-page hero for an optician: huge red glasses stand on a table over a small model town. Everything is a grey blur except what you see through the lenses, where a tram, a clock, a fountain and the neighbours are sharp and in colour. The glasses slide along the street and more comes into focus.',
  tags: ['hero', 'isometric', 'landing page', 'glasses', 'optician', 'town', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Shop sign').default('UNSQUINT'),
  frame: color('Frames').default('#E3000F'),
  table: color('Table').default('#EDEDE7'),
  board: color('Model board').default('#FAFAF6'),
  street: color('Street').default('#C9C9C4'),
  wallA: color('Walls 1').default('#F2E3C9'),
  wallB: color('Walls 2').default('#9FC0C9'),
  wallC: color('Walls 3').default('#E9A98E'),
  roof: color('Roofs').default('#8C4A3A'),
  green: color('Trees').default('#5F8F5B'),
  glow: color('Windows').default('#FFE2A0'),
  tram: color('Tram').default('#F0B429'),
  ink: color('Outline').default('#23211F'),
  night: toggle('Night (lamps on)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { night: true, table: '#23252E', board: '#3A3E4C', street: '#2B2E39', wallA: '#7F7A8C', wallB: '#4E6480', wallC: '#8A5B66', roof: '#33293F', green: '#2F5550', glow: '#FFC95C', tram: '#F2B33D', ink: '#0D0D12' },
  dusk: { table: '#F1C9A5', board: '#FBE6CF', street: '#D3A68C', wallA: '#FFE1BC', wallB: '#B98AA0', wallC: '#E5786A', roof: '#6B2E4A', green: '#7C7F4F', glow: '#FFD36E', tram: '#5B3A78', frame: '#7A1330', ink: '#3A1A2C' },
  frost: { table: '#E1E9ED', board: '#FBFDFE', street: '#C3D0D8', wallA: '#F4F1EA', wallB: '#8FB3C5', wallC: '#C7D7DF', roof: '#40606F', green: '#4F8279', glow: '#FFE7B0', tram: '#E4572E', frame: '#2F6F8F', ink: '#17242E' },
  matcha: { table: '#E3E9D3', board: '#F8FAF0', street: '#C6CFB2', wallA: '#F6EED6', wallB: '#A9C08A', wallC: '#E3C583', roof: '#6E5130', green: '#5B8239', glow: '#FFEBB0', tram: '#E85D3F', frame: '#1E2A1A', ink: '#1E2A1A' },
};

type P = z.infer<typeof schema>;

const U = 45;
const OX = 446;
const OY = 296;
const C30 = Math.cos(Math.PI / 6);
const LOOP = scene.loop;
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x: number, y: number, w: number, d: number, z0 = 0.01) => poly([[x, y, z0], [x + w, y, z0], [x + w, y + d, z0], [x, y + d, z0]]);
const loop = { repeatCount: 'indefinite' } as const;
const spline = (n: number) => ({ calcMode: 'spline' as const, keySplines: Array.from({ length: n }, () => '0.45 0 0.55 1').join(';') });

// ---- The glasses: standing in the plane y = GY, lens centres at height GZ ----------------
const GY = 8.95;
const GZ = 3.38;
const GX = [4.0, 11.5];
const R = 2.9;
const RIM = 0.48;
const THICK = 0.5;

/** A circle standing in the plane y = const, as a closed path. */
const disc = (cx: number, y: number, cz: number, r: number, n = 72) =>
  `M${Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const [px, py] = S([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join('L')}Z`;
/** The same circle's shadow, lying on the table in front. */
const shadowDisc = (cx: number, r: number) =>
  `M${Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const h = GZ + Math.sin(a) * r;
    const [px, py] = S([cx + Math.cos(a) * r - h * 0.12, GY + h * 0.42, 0]);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join('L')}Z`;

/** How far the frames slide along the street, and back. */
const SLIDE = 1.05;
const [sx, sy] = S([SLIDE, 0, 0]);
const slideValues = `0 0;${sx.toFixed(1)} ${sy.toFixed(1)};0 0;${(-sx).toFixed(1)} ${(-sy).toFixed(1)};0 0`;
const Slide = () => (
  <animateTransform attributeName="transform" type="translate" values={slideValues} keyTimes="0;0.25;0.5;0.75;1" calcMode="spline" keySplines="0.3 0.5 0.6 1;0.4 0 0.7 0.5;0.3 0.5 0.6 1;0.4 0 0.7 0.5" dur={`${LOOP}s`} {...loop} />
);

// ---- The town ------------------------------------------------------------------------------
interface TownProps { p: P; live: boolean }

function Win({ face, plane, a, zz, w = 0.42, h = 0.6, p, live, seed, lit }: { face: 'left' | 'right'; plane: number; a: number; zz: number; w?: number; h?: number; p: P; live: boolean; seed: number; lit?: boolean }) {
  const on = lit ?? (p.night ? rand(seed * 3.3) > 0.28 : rand(seed * 3.3) > 0.66);
  const glass = on ? p.glow : p.night ? '#1B2030' : face === 'left' ? '#7E98A6' : '#A9C2CD';
  const at = (aa: number, z: number): P3 => (face === 'left' ? [aa, plane, z] : [plane, aa, z]);
  const line = { stroke: '#FFFFFF', strokeOpacity: p.night ? 0.35 : 0.9, strokeWidth: 1.3, fill: 'none' };
  return (
    <g>
      <IsoWindow face={face} plane={plane} a={a} z={zz} w={w} h={h} fill={glass} u={U} ink={{ stroke: p.ink, strokeWidth: 1.1 }}>
        {live && on && <Flicker dur={LOOP} seed={seed} low={0.75} />}
      </IsoWindow>
      <polyline points={poly([at(a + w / 2, zz), at(a + w / 2, zz + h)])} {...line} />
      <polyline points={poly([at(a, zz + h * 0.58), at(a + w, zz + h * 0.58)])} {...line} />
      <polyline points={poly([at(a - 0.05, zz - 0.03), at(a + w + 0.05, zz - 0.03)])} stroke={shade(p.board, -0.12)} strokeWidth="3.2" />
    </g>
  );
}

/** A house: walls, windows on both faces, a plinth, a cornice and a gable roof. */
function House({ x, y, w, d, h, wall, p, live, seed, floors, door, chimney = true }: { x: number; y: number; w: number; d: number; h: number; wall: string; seed: number; floors: number; door?: number; chimney?: boolean } & TownProps) {
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  const cols = Math.max(1, Math.floor((w - 0.25) / 0.68));
  const rows = Math.max(1, Math.floor((d - 0.25) / 0.72));
  const gap = (w - cols * 0.42) / (cols + 1);
  const gapR = (d - rows * 0.42) / (rows + 1);
  const fh = (h - 0.15) / floors;
  const rise = d * 0.4;
  const smoke = S([x + w * 0.3, y + d * 0.36, h + rise + 0.5]);
  return (
    <g>
      <IsoBox x={x} y={y} w={w} d={d} h={h} color={wall} u={U} ink={ink} />
      <IsoBox x={x - 0.04} y={y - 0.04} w={w + 0.08} d={d + 0.08} h={0.14} color={shade(p.street, -0.12)} u={U} ink={ink} top={false} />
      {Array.from({ length: floors }, (_, f) => (
        <g key={f}>
          {Array.from({ length: cols }, (_, c) =>
            door === c && f === 0 ? (
              <g key={c}>
                <IsoWindow face="left" plane={y + d} a={x + gap + c * (0.42 + gap)} z={0.12} w={0.46} h={fh * 0.72} fill={shade(p.roof, -0.1)} u={U} ink={ink} />
                <circle cx={S([x + gap + c * (0.42 + gap) + 0.37, y + d, 0.45])[0]} cy={S([x + gap + c * (0.42 + gap) + 0.37, y + d, 0.45])[1]} r="1.6" fill={p.glow} />
              </g>
            ) : (
              <Win key={c} face="left" plane={y + d} a={x + gap + c * (0.42 + gap)} zz={f * fh + fh * 0.32} h={fh * 0.52} p={p} live={live} seed={seed + f * 7 + c} />
            ),
          )}
          {Array.from({ length: rows }, (_, c) => (
            <Win key={`r${c}`} face="right" plane={x + w} a={y + gapR + c * (0.42 + gapR)} zz={f * fh + fh * 0.32} h={fh * 0.52} p={p} live={live} seed={seed + 40 + f * 7 + c} />
          ))}
        </g>
      ))}
      <IsoGable x={x - 0.14} y={y - 0.14} z={h} w={w + 0.28} d={d + 0.28} h={rise} color={p.roof} u={U} ink={ink} />
      {[0.25, 0.5, 0.75].map((t) => (
        <polyline key={t} points={poly([[x - 0.12, y + d + 0.14 - t * (d / 2 + 0.14), h + rise * t], [x + w + 0.12, y + d + 0.14 - t * (d / 2 + 0.14), h + rise * t]])} stroke={shade(p.roof, -0.35)} strokeWidth="1.1" fill="none" />
      ))}
      <polyline points={poly([[x - 0.14, y + d / 2, h + rise + 0.02], [x + w + 0.14, y + d / 2, h + rise + 0.02]])} stroke={shade(p.roof, 0.3)} strokeWidth="3" strokeLinecap="round" />
      {chimney && (
        <g>
          <IsoBox x={x + w * 0.2} y={y + d * 0.56} z={h + rise * 0.62} w={0.26} d={0.26} h={rise * 0.38 + 0.36} color={shade(wall, -0.1)} u={U} ink={ink} />
          {live && [0, 1, 2].map((i) => (
            <circle key={i} cx={smoke[0]} cy={smoke[1]} r="4" fill="#FFFFFF" opacity="0">
              <animate attributeName="cy" values={`${smoke[1] + 8};${smoke[1] - 34}`} dur="4s" begin={`-${(i * 4) / 3}s`} {...loop} />
              <animate attributeName="cx" values={`${smoke[0]};${smoke[0] + 14}`} dur="4s" begin={`-${(i * 4) / 3}s`} {...loop} />
              <animate attributeName="r" values="3;10" dur="4s" begin={`-${(i * 4) / 3}s`} {...loop} />
              <animate attributeName="opacity" values="0;0.7;0" dur="4s" begin={`-${(i * 4) / 3}s`} {...loop} />
            </circle>
          ))}
        </g>
      )}
    </g>
  );
}

function Tree({ x, y, s = 1, p, tone = 0 }: { x: number; y: number; s?: number; p: P; tone?: number }) {
  const [cx, cy] = S([x, y, 0]);
  const c = shade(p.green, tone);
  const k = U * s;
  return (
    <g>
      <ellipse cx={cx - k * 0.12} cy={cy + k * 0.06} rx={k * 0.42} ry={k * 0.2} fill={p.ink} opacity="0.18" />
      <rect x={cx - k * 0.05} y={cy - k * 0.5} width={k * 0.1} height={k * 0.52} fill={shade(p.roof, -0.25)} stroke={p.ink} strokeWidth="1" />
      <g stroke={p.ink} strokeWidth="1.2">
        <circle cx={cx} cy={cy - k * 0.86} r={k * 0.44} fill={c} />
      </g>
      <path d={`M${cx - k * 0.32},${cy - k * 0.66}A${k * 0.44},${k * 0.44} 0 0 0 ${cx + k * 0.36},${cy - k * 0.62}A${k * 0.5},${k * 0.42} 0 0 1 ${cx - k * 0.32},${cy - k * 0.66}Z`} fill={shade(c, -0.28)} opacity="0.75" />
      <g fill={shade(c, 0.35)}>
        <circle cx={cx - k * 0.14} cy={cy - k * 1.04} r={k * 0.08} />
        <circle cx={cx + k * 0.06} cy={cy - k * 1.1} r={k * 0.05} />
        <circle cx={cx + k * 0.17} cy={cy - k * 0.9} r={k * 0.045} />
      </g>
    </g>
  );
}

function Person({ x, y, coat, p, children }: { x: number; y: number; coat: string; p: P; children?: ReactNode }) {
  const [cx, cy] = S([x, y, 0]);
  return (
    <g>
      {children}
      <ellipse cx={cx} cy={cy} rx="7" ry="3" fill={p.ink} opacity="0.25" />
      <path d={`M${cx - 3},${cy - 9}V${cy - 1}M${cx + 3},${cy - 9}V${cy - 1}`} stroke={p.ink} strokeWidth="3" strokeLinecap="round" />
      <path d={`M${cx - 6},${cy - 8}Q${cx - 6},${cy - 21} ${cx},${cy - 21}Q${cx + 6},${cy - 21} ${cx + 6},${cy - 8}Z`} fill={coat} stroke={p.ink} strokeWidth="1.1" />
      <circle cx={cx} cy={cy - 25} r="4.6" fill="#E9B893" stroke={p.ink} strokeWidth="1.1" />
      <path d={`M${cx - 4.8},${cy - 25}A4.8,4.8 0 0 1 ${cx + 4.8},${cy - 26}Q${cx},${cy - 27.5} ${cx - 4.8},${cy - 25}Z`} fill={p.ink} />
    </g>
  );
}

function Lamp({ x, y, p }: { x: number; y: number; p: P }) {
  const [cx, cy] = S([x, y, 0]);
  return (
    <g>
      {p.night && <ellipse cx={cx} cy={cy} rx="46" ry="23" fill="url(#tf-pool)" />}
      <line x1={cx} y1={cy} x2={cx} y2={cy - 50} stroke={p.ink} strokeWidth="2.6" strokeLinecap="round" />
      {p.night && <circle cx={cx} cy={cy - 54} r="17" fill="url(#tf-pool)" />}
      <circle cx={cx} cy={cy - 54} r="5.4" fill={p.night ? p.glow : '#FFFFFF'} stroke={p.ink} strokeWidth="1.2" />
    </g>
  );
}

/** Text or shapes lying in a wall that faces down-left. */
const onWall = (at: P3) => {
  const [a, b] = S(at);
  return `translate(${a.toFixed(1)} ${b.toFixed(1)}) matrix(${C30.toFixed(4)} 0.5 0 1 0 0)`;
};

function Tram({ p }: { p: P }) {
  const L = 3.1;
  const D = 0.95;
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  return (
    <g>
      <polygon points={quad(-0.1, 0.1, L, D + 0.25)} fill={p.ink} opacity="0.25" />
      <IsoBox x={0} y={0} z={0.12} w={L} d={D} h={0.5} color={p.tram} u={U} ink={ink} />
      <IsoBox x={0} y={0} z={0.62} w={L} d={D} h={0.55} color="#F4F4EE" u={U} ink={ink} />
      {[0.12, 0.7, 1.28, 1.86, 2.44].map((a) => (
        <IsoWindow key={a} face="left" plane={D} a={a} z={0.66} w={0.5} h={0.42} fill={p.night ? p.glow : '#6F8C9B'} u={U} ink={ink} />
      ))}
      <IsoWindow face="right" plane={L} a={0.12} z={0.62} w={0.7} h={0.44} fill={p.night ? p.glow : '#8FAAB7'} u={U} ink={ink} />
      <IsoBox x={0.05} y={0.05} z={1.17} w={L - 0.1} d={D - 0.1} h={0.12} color={shade(p.tram, -0.12)} u={U} ink={ink} />
      <polyline points={poly([[1.2, 0.48, 1.3], [1.55, 0.48, 1.75], [1.9, 0.48, 1.3]])} fill="none" stroke={p.ink} strokeWidth="1.8" />
      <circle cx={S([L, 0.2, 0.36])[0]} cy={S([L, 0.2, 0.36])[1]} r="3" fill="#FFF6D8" stroke={p.ink} />
      <circle cx={S([L, 0.75, 0.36])[0]} cy={S([L, 0.75, 0.36])[1]} r="3" fill="#FFF6D8" stroke={p.ink} />
      <polyline points={poly([[0.02, D, 0.4], [L, D, 0.4]])} stroke={p.frame} strokeWidth="3.4" />
    </g>
  );
}

function Town({ p, live }: TownProps) {
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  const pave = shade(p.board, p.night ? 0.06 : -0.07);
  const [ckx, cky] = S([5.45, 5.42, 3.95]);
  const [fx, fy] = S([5.35, 6.35, 0.36]);
  const [wx, wy] = S([3.15, 5.72, 2.02]);
  const tramFrom = S([-4.6, 0, 0]);
  const tramTo = S([15.6, 0, 0]);
  const [bsx, bsy] = S([13.1, 0.4, 0]);
  return (
    <g>
      {/* Model board with a trimmed edge */}
      <IsoBox x={-0.6} y={-0.3} z={-0.34} w={14.6} d={9.3} h={0.34} color={p.board} u={U} ink={ink} />
      <polygon points={quad(-0.6, 6.7, 14.6, 1.25)} fill={p.street} />
      <polygon points={quad(6.25, -0.3, 1.0, 7.1)} fill={p.street} />
      <polygon points={quad(-0.6, 2.72, 14.6, 0.66)} fill={p.street} />
      <g stroke={pave} strokeWidth="2.4">
        {[6.7, 7.95].map((yy) => <polyline key={yy} points={poly([[-0.6, yy, 0.02], [14, yy, 0.02]])} />)}
      </g>
      {/* Tram rails, sleepers, zebra crossing */}
      <g stroke={shade(p.street, -0.35)} strokeWidth="1.8">
        {[7.05, 7.65].map((yy) => <polyline key={yy} points={poly([[-0.6, yy, 0.02], [14, yy, 0.02]])} />)}
      </g>
      {Array.from({ length: 5 }, (_, i) => <polygon key={i} points={quad(6.3 + i * 0.2, 5.85, 0.11, 0.8)} fill={p.board} />)}
      {/* Park lawn */}
      <polygon points={quad(3.9, -0.1, 2.15, 2.6)} fill={shade(p.green, 0.25)} stroke={shade(p.green, -0.3)} strokeWidth="1.2" />
      <polyline points={poly([[3.9, 0.7, 0.02], [4.8, 1.2, 0.02], [5.2, 2.5, 0.02]])} stroke={p.board} strokeWidth="9" fill="none" strokeLinejoin="round" />

      {/* Back row */}
      <House x={-0.1} y={0.3} w={1.7} d={1.9} h={1.9} wall={p.wallB} floors={2} seed={1} p={p} live={live} />
      <House x={1.95} y={0.2} w={1.6} d={2.0} h={2.9} wall={p.wallC} floors={3} seed={11} p={p} live={live} />
      <Tree x={4.3} y={0.4} p={p} />
      <Tree x={5.55} y={0.5} s={1.15} p={p} tone={-0.12} />
      <Tree x={4.35} y={1.9} s={0.85} p={p} tone={0.1} />
      <House x={7.6} y={0.2} w={2.2} d={2.0} h={3.1} wall={p.wallA} floors={3} seed={21} p={p} live={live} />
      <House x={10.15} y={0.3} w={1.7} d={1.9} h={2.2} wall={p.wallC} floors={2} seed={31} p={p} live={live} chimney={false} />
      {/* Billboard: the model shop's own eye chart */}
      <g>
        <line x1={bsx} y1={bsy} x2={bsx} y2={bsy - 40} stroke={p.ink} strokeWidth="3" />
        <IsoBox x={12.45} y={0.35} z={0.85} w={1.3} d={0.1} h={1.75} color="#FFFFFF" u={U} ink={ink} />
        <g transform={onWall([13.1, 0.46, 0.85])} textAnchor="middle" fill={p.ink} fontFamily="'Instrument Serif',Georgia,serif">
          <text x="0" y="-46" fontSize="38">E</text>
          <text x="0" y="-26" fontSize="20" letterSpacing="4">FP</text>
          <rect x="-20" y="-20" width="40" height="2.6" fill={p.frame} />
          <text x="0" y="-8" fontSize="10" letterSpacing="3">TOZ</text>
        </g>
      </g>

      {/* Middle row */}
      <House x={-0.1} y={3.6} w={1.9} d={2.1} h={2.0} wall={p.wallA} floors={2} seed={41} door={0} p={p} live={live} />
      <House x={2.15} y={3.6} w={1.8} d={2.1} h={3.0} wall={p.wallB} floors={3} seed={51} door={1} p={p} live={live} />
      {/* The moment: a shutter opens on the second floor and someone waves */}
      {live && (
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.48;0.5;0.66;0.68;1" dur={`${LOOP}s`} {...loop} />
          <IsoWindow face="left" plane={5.71} a={2.44} z={1.28} w={0.58} h={0.62} fill={p.glow} u={U} ink={ink} />
          <circle cx={wx - 14} cy={wy + 14} r="6.4" fill="#C98A62" stroke={p.ink} strokeWidth="1.2" />
          <path d={`M${wx - 21},${wy + 13}A7,7 0 0 1 ${wx - 7},${wy + 13}Q${wx - 14},${wy + 9} ${wx - 21},${wy + 13}Z`} fill={p.ink} />
          <path d={`M${wx - 23},${wy + 30}Q${wx - 14},${wy + 14} ${wx - 5},${wy + 33}Z`} fill={p.frame} stroke={p.ink} strokeWidth="1.2" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values={`-14 ${wx - 6} ${wy + 26};24 ${wx - 6} ${wy + 26};-14 ${wx - 6} ${wy + 26}`} dur="0.5s" {...loop} />
            <path d={`M${wx - 7},${wy + 26}L${wx + 2},${wy + 10}`} stroke="#C98A62" strokeWidth="4.4" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* Clock tower */}
      <IsoBox x={4.7} y={3.9} w={1.3} d={1.3} h={4.7} color={p.wallA} u={U} ink={ink} />
      <IsoBox x={4.62} y={3.82} w={1.46} d={1.46} h={0.3} color={shade(p.street, -0.1)} u={U} ink={ink} top={false} />
      <IsoBox x={4.62} y={3.82} z={3.1} w={1.46} d={1.46} h={0.14} color={shade(p.wallA, -0.12)} u={U} ink={ink} />
      <IsoWindow face="left" plane={5.2} a={5.12} z={0} w={0.46} h={1.05} fill={shade(p.roof, -0.2)} u={U} ink={ink} />
      <Win face="left" plane={5.2} a={5.14} zz={1.75} h={0.75} p={p} live={live} seed={61} lit={p.night} />
      <Win face="right" plane={6} a={4.34} zz={1.75} h={0.75} p={p} live={live} seed={62} lit={p.night} />
      {[[5.35, 5.21, 'l'], [6.01, 4.55, 'r']].map(([a, b, f]) => {
        const [cx, cy] = S([a as number, b as number, 3.92]);
        const m = f === 'l' ? `matrix(${C30} 0.5 0 1 0 0)` : `matrix(${C30} -0.5 0 1 0 0)`;
        return (
          <g key={f as string} transform={`translate(${cx} ${cy}) ${m}`}>
            <circle r="22" fill={p.night ? p.glow : '#FFFFFF'} stroke={p.ink} strokeWidth="2" />
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-19" x2="0" y2={i % 3 ? -16.5 : -14} stroke={p.ink} strokeWidth={i % 3 ? 1.2 : 2.2} transform={`rotate(${i * 30})`} />)}
            <line x1="0" y1="2" x2="0" y2="-10" stroke={p.ink} strokeWidth="3" strokeLinecap="round" transform="rotate(300)" />
            <line x1="0" y1="3" x2="0" y2="-16" stroke={p.frame} strokeWidth="2.2" strokeLinecap="round">
              {live && <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${LOOP}s`} {...loop} />}
            </line>
          </g>
        );
      })}
      <IsoBox x={4.56} y={3.76} z={4.7} w={1.58} d={1.58} h={0.16} color={shade(p.wallA, 0.1)} u={U} ink={ink} />
      <polygon points={poly([[4.62, 5.28, 4.86], [6.08, 5.28, 4.86], [5.35, 4.55, 6.5]])} fill={shade(p.roof, -0.2)} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points={poly([[6.08, 3.82, 4.86], [6.08, 5.28, 4.86], [5.35, 4.55, 6.5]])} fill={shade(p.roof, 0.08)} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
      <line x1={ckx + S([5.35, 4.55, 6.5])[0] - ckx} y1={S([5.35, 4.55, 6.5])[1]} x2={S([5.35, 4.55, 6.5])[0]} y2={S([5.35, 4.55, 6.5])[1] - 20} stroke={p.ink} strokeWidth="2" />
      <path d={`M${S([5.35, 4.55, 6.5])[0]},${S([5.35, 4.55, 6.5])[1] - 20}l20,5l-20,6Z`} fill={p.frame} stroke={p.ink} strokeWidth="1">
        {live && <animate attributeName="d" values={['20,5l-20,6', '18,8l-18,3', '20,5l-20,6'].map((d) => `M${S([5.35, 4.55, 6.5])[0]},${S([5.35, 4.55, 6.5])[1] - 20}l${d}Z`).join(';')} dur="1s" {...loop} />}
      </path>

      {/* The optician on the corner */}
      <House x={7.6} y={3.6} w={2.6} d={2.1} h={2.5} wall={p.wallC} floors={2} seed={71} p={p} live={live} />
      <IsoWindow face="left" plane={5.71} a={7.75} z={0.14} w={1.55} h={0.84} fill={p.night ? p.glow : '#DCECEF'} u={U} ink={ink} />
      {[8.0, 8.55, 9.08].map((a, i) => {
        const [gx, gy] = S([a, 5.72, 0.5]);
        return (
          <g key={a} fill="none" stroke={[p.frame, p.ink, p.tram][i]} strokeWidth="2" transform={`translate(${gx} ${gy}) matrix(${C30} 0.5 0 1 0 0)`}>
            <circle cx="-5" r="4.2" />
            <circle cx="5" r="4.2" />
          </g>
        );
      })}
      <IsoWindow face="left" plane={5.71} a={9.5} z={0} w={0.52} h={0.98} fill={p.frame} u={U} ink={ink} />
      <polygon points={poly([[7.65, 5.7, 1.32], [10.15, 5.7, 1.32], [10.15, 6.15, 1.06], [7.65, 6.15, 1.06]])} fill="#FFFFFF" stroke={p.ink} strokeWidth="1.2" />
      {[0, 2, 4, 6].map((i) => (
        <polygon key={i} points={poly([[7.65 + i * 0.357, 5.7, 1.325], [8.007 + i * 0.357, 5.7, 1.325], [8.007 + i * 0.357, 6.15, 1.065], [7.65 + i * 0.357, 6.15, 1.065]])} fill={p.frame} />
      ))}
      <IsoWindow face="left" plane={5.72} a={7.66} z={1.34} w={2.48} h={0.36} fill={p.ink} u={U} ink={ink} />
      <text transform={onWall([8.9, 5.73, 1.42])} textAnchor="middle" fontFamily="'Familjen Grotesk',system-ui,sans-serif" fontWeight="700" fontSize={Math.min(13.5, 118 / Math.max(6, p.sign.length))} letterSpacing="2" fill="#FFFFFF">
        {p.sign}
      </text>
      <House x={10.6} y={3.5} w={2.3} d={2.2} h={3.3} wall={p.wallB} floors={3} seed={81} door={2} p={p} live={live} />

      {/* Square: fountain with rings and drops */}
      <IsoCylinder x={5.35} y={6.35} r={0.42} h={0.18} color={shade(p.board, -0.12)} u={U} ink={ink} />
      <ellipse cx={fx} cy={fy + 8} rx="19" ry="11" fill={p.wallB} stroke={p.ink} strokeWidth="1" />
      {live && [0, 1].map((i) => (
        <ellipse key={i} cx={fx} cy={fy + 8} rx="3" ry="2" fill="none" stroke="#FFFFFF" strokeWidth="1.4">
          <animate attributeName="rx" values="2;18" dur="2s" begin={`-${i}s`} {...loop} />
          <animate attributeName="ry" values="1;10" dur="2s" begin={`-${i}s`} {...loop} />
          <animate attributeName="opacity" values="1;0" dur="2s" begin={`-${i}s`} {...loop} />
        </ellipse>
      ))}
      <path d={`M${fx},${fy + 8}V${fy - 14}M${fx},${fy - 14}Q${fx - 12},${fy - 22} ${fx - 13},${fy + 5}M${fx},${fy - 14}Q${fx + 12},${fy - 22} ${fx + 13},${fy + 5}`} stroke={shade(p.wallB, 0.55)} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeDasharray="5 4">
        {live && <animate attributeName="stroke-dashoffset" values="9;0" dur="0.5s" {...loop} />}
      </path>
      <Person x={4.35} y={6.35} coat={p.frame} p={p} />
      <Person x={7.75} y={6.5} coat={p.wallB} p={p} />
      <Person x={11.2} y={6.45} coat={p.tram} p={p} />
      <Tree x={2.1} y={6.4} s={0.8} p={p} />
      <Tree x={0.2} y={6.4} s={0.72} p={p} tone={0.12} />
      <Tree x={13.3} y={6.2} s={0.95} p={p} tone={-0.1} />
      <Tree x={13.35} y={2.1} s={1.05} p={p} />

      {/* Tram along the front street, clipped to the board */}
      <g clipPath="url(#tf-street)">
        <g transform={`translate(${S([5.6, 6.9, 0]).map((v) => v.toFixed(1)).join(' ')})`}>
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${(tramTo[0] - S([5.6, 0, 0])[0]).toFixed(1)} ${(tramTo[1] - S([5.6, 0, 0])[1]).toFixed(1)};${(tramFrom[0] - S([5.6, 0, 0])[0]).toFixed(1)} ${(tramFrom[1] - S([5.6, 0, 0])[1]).toFixed(1)};0 0`} keyTimes="0;0.44;0.4401;1" dur={`${LOOP}s`} {...loop} />
            <Tram p={p} />
          </g>
        </g>
      </g>
      {[3.3, 6.7, 10.2, 13.6].map((x) => <Lamp key={x} x={x} y={8.15} p={p} />)}
      {[0.4, 5.0, 8.4, 12.4].map((x, i) => <Tree key={x} x={x} y={8.2} s={0.55} p={p} tone={i % 2 ? 0.1 : -0.06} />)}
      <Person x={5.9} y={8.2} coat={p.wallC} p={p} />
      <Person x={11.2} y={8.2} coat={p.frame} p={p} />
      {/* Birds over the roofs */}
      {live && [0, 1, 2].map((i) => (
        <g key={i} fill="none" stroke={p.night ? '#FFFFFF' : p.ink} strokeWidth="2.2" strokeLinecap="round">
          <animateMotion dur={`${LOOP}s`} begin={`-${i * 0.35}s`} path={`M${-300 + i * 18},${40 + i * 16}C-60,${-80 + i * 14} 240,${-20 + i * 10} 560,${120 + i * 14}`} {...loop} />
          <path d="M-8,-3Q-4,-7 0,0Q4,-7 8,-3">
            <animate attributeName="d" values="M-8,-3Q-4,-7 0,0Q4,-7 8,-3;M-8,3Q-4,-1 0,0Q4,-1 8,3;M-8,-3Q-4,-7 0,0Q4,-7 8,-3" dur="0.5s" begin={`-${i * 0.15}s`} {...loop} />
          </path>
        </g>
      ))}
    </g>
  );
}

// ---- Frames ----------------------------------------------------------------------------------
/** One arm: runs back over the roofs from its lug and drops behind the far edge. */
function Arm({ x, p }: { x: number; p: P }) {
  const z = GZ + 1.02;
  const w = 0.24;
  const h = 0.42;
  const back = 0.6;
  const side: P3[] = [[x + w, GY - THICK, z + h], [x + w, back, z + h], [x + w, back - 1.5, z + h - 1.15], [x + w, back - 1.75, z - 1.05], [x + w, back - 1.35, z - 1.2], [x + w, back + 0.1, z], [x + w, GY - THICK, z]];
  const top: P3[] = [[x, GY - THICK, z + h], [x + w, GY - THICK, z + h], [x + w, back, z + h], [x + w, back - 1.5, z + h - 1.15], [x, back - 1.5, z + h - 1.15], [x, back, z + h]];
  const ink = { stroke: shade(p.frame, -0.6), strokeWidth: 1.4, strokeLinejoin: 'round' as const };
  return (
    <g>
      <polygon points={poly(side)} fill={shade(p.frame, -0.2)} {...ink} />
      <polygon points={poly(top)} fill={shade(p.frame, 0.22)} {...ink} />
      <polyline points={poly([[x + w, GY - THICK - 0.2, z + h * 0.72], [x + w, back + 0.4, z + h * 0.72]])} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

const mid = (GX[0] + GX[1]) / 2;
const edge = [GX[0] - R - RIM, GX[1] + R + RIM];
/** Bridge and lugs as flat plates in the plane y. */
const plates = (y: number) => {
  const bridge: P3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    bridge.push([mid - 0.62 + t * 1.24, y, GZ + 0.95 + Math.sin(t * Math.PI) * 0.34]);
  }
  for (let i = 14; i >= 0; i--) {
    const t = i / 14;
    bridge.push([mid - 0.62 + t * 1.24, y, GZ + 0.42 + Math.sin(t * Math.PI) * 0.4]);
  }
  const lug = (x: number): P3[] => [[x - 0.26, y, GZ + 0.92], [x + 0.26, y, GZ + 0.92], [x + 0.26, y, GZ + 1.52], [x - 0.26, y, GZ + 1.52]];
  return [poly(bridge), poly(lug(edge[0] + 0.16)), poly(lug(edge[1] - 0.16))];
};

function Front({ p }: { p: P }) {
  const layers = 9;
  const dark = shade(p.frame, -0.6);
  return (
    <g>
      {Array.from({ length: layers + 1 }, (_, i) => {
        const y = GY - THICK + (THICK * i) / layers;
        const last = i === layers;
        const fill = last ? 'url(#tf-frame)' : shade(p.frame, i === 0 ? -0.45 : 0.16);
        return (
          <g key={i} fill={fill}>
            {plates(y).map((d, k) => <polygon key={k} points={d} />)}
            {GX.map((cx) => <path key={cx} fillRule="evenodd" d={`${disc(cx, y, GZ, R + RIM)}${disc(cx, y, GZ, R)}`} />)}
          </g>
        );
      })}
      <g fill="none">
        {GX.map((cx) => (
          <g key={cx}>
            <path d={disc(cx, GY, GZ, R + RIM - 0.07)} stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray="22 78" strokeDashoffset="-22" />
            <path d={disc(cx, GY, GZ, R)} stroke={dark} strokeWidth="1.8" />
          </g>
        ))}
        {[edge[0] + 0.12, edge[1] - 0.12].map((x) =>
          [1.08, 1.36].map((dz) => {
            const [a, b] = S([x, GY, GZ + dz]);
            return <circle key={`${x}${dz}`} cx={a} cy={b} r="3" fill="#F1F1F1" stroke={dark} strokeWidth="1" />;
          }),
        )}
      </g>
    </g>
  );
}

/** Things an optician leaves on the table. */
function TableTop({ p }: { p: P }) {
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  const cloth = p.night ? '#5B6C86' : p.wallB;
  return (
    <g>
      {/* Microfibre cloth, pinked edge, one corner turned over */}
      <g transform="translate(182 742)">
        <polygon points="-128,2 -6,-66 112,-4 -4,66" fill={p.ink} opacity="0.2" transform="translate(-6 10)" filter="url(#tf-soft)" />
        <polygon points="-128,2 -6,-66 112,-4 -4,66" fill={cloth} stroke={shade(cloth, -0.45)} strokeWidth="5" strokeDasharray="5 3" />
        <polygon points="-128,2 -6,-66 112,-4 -4,66" fill={cloth} />
        <path d="M-86,0C-50,-14 -24,-30 0,-48M-50,24C-10,4 40,-8 74,-8" stroke={shade(cloth, -0.2)} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <polygon points="112,-4 58,-32 60,16" fill={shade(cloth, 0.4)} stroke={shade(cloth, -0.4)} strokeWidth="1.2" strokeLinejoin="round" />
      </g>
      {/* Screwdriver and two loose screws */}
      <g transform="translate(1012 806) rotate(-30)">
        <rect x="-80" y="4" width="180" height="16" rx="8" fill={p.ink} opacity="0.22" filter="url(#tf-soft)" />
        <rect x="-10" y="-3" width="96" height="6" rx="2" fill="#C9CDD2" stroke={p.ink} strokeWidth="1.2" />
        <path d="M86,-3L98,-1.4V1.4L86,3Z" fill="#9AA0A8" stroke={p.ink} strokeWidth="1.2" />
        <rect x="-80" y="-10" width="74" height="20" rx="8" fill={p.frame} {...ink} />
        <path d="M-70,-3.5H-18M-70,3.5H-18" stroke={shade(p.frame, -0.35)} strokeWidth="2" strokeLinecap="round" />
        <circle cx="-80" cy="0" r="7" fill="#D9DCE0" {...ink} />
      </g>
      {[[1106, 726], [1132, 748]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 70 - 20})`}>
          <rect x="0" y="-2" width="17" height="4" fill="#B6BBC2" stroke={p.ink} strokeWidth="1" />
          <ellipse cx="0" cy="0" rx="4" ry="6.5" fill="#DDE0E4" stroke={p.ink} strokeWidth="1.1" />
        </g>
      ))}
    </g>
  );
}

export default function TownInFocus(p: P) {
  const glassY = GY - THICK * 0.5;
  const street: P3[] = [[-0.6, 6.85, 0], [-0.6, 8.0, 0], [14, 8.0, 0], [14, 8.0, 2.2], [14, 6.85, 2.2], [-0.6, 6.85, 2.2]];
  const vignette = p.night ? 0.55 : 0.16;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="tf-table" cx="0.42" cy="0.32" r="0.85">
          <stop offset="0" stopColor={shade(p.table, p.night ? 0.16 : 0.6)} />
          <stop offset="0.55" stopColor={p.table} />
          <stop offset="1" stopColor={shade(p.table, -vignette)} />
        </radialGradient>
        <radialGradient id="tf-pool">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.75" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tf-frame" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor={shade(p.frame, 0.1)} />
          <stop offset="0.5" stopColor={p.frame} />
          <stop offset="1" stopColor={shade(p.frame, -0.28)} />
        </linearGradient>
        <filter id="tf-blur" filterUnits="userSpaceOnUse" x="-560" y="-300" width="1300" height="1000" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values={p.night ? '0.35' : '0.14'} />
          {/* Lift the darks so the blur reads as haze, not as shadow */}
          <feColorMatrix type="matrix" values={p.night ? '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0.02  0 0 0 1 0' : '0.72 0 0 0 0.26  0 0.72 0 0 0.26  0 0 0.72 0 0.26  0 0 0 1 0'} />
          <feGaussianBlur stdDeviation="6.5" />
        </filter>
        <filter id="tf-soft" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <clipPath id="tf-street">
          <polygon points={poly(street)} />
        </clipPath>
        <clipPath id="tf-lens">
          {GX.map((cx) => (
            <path key={cx} d={disc(cx, glassY, GZ, R + 0.04)}>
              <Slide />
            </path>
          ))}
        </clipPath>
      </defs>
      <rect width="1200" height="900" fill="url(#tf-table)" />
      <g transform={`translate(${OX} ${OY})`}>
        <polygon points={quad(-1.3, 0.4, 14.9, 9.9, -0.34)} fill={p.ink} opacity="0.3" filter="url(#tf-soft)" />
        {/* Without glasses */}
        <g filter="url(#tf-blur)" opacity={p.night ? 0.85 : 0.8}>
          <Town p={p} live={false} />
        </g>
        {/* With them */}
        <g clipPath="url(#tf-lens)">
          <rect x="-700" y="-400" width="1500" height="1100" fill={shade(p.table, p.night ? 0.05 : 0.35)} />
          <Town p={p} live />
        </g>
        {/* Shadow and the light the lenses throw on the table */}
        <g>
          <Slide />
          <g filter="url(#tf-soft)">
            {GX.map((cx) => <path key={cx} d={shadowDisc(cx, R + RIM)} fill={shade(p.frame, -0.5)} opacity="0.3" />)}
            {GX.map((cx) => <path key={`l${cx}`} d={shadowDisc(cx, R * 0.86)} fill={p.night ? p.glow : '#FFFFFF'} opacity={p.night ? 0.3 : 0.75} />)}
          </g>
        </g>
      </g>
      <TableTop p={p} />
      <g transform={`translate(${OX} ${OY})`}>
        <g>
          <Slide />
          {/* Far arm first; both pass above the roofs */}
          <Arm x={edge[0] - 0.02} p={p} />
          <Arm x={edge[1] - 0.24} p={p} />
          {/* Glass: a faint tint, a fixed reflection, and a glint that crosses once per loop */}
          {GX.map((cx, i) => (
            <g key={cx}>
              <clipPath id={`tf-g${i}`}>
                <path d={disc(cx, glassY, GZ, R)} />
              </clipPath>
              <g clipPath={`url(#tf-g${i})`}>
                <path d={disc(cx, glassY, GZ, R)} fill="#FFFFFF" opacity="0.07" />
                <g transform={`translate(${S([cx, glassY, GZ]).map((v) => v.toFixed(1)).join(' ')})`} fill="#FFFFFF">
                  <path d="M-86,-150L-60,-150L-96,130L-122,130Z" opacity="0.3" />
                  <path d="M-48,-150L-40,-150L-76,130L-84,130Z" opacity="0.3" />
                  <path d="M-20,-170L26,-170L-14,170L-60,170Z" opacity="0.55" transform="translate(-260 0)">
                    <animateTransform attributeName="transform" type="translate" values="-260 0;-260 0;260 0;260 0" keyTimes={i ? '0;0.58;0.7;1' : '0;0.53;0.65;1'} dur={`${LOOP}s`} {...loop} />
                  </path>
                </g>
              </g>
            </g>
          ))}
          <Front p={p} />
        </g>
      </g>
    </svg>
  );
}
