import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, clamp, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Passed Along',
  description:
    'Landing-page hero for a newsletter that grows by word of mouth: a writer at her desk in a giant floating flowerpot, joined by bean vines to her readers’ pots. Letters travel the vines, flags pop, and the newest reader’s flower bursts open. Loops seamlessly.',
  tags: ['hero', 'isometric', 'newsletter', 'referral', 'word of mouth', 'mailbox', 'garden', 'animated svg'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  label: text('Plant label').default('Runner Bean'),
  skyTop: color('Sky top').default('#DCE7C9'),
  skyBottom: color('Sky bottom').default('#F6F3E0'),
  sun: color('Sun or moon').default('#F4DC8C'),
  cloud: color('Clouds').default('#FBFAEF'),
  pot: color('Flowerpots').default('#D9805C'),
  grass: color('Grass').default('#A3BF6C'),
  leaf: color('Leaves').default('#7FA548'),
  deep: color('Leaves, shaded').default('#3F6130'),
  flower: color('Flowers & flags').default('#E85D3F'),
  wood: color('Wood').default('#B98A54'),
  paper: color('Letters').default('#FFFCF0'),
  glow: color('Lamp light').default('#FFD978'),
  night: toggle('Night (stars, lamps lit)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { night: true, skyTop: '#0F1F1A', skyBottom: '#2F4F3B', sun: '#F3EBC4', cloud: '#294638', pot: '#A95A41', grass: '#4F7A45', leaf: '#8DBB52', deep: '#24452C', wood: '#8A6440', glow: '#FFCF66' },
  dusk: { night: true, skyTop: '#5B3A63', skyBottom: '#FFB88A', sun: '#FFE2A8', cloud: '#E88F87', pot: '#8E4A5C', grass: '#87955A', leaf: '#94A84F', deep: '#4A4A36', flower: '#FF6B4A', glow: '#FFE08A' },
  lilac: { skyTop: '#D3C8EE', skyBottom: '#F8F1FA', sun: '#FFFFFF', cloud: '#FFFFFF', pot: '#8A7BE0', grass: '#A9D3BE', leaf: '#6FB59E', deep: '#2F6F66', flower: '#EE5F93', wood: '#C79AA6', label: 'Soft Launch' },
  frost: { skyTop: '#C3D6DF', skyBottom: '#F2F6F6', sun: '#FFFFFF', cloud: '#FFFFFF', pot: '#3F7590', grass: '#C9DBC8', leaf: '#6E9E86', deep: '#2B5B55', flower: '#E4572E', wood: '#A98B6B' },
};

type P = z.infer<typeof schema>;

const U = 36;
const L = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(26,36,22,0.5)';
const ink = { stroke: INK, strokeWidth: 1.2 };
const smooth = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
/** Matrix that draws flat art on a face looking down-left (plane y = const). */
const LEFT = `matrix(${C30} 0.5 0 1 0 0)`;

// ---- botany ----------------------------------------------------------------
const HALF = 'M0 0C3 2 9 1 9.6-5C10-11 4-15 0-20Z';

function Leaf({ x, y, a, s = 1, p, k = 0 }: { x: number; y: number; a: number; s?: number; p: P; k?: number }) {
  const d = [4, 8][k % 2];
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${s.toFixed(2)})`}>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-5;6;-5" dur={`${d}s`} begin={`-${(rand(k * 3.7) * d).toFixed(2)}s`} repeatCount="indefinite" {...smooth} />
        <path d={HALF} fill={p.deep} />
        <path d={HALF} transform="scale(-1 1)" fill={p.leaf} />
        <path d="M0 0V-17" stroke={shade(p.leaf, 0.45)} strokeWidth="0.8" />
      </g>
    </g>
  );
}

function Bloom({ x, y, s = 1, a = 0, p }: { x: number; y: number; s?: number; a?: number; p: P }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a}) scale(${s})`}>
      <path d="M0 2C-10 1-13-8-9-13C-6-17-2-15 0-12Z" fill={p.flower} />
      <path d="M0 2C10 1 13-8 9-13C6-17 2-15 0-12Z" fill={shade(p.flower, -0.2)} />
      <path d="M0 2C-6 0-8-6-4-9C0-7 0-3 0 2C6 0 8-6 4-9C0-7 0-3 0 2Z" fill={shade(p.flower, 0.3)} />
      <circle cy="-3" r="1.9" fill={p.glow} />
    </g>
  );
}

type Cubic = [number, number, number, number, number, number, number, number];
const onCubic = (c: Cubic, t: number) => {
  const u = 1 - t;
  const at = (i: 0 | 1) => u ** 3 * c[i] + 3 * u * u * t * c[i + 2] + 3 * u * t * t * c[i + 4] + t ** 3 * c[i + 6];
  const d = (i: 0 | 1) => 3 * u * u * (c[i + 2] - c[i]) + 6 * u * t * (c[i + 4] - c[i + 2]) + 3 * t * t * (c[i + 6] - c[i + 4]);
  return { x: at(0), y: at(1), a: (Math.atan2(d(1), d(0)) * 180) / Math.PI };
};
const cubicD = (c: Cubic, dy = 0) => `M${c[0]},${c[1] + dy} C${c[2]},${c[3] + dy} ${c[4]},${c[5] + dy} ${c[6]},${c[7] + dy}`;

/** A rope of bean stem between two pots, with leaves and a few flowers. */
function Link({ c, p, seed, n = 9 }: { c: Cubic; p: P; seed: number; n?: number }) {
  return (
    <g>
      <path d={cubicD(c, 7)} fill="none" stroke={shade(p.deep, -0.4)} strokeOpacity="0.18" strokeWidth="9" strokeLinecap="round" />
      <path d={cubicD(c)} fill="none" stroke={p.deep} strokeWidth="8" strokeLinecap="round" />
      <path d={cubicD(c, -1.8)} fill="none" stroke={p.leaf} strokeWidth="2.6" strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const q = onCubic(c, (i + 0.6) / n);
        const side = i % 2 ? 1 : -1;
        return i % 4 === 2 ? (
          <Bloom key={i} x={q.x} y={q.y + 4} a={q.a + (side > 0 ? 170 : 10)} s={1.05} p={p} />
        ) : (
          <Leaf key={i} x={q.x} y={q.y} a={q.a + 90 + side * 82 + (rand(seed + i) - 0.5) * 24} s={1.35 + rand(seed + i * 2.1) * 0.5} p={p} k={seed + i} />
        );
      })}
    </g>
  );
}

