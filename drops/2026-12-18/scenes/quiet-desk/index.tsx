import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Quiet Desk',
  description:
    'Landing-page hero for Sotto: an isometric desk at dusk that works by itself. A desk mic hums with sound rings, the laptop’s cursor glides and clicks through steps, papers drift from the in-tray into the screen, tea steams, the lamp flickers, and a “Done · 4.2s” toast pops with a mint flash. Loops seamlessly.',
  tags: ['hero', 'isometric', 'still life', 'desk', 'mac', 'voice', 'animated svg'],
};

// Object still life: Sotto is a calm daily ritual — you talk, the desk works itself.
// Every SMIL duration divides the 8 s loop (8, 4, 2, 1).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  toast: text('Done toast').default('Done · 4.2s'),
  appName: text('Screen label').default('SOTTO'),
  wallTop: color('Wall top').default('#D6CCEC'),
  wallBottom: color('Wall bottom').default('#F1ECFA'),
  skyTop: color('Window sky top').default('#5E4AE3'),
  skyBottom: color('Window sky bottom').default('#F49CBB'),
  desk: color('Desk').default('#E4D6C6'),
  laptop: color('Laptop').default('#D9D4E6'),
  screen: color('Screen').default('#231942'),
  accent: color('Voice / cursor').default('#5E4AE3'),
  blush: color('Blush').default('#F49CBB'),
  pop: color('Done tick').default('#2EC4B6'),
  lamp: color('Lamp light').default('#FFD9A8'),
  ink: color('Outline').default('#231942'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { wallTop: '#1B1433', wallBottom: '#2C2150', skyTop: '#0C0A24', skyBottom: '#3A2E6E', desk: '#8C7A6B', laptop: '#B8B2CC', lamp: '#FFC870' },
  daylight: { wallTop: '#E9EEF1', wallBottom: '#FBFCFD', skyTop: '#8FCBEF', skyBottom: '#E8F6FB', desk: '#E6D3B3', accent: '#2F6F8F', blush: '#A7C4D4', pop: '#E4572E', ink: '#17242E', screen: '#17242E' },
  sorbet: { wallTop: '#FFD3C2', wallBottom: '#FFEDE1', skyTop: '#7B2CBF', skyBottom: '#FFB627', desk: '#F2C4A8', accent: '#FF4F6D', blush: '#FFB627', pop: '#7B2CBF', ink: '#3D0E2A', screen: '#3D0E2A' },
  matcha: { wallTop: '#DCE3CC', wallBottom: '#EEF1E6', skyTop: '#4F6D58', skyBottom: '#E9C46A', desk: '#C8B08A', accent: '#6A8D3A', blush: '#C9A227', pop: '#E85D3F', ink: '#1E2A1A', screen: '#1E2A1A' },
};

type P = z.infer<typeof schema>;

const U = 52;
const K = U / 40; // screen UI is designed at U = 40 and scaled with the scene
const LOOP = scene.loop;
const OX = 520;
const OY = 286;
const C30 = Math.cos(Math.PI / 6);
const Z0 = 2.9; // desk top
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const rep = { repeatCount: 'indefinite' } as const;
const smooth = (n: number) => ({ calcMode: 'spline', keySplines: Array(n).fill('0.45 0 0.55 1').join(';') }) as const;

/** Moment: the toast pops at 70% of the loop. */
const MOMENT = { keyTimes: '0;0.68;0.7;0.72;0.9;0.93;1' };

