import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, IsoWindow, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Desk to Glass',
  description:
    'Landing-page hero for Farside: a giant iPad lies on a late-night desk showing the computer behind it. Frames stream down a glowing cable from the beige CRT, tiny people drag windows and type on the glass, the lamp flickers, the fan spins, and a tap pops a window open on both screens at once.',
  tags: ['hero', 'isometric', 'remote desktop', 'tablet', 'animated svg', 'night'],
};

// Every SMIL dur divides 8 s (8, 4, 2, 1, 0.5).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  sign: text('Neon sign').default('farside'),
  wallTop: color('Wall top').default('#1E070C'),
  wallBottom: color('Wall bottom').default('#4A1220'),
  desk: color('Desk').default('#7A3B2E'),
  device: color('Devices').default('#F5C6AA'),
  screen: color('Screen').default('#3F1019'),
  window: color('Windows').default('#FFE8E0'),
  accent: color('Link / accent').default('#E3173E'),
  cursor: color('Cursor').default('#F7B32B'),
  lamp: color('Lamp light').default('#FFD58A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { wallTop: '#2B1B2E', wallBottom: '#B5576A', desk: '#8C5A44', lamp: '#FFE0B0', accent: '#FF8E5E' },
  blueprint: { wallTop: '#0A2A66', wallBottom: '#134AA8', desk: '#3A5C9E', device: '#EAF2FF', screen: '#0F3B8C', window: '#FFFFFF', accent: '#7FB2FF', cursor: '#FFDD00', lamp: '#CFE3FF' },
  acid: { wallTop: '#060606', wallBottom: '#1A1A1A', desk: '#2A2A2A', device: '#F0FFE0', screen: '#0B0B0B', window: '#F0FFE0', accent: '#C6FF00', cursor: '#FF00E5', lamp: '#C6FF00' },
  daylight: { wallTop: '#F4E3D6', wallBottom: '#E8C4B0', desk: '#C98B62', device: '#FFF4EC', screen: '#5A1A26', accent: '#E3173E', lamp: '#FFF2C8' },
};

type P = z.infer<typeof schema>;

const U = 46;
const OX = 520;
const OY = 215;
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(20,4,8,0.65)';
const ink = { stroke: INK, strokeWidth: 1.2 };

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
/** Flat quad on a horizontal plane at height z. */
const flat = (x: number, y: number, w: number, d: number, z: number) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);
/** SVG matrix for drawing in the horizontal plane (x → iso x, y → iso y) at world point p. */
const topPlane = (p: P3, k = 1) => {
  const [a, b] = S(p);
  return `matrix(${C30 * k}, ${0.5 * k}, ${-C30 * k}, ${0.5 * k}, ${a}, ${b})`;
};
/** World point → "x,y" string for path data. */
const P = (p: P3) => S(p).map((v) => v.toFixed(1)).join(',');

const TZ = 0.32; // tablet glass height
// Tablet footprint
const TX = 5.5;
const TY = 3.6;
const TWD = 7.6;
const TDP = 5.6;

/** Tiny person standing at world (x, y, z). `pose` animates an arm. */
function Person({ at, shirt, skin, pose, delay }: { at: P3; shirt: string; skin: string; pose: 'drag' | 'type'; delay: number }) {
  const [x, y] = S(at);
  return (
    <g transform={`translate(${x} ${y}) scale(1.5)`}>
      <ellipse cx="0" cy="0" rx="11" ry="4.5" fill="#000" opacity="0.3" />
      <line x1="-3.5" y1="0" x2="-3" y2="-16" stroke="#2A1218" strokeWidth="4" strokeLinecap="round" />
      <line x1="3.5" y1="0" x2="3" y2="-16" stroke="#2A1218" strokeWidth="4" strokeLinecap="round" />
      <rect x="-7.5" y="-34" width="15" height="21" rx="6" fill={shirt} stroke={INK} strokeWidth="1" />
      <g transform="translate(5 -30)">
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values={pose === 'drag' ? '-60;-35;-60' : '-20;-5;-20;-5;-20'}
            dur={pose === 'drag' ? '2s' : '1s'}
            begin={`-${delay}s`}
            repeatCount="indefinite"
          />
          <line x1="0" y1="0" x2="13" y2="0" stroke={shirt} strokeWidth="4" strokeLinecap="round" />
          <circle cx="14" cy="0" r="2.6" fill={skin} />
        </g>
      </g>
      <circle cx="0" cy="-41" r="7" fill={skin} stroke={INK} strokeWidth="1" />
      <path d="M-7 -43 Q0 -52 7 -43 Q4 -47 0 -46 Q-4 -47 -7 -43 Z" fill="#2A1218" />
    </g>
  );
}