/** Envelope, centred on 0,0. */
function Envelope({ p, s = 1 }: { p: P; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <rect x="-17" y="-11" width="34" height="23" rx="2" fill={p.paper} stroke={INK} strokeWidth="1.2" />
      <path d="M-17-10L0 3L17-10" fill={shade(p.paper, -0.06)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <circle cy="1" r="3.4" fill={p.flower} />
    </g>
  );
}

/** A letter gliding along a link between `from` and `to` (seconds in the loop), out of sight otherwise. */
function Courier({ c, p, from, to, period = L, lead = 0 }: { c: Cubic; p: P; from: number; to: number; period?: number; lead?: number }) {
  const begin = `-${lead}s`;
  const a = from / period;
  const b = to / period;
  const f = (v: number) => clamp(v, 0.0001, 0.9999).toFixed(4);
  return (
    <g opacity="0">
      <animateMotion path={cubicD(c, -30)} dur={`${period}s`} begin={begin} repeatCount="indefinite" calcMode="spline" keyPoints="0;0;1;1" keyTimes={`0;${f(a)};${f(b)};1`} keySplines="0 0 1 1;0.4 0 0.5 1;0 0 1 1" />
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(a)};${f(a + 0.02)};${f(b - 0.02)};${f(b)};1`} dur={`${period}s`} begin={begin} repeatCount="indefinite" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-9;9;-9" dur="1s" repeatCount="indefinite" {...smooth} />
        <Envelope p={p} s={1.45} />
      </g>
    </g>
  );
}

// ---- furniture ---------------------------------------------------------------
/** Giant flowerpot; its soil line is centred on 0,0. */
function Pot({ rx, h, p, seed, children, path }: { rx: number; h: number; p: P; seed: number; children?: ReactNode; path?: ReactNode }) {
  const k = 0.577;
  const ry = rx * k;
  const rim = rx * 0.17;
  const foot = rx * 0.62;
  const id = `pa-pot-${seed}`;
  const g = rx * 0.92;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={shade(p.pot, -0.34)} />
          <stop offset="0.45" stopColor={shade(p.pot, -0.1)} />
          <stop offset="0.8" stopColor={shade(p.pot, 0.1)} />
          <stop offset="1" stopColor={shade(p.pot, -0.12)} />
        </linearGradient>
        <clipPath id={`${id}-g`}>
          <ellipse rx={g} ry={g * k} />
        </clipPath>
      </defs>
      <path d={`M${-rx * 0.9},${rim} L${-foot},${h} A${foot},${foot * k} 0 0 0 ${foot},${h} L${rx * 0.9},${rim} Z`} fill={`url(#${id})`} stroke={INK} strokeWidth="1.3" />
      {/* Shadow the rim throws on the body */}
      <path d={`M${-rx * 0.9},${rim} A${rx * 0.9},${ry * 0.9} 0 0 0 ${rx * 0.9},${rim} L${rx * 0.87},${rim + rx * 0.09} A${rx * 0.87},${ry * 0.87} 0 0 1 ${-rx * 0.87},${rim + rx * 0.09} Z`} fill={shade(p.pot, -0.5)} opacity="0.35" />
      <path d={`M${-rx},0 L${-rx},${rim} A${rx},${ry} 0 0 0 ${rx},${rim} L${rx},0 Z`} fill={`url(#${id})`} stroke={INK} strokeWidth="1.3" />
      <ellipse rx={rx} ry={ry} fill={shade(p.pot, 0.22)} stroke={INK} strokeWidth="1.3" />
      <ellipse rx={g} ry={g * k} fill={p.grass} stroke={shade(p.pot, -0.4)} strokeWidth="1.4" />
      <g clipPath={`url(#${id}-g)`}>
        <ellipse cx={rx * 0.1} cy={-ry * 0.12} rx={g * 0.86} ry={g * k * 0.8} fill={shade(p.grass, 0.14)} />
        {path}
        {/* Tufts and daisies */}
        {Array.from({ length: Math.round(rx / 5) }, (_, i) => {
          const r = Math.sqrt(rand(seed * 9 + i * 2.3)) * g * 0.92;
          const a = rand(seed * 5 + i * 7.7) * Math.PI * 2;
          const [x, y] = [Math.cos(a) * r, Math.sin(a) * r * k];
          return i % 4 === 0 ? <circle key={i} cx={x} cy={y} r="2.3" fill={[p.paper, p.glow, p.flower][(i / 4) % 3 | 0]} /> : <path key={i} d={`M${x - 4},${y} l2,-6 l2,5 l2,-7 l2,8`} fill="none" stroke={shade(p.grass, -0.28)} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />;
        })}
      </g>
      {children}
    </g>
  );
}

const Shade = ({ x, y, rx, ry }: { x: number; y: number; rx: number; ry: number }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#1B2A14" opacity="0.24" filter="url(#pa-blur)" />;

const D_FRONT = 'M-12 0V-17A12 12 0 0 1 12-17V0Z';

/** Round-top mailbox facing down-left. The flag stands up from `up` to `down` seconds. */
function Mailbox({ x, y, p, up, down, c }: { x: number; y: number; p: P; up: number; down: number; c: string }) {
  const [gx, gy] = S([x, y, 0]);
  const at = gy - 42;
  const t = (v: number) => clamp(v / L, 0.001, 0.999).toFixed(4);
  const steps = 14;
  return (
    <g>
      <Shade x={gx - 6} y={gy + 4} rx={26} ry={10} />
      <IsoCylinder x={x} y={y} r={0.09} h={1.25} color={p.wood} u={U} ink={ink} />
      {/* Extruded away from the viewer: stacked slices make a clean round-top tunnel. */}
      {Array.from({ length: steps }, (_, i) => {
        const k = 1 - i / (steps - 1);
        return <path key={i} d={D_FRONT} transform={`translate(${gx - 14 + k * 36} ${at + 9 - k * 20.8}) ${LEFT}`} fill={i === 0 ? shade(c, -0.3) : shade(c, k > 0.92 || k < 0.1 ? -0.14 : -0.02)} />;
      })}
      <path d={D_FRONT} transform={`translate(${gx - 14} ${at + 9}) ${LEFT}`} fill={shade(c, -0.2)} stroke={INK} strokeWidth="1.2" />
      <path d="M-7-13H7M-3-5H3" transform={`translate(${gx - 14} ${at + 9}) ${LEFT}`} stroke={p.paper} strokeWidth="2.2" strokeLinecap="round" />
      <g transform={`translate(${gx + 14} ${at - 4})`}>
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="84;84;-12;0;0;84;84"
            keyTimes={`0;${t(up)};${t(up + 0.25)};${t(up + 0.45)};${t(down)};${t(down + 0.4)};1`}
            dur={`${L}s`}
            repeatCount="indefinite"
          />
          <path d="M0 0V-34" stroke={p.flower} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M0-34H15V-22H0Z" fill={p.flower} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        </g>
        <circle r="3.2" fill={p.glow} stroke={INK} strokeWidth="1" />
      </g>
    </g>
  );
}

/** Small cut-paper person; feet (or seat) at 0,0. */
function Figure({ top, skin, hair, children, bun }: { top: string; skin: string; hair: string; bun?: boolean; children?: ReactNode }) {
  return (
    <g>
      <path d="M-17 0C-19-24-13-38 0-38S19-24 17 0Z" fill={top} stroke={INK} strokeWidth="1.1" />
      <path d="M0-38C13-38 19-24 17 0H4C8-14 8-28 0-38Z" fill={shade(top, -0.2)} />
      <rect x="-4.5" y="-45" width="9" height="10" rx="3" fill={shade(skin, -0.16)} />
      {bun && <circle cx="3" cy="-71" r="7" fill={hair} />}
      <circle cy="-54" r="12.5" fill={skin} stroke={INK} strokeWidth="1.1" />
      <path d="M-13-52C-15-68-4-70 1-69C11-69 15-62 13-51C11-57 7-61 2-62C-4-58-10-58-13-52Z" fill={hair} />
      <circle cx="-4.6" cy="-52" r="1.5" fill="#22261C" />
      <circle cx="4" cy="-52" r="1.5" fill="#22261C" />
      <path d="M-3-47.5Q0-45.5 3-47.5" fill="none" stroke="#8A4B3A" strokeWidth="1.4" strokeLinecap="round" />
      {children}
    </g>
  );
}

/** The writer's wigwam of canes with the bean at full height. */
function Wigwam({ p }: { p: P }) {
  const [bx, by] = S([1.0, -2.9, 0]);
  const top: [number, number] = [bx + 2, by - 262];
  const feet: [number, number][] = [[bx - 58, by - 6], [bx + 4, by - 30], [bx + 60, by + 4], [bx + 2, by + 28]];
  const wind = Array.from({ length: 44 }, (_, i) => {
    const t = i / 43;
    const a = t * Math.PI * 7;
    const r = (1 - t) * 54 + 5;
    return { x: bx + Math.sin(a) * r, y: by + 6 - t * 252 + Math.cos(a) * r * 0.4, front: Math.cos(a) > -0.15, t };
  });
  const stem = (front: boolean) =>
    wind
      .slice(0, -1)
      .map((q, i) => (q.front === front ? `M${q.x.toFixed(1)},${q.y.toFixed(1)} L${wind[i + 1].x.toFixed(1)},${wind[i + 1].y.toFixed(1)}` : ''))
      .join(' ');
  const Cane = ({ f }: { f: [number, number] }) => (
    <g>
      <line x1={f[0]} y1={f[1]} x2={top[0] + (top[0] - f[0]) * 0.1} y2={top[1] - 24} stroke={shade(p.wood, -0.3)} strokeWidth="6" strokeLinecap="round" />
      <line x1={f[0] - 1} y1={f[1]} x2={top[0] + (top[0] - f[0]) * 0.1 - 1} y2={top[1] - 24} stroke={shade(p.wood, 0.2)} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <Shade x={bx - 10} y={by + 8} rx={78} ry={30} />
      <path d={stem(false)} stroke={shade(p.deep, -0.15)} strokeWidth="5" strokeLinecap="round" fill="none" />
      <Cane f={feet[0]} />
      <Cane f={feet[1]} />
      <Cane f={feet[2]} />
      <Cane f={feet[3]} />
      <path d={stem(true)} stroke={p.deep} strokeWidth="6" strokeLinecap="round" fill="none" />
      {wind.map((q, i) => (i % 2 || q.t > 0.97 ? null : <Leaf key={i} x={q.x} y={q.y} a={(i % 4 ? 72 : -72) + (rand(i * 1.9) - 0.5) * 60} s={(q.front ? 1.75 : 1.25) * (1 - q.t * 0.3)} p={p} k={i + 40} />))}
      {wind.map((q, i) => (q.front && i % 5 === 3 ? <Bloom key={i} x={q.x} y={q.y + 5} s={1.35} a={(i % 2 ? 24 : -20)} p={p} /> : null))}
      <Bloom x={top[0]} y={top[1] - 12} s={2} p={p} />
    </g>
  );
}

function Desk({ p }: { p: P }) {
  const leg = (x: number, y: number) => <IsoBox key={`${x}${y}`} x={x} y={y} w={0.16} d={0.16} h={1.2} color={shade(p.wood, -0.1)} u={U} ink={ink} />;
  const [lx, ly] = S([1.45, 0.35, 1.34]);
  const [cx, cy] = S([-1.35, 0.75, 1.34]);
  const [tx, ty] = S([0.05, 0.72, 1.34]);
  return (
    <g>
      {leg(-1.7, 0.05)}
      {leg(1.55, 0.05)}
      <IsoBox x={-1.75} y={0} z={1.18} w={3.5} d={1.4} h={0.16} color={p.wood} u={U} ink={ink} />
      {leg(-1.7, 1.22)}
      {leg(1.55, 1.22)}
      {/* Typewriter: the page climbs a notch at a time and starts again. */}
      <g>
        <rect x={tx - 17} y={ty - 46} width="34" height="30" fill={p.paper} stroke={INK} strokeWidth="1">
          <animate attributeName="height" values="18;18;24;24;30;30;36;36;18" keyTimes="0;0.2;0.22;0.45;0.47;0.7;0.72;0.96;1" dur="4s" repeatCount="indefinite" />
          <animate attributeName="y" values={[34, 34, 40, 40, 46, 46, 52, 52, 34].map((v) => ty - v).join(';')} keyTimes="0;0.2;0.22;0.45;0.47;0.7;0.72;0.96;1" dur="4s" repeatCount="indefinite" />
        </rect>
        <IsoBox x={-0.5} y={0.45} z={1.34} w={1.05} d={0.62} h={0.36} color={p.deep} u={U} ink={ink} />
        <polygon points={poly([[-0.42, 1.07, 1.36], [0.47, 1.07, 1.36], [0.47, 0.82, 1.72], [-0.42, 0.82, 1.72]])} fill={shade(p.deep, 0.28)} stroke={INK} strokeWidth="1" />
        {[0, 1, 2].map((r) => (
          <line key={r} x1={S([-0.32, 1.02 - r * 0.07, 1.44 + r * 0.09])[0]} y1={S([-0.32, 1.02 - r * 0.07, 1.44 + r * 0.09])[1]} x2={S([0.38, 1.02 - r * 0.07, 1.44 + r * 0.09])[0]} y2={S([0.38, 1.02 - r * 0.07, 1.44 + r * 0.09])[1]} stroke={p.paper} strokeWidth="3" strokeDasharray="2.6 2.4" />
        ))}
        <line x1={tx - 24} y1={ty - 17} x2={tx + 20} y2={ty - 17} stroke={shade(p.deep, -0.35)} strokeWidth="7" strokeLinecap="round">
          <animateTransform attributeName="transform" type="translate" values="7 3;-7 -3;7 3" keyTimes="0;0.9;1" dur="1s" repeatCount="indefinite" />
        </line>
      </g>
      {/* Tea */}
      <g transform={`translate(${cx} ${cy})`}>
        <path d="M-9-13V-3A9 5 0 0 0 9-3V-13Z" fill={p.flower} stroke={INK} strokeWidth="1" />
        <path d="M9-11C16-12 16-3 8-4" fill="none" stroke={p.flower} strokeWidth="3" />
        <ellipse cy="-13" rx="9" ry="4.6" fill={shade(p.flower, 0.35)} stroke={INK} strokeWidth="1" />
        <ellipse cy="-12.4" rx="6.6" ry="3" fill="#7A5A2C" />
        {[0, 1].map((i) => (
          <path key={i} d={`M${i * 6 - 3},-18 q-5,-8 0,-15 t0,-15`} fill="none" stroke={p.night ? '#FFFFFF' : shade(p.pot, 0.6)} strokeWidth="2.6" strokeLinecap="round" opacity="0">
            <animate attributeName="opacity" values="0;0.75;0" dur="4s" begin={`-${i * 2}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 6;0 -12" dur="4s" begin={`-${i * 2}s`} repeatCount="indefinite" />
          </path>
        ))}
      </g>
      {/* Lamp */}
      <g transform={`translate(${lx} ${ly})`}>
        <circle cx="-14" cy="-46" r="60" fill="url(#pa-lamp)" opacity={p.night ? 1 : 0.4}>
          {p.night && <Flicker dur={L} seed={3} low={0.82} />}
        </circle>
        <ellipse rx="11" ry="6" fill={shade(p.deep, -0.1)} stroke={INK} strokeWidth="1" />
        <path d="M0-2L6-34L-10-54" fill="none" stroke={shade(p.deep, -0.1)} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
        <ellipse cx="-15" cy="-46" rx="11" ry="5" transform="rotate(-24 -15 -46)" fill={p.glow} />
        <path d="M-27-43C-27-60-8-66-3-51Z" fill={p.flower} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function Stars() {
  return (
    <g fill="#FFF8DE">
      {Array.from({ length: 64 }, (_, i) => (
        <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 620} r={0.8 + rand(i * 1.3) * 1.5}>
          <animate attributeName="opacity" values="0.15;1;0.15" dur={`${[2, 4, 8][i % 3]}s`} begin={`-${(rand(i * 5.9) * 8).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
}

/** Flat-bottomed cut-paper cloud with a darker sheet behind. */
function Cloud({ x, y, s, p, dur, seed }: { x: number; y: number; s: number; p: P; dur: number; seed: number }) {
  const d = 'M-120 20C-150 20-150-14-116-16C-112-50-64-58-46-34C-28-72 40-70 48-28C76-46 116-28 108-4C140-4 142 20 116 20Z';
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0;26 0;0 0" dur={`${dur}s`} begin={`-${seed}s`} repeatCount="indefinite" {...smooth} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d={d} transform="translate(12 9)" fill={shade(p.cloud, -0.1)} opacity="0.7" />
        <path d={d} fill={p.cloud} />
      </g>
    </g>
  );
}

const Bob = ({ children, amp, phase, at }: { children: ReactNode; amp: number; phase: number; at: [number, number] }) => (
  <g>
    <animateTransform attributeName="transform" type="translate" values={`0 0;0 ${-amp};0 0`} dur={`${L}s`} begin={`-${phase}s`} repeatCount="indefinite" {...smooth} />
    <g transform={`translate(${at[0]} ${at[1]})`}>{children}</g>
  </g>
);

const A: [number, number] = [196, 300];
const B: [number, number] = [1004, 292];
const C: [number, number] = [212, 672];
const D: [number, number] = [968, 662];
const HOME: [number, number] = [598, 474];
const TO_A: Cubic = [404, 470, 350, 520, 316, 430, 286, 348];
const TO_B: Cubic = [792, 462, 850, 516, 880, 430, 916, 342];
const TO_C: Cubic = [448, 566, 420, 668, 366, 650, 322, 672];
const TO_D: Cubic = [748, 566, 780, 676, 830, 640, 858, 664];
const LAND = 4.35; // the newest reader's first letter arrives

export default function PassedAlong(p: P) {
  const t = (v: number) => (v / L).toFixed(4);
  const [stX, stY] = S([-0.2, 0.2, 0]);
  const [newX, newY] = S([-0.75, -0.7, 0]);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="pa-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="pa-halo">
          <stop offset="0" stopColor={p.sun} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pa-lamp">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.85" />
          <stop offset="0.4" stopColor={p.glow} stopOpacity="0.32" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <filter id="pa-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* ---- Sky: a big low sun with paper clouds in front ---- */}
      <rect width="1200" height="900" fill="url(#pa-sky)" />
      {p.night && <Stars />}
      <circle cx="598" cy="330" r="420" fill="url(#pa-halo)">
        <animate attributeName="r" values="410;436;410" dur={`${L}s`} repeatCount="indefinite" {...smooth} />
      </circle>
      <circle cx="598" cy="330" r="258" fill={p.sun} opacity={p.night ? 0.3 : 0.9} />
      <circle cx="598" cy="330" r="258" fill="none" stroke={shade(p.sun, 0.5)} strokeWidth="2" strokeDasharray="2 12" strokeLinecap="round" opacity="0.8" />
      <Cloud x={420} y={140} s={0.8} p={p} dur={8} seed={1} />
      <Cloud x={800} y={196} s={0.62} p={p} dur={8} seed={4} />
      <Cloud x={70} y={500} s={0.95} p={p} dur={8} seed={2.5} />
      <Cloud x={1130} y={500} s={1} p={p} dur={8} seed={6} />
      <Cloud x={600} y={842} s={1.9} p={p} dur={8} seed={0} />
      <Cloud x={1040} y={876} s={1.2} p={p} dur={8} seed={3} />
      <Cloud x={180} y={880} s={1.3} p={p} dur={8} seed={5} />

      {/* ---- Reader A: deckchair and parasol ---- */}
      <Bob at={A} amp={6} phase={2}>
        <Pot rx={132} h={138} p={p} seed={1}>
          <Shade x={0} y={2} rx={70} ry={30} />
          {/* Deckchair with someone in it, reading */}
          <g transform="translate(-26 8)">
            <path d="M-30 14L24-40M34 10L-16-22" stroke={shade(p.wood, -0.2)} strokeWidth="5" strokeLinecap="round" />
            <path d="M-26-4C-14 6 4 0 22-42L46-30C30 14 6 26-12 16Z" fill={p.paper} stroke={INK} strokeWidth="1.1" />
            <path d="M-19 1C-6 9 12 2 30-38L38-34C22 10 2 20-15 12Z" fill={p.flower} />
            <path d="M-6 14L48-26M44 26L6-2" stroke={p.wood} strokeWidth="5" strokeLinecap="round" />
            <g transform="translate(16 -6) rotate(20) scale(0.88)">
              <Figure top="#E9B949" skin="#8A5A3C" hair="#2B1D16" />
              <path d="M-14-22C-22-18-26-16-30-20M12-22C2-14-10-14-20-20" stroke="#8A5A3C" strokeWidth="6" strokeLinecap="round" fill="none" />
              <g transform="translate(-26 -27) rotate(-14)">
                <path d="M-14-11H14V11H-14Z" fill={p.paper} stroke={INK} strokeWidth="1.1" />
                <path d="M-9-5H9M-9 0H9M-9 5H3" stroke={p.deep} strokeWidth="1.8" />
              </g>
            </g>
          </g>
          {/* Parasol */}
          <g transform="translate(-40 -8)">
            <path d="M0 0V-104" stroke={shade(p.wood, -0.1)} strokeWidth="4.5" strokeLinecap="round" />
            <g>
              <animateTransform attributeName="transform" type="rotate" values="-2;2.5;-2" dur="4s" repeatCount="indefinite" {...smooth} />
              <path d="M-62-82C-52-122-22-136 0-136S52-122 62-82C42-92 20-90 0-82C-20-90-42-92-62-82Z" fill={p.flower} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M-28-88C-26-116-12-134 0-136C12-134 26-116 28-88C16-90 8-86 0-82C-8-86-16-90-28-88Z" fill={p.paper} />
              <path d="M0-136V-82C8-86 16-90 28-88C26-116 12-134 0-136Z" fill={shade(p.paper, -0.09)} />
              <circle cy="-138" r="4" fill={p.glow} stroke={INK} strokeWidth="1" />
            </g>
          </g>
          <Mailbox x={1.55} y={-0.15} p={p} up={0.85} down={4.4} c={p.glow} />
        </Pot>
      </Bob>

      {/* ---- Reader B: a corner shop with its awning out ---- */}
      <Bob at={B} amp={7} phase={5}>
        <Pot rx={134} h={140} p={p} seed={2}>
          <Shade x={-6} y={14} rx={84} ry={34} />
          <IsoBox x={-1.5} y={-1.7} w={2.3} d={1.9} h={2.5} color={p.paper} u={U} ink={ink} />
          {/* Side window, door, and the hatch with the keeper in it */}
          <polygon points={poly([[0.8, -1.35, 0.8], [0.8, -0.15, 0.8], [0.8, -0.15, 1.8], [0.8, -1.35, 1.8]])} fill={p.night ? p.glow : shade(p.skyTop, -0.12)} stroke={INK} strokeWidth="1.4" />
          <polyline points={poly([[0.8, -0.75, 0.8], [0.8, -0.75, 1.8]])} stroke={p.paper} strokeWidth="3" />
          <polyline points={poly([[0.8, -1.35, 1.3], [0.8, -0.15, 1.3]])} stroke={p.paper} strokeWidth="3" />
          <polygon points={poly([[-1.3, 0.2, 0.85], [0.6, 0.2, 0.85], [0.6, 0.2, 1.85], [-1.3, 0.2, 1.85]])} fill={p.night ? p.glow : shade(p.deep, -0.1)} stroke={INK} strokeWidth="1.2" />
          <clipPath id="pa-hatch">
            <polygon points={poly([[-1.3, 0.2, 0.85], [0.6, 0.2, 0.85], [0.6, 0.2, 2.2], [-1.3, 0.2, 2.2]])} />
          </clipPath>
          <g clipPath="url(#pa-hatch)">
            <g transform={`translate(${S([-0.3, 0.2, 0.7])[0]} ${S([-0.3, 0.2, 0.7])[1]}) scale(0.72)`}>
              <g>
                <animateTransform attributeName="transform" type="translate" values="-3 0;4 -1;-3 0" dur="4s" repeatCount="indefinite" {...smooth} />
                <Figure top={p.leaf} skin="#E0A67C" hair="#B5532F" />
              </g>
            </g>
          </g>
          <IsoBox x={-1.5} y={0.2} z={0.7} w={2.3} d={0.42} h={0.13} color={p.wood} u={U} ink={ink} />
          {[-1.25, -0.85, 0.35].map((x, i) => (
            <circle key={x} cx={S([x, 0.42, 0.98])[0]} cy={S([x, 0.42, 0.98])[1]} r="6" fill={[p.flower, p.glow, p.flower][i]} stroke={INK} strokeWidth="1" />
          ))}
          {/* Awning */}
          {Array.from({ length: 6 }, (_, i) => {
            const x0 = -1.62 + i * 0.42;
            const w = 0.42;
            return (
              <g key={i} fill={i % 2 ? p.paper : p.flower} stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
                <polygon points={poly([[x0, 0.2, 2.42], [x0 + w, 0.2, 2.42], [x0 + w, 1.0, 1.98], [x0, 1.0, 1.98]])} />
                <polygon points={poly([[x0, 1.0, 1.98], [x0 + w, 1.0, 1.98], [x0 + w, 1.0, 1.8], [x0 + w / 2, 1.0, 1.72], [x0, 1.0, 1.8]])} />
              </g>
            );
          })}
          <IsoBox x={-1.62} y={-1.82} z={2.5} w={2.54} d={2.14} h={0.17} color={p.wood} u={U} ink={ink} />
          {/* A roof planter, because of course */}
          <IsoBox x={-0.9} y={-1.3} z={2.67} w={1.2} d={0.7} h={0.3} color={p.pot} u={U} ink={ink} />
          {[-0.7, -0.35, 0.05].map((x, i) => {
            const [a, b] = S([x + 0.1, -0.95, 2.97]);
            return (
              <g key={x}>
                <Leaf x={a} y={b} a={-28 + i * 26} s={1.4} p={p} k={70 + i} />
                <Leaf x={a} y={b} a={18 + i * 22} s={1.1} p={p} k={75 + i} />
              </g>
            );
          })}
          <Mailbox x={1.75} y={0.35} p={p} up={3.9} down={7.2} c={p.leaf} />
        </Pot>
      </Bob>

      <Link c={TO_A} p={p} seed={11} />
      <Link c={TO_B} p={p} seed={23} />

      {/* ---- The writer ---- */}
      <Bob at={HOME} amp={5} phase={0}>
        <Pot
          rx={222}
          h={216}
          p={p}
          seed={3}
          path={
            <g fill={shade(p.sun, 0.35)} stroke={shade(p.grass, -0.3)} strokeWidth="1">
              {[[-0.4, 2.2], [0.2, 2.8], [-0.5, 3.3], [0.3, 3.9], [-0.3, 4.5]].map(([x, y]) => (
                <ellipse key={y} cx={S([x, y, 0])[0]} cy={S([x, y, 0])[1]} rx="21" ry="10.5" />
              ))}
            </g>
          }
        >
          <Wigwam p={p} />

          {/* Raised bed of seedlings, back left */}
          <Shade x={S([-2.6, 0.5, 0])[0]} y={S([-2.6, 0.5, 0])[1] + 10} rx={60} ry={24} />
          <IsoBox x={-3.7} y={-0.7} w={1.25} d={2.3} h={0.42} color={p.wood} u={U} ink={ink} />
          <polygon points={poly([[-3.58, -0.58, 0.43], [-2.57, -0.58, 0.43], [-2.57, 1.48, 0.43], [-3.58, 1.48, 0.43]])} fill="#5B4330" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const [x, y] = S([-3.32 + (i % 2) * 0.5, -0.25 + Math.floor(i / 2) * 0.68, 0.43]);
            return (
              <g key={i}>
                <path d={`M${x},${y}v-13`} stroke={p.deep} strokeWidth="3" strokeLinecap="round" />
                <Leaf x={x} y={y - 11} a={-58} s={1.05} p={p} k={80 + i} />
                <Leaf x={x} y={y - 11} a={56} s={1.05} p={p} k={90 + i} />
              </g>
            );
          })}

          {/* Writer, behind the desk */}
          <Shade x={0} y={24} rx={100} ry={34} />
          <g transform={`translate(${stX - 2} ${stY - 12}) scale(1.24)`}>
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="2s" repeatCount="indefinite" {...smooth} />
              <path d="M-22-6V-44C-22-52 22-52 22-44V-6" fill={shade(p.wood, -0.18)} stroke={INK} strokeWidth="1.1" />
              <Figure top={p.flower} skin="#D9A077" hair="#4A2A1C" bun />
            </g>
          </g>
          <Desk p={p} />
          {/* Forearms reach over the keys, tapping in turn */}
          {[-1, 1].map((k) => (
            <g key={k}>
              <animateTransform attributeName="transform" type="translate" values={k > 0 ? '0 0;0 -4;0 0;0 0' : '0 0;0 0;0 -4;0 0'} keyTimes="0;0.25;0.5;1" dur="1s" repeatCount="indefinite" />
              <path d={`M${k * 21 - 2} ${stY - 34}C${k * 27 - 6} ${stY - 24} ${k * 17 - 8} ${stY - 17} ${k * 11 - 9} ${stY - 14}`} fill="none" stroke={shade(p.flower, k > 0 ? -0.2 : 0)} strokeWidth="9" strokeLinecap="round" />
              <circle cx={k * 11 - 10} cy={stY - 13} r="4.8" fill="#D9A077" stroke={INK} strokeWidth="0.8" />
            </g>
          ))}

          {/* Sack of post, front left */}
          <g transform={`translate(${S([-1.1, 2.5, 0])[0]} ${S([-1.1, 2.5, 0])[1]})`}>
            <Shade x={2} y={3} rx={36} ry={13} />
            <g transform="translate(-9 -42) rotate(-16)">
              <Envelope p={p} s={0.95} />
            </g>
            <g transform="translate(12 -45) rotate(14)">
              <Envelope p={p} s={0.95} />
            </g>
            <path d="M-29 0C-38-18-28-30-23-38H25C30-28 38-16 29 0C16 9-16 9-29 0Z" fill={shade(p.wood, 0.36)} stroke={INK} strokeWidth="1.2" />
            <path d="M6 6C20 6 32 2 31-6C36-18 30-28 25-38H12C22-22 20-6 6 6Z" fill={shade(p.wood, 0.12)} />
            <path d="M-24-37C-10-31 12-31 26-37" fill="none" stroke={p.flower} strokeWidth="4" strokeLinecap="round" />
          </g>

          {/* Watering can */}
          <g transform={`translate(${S([-2.7, 2.7, 0])[0]} ${S([-2.7, 2.7, 0])[1]})`}>
            <Shade x={0} y={2} rx={26} ry={10} />
            <path d="M14-10L36-30" stroke={shade(p.leaf, -0.25)} strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="38" cy="-32" rx="4" ry="8" transform="rotate(44 38 -32)" fill={p.leaf} stroke={INK} strokeWidth="1" />
            <path d="M-16-26C-34-26-32 0-15-5" fill="none" stroke={shade(p.leaf, -0.25)} strokeWidth="4.4" />
            <path d="M-16-28V-2A16 8 0 0 0 16-2V-28Z" fill={p.leaf} stroke={INK} strokeWidth="1.1" />
            <path d="M5 5.6A16 8 0 0 0 16-2V-28H5Z" fill={shade(p.leaf, -0.2)} />
            <ellipse cy="-28" rx="16" ry="8" fill={shade(p.leaf, 0.25)} stroke={INK} strokeWidth="1.1" />
          </g>

          <Mailbox x={3.35} y={1.0} p={p} up={0.4} down={6.6} c={p.flower} />

          {/* Plant label stuck in the front of the pot */}
          <g transform="translate(0 176)">
            <path d="M-108-24Q0-4 108-24V24Q0 44-108 24Z" fill={shade(p.pot, -0.55)} opacity="0.4" transform="translate(5 7)" />
            <path d="M-108-24Q0-4 108-24V24Q0 44-108 24Z" fill={p.paper} stroke={INK} strokeWidth="1.2" />
            <path id="pa-label" d="M-100 11Q0 31 100 11" fill="none" />
            <text fontFamily="'DM Serif Display', Georgia, serif" fontSize={Math.min(35, 330 / Math.max(8, p.label.length))} fill="#1E2A1A" textAnchor="middle" letterSpacing="-0.3">
              <textPath href="#pa-label" startOffset="50%">
                {p.label}
              </textPath>
            </text>
          </g>
        </Pot>
      </Bob>

      <Link c={TO_C} p={p} seed={37} n={8} />
      <Link c={TO_D} p={p} seed={51} n={7} />

      {/* ---- Reader C: beehive, bench and a cat ---- */}
      <Bob at={C} amp={6} phase={3.5}>
        <Pot rx={132} h={132} p={p} seed={4}>
          <Shade x={-44} y={0} rx={48} ry={20} />
          <g transform="translate(-52 -2)">
            {[-1, 1].map((k) => (
              <path key={k} d={`M${k * 20} 8V-8`} stroke={shade(p.wood, -0.3)} strokeWidth="5" />
            ))}
            {[0, 1, 2, 3].map((i) => {
              const w = [33, 36, 31, 21][i];
              const y = -8 - i * 17;
              return <path key={i} d={`M${-w} ${y}C${-w - 5} ${y - 14} ${-w + 6} ${y - 18} ${-w + 8} ${y - 18}H${w - 8}C${w - 6} ${y - 18} ${w + 5} ${y - 14} ${w} ${y}Q0 ${y + 13} ${-w} ${y}Z`} fill={i % 2 ? shade(p.glow, -0.12) : shade(p.glow, 0.05)} stroke={INK} strokeWidth="1.1" />;
            })}
            <ellipse cy="-14" rx="8" ry="7" fill="#4A3420" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <animateMotion path={['M0,-14 C40,-50 60,-90 20,-104 C-30,-118 -60,-60 0,-14', 'M0,-14 C-50,-30 -76,-70 -40,-98 C0,-120 40,-60 0,-14', 'M0,-14 C60,-20 104,-70 70,-92 C40,-110 10,-50 0,-14'][i]} dur={['4s', '8s', '4s'][i]} begin={`-${i * 1.3}s`} repeatCount="indefinite" />
                <ellipse cx="-1" cy="-4" rx="2.6" ry="4" fill="#fff" opacity="0.85" />
                <ellipse rx="4.6" ry="3.2" fill="#F2B632" stroke="#2A2618" strokeWidth="1" />
                <path d="M0-3V3" stroke="#2A2618" strokeWidth="1.6" />
              </g>
            ))}
          </g>
          {/* Bench with a cat asleep on last week's issue */}
          <Shade x={20} y={36} rx={56} ry={18} />
          <IsoBox x={0.95} y={-0.15} w={0.16} d={0.5} h={0.5} color={p.wood} u={U} ink={ink} />
          <IsoBox x={-0.3} y={1.15} w={0.16} d={0.5} h={0.5} color={p.wood} u={U} ink={ink} />
          <polygon points={poly([[1.2, -0.3, 0.55], [1.7, 0.2, 0.55], [0.1, 1.8, 0.55], [-0.4, 1.3, 0.55]])} fill={shade(p.wood, 0.14)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points={poly([[1.7, 0.2, 0.55], [0.1, 1.8, 0.55], [0.1, 1.8, 0.4], [1.7, 0.2, 0.4]])} fill={shade(p.wood, -0.2)} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <g transform="translate(-4 8)">
            <path d="M-26 8L10-6L34 6L-4 20Z" fill={p.paper} stroke={INK} strokeWidth="1" />
            <g>
              <animateTransform attributeName="transform" type="scale" values="1 1;1.02 1.06;1 1" dur="4s" repeatCount="indefinite" {...smooth} />
              <path d="M-19 5C-24-16 2-22 16-12C26-4 24 9 12 11C2 13-16 13-19 5Z" fill="#E39A4F" stroke={INK} strokeWidth="1.1" />
              <path d="M-3-17L-1-9M5-17L6-9M12-13L11-6" stroke="#B86C2C" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="-15" cy="1" r="9.5" fill="#E39A4F" stroke={INK} strokeWidth="1.1" />
              <path d="M-23-4L-23-13L-16-8ZM-14-8L-7-12L-7-4Z" fill="#E39A4F" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
              <path d="M-20 1q2 2 4 0M-13 1q2 2 4 0" stroke="#3A2414" strokeWidth="1.3" fill="none" strokeLinecap="round" />
            </g>
            <path d="M16 6C30 10 34-2 28-10" fill="none" stroke="#E39A4F" strokeWidth="5" strokeLinecap="round">
              <animate attributeName="d" values="M16 6C30 10 34-2 28-10;M16 6C32 8 38 0 36-10;M16 6C30 10 34-2 28-10" dur="2s" repeatCount="indefinite" />
            </path>
          </g>
          <Mailbox x={1.35} y={-1.75} p={p} up={0.9} down={6.2} c={shade(p.flower, 0.4)} />
        </Pot>
      </Bob>

      {/* ---- Reader D: the newest pot, one plant and an empty mailbox ---- */}
      <Bob at={D} amp={7} phase={6.5}>
        <Pot rx={128} h={128} p={p} seed={5}>
          <ellipse cx={newX} cy={newY + 2} rx="50" ry="25" fill="#5B4330" />
          <ellipse cx={newX - 4} cy={newY - 2} rx="38" ry="17" fill="#6F543C" />
          <path d={`M${newX + 7},${newY} V${newY - 116}`} stroke={shade(p.wood, -0.1)} strokeWidth="5" strokeLinecap="round" />
          <path d={`M${newX},${newY} C${newX - 16},${newY - 34} ${newX + 26},${newY - 50} ${newX + 8},${newY - 84} C${newX},${newY - 100} ${newX + 12},${newY - 108} ${newX + 8},${newY - 122}`} fill="none" stroke={p.deep} strokeWidth="5.5" strokeLinecap="round" />
          <Leaf x={newX - 5} y={newY - 22} a={-76} s={2.1} p={p} k={101} />
          <Leaf x={newX + 12} y={newY - 46} a={72} s={2.3} p={p} k={102} />
          <Leaf x={newX + 10} y={newY - 76} a={-66} s={2} p={p} k={103} />
          <Leaf x={newX + 6} y={newY - 98} a={64} s={1.7} p={p} k={104} />
          {/* The moment: the letter lands and the bud bursts */}
          <g transform={`translate(${newX + 8} ${newY - 126})`}>
            <circle r="20" fill="none" stroke={p.glow} strokeWidth="5" opacity="0">
              <animate attributeName="r" values="14;14;86;86" keyTimes={`0;${t(LAND)};${t(LAND + 0.9)};1`} dur={`${L}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${t(LAND)};${t(LAND + 0.05)};${t(LAND + 0.9)};1`} dur={`${L}s`} repeatCount="indefinite" />
            </circle>
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              const to = `${(Math.cos(a) * 78).toFixed(0)} ${(Math.sin(a) * 66).toFixed(0)}`;
              return (
                <g key={i} opacity="0">
                  <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${to};${to}`} keyTimes={`0;${t(LAND)};${t(LAND + 1)};1`} calcMode="spline" keySplines="0 0 1 1;0.1 0.8 0.3 1;0 0 1 1" dur={`${L}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${t(LAND)};${t(LAND + 0.05)};${t(LAND + 0.55)};${t(LAND + 1)};1`} dur={`${L}s`} repeatCount="indefinite" />
                  <path d="M0 5C-6 3-6-4 0-7C6-4 6 3 0 5Z" transform={`rotate(${(i * 36 + 90).toFixed(0)})`} fill={i % 3 ? p.flower : p.glow} />
                </g>
              );
            })}
            <g>
              <animateTransform attributeName="transform" type="scale" values="1;1;0.42;0.42;1.32;1;1" keyTimes={`0;${t(1)};${t(1.6)};${t(LAND)};${t(LAND + 0.22)};${t(LAND + 0.5)};1`} dur={`${L}s`} repeatCount="indefinite" />
              <Bloom x={-13} y={8} s={1.7} a={-52} p={p} />
              <Bloom x={13} y={8} s={1.7} a={50} p={p} />
              <Bloom x={0} y={4} s={2.6} p={p} />
            </g>
          </g>
          <Mailbox x={1.75} y={0.2} p={p} up={LAND} down={7.3} c={p.glow} />
          {/* Trowel left in the soil */}
          <g transform="translate(-58 20) rotate(24)">
            <path d="M-3-26H3V-8H-3Z" fill={p.flower} stroke={INK} strokeWidth="1" />
            <path d="M-7-8H7C8 4 4 10 0 14C-4 10-8 4-7-8Z" fill="#C9CFC4" stroke={INK} strokeWidth="1" />
          </g>
        </Pot>
      </Bob>

      {/* ---- Letters on the move ---- */}
      <Courier c={TO_A} p={p} from={0.3} to={1.95} period={4} lead={1.1} />
      <Courier c={TO_B} p={p} from={2.2} to={3.85} period={4} />
      <Courier c={TO_C} p={p} from={1.0} to={2.45} period={4} lead={1.6} />
      <Courier c={TO_D} p={p} from={2.7} to={LAND} />

      {/* Butterfly crossing between the pots */}
      <g>
        <animateMotion path="M-40,240 C160,80 330,300 470,120 S760,60 860,150 S1120,40 1260,150" dur={`${L}s`} repeatCount="indefinite" />
        {[-1, 1].map((k) => (
          <g key={k} transform={`scale(${k} 1)`}>
            <path d="M0 0C6-18 24-20 22-6C22 2 10 3 0 0C10 2 16 8 11 14C6 18 0 8 0 0Z" fill={k > 0 ? p.flower : shade(p.flower, 0.28)} stroke={INK} strokeWidth="0.8">
              <animateTransform attributeName="transform" type="scale" values="1 1;0.25 1;1 1" dur="0.5s" repeatCount="indefinite" />
            </path>
          </g>
        ))}
        <path d="M0-7V10" stroke="#22261C" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