function Laptop({ p }: { p: P }) {
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  // Screen plane x = 3 faces +x (toward the viewer's right); content drawn in local 2D.
  const sw = 160; // local width along -y (×K px)
  const sh = 120; // local height down -z (×K px)
  const [ox, oy] = S([3, 6, Z0 + 3.35]);
  const bars = [0.4, 0.7, 1, 0.55, 0.85, 0.35, 0.75, 0.5, 0.95, 0.45, 0.65, 0.3];
  return (
    <g>
      {/* base + keyboard */}
      <IsoBox x={3} y={2} z={Z0} w={3.4} d={4} h={0.18} color={p.laptop} u={U} ink={ink} />
      <polygon points={poly([[3.35, 2.35, Z0 + 0.19], [4.9, 2.35, Z0 + 0.19], [4.9, 5.65, Z0 + 0.19], [3.35, 5.65, Z0 + 0.19]])} fill={shade(p.laptop, -0.22)} />
      <g stroke={shade(p.laptop, 0.25)} strokeWidth="1">
        {Array.from({ length: 4 }, (_, i) => (
          <polyline key={`r${i}`} points={poly([[3.35 + (i + 1) * 0.31, 2.35, Z0 + 0.2], [3.35 + (i + 1) * 0.31, 5.65, Z0 + 0.2]])} fill="none" />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <polyline key={`c${i}`} points={poly([[3.35, 2.35 + (i + 1) * 0.3, Z0 + 0.2], [4.9, 2.35 + (i + 1) * 0.3, Z0 + 0.2]])} fill="none" />
        ))}
      </g>
      <polygon points={poly([[5.25, 3.3, Z0 + 0.19], [6.1, 3.3, Z0 + 0.19], [6.1, 4.7, Z0 + 0.19], [5.25, 4.7, Z0 + 0.19]])} fill={shade(p.laptop, -0.08)} stroke={shade(p.laptop, -0.3)} strokeWidth="0.8" />
      {/* lid back edge + screen glow on desk */}
      <polygon points={poly([[3.6, 2, Z0 + 0.2], [6.2, 1.6, Z0 + 0.2], [6.2, 6.4, Z0 + 0.2], [3.6, 6, Z0 + 0.2]])} fill={p.accent} opacity="0.12" filter="url(#qd-blur)" />
      <polygon points={poly([[2.88, 2, Z0 + 0.18], [3, 2, Z0 + 0.18], [3, 2, Z0 + 3.5], [2.88, 2, Z0 + 3.5]])} fill={shade(p.laptop, -0.35)} {...ink} />
      <polygon points={poly([[3, 2, Z0 + 0.18], [3, 6, Z0 + 0.18], [3, 6, Z0 + 3.5], [3, 2, Z0 + 3.5]])} fill={shade(p.laptop, -0.12)} {...ink} />

      {/* screen content in the lid's plane */}
      <g transform={`translate(${ox} ${oy}) matrix(${C30}, -0.5, 0, 1, 0, 0) scale(${K})`}>
        <rect x={6} y={0} width={sw - 12} height={sh - 12} rx={4} fill={p.screen} />
        <rect x={6} y={0} width={sw - 12} height={sh - 12} rx={4} fill="url(#qd-sheen)" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={16 + i * 7} cy={9} r={2.2} fill={[p.blush, '#E8C66A', p.pop][i]} />
        ))}
        <text x={sw / 2} y={11.5} textAnchor="middle" fontFamily="'Space Mono', monospace" fontSize="6.5" letterSpacing="1.6" fill="#FFFFFF" opacity="0.6">
          {p.appName}
        </text>
        {/* voice pill with live waveform */}
        <rect x={14} y={20} width={sw - 28} height={22} rx={11} fill={p.accent} />
        <circle cx={25} cy={31} r={6} fill="#FFFFFF" opacity="0.3" />
        {bars.map((b, i) => (
          <rect key={i} x={38 + i * 8} y={31 - b * 7} width={3.5} height={b * 14} rx={1.75} fill="#FFFFFF">
            <animate attributeName="height" values={`${b * 14};${b * 4};${b * 14}`} dur="1s" begin={`-${rand(i) * 1}s`} {...rep} />
            <animate attributeName="y" values={`${31 - b * 7};${31 - b * 2};${31 - b * 7}`} dur="1s" begin={`-${rand(i) * 1}s`} {...rep} />
          </rect>
        ))}
        {/* steps ticking off */}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(14 ${52 + i * 14})`}>
            <rect width={78} height={10} rx={5} fill="#FFFFFF" opacity="0.12" />
            <circle cx={5} cy={5} r={3.2} fill="#FFFFFF" opacity="0.3">
              <animate attributeName="fill" values={`#FFFFFF;#FFFFFF;${p.pop};${p.pop};#FFFFFF`} keyTimes={`0;${0.2 + i * 0.12};${0.22 + i * 0.12};0.95;1`} dur={`${LOOP}s`} {...rep} />
              <animate attributeName="opacity" values="0.3;0.3;1;1;0.3" keyTimes={`0;${0.2 + i * 0.12};${0.22 + i * 0.12};0.95;1`} dur={`${LOOP}s`} {...rep} />
            </circle>
            <rect x={12} y={3.5} width={[46, 36, 52][i]} height={3} rx={1.5} fill="#FFFFFF" opacity="0.55" />
          </g>
        ))}
        {/* send button + click ring */}
        <rect x={sw - 48} y={sh - 32} width={34} height={13} rx={6.5} fill={p.blush} />
        <circle cx={sw - 31} cy={sh - 25.5} r={3} fill="none" stroke={p.blush} strokeWidth="1.5" opacity="0">
          <animate attributeName="r" values="3;3;16;16" keyTimes="0;0.6;0.68;1" dur={`${LOOP}s`} {...rep} />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.6;0.61;0.68;1" dur={`${LOOP}s`} {...rep} />
        </circle>
        {/* the toast: the moment */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;1;0;0" {...MOMENT} dur={`${LOOP}s`} {...rep} />
          <animateTransform attributeName="transform" type="translate" values="0 8;0 8;0 -2;0 0;0 0;0 4;0 8" {...MOMENT} dur={`${LOOP}s`} {...rep} />
          <rect x={sw / 2 - 48} y={sh / 2 - 6} width={96} height={26} rx={13} fill="#FFFFFF" />
          <circle cx={sw / 2 - 34} cy={sh / 2 + 7} r={7} fill={p.pop} />
          <path d={`M${sw / 2 - 37.5} ${sh / 2 + 7} l2.5 2.5 l4.5 -5`} stroke="#FFFFFF" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={sw / 2 - 22} y={sh / 2 + 10.5} fontFamily="'Familjen Grotesk', sans-serif" fontWeight="700" fontSize="10" fill={p.ink}>
            {p.toast}
          </text>
        </g>
        {/* cursor glides to the button, clicks, drifts back */}
        <path d="M0 0 L0 12 L3.2 9.2 L5.6 14.5 L8 13.4 L5.6 8.2 L9.8 8.2 Z" fill="#FFFFFF" stroke={p.ink} strokeWidth="0.9" strokeLinejoin="round">
          <animateMotion path={`M60 48 C 90 30, 120 60, ${sw - 31} ${sh - 26}`} keyPoints="0;0;1;1;0" keyTimes="0;0.2;0.58;0.85;1" calcMode="linear" dur={`${LOOP}s`} {...rep} />
        </path>
      </g>
      {/* bezel edge highlight */}
      <polyline points={poly([[3.02, 2, Z0 + 3.5], [3.02, 6, Z0 + 3.5]])} stroke={shade(p.laptop, 0.4)} strokeWidth="1.5" fill="none" />
    </g>
  );
}