export default function DeskToGlass(p: P) {
  const n = parseInt(p.wallTop.slice(1), 16);
  const light = ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 160;
  const glass = shade(p.screen, -0.15);

  // Cable: from the tower's foot along the desk into the tablet's back edge.
  const cable = `M${P([2.3, 3.0, 0.05])} C${P([3.6, 3.6, 0.05])} ${P([4.6, 3.1, 0.05])} ${P([5.3, 3.4, 0.05])} S${P([5.9, 4.4, 0.1])} ${P([6.2, TY + 0.05, TZ - 0.1])}`;
  // Streamed "frames" fly from the CRT screen to the tablet's main window.
  const crtScreen = S([4.1, 3.25, 1.6]);
  const tabWin = S([8.8, 5.8, TZ + 0.1]);
  const stream = `M${crtScreen[0].toFixed(1)},${crtScreen[1].toFixed(1)} Q${((crtScreen[0] + tabWin[0]) / 2 + 30).toFixed(1)},${(Math.min(crtScreen[1], tabWin[1]) - 90).toFixed(1)} ${tabWin[0].toFixed(1)},${tabWin[1].toFixed(1)}`;

  // The moment: at 4 s a tap pops a window on the tablet and the CRT together.
  const popKT = '0;0.49;0.53;0.56;0.92;0.97;1';
  const popVals = '0;0;1.12;1;1;0;0';

  const [popX, popY] = S([10.7, 6.6, TZ + 0.02]);
  const [cPopX, cPopY] = S([4.7, 3.22, 1.45]);
  const [tapX, tapY] = S([10.7, 6.6, TZ + 0.03]);
  const [lampX, lampY] = S([12.2, 1.4, 3.3]);
  const [fanX, fanY] = S([2.25, 1.6, 2.4]);
  const [mugX, mugY] = S([4.0, 9.3, 1.1]);

  const stars: ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    stars.push(
      <rect key={i} x={rand(i * 3.3) * 1200} y={rand(i * 5.1) * 190} width="2" height="2" fill="#ffffff" opacity="0.5">
        <animate attributeName="opacity" values="0.15;0.7;0.15" dur={`${[2, 4, 8][i % 3]}s`} begin={`-${(rand(i * 9.9) * 4).toFixed(2)}s`} repeatCount="indefinite" />
      </rect>,
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="dg-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.wallTop} />
          <stop offset="1" stopColor={p.wallBottom} />
        </linearGradient>
        <radialGradient id="dg-lamp">
          <stop offset="0" stopColor={p.lamp} stopOpacity="0.55" />
          <stop offset="0.4" stopColor={p.lamp} stopOpacity="0.16" />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dg-screenglow">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.45" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <filter id="dg-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="dg-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="dg-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <pattern id="dg-scan" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1.4" fill="#000" opacity="0.22" />
        </pattern>
      </defs>

      {/* ── Room: wall, window with night sky, neon sign ── */}
      <rect width="1200" height="900" fill="url(#dg-wall)" />
      <g>
        <rect x="70" y="60" width="300" height="210" rx="8" fill={light ? '#BFE3F2' : '#0B0410'} stroke={shade(p.wallBottom, -0.4)} strokeWidth="10" />
        <g>
          <clipPath id="dg-win">
            <rect x="75" y="65" width="290" height="200" />
          </clipPath>
          <g clipPath="url(#dg-win)">
            {!light && stars}
            <circle cx="300" cy="120" r="24" fill={light ? '#FFF6D8' : '#FFE8C8'} opacity="0.9" />
            {/* a satellite crossing the window */}
            <g>
              <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M60,210 L400,90" />
              <rect x="-6" y="-2" width="12" height="4" fill="#ddd" />
              <rect x="-16" y="-3" width="8" height="6" fill="#6A8FD0" />
              <rect x="8" y="-3" width="8" height="6" fill="#6A8FD0" />
              <circle r="1.8" cx="0" cy="-4" fill={p.accent}>
                <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />
              </circle>
            </g>
            {Array.from({ length: 9 }, (_, i) => (
              <rect key={i} x={80 + i * 33} y={210 - rand(i * 2.7) * 60} width="28" height="80" fill={light ? '#9BB7C8' : '#160812'} />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={i} x={86 + (i % 9) * 33 + (i > 8 ? 12 : 0)} y={226 - rand(i * 2.7) * 40 + (i > 8 ? 14 : 0)} width="5" height="6" fill={p.lamp} opacity="0.8">
                <Flicker dur={LOOP} seed={i + 30} low={0.2} />
              </rect>
            ))}
          </g>
        </g>
        <line x1="220" y1="60" x2="220" y2="270" stroke={shade(p.wallBottom, -0.4)} strokeWidth="6" />
        <line x1="70" y1="165" x2="370" y2="165" stroke={shade(p.wallBottom, -0.4)} strokeWidth="6" />
      </g>
      {/* neon sign with a blinking block cursor */}
      <g filter="url(#dg-glow)">
        <text x="740" y="120" fontFamily="'VT323', 'JetBrains Mono', monospace" fontSize="76" fill={p.accent} letterSpacing="2">
          &gt; {p.sign}
          <animate attributeName="opacity" values="1;1;0.35;1;0.5;1;1" keyTimes="0;0.8;0.81;0.83;0.84;0.86;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
        <rect x={748 + (p.sign.length + 2) * 38} y="66" width="26" height="50" fill={p.cursor}>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" calcMode="discrete" dur="1s" repeatCount="indefinite" />
        </rect>
      </g>
      {/* lamp halo on the wall */}
      <circle cx={OX + lampX} cy={OY + lampY - 60} r="300" fill="url(#dg-lamp)">
        <Flicker dur={LOOP} seed={3} low={0.75} />
      </circle>

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Desk ── */}
        <polygon points={flat(-0.6, -0.6, 15.2, 11.2, -1.2)} fill="#000" opacity="0.35" filter="url(#dg-soft)" transform="translate(0 40)" />
        <IsoBox x={-0.4} y={-0.4} z={-0.7} w={14.8} d={10.8} h={0.7} color={p.desk} u={U} ink={ink} />
        {/* wood grain */}
        <g stroke={shade(p.desk, -0.25)} strokeWidth="1" opacity="0.5" fill="none">
          {Array.from({ length: 9 }, (_, i) => (
            <polyline key={i} points={poly([[-0.2, 0.6 + i * 1.15, 0.005], [14.2, 0.6 + i * 1.15 + (i % 2 ? 0.2 : -0.1), 0.005]])} />
          ))}
        </g>
        {/* screen glow pool on the desk */}
        <ellipse cx={S([9, 6.2, 0])[0]} cy={S([9, 6.2, 0])[1]} rx="330" ry="170" fill="url(#dg-screenglow)">
          <animate attributeName="opacity" values="0.8;1;0.8" dur="4s" repeatCount="indefinite" />
        </ellipse>
        {/* lamp pool */}
        <ellipse cx={S([11.6, 2.6, 0])[0]} cy={S([11.6, 2.6, 0])[1]} rx="150" ry="75" fill="url(#dg-lamp)">
          <Flicker dur={LOOP} seed={3} low={0.75} />
        </ellipse>

        {/* ── Tower PC ── */}
        <polygon points={poly([[0.6, 3.0, 0.01], [2.2, 3.0, 0.01], [2.9, 4.4, 0.01], [1.3, 4.4, 0.01]])} fill="#000" opacity="0.3" filter="url(#dg-blur)" />
        <IsoBox x={0.6} y={0.6} w={1.6} d={2.4} h={3.4} color={p.device} u={U} ink={ink} />
        {/* drive bays on the front (left) face */}
        <IsoWindow face="left" plane={3.0} a={0.8} z={2.5} w={1.2} h={0.35} fill={shade(p.device, -0.45)} u={U} ink={ink} />
        <IsoWindow face="left" plane={3.0} a={0.8} z={2.0} w={1.2} h={0.35} fill={shade(p.device, -0.45)} u={U} ink={ink} />
        <IsoWindow face="left" plane={3.0} a={1.8} z={0.4} w={0.16} h={0.16} fill={p.cursor} u={U} ink={{ strokeWidth: 0 }}>
          <animate attributeName="opacity" values="1;0.2;1;1;0.2;1" keyTimes="0;0.1;0.2;0.6;0.7;1" dur="1s" repeatCount="indefinite" />
        </IsoWindow>
        {/* cooling fan on the side (right) face, spinning in its plane */}
        <g transform={`translate(${fanX} ${fanY}) matrix(${-C30}, 0.5, 0, 1, 0, 0)`}>
          <circle r="22" fill={shade(p.device, -0.5)} stroke={INK} strokeWidth="1.2" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="0.5s" repeatCount="indefinite" />
            {[0, 72, 144, 216, 288].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M0,0 C6,-6 16,-10 19,-4 C14,-2 7,1 0,0 Z" fill={shade(p.device, -0.15)} />
            ))}
          </g>
          <circle r="4" fill={shade(p.device, -0.3)} />
        </g>

        {/* ── CRT monitor on a riser ── */}
        <IsoBox x={2.7} y={0.8} w={2.6} d={2.2} h={0.3} color={shade(p.device, -0.1)} u={U} ink={ink} />
        <IsoBox x={2.6} y={0.6} z={0.3} w={2.8} d={2.6} h={2.4} color={p.device} u={U} ink={ink} />
        {/* screen on the front (left) face */}
        <IsoWindow face="left" plane={3.2} a={2.85} z={0.75} w={2.3} h={1.75} fill={shade(p.device, -0.5)} u={U} ink={ink} />
        <IsoWindow face="left" plane={3.21} a={2.98} z={0.88} w={2.04} h={1.5} fill={p.screen} u={U} ink={{ strokeWidth: 0 }}>
          <animate attributeName="opacity" values="0.9;1;0.9" dur="0.5s" repeatCount="indefinite" />
        </IsoWindow>
        <IsoWindow face="left" plane={3.22} a={3.15} z={1.4} w={1.1} h={0.8} fill={p.window} u={U} ink={{ strokeWidth: 0 }} />
        <IsoWindow face="left" plane={3.22} a={3.15} z={2.06} w={1.1} h={0.14} fill={p.accent} u={U} ink={{ strokeWidth: 0 }} />
        {/* mirrored pop-up window on the CRT */}
        <g transform={`translate(${cPopX} ${cPopY})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values={popVals} keyTimes={popKT} dur={`${LOOP}s`} repeatCount="indefinite" />
            <g transform={`matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
              <rect x="-18" y="-16" width="36" height="28" fill={p.window} />
              <rect x="-18" y="-16" width="36" height="6" fill={p.cursor} />
            </g>
          </g>
        </g>
        <IsoWindow face="left" plane={3.23} a={2.98} z={0.88} w={2.04} h={1.5} fill="url(#dg-scan)" u={U} ink={{ strokeWidth: 0 }} />
        <IsoWindow face="left" plane={3.21} a={4.9} z={0.48} w={0.12} h={0.12} fill={p.cursor} u={U} ink={{ strokeWidth: 0 }}>
          <animate attributeName="opacity" values="1;0.35;1" dur="2s" repeatCount="indefinite" />
        </IsoWindow>

        {/* ── Desk lamp, back right ── */}
        <IsoCylinder x={12.2} y={1.4} r={0.55} h={0.18} color={shade(p.device, -0.35)} u={U} ink={ink} />
        <path d={`M${P([12.2, 1.4, 0.2])} L${P([11.9, 1.3, 2.4])} L${P([12.2, 1.4, 3.1])}`} stroke={shade(p.device, -0.45)} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${lampX - 34},${lampY + 12} L${lampX - 16},${lampY - 18} L${lampX + 16},${lampY - 18} L${lampX + 34},${lampY + 12} Z`} fill={p.accent} stroke={INK} strokeWidth="1.2" />
        <ellipse cx={lampX} cy={lampY + 12} rx="34" ry="8" fill={p.lamp} filter="url(#dg-glow)">
          <Flicker dur={LOOP} seed={3} low={0.75} />
        </ellipse>
        {/* plant */}
        <IsoCylinder x={9.4} y={1.3} r={0.45} h={0.7} color={p.accent} u={U} ink={ink} />
        {[-14, 0, 14].map((dx, i) => {
          const [bx, by] = S([9.4, 1.3, 0.7]);
          return (
            <path key={i} d={`M${bx},${by} Q${bx + dx * 1.6},${by - 40} ${bx + dx * 2.4},${by - 58 + Math.abs(dx)}`} stroke="#4F8A5B" strokeWidth="7" fill="none" strokeLinecap="round">
              <animateTransform attributeName="transform" type="rotate" values={`-2 ${bx} ${by};2 ${bx} ${by};-2 ${bx} ${by}`} dur="4s" begin={`-${i}s`} repeatCount="indefinite" />
            </path>
          );
        })}

        {/* ── Desktop keyboard ── */}
        <IsoBox x={1.0} y={4.4} w={3.4} d={1.3} h={0.16} color={shade(p.device, -0.05)} u={U} ink={ink} />
        {Array.from({ length: 3 }, (_, r) => (
          <polyline key={r} points={poly([[1.2, 4.65 + r * 0.33, 0.17], [4.2, 4.65 + r * 0.33, 0.17]])} stroke={shade(p.device, -0.35)} strokeWidth="5" strokeDasharray="7 3" fill="none" />
        ))}

        {/* ── The link cable, with packets running into the tablet ── */}
        <path d={cable} stroke={shade(p.accent, -0.3)} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d={cable} stroke={p.accent} strokeWidth="5" fill="none" strokeLinecap="round" filter="url(#dg-glow)" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="-4" y="-4" width="8" height="8" fill={p.window} filter="url(#dg-glow)">
            <animateMotion dur="2s" begin={`-${i * 0.5}s`} repeatCount="indefinite" path={cable} />
          </rect>
        ))}

        {/* ── Giant tablet ── */}
        <polygon points={poly([[TX + 0.4, TY + TDP, 0.01], [TX + TWD + 0.4, TY + TDP, 0.01], [TX + TWD + 1.2, TY + TDP + 0.9, 0.01], [TX + 1.2, TY + TDP + 0.9, 0.01]])} fill="#000" opacity="0.35" filter="url(#dg-blur)" />
        <IsoBox x={TX} y={TY} w={TWD} d={TDP} h={TZ} color={p.device} u={U} ink={ink} />
        <polygon points={flat(TX + 0.3, TY + 0.3, TWD - 0.6, TDP - 0.6, TZ + 0.002)} fill={glass} stroke={INK} strokeWidth="1" />
        <polygon points={flat(TX + 0.45, TY + 0.45, TWD - 0.9, TDP - 0.9, TZ + 0.004)} fill={p.screen}>
          <animate attributeName="opacity" values="0.92;1;0.92" dur="4s" repeatCount="indefinite" />
        </polygon>
        {/* menu bar with app name */}
        <polygon points={flat(TX + 0.45, TY + 0.45, TWD - 0.9, 0.45, TZ + 0.006)} fill={shade(p.screen, 0.25)} />
        <g transform={topPlane([TX + 0.75, TY + 0.82, TZ + 0.008])}>
          <rect x="0" y="-9" width="9" height="9" fill={p.cursor} />
          <text x="16" y="-1" fontFamily="'Silkscreen', 'JetBrains Mono', monospace" fontSize="10" fill={p.window} letterSpacing="1">
            FARSIDE · MAC-STUDIO · 38 MS
          </text>
        </g>
        {/* desktop icons */}
        {[0, 1, 2].map((i) => (
          <IsoBox key={i} x={TX + 0.75} y={TY + 1.3 + i * 0.85} z={TZ} w={0.5} d={0.5} h={0.06} color={i === 0 ? p.cursor : p.window} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
        ))}
        {/* main window, the one being dragged */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;${S([0.6, 0, 0])[0]} ${S([0.6, 0, 0])[1]};0 0`} keyTimes="0;0.5;1" dur="4s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
          <IsoBox x={TX + 1.7} y={TY + 1.1} z={TZ} w={3.4} d={2.6} h={0.08} color={p.window} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
          <polygon points={flat(TX + 1.7, TY + 1.1, 3.4, 0.4, TZ + 0.085)} fill={p.accent} />
          {[0, 1, 2, 3].map((r) => (
            <polyline key={r} points={poly([[TX + 2.0, TY + 1.9 + r * 0.42, TZ + 0.09], [TX + 2.0 + [2.6, 1.8, 2.2, 1.2][r], TY + 1.9 + r * 0.42, TZ + 0.09]])} stroke={shade(p.screen, 0.1)} strokeWidth="3.5" strokeLinecap="round" />
          ))}
          {/* the block cursor at the end of the last line */}
          <polygon points={flat(TX + 3.35, TY + 3.0, 0.22, 0.28, TZ + 0.095)} fill={p.cursor}>
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" calcMode="discrete" dur="1s" repeatCount="indefinite" />
          </polygon>
        </g>
        {/* dock */}
        <polygon points={flat(TX + 1.6, TY + TDP - 1.05, 4.2, 0.5, TZ + 0.01)} fill={p.window} opacity="0.2" />
        {[0, 1, 2, 3, 4].map((i) => (
          <IsoBox key={i} x={TX + 1.85 + i * 0.78} y={TY + TDP - 0.98} z={TZ} w={0.36} d={0.36} h={0.12} color={[p.accent, p.cursor, p.window, p.device, p.accent][i]} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
        ))}
        {/* the pop-up window (the moment) */}
        <g transform={`translate(${popX} ${popY})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values={popVals} keyTimes={popKT} dur={`${LOOP}s`} repeatCount="indefinite" />
            <g transform={`translate(${-popX} ${-popY})`}>
              <IsoBox x={9.6} y={5.6} z={TZ} w={2.2} d={2.0} h={0.1} color={p.window} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
              <polygon points={flat(9.6, 5.6, 2.2, 0.36, TZ + 0.105)} fill={p.cursor} />
              <polygon points={flat(9.95, 6.35, 1.5, 0.9, TZ + 0.106)} fill={p.accent} opacity="0.85" />
            </g>
          </g>
        </g>
        {/* tap ripple at the moment */}
        <g transform={`translate(${tapX} ${tapY}) scale(1 0.5)`}>
          <circle r="10" fill="none" stroke={p.cursor} strokeWidth="4" opacity="0">
            <animate attributeName="r" values="10;10;90;90" keyTimes="0;0.49;0.6;1" dur={`${LOOP}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.49;0.5;0.6;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          </circle>
        </g>
        {/* screen flash at the moment */}
        <polygon points={flat(TX + 0.45, TY + 0.45, TWD - 0.9, TDP - 0.9, TZ + 0.2)} fill={p.window} opacity="0">
          <animate attributeName="opacity" values="0;0;0.3;0;0" keyTimes="0;0.49;0.5;0.56;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>
        {/* scanlines on the glass */}
        <polygon points={flat(TX + 0.45, TY + 0.45, TWD - 0.9, TDP - 0.9, TZ + 0.21)} fill="url(#dg-scan)" opacity="0.6" />
        {/* rolling bright band */}
        <polygon points={flat(TX + 0.45, TY + 0.45, 0.5, TDP - 0.9, TZ + 0.22)} fill={p.window} opacity="0.08">
          <animateTransform attributeName="transform" type="translate" values={`0 0;${S([TWD - 1.4, 0, 0])[0]} ${S([TWD - 1.4, 0, 0])[1]}`} dur="2s" repeatCount="indefinite" />
        </polygon>

        {/* pointer on the glass, gliding to the pop-up spot and back */}
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${tapX - S([8.6, 7.4, TZ])[0]} ${tapY - S([8.6, 7.4, TZ])[1]};${tapX - S([8.6, 7.4, TZ])[0]} ${tapY - S([8.6, 7.4, TZ])[1]};0 0`} keyTimes="0;0.25;0.48;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.45 0 0.55 1;0 0 1 1;0.45 0 0.55 1" />
          <g transform={topPlane([8.6, 7.4, TZ + 0.25], 2.2)}>
            <path d="M0 0 L0 16 L4 12.5 L7 18.5 L9.6 17.4 L6.8 11.6 L12 11.4 Z" fill="#FFF7F2" stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
          </g>
        </g>

        {/* streamed frames flying from the CRT into the tablet */}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity="0">
            <animateMotion dur="2s" begin={`-${(i * 2) / 3}s`} repeatCount="indefinite" path={stream} />
            <animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.15;0.8;1" dur="2s" begin={`-${(i * 2) / 3}s`} repeatCount="indefinite" />
            <rect x="-9" y="-6" width="18" height="12" fill={p.window} stroke={p.accent} strokeWidth="2" filter="url(#dg-glow)" />
          </g>
        ))}

        {/* tiny people on the glass */}
        <Person at={[TX + 5.3, TY + 2.4, TZ]} shirt={p.accent} skin="#E8B08E" pose="drag" delay={0} />
        <Person at={[TX + 1.4, TY + 4.0, TZ]} shirt={p.cursor} skin="#9C6644" pose="type" delay={0.3} />
        {/* floating keyboard the second person types on */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="2s" repeatCount="indefinite" />
          <IsoBox x={TX + 1.9} y={TY + 3.55} z={TZ + 0.55} w={1.4} d={0.6} h={0.06} color={p.window} u={U} ink={{ stroke: INK, strokeWidth: 0.8 }} />
        </g>

        {/* ── Mug with steam, front left ── */}
        <IsoCylinder x={4.0} y={9.3} r={0.5} h={1.1} color={p.accent} u={U} ink={ink} />
        <ellipse cx={mugX} cy={mugY} rx={0.5 * U * 1.0} ry={0.5 * U * 0.55} fill="#2A0E08" />
        <path d={`M${mugX + 24},${mugY + 10} q16,4 12,20 q-4,10 -14,8`} stroke={shade(p.accent, -0.2)} strokeWidth="5" fill="none" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${mugX - 8 + k * 8},${mugY - 6} q-8,-14 0,-26 q8,-12 0,-24`} stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0">
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -26" dur="2s" begin={`-${(k * 2) / 3}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.45;0" dur="2s" begin={`-${(k * 2) / 3}s`} repeatCount="indefinite" />
          </path>
        ))}
        {/* sticky note on the desk with the pairing code */}
        <g transform={topPlane([0.9, 6.4, 0.01], 1.1)}>
          <rect x="0" y="0" width="64" height="58" fill={p.cursor} transform="rotate(-8)" />
          <text x="8" y="26" transform="rotate(-8)" fontFamily="'VT323', monospace" fontSize="18" fill="#3A1A08">
            CODE
          </text>
          <text x="8" y="46" transform="rotate(-8)" fontFamily="'VT323', monospace" fontSize="20" fill="#3A1A08">
            4F29
          </text>
        </g>
      </g>
    </svg>
  );
}