function Lamp({ p }: { p: P }) {
  const [bx, by] = S([9.8, 0.5, Z0 + 0.2]);
  const [ex, ey] = S([9.8, 0.5, Z0 + 3.4]);
  const [hx, hy] = S([8.4, 1.2, Z0 + 4.0]);
  return (
    <g>
      {/* light pool on the desk */}
      <ellipse cx={S([6.8, 2.8, Z0])[0]} cy={S([6.8, 2.8, Z0])[1]} rx={150} ry={70} fill={p.lamp} opacity="0.5" filter="url(#qd-blur)">
        <Flicker dur={LOOP} seed={3} low={0.75} />
      </ellipse>
      <IsoCylinder x={9.8} y={0.5} z={Z0} r={0.55} h={0.18} color={p.ink} u={U} ink={{ stroke: p.ink }} />
      <path d={`M${bx} ${by} L${ex} ${ey} L${hx} ${hy}`} stroke={p.ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={ex} cy={ey} r={6} fill={p.ink} />
      {/* shade, aimed down-left at the desk */}
      <g transform={`translate(${hx} ${hy}) rotate(-30) scale(1.25)`}>
        <polygon points="0,-6 -30,34 30,34" fill="url(#qd-cone)" opacity="0.9" transform="translate(0 6) scale(3 2.2)" style={{ mixBlendMode: 'screen' }}>
          <Flicker dur={LOOP} seed={5} low={0.7} />
        </polygon>
        <path d="M-10 -6 L10 -6 L24 22 L-24 22 Z" fill={p.ink} stroke={p.ink} strokeWidth="1" strokeLinejoin="round" />
        <ellipse cx={0} cy={22} rx={24} ry={6} fill={p.lamp} filter="url(#qd-glow)">
          <Flicker dur={LOOP} seed={5} low={0.7} />
        </ellipse>
      </g>
    </g>
  );
}

function Mic({ p }: { p: P }) {
  const x = 8.4;
  const y = 3.6;
  const [hx, hy] = S([x, y, Z0 + 2.2]);
  return (
    <g>
      <ellipse cx={S([x, y, Z0])[0] - 10} cy={S([x, y, Z0])[1] + 6} rx={34} ry={14} fill={p.ink} opacity="0.18" filter="url(#qd-blur)" />
      <IsoCylinder x={x} y={y} z={Z0} r={0.6} h={0.16} color={shade(p.ink, 0.2)} u={U} ink={{ stroke: p.ink }} />
      <IsoCylinder x={x} y={y} z={Z0 + 0.16} r={0.07} h={1.1} color={shade(p.laptop, -0.2)} u={U} ink={{ stroke: p.ink }} />
      {/* sound rings */}
      {[0, 1].map((i) => (
        <ellipse key={i} cx={hx} cy={hy} rx="20" ry="20" fill="none" stroke={p.accent} strokeWidth="2.2" opacity="0">
          <animate attributeName="rx" values="30;110" dur="2s" begin={`-${i}s`} {...rep} />
          <animate attributeName="ry" values="30;110" dur="2s" begin={`-${i}s`} {...rep} />
          <animate attributeName="opacity" values="1;0" dur="2s" begin={`-${i}s`} {...rep} />
        </ellipse>
      ))}
      {/* capsule (drawn at U = 40, scaled with the scene) */}
      <g transform={`translate(${hx} ${hy}) scale(${K}) translate(${-hx} ${-hy})`}>
      <rect x={hx - 18} y={hy - 40} width={36} height={74} rx={18} fill={p.laptop} stroke={p.ink} strokeWidth="1.2" />
      <rect x={hx - 18} y={hy - 40} width={14} height={74} rx={7} fill={shade(p.laptop, 0.35)} opacity="0.6" />
      <rect x={hx - 18} y={hy + 4} width={36} height={9} fill={p.accent}>
        <animate attributeName="fill" values={`${p.accent};${shade(p.accent, 0.35)};${p.accent}`} dur="1s" {...rep} />
      </rect>
      {[-8, 0, 8].map((dx) => (
        <line key={dx} x1={hx + dx} y1={hy - 30} x2={hx + dx} y2={hy - 6} stroke={shade(p.laptop, -0.35)} strokeWidth="2.4" strokeLinecap="round" />
      ))}
      <path d={`M${hx - 26} ${hy - 6} Q${hx - 26} ${hy + 30} ${hx} ${hy + 30} Q${hx + 26} ${hy + 30} ${hx + 26} ${hy - 6}`} stroke={p.ink} strokeWidth="3" fill="none" />
      </g>
    </g>
  );
}

function Cup({ p }: { p: P }) {
  const x = 8.9;
  const y = 6.1;
  const [tx, ty] = S([x, y, Z0 + 0.8]);
  return (
    <g>
      <ellipse cx={tx - 8} cy={S([x, y, Z0])[1] + 6} rx={26} ry={10} fill={p.ink} opacity="0.18" filter="url(#qd-blur)" />
      <IsoCylinder x={x} y={y} z={Z0} r={0.48} h={0.8} color={p.blush} u={U} ink={{ stroke: p.ink }} />
      <ellipse cx={tx} cy={ty} rx={0.48 * U * 1.02} ry={0.48 * U * 0.58} fill={shade(p.desk, -0.45)} />
      <path d={`M${tx + 22} ${ty + 8} q14 2 12 14 q-2 10 -12 8`} stroke={p.ink} strokeWidth="3" fill="none" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${tx - 8 + i * 8} ${ty - 6} q-6 -12 0 -22 q6 -10 0 -22`} stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0">
          <animate attributeName="opacity" values="0;0.8;0" dur="4s" begin={`-${i * 1.33}s`} {...rep} />
          <animateTransform attributeName="transform" type="translate" values="0 6;0 -26" dur="4s" begin={`-${i * 1.33}s`} {...rep} />
        </path>
      ))}
    </g>
  );
}

function Plant({ p }: { p: P }) {
  const x = 0.9;
  const y = 6;
  const [bx, by] = S([x, y, Z0 + 1.1]);
  const leaf = '#5E8C6A';
  return (
    <g>
      <IsoCylinder x={x} y={y} z={Z0} r={0.55} h={1.1} color={shade(p.desk, 0.4)} u={U} ink={{ stroke: p.ink }} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`-2 ${bx} ${by};2 ${bx} ${by};-2 ${bx} ${by}`} dur="4s" {...rep} {...smooth(2)} keyTimes="0;0.5;1" />
        {[[-40, 70], [-12, 92], [18, 80], [44, 60], [-58, 44]].map(([dx, h], i) => (
          <path key={i} d={`M${bx} ${by} Q${bx + dx * 0.2} ${by - h * 0.6} ${bx + dx} ${by - h} Q${bx + dx * 0.7} ${by - h * 0.4} ${bx} ${by}`} fill={shade(leaf, i % 2 ? 0.1 : -0.1)} stroke={p.ink} strokeWidth="1.1" />
        ))}
      </g>
    </g>
  );
}

function Tray({ p }: { p: P }) {
  return (
    <g>
      <IsoBox x={6.6} y={5.6} z={Z0} w={1.6} d={1.2} h={0.32} color={p.ink} u={U} ink={{ stroke: p.ink }} />
      {[0, 1, 2].map((i) => (
        <polygon key={i} points={poly([[6.75, 5.75, Z0 + 0.34 + i * 0.05], [8.05, 5.75, Z0 + 0.34 + i * 0.05], [8.05, 6.65, Z0 + 0.34 + i * 0.05], [6.75, 6.65, Z0 + 0.34 + i * 0.05]])} fill="#FBF9FF" stroke={shade(p.ink, 0.5)} strokeWidth="0.8" />
      ))}
    </g>
  );
}

export default function QuietDesk(p: P) {
  const [scx, scy] = S([3, 4, Z0 + 1.8]);
  const [trx, try_] = S([7.4, 6.2, Z0 + 0.6]);
  const legs: [number, number][] = [[0, 0], [10.6, 0], [0, 6.6]];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="qd-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.wallTop} />
          <stop offset="1" stopColor={p.wallBottom} />
        </linearGradient>
        <linearGradient id="qd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="qd-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="qd-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.lamp} stopOpacity="0.7" />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="qd-halo">
          <stop offset="0" stopColor={p.blush} stopOpacity="0.8" />
          <stop offset="1" stopColor={p.blush} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="qd-flash">
          <stop offset="0" stopColor={p.pop} stopOpacity="0.7" />
          <stop offset="1" stopColor={p.pop} stopOpacity="0" />
        </radialGradient>
        <filter id="qd-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="qd-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="qd-arch">
          <path d="M760 440 L760 190 A150 150 0 0 1 1060 190 L1060 440 Z" />
        </clipPath>
      </defs>

      {/* ── Room: wall, arched window at dusk, floor ── */}
      <rect width="1200" height="900" fill="url(#qd-wall)" />
      <circle cx="300" cy="200" r="260" fill="url(#qd-halo)" opacity="0.5" />
      <g clipPath="url(#qd-arch)">
        <rect x="760" y="40" width="300" height="400" fill="url(#qd-sky)" />
        <circle cx="960" cy="150" r="60" fill="url(#qd-halo)" />
        <circle cx="960" cy="150" r="26" fill="#FFF6EC" />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={780 + rand(i * 3.1) * 260} cy={60 + rand(i * 5.7) * 220} r={1 + rand(i) * 1.6} fill="#FFFFFF">
            <animate attributeName="opacity" values="0.2;1;0.2" dur="2s" begin={`-${rand(i * 9) * 2}s`} {...rep} />
          </circle>
        ))}
        <g opacity="0.85">
          <animateTransform attributeName="transform" type="translate" values="-40 0;40 0;-40 0" dur={`${LOOP}s`} {...rep} {...smooth(2)} keyTimes="0;0.5;1" />
          <ellipse cx="860" cy="300" rx="70" ry="16" fill="#FFFFFF" opacity="0.55" />
          <ellipse cx="890" cy="290" rx="40" ry="14" fill="#FFFFFF" opacity="0.55" />
        </g>
        {/* a little delivery drone crossing the moon */}
        <g>
          <animateMotion path="M700 170 C 820 120, 960 190, 1120 120" dur={`${LOOP}s`} {...rep} />
          <rect x="-7" y="-2" width="14" height="5" rx="2" fill={p.ink} />
          <line x1="-10" y1="-4" x2="10" y2="-4" stroke={p.ink} strokeWidth="1.5" />
        </g>
      </g>
      <path d="M760 440 L760 190 A150 150 0 0 1 1060 190 L1060 440 Z" fill="none" stroke={shade(p.wallTop, -0.25)} strokeWidth="10" />
      <line x1="910" y1="40" x2="910" y2="440" stroke={shade(p.wallTop, -0.25)} strokeWidth="5" />
      <line x1="760" y1="300" x2="1060" y2="300" stroke={shade(p.wallTop, -0.25)} strokeWidth="5" />
      <rect x="745" y="436" width="330" height="14" rx="4" fill={shade(p.wallTop, -0.15)} />
      {/* framed print on the wall */}
      <rect x="150" y="120" width="120" height="150" fill={shade(p.wallBottom, 0.3)} stroke={shade(p.wallTop, -0.3)} strokeWidth="6" />
      <circle cx="210" cy="180" r="30" fill={p.blush} opacity="0.85" />
      <rect x="180" y="220" width="60" height="6" rx="3" fill={p.accent} opacity="0.7" />
      {/* floor */}
      <rect y="760" width="1200" height="140" fill={shade(p.wallBottom, -0.08)} />
      <line x1="0" y1="760" x2="1200" y2="760" stroke={shade(p.wallTop, -0.2)} strokeWidth="2" />

      <g transform={`translate(${OX} ${OY})`}>
        {/* floor shadow under the desk */}
        <polygon points={poly([[0.4, 0.4, 0], [11.6, 0.4, 0], [11.6, 8.2, 0], [0.4, 8.2, 0]])} fill={p.ink} opacity="0.16" filter="url(#qd-blur)" />

        {/* ── Desk ── */}
        {legs.map(([x, y]) => (
          <IsoBox key={`${x}-${y}`} x={x} y={y} w={0.4} d={0.4} h={Z0 - 0.35} color={shade(p.desk, -0.25)} u={U} ink={{ stroke: p.ink }} />
        ))}
        <IsoBox x={7.4} y={0.3} z={1.2} w={3.2} d={6.3} h={Z0 - 1.55} color={p.desk} u={U} ink={{ stroke: p.ink }} />
        {[1.65, 2.15].map((zz) => (
          <polyline key={zz} points={poly([[10.6, 0.5, zz], [10.6, 6.4, zz]])} stroke={shade(p.desk, -0.4)} strokeWidth="1.2" fill="none" />
        ))}
        {[1.4, 1.9, 2.4].map((zz) => (
          <polyline key={zz} points={poly([[10.61, 3, zz], [10.61, 3.8, zz]])} stroke={p.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        ))}
        <IsoBox x={10.6} y={6.6} w={0.4} d={0.4} h={Z0 - 0.35} color={shade(p.desk, -0.25)} u={U} ink={{ stroke: p.ink }} />
        <IsoBox x={-0.2} y={-0.2} z={Z0 - 0.35} w={11.4} d={7.4} h={0.35} color={p.desk} u={U} ink={{ stroke: p.ink }} />

        {/* ── On the desk, back to front ── */}
        <Lamp p={p} />
        <Plant p={p} />
        <Laptop p={p} />
        <Mic p={p} />
        <Tray p={p} />
        {/* papers drift from the in-tray into the screen */}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity="0">
            <animateMotion path={`M${trx} ${try_} C ${trx - 20} ${try_ - 160}, ${scx + 80} ${scy - 120}, ${scx + 40} ${scy}`} dur="4s" begin={`-${i * 1.33}s`} {...rep} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="4s" begin={`-${i * 1.33}s`} {...rep} />
            <g>
              <animateTransform attributeName="transform" type="rotate" values="-20;25;-20" dur="2s" {...rep} />
              <rect x="-10" y="-13" width="20" height="26" rx="2" fill="#FBF9FF" stroke={p.ink} strokeWidth="1" />
              <line x1="-5" y1="-6" x2="5" y2="-6" stroke={p.accent} strokeWidth="1.5" />
              <line x1="-5" y1="-1" x2="5" y2="-1" stroke={shade(p.ink, 0.5)} strokeWidth="1" />
              <line x1="-5" y1="4" x2="3" y2="4" stroke={shade(p.ink, 0.5)} strokeWidth="1" />
            </g>
          </g>
        ))}
        <Cup p={p} />
        {/* pen and sticky note */}
        <polyline points={poly([[9.2, 6.8, Z0 + 0.06], [10.4, 6.2, Z0 + 0.06]])} stroke={p.accent} strokeWidth="5" strokeLinecap="round" fill="none" />
        <polygon points={poly([[2.2, 0.8, Z0 + 0.01], [3.1, 0.8, Z0 + 0.01], [3.1, 1.7, Z0 + 0.01], [2.2, 1.7, Z0 + 0.01]])} fill={p.blush} stroke={p.ink} strokeWidth="0.8" />

        {/* the moment: a mint flash blooms from the screen */}
        <circle cx={scx + 30} cy={scy - 30} r="40" fill="url(#qd-flash)" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0.4;0;0" keyTimes="0;0.69;0.7;0.75;0.82;1" dur={`${LOOP}s`} {...rep} />
          <animate attributeName="r" values="40;40;80;180;220;40" keyTimes="0;0.69;0.7;0.75;0.82;1" dur={`${LOOP}s`} {...rep} />
        </circle>
        {[[-150, -210], [200, -190], [210, 10]].map(([dx, dy], i) => (
          <path key={i} d="M0 -12 Q0 0 12 0 Q0 0 0 12 Q0 0 -12 0 Q0 0 0 -12Z" transform={`translate(${scx + 30 + dx} ${scy + dy})`} fill={[p.pop, p.blush, p.accent][i]} opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${0.7 + i * 0.02};${0.72 + i * 0.02};0.85;0.9;1`} dur={`${LOOP}s`} {...rep} />
          </path>
        ))}
      </g>
    </svg>
  );
}
