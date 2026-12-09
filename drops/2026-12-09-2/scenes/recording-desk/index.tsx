import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Recording Desk',
  description:
    'Landing-page hero for Eyeline: an isometric creator desk in a room corner. The laptop notch has dropped into a teleprompter with the script rolling under a red tally light, a boom mic sends out sound rings, a ring light breathes, coffee steams, and on each loop the ring light flashes and a "Take 3 saved" toast pops.',
  tags: ['hero', 'isometric', 'desk', 'creator', 'teleprompter', 'animated svg', 'eyeline'],
};

// Every SMIL duration divides this loop (4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 4 };

export const schema = z.object({
  toast: text('Toast').default('Take 3 saved'),
  wall: color('Wall').default('#F5F5F0'),
  floor: color('Floor').default('#E6E6E1'),
  desk: color('Desk').default('#D9D2C3'),
  laptop: color('Laptop').default('#C9C9C4'),
  screen: color('Screen').default('#F5F5F0'),
  accent: color('Tally red').default('#E3000F'),
  ink: color('Ink / notch').default('#0A0A0A'),
  sky: color('Window sky').default('#BFDDF0'),
  light: color('Ring light').default('#FFF4DC'),
  plant: color('Plant').default('#4F7A4A'),
  night: toggle('Night (stars, lamp glow)').default(false),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { night: true, wall: '#2A2D3A', floor: '#1F2230', desk: '#5A4A3C', laptop: '#8A8D96', sky: '#101633', light: '#FFE1A8', toast: 'Take 7 saved' },
  dusk: { wall: '#F4E1D2', floor: '#E5C9B4', desk: '#B98B6B', sky: '#F7A072', light: '#FFE6C7', accent: '#D9381E' },
  frost: { wall: '#E9EEF1', floor: '#D3DDE3', desk: '#B9C7CF', laptop: '#A7B4BC', accent: '#E4572E', ink: '#17242E', sky: '#D6EAF5', plant: '#2F6F5F' },
  'ink-gold': { night: true, wall: '#1C1C20', floor: '#0D0D0F', desk: '#3A3128', laptop: '#6E6A62', screen: '#F3EDE2', accent: '#C9A45C', sky: '#0B0B14', light: '#E8D9B5', plant: '#5C6B4A' },
};

type P = z.infer<typeof schema>;

const U = 50;
const OX = 410;
const OY = 425;
const C30 = Math.cos(Math.PI / 6);
const LOOP = scene.loop;
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
/** Transform for drawing flat 2D content on a plane y = const (faces +y), origin at world point o. */
const leftPlane = (o: P3) => {
  const [x, y] = S(o);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${C30} 0.5 0 1 0 0)`;
};
/** Same for a plane x = const (faces +x); local x runs along +y. */
const rightPlane = (o: P3) => {
  const [x, y] = S(o);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${-C30} 0.5 0 1 0 0)`;
};

function Ink({ p }: { p: P }) {
  return { stroke: shade(p.night ? p.wall : p.ink, p.night ? -0.6 : 0.15), strokeWidth: 1.2 };
}

export default function RecordingDesk(p: P) {
  const INK = Ink({ p });
  const flashT = '0;0.54;0.555;0.62;0.8;1';

  // Laptop screen (plane y = 1.4), local px: width 4.5U, height 3.1U
  const SW = 4.5 * U;
  const SH = 3.1 * U;
  const pw = SW * 0.5;
  const ph = SH * 0.36;

  // Mic capsule position
  const [mx, my] = S([9.7, 2.5, 6.6]);
  const [clx, cly] = S([11.4, 0.4, 3.35]);
  const [ptx, pty] = S([11.4, 0.4, 8.2]);
  const [rlx, rly] = S([2.2, 0.6, 7.7]); // ring light centre
  const [tx, ty] = S([6.25, 1.4, 7.4]); // toast anchor

  const stars: ReactNode[] = p.night
    ? Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={10 + rand(i * 3.3) * 100} cy={8 + rand(i * 5.1) * 120} r={0.8 + rand(i) * 1.2} fill="#FFFFFF">
          <animate attributeName="opacity" values="0.3;1;0.3" dur={`${[1, 2, 4][i % 3]}s`} begin={`-${(rand(i * 7.7) * 2).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))
    : [];

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <radialGradient id="rd-ring">
          <stop offset="0" stopColor={p.light} stopOpacity="0.9" />
          <stop offset="0.4" stopColor={p.light} stopOpacity="0.35" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rd-tally">
          <stop offset="0" stopColor={p.accent} stopOpacity="0.7" />
          <stop offset="1" stopColor={p.accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.sky, -0.12)} />
          <stop offset="1" stopColor={shade(p.sky, 0.25)} />
        </linearGradient>
        <filter id="rd-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="rd-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="rd-notch" clipPathUnits="userSpaceOnUse">
          <rect x={SW / 2 - pw / 2 + 4} y={14} width={pw - 8} height={ph - 18} />
        </clipPath>
        <clipPath id="rd-window" clipPathUnits="userSpaceOnUse">
          <rect x={0} y={0} width={3.4 * U} height={4 * U} />
        </clipPath>
      </defs>

      <rect width="1200" height="900" fill={shade(p.wall, -0.04)} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Room: two walls and a floor ── */}
        <polygon points={poly([[-1, -1, 0], [16, -1, 0], [16, -1, 14], [-1, -1, 14]])} fill={p.wall} />
        <polygon points={poly([[-1, -1, 0], [-1, 11, 0], [-1, 11, 14], [-1, -1, 14]])} fill={shade(p.wall, -0.07)} />
        <polygon points={poly([[-1, -1, 0], [16, -1, 0], [16, 11, 0], [-1, 11, 0]])} fill={p.floor} />
        {/* skirting */}
        <polygon points={poly([[-1, -1, 0], [16, -1, 0], [16, -1, 0.35], [-1, -1, 0.35]])} fill={shade(p.wall, -0.12)} />
        <polygon points={poly([[-1, -1, 0], [-1, 11, 0], [-1, 11, 0.35], [-1, -1, 0.35]])} fill={shade(p.wall, -0.18)} />
        {/* floorboards */}
        <g stroke={shade(p.floor, -0.1)} strokeWidth="1">
          {Array.from({ length: 11 }, (_, i) => (
            <polyline key={i} points={poly([[-1, i, 0], [16, i, 0]])} fill="none" />
          ))}
        </g>

        {/* ── Window on the left wall (plane x = -1) ── */}
        <g transform={rightPlane([-1, 1.2, 9.6])}>
          <rect x={-6} y={-6} width={3.4 * U + 12} height={4 * U + 12} rx="4" fill={shade(p.wall, 0.3)} stroke={INK.stroke} strokeWidth="1.2" />
          <g clipPath="url(#rd-window)">
            <rect width={3.4 * U} height={4 * U} fill="url(#rd-sky)" />
            {stars}
            {p.night ? (
              <circle cx={3.4 * U * 0.7} cy={4 * U * 0.28} r="13" fill="#FFF3D6" />
            ) : (
              <g fill="#FFFFFF" opacity="0.9">
                <animateTransform attributeName="transform" type="translate" values={`-80 0;${3.4 * U + 20} 0`} dur={`${LOOP}s`} repeatCount="indefinite" />
                <ellipse cx="20" cy="40" rx="26" ry="10" />
                <ellipse cx="34" cy="34" rx="16" ry="12" />
              </g>
            )}
          </g>
          <line x1={1.7 * U} y1={0} x2={1.7 * U} y2={4 * U} stroke={shade(p.wall, 0.3)} strokeWidth="5" />
          <line x1={0} y1={2 * U} x2={3.4 * U} y2={2 * U} stroke={shade(p.wall, 0.3)} strokeWidth="5" />
          <rect x={-10} y={4 * U + 4} width={3.4 * U + 20} height={8} fill={shade(p.wall, 0.15)} stroke={INK.stroke} strokeWidth="1" />
        </g>
        {/* light spill from the window onto the floor */}
        <polygon points={poly([[-0.9, 1.2, 0.01], [-0.9, 4.6, 0.01], [3.2, 6.2, 0.01], [3.2, 2.8, 0.01]])} fill={p.night ? p.sky : '#FFFFFF'} opacity={p.night ? 0.18 : 0.45} filter="url(#rd-blur)" />

        {/* ── Back wall: Swiss poster + sticky notes (plane y = -1) ── */}
        <g transform={leftPlane([10.6, -1, 10.6])}>
          <rect x={0} y={0} width={3.4 * U} height={4.4 * U} fill={shade(p.wall, 0.25)} stroke={p.ink} strokeWidth="5" />
          <circle cx={1.7 * U} cy={1.6 * U} r={1.05 * U} fill={p.accent} />
          <rect x={0.35 * U} y={3.1 * U} width={2.7 * U} height={5} fill={p.ink} />
          <rect x={0.35 * U} y={3.45 * U} width={1.6 * U} height={5} fill={p.ink} />
          <rect x={0.35 * U} y={3.8 * U} width={2.1 * U} height={4} fill={shade(p.ink, 0.5)} />
        </g>
        {[
          { x: 4.6, z: 9.6, c: '#FFE45C', t: 'look up!', r: -4 },
          { x: 6.4, z: 10, c: shade(p.accent, 0.55), t: 'smile :)', r: 3 },
          { x: 8.2, z: 9.4, c: shade(p.wall, 0.6), t: 'take 3', r: -2 },
        ].map((n, i) => (
          <g key={i} transform={leftPlane([n.x, -1, n.z])}>
            <g transform={`rotate(${n.r} ${0.75 * U} ${0.75 * U})`}>
              <rect x={2} y={4} width={1.5 * U} height={1.5 * U} fill="#000" opacity="0.08" />
              <rect width={1.5 * U} height={1.5 * U} fill={n.c} stroke={INK.stroke} strokeWidth="0.8" />
              <text x={0.75 * U} y={0.85 * U} textAnchor="middle" fontFamily="'Caveat', cursive" fontWeight="700" fontSize="21" fill={p.ink}>
                {n.t}
              </text>
              <circle cx={0.75 * U} cy={6} r="3" fill={p.accent} />
            </g>
          </g>
        ))}

        {/* rug */}
        <polygon points={poly([[2, 4.6, 0.02], [12, 4.6, 0.02], [12, 9.8, 0.02], [2, 9.8, 0.02]])} fill={shade(p.floor, -0.08)} stroke={shade(p.floor, -0.2)} strokeWidth="1" />
        <polyline points={poly([[2.4, 5, 0.03], [11.6, 5, 0.03], [11.6, 9.4, 0.03], [2.4, 9.4, 0.03], [2.4, 5, 0.03]])} fill="none" stroke={p.accent} strokeWidth="2" opacity="0.7" />

        {/* desk shadow */}
        <polygon points={poly([[1, 0, 0.02], [13, 0, 0.02], [13.6, 6.2, 0.02], [1.6, 6.2, 0.02]])} fill="#000" opacity="0.12" filter="url(#rd-blur)" />

        {/* ── Ring light (on a stand behind the desk, left) ── */}
        <IsoCylinder x={2.2} y={0.6} z={0} r={0.08} h={7.1} color={shade(p.ink, 0.3)} u={U} ink={INK} />
        <circle cx={rlx} cy={rly} r={150} fill="url(#rd-ring)">
          <animate attributeName="opacity" values="0.55;0.8;0.55" dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
          <animate attributeName="r" values="150;150;220;160;150" keyTimes="0;0.55;0.58;0.75;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </circle>
        <g transform={leftPlane([2.2, 0.6, 7.7])}>
          <circle r={1.25 * U} fill="none" stroke={shade(p.ink, 0.25)} strokeWidth="14" />
          <circle r={1.25 * U} fill="none" stroke={p.light} strokeWidth="9" filter="url(#rd-glow)">
            <animate attributeName="stroke-opacity" values="0.75;1;0.75" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle r={0.18 * U} fill={shade(p.ink, 0.25)} />
        </g>

        {/* ── Mic boom pole (behind desk, right) ── */}
        <line x1={clx} y1={cly} x2={ptx} y2={pty} stroke={shade(p.ink, 0.25)} strokeWidth="6" strokeLinecap="round" />

        {/* ── Desk ── */}
        {[[1.2, 0.2], [12.4, 0.2], [1.2, 4.6], [12.4, 4.6]].map(([x, y], i) => (
          <IsoBox key={i} x={x} y={y} z={0} w={0.4} d={0.4} h={3} color={shade(p.desk, -0.15)} u={U} ink={INK} />
        ))}
        <IsoBox x={1} y={0} z={3} w={12} d={5.2} h={0.35} color={p.desk} u={U} ink={INK} />
        <IsoBox x={11} y={0.1} z={3.35} w={0.8} d={0.6} h={0.3} color={shade(p.ink, 0.25)} u={U} ink={INK} />

        {/* ── Laptop ── */}
        <polygon points={poly([[4, 1.4, 3.36], [8.7, 1.4, 3.36], [9.2, 4.6, 3.36], [4.5, 4.6, 3.36]])} fill="#000" opacity="0.18" filter="url(#rd-blur)" />
        <IsoBox x={4} y={1.4} z={3.35} w={4.5} d={2.9} h={0.15} color={p.laptop} u={U} ink={INK} />
        <polygon points={poly([[4.4, 1.7, 3.51], [8.1, 1.7, 3.51], [8.1, 3.1, 3.51], [4.4, 3.1, 3.51]])} fill={shade(p.laptop, -0.3)} />
        <polygon points={poly([[5.6, 3.3, 3.51], [6.9, 3.3, 3.51], [6.9, 4.05, 3.51], [5.6, 4.05, 3.51]])} fill={shade(p.laptop, 0.15)} stroke={shade(p.laptop, -0.2)} strokeWidth="0.8" />
        <IsoBox x={4} y={1.25} z={3.5} w={4.5} d={0.15} h={3.1} color={p.laptop} u={U} ink={INK} />
        <g transform={leftPlane([4, 1.4, 6.6])}>
          {/* bezel + screen */}
          <rect x={3} y={3} width={SW - 6} height={SH - 6} rx="5" fill={p.night ? '#000' : p.ink} />
          <rect x={9} y={9} width={SW - 18} height={SH - 18} rx="2" fill={p.screen} />
          {/* video tile: you, on camera */}
          <rect x={SW * 0.18} y={SH * 0.5} width={SW * 0.64} height={SH * 0.4} rx="4" fill={shade(p.screen, -0.12)} />
          <circle cx={SW * 0.5} cy={SH * 0.62} r={SH * 0.08} fill={shade(p.screen, -0.4)} />
          <path d={`M${SW * 0.5 - SH * 0.16},${SH * 0.9} A${SH * 0.16},${SH * 0.14} 0 0 1 ${SW * 0.5 + SH * 0.16},${SH * 0.9} Z`} fill={shade(p.screen, -0.4)} />
          <circle cx={SW * 0.23} cy={SH * 0.56} r="3" fill={p.accent}>
            <animate attributeName="opacity" values="1;0.15;1" dur="1s" repeatCount="indefinite" />
          </circle>
          {/* the eyeline */}
          <rect x={9} y={ph + 10} width={SW - 18} height="2.4" fill={p.accent} />
          {/* notch prompter */}
          <rect x={SW / 2 - pw / 2} y={3} width={pw} height={ph} rx="7" fill="#0A0A0A" />
          <circle cx={SW / 2 - 6} cy={10} r="2.6" fill="#2A3A52" />
          <circle cx={SW / 2 + 6} cy={10} r="2.6" fill={p.accent} filter="url(#rd-glow)">
            <animate attributeName="opacity" values="1;1;0.3;1" keyTimes="0;0.6;0.8;1" dur="1s" repeatCount="indefinite" />
          </circle>
          <g clipPath="url(#rd-notch)">
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -16" dur="1s" repeatCount="indefinite" />
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={SW / 2 - pw / 2 + 10} y={18 + i * 8} width={pw * [0.7, 0.55, 0.78, 0.6, 0.7][i]} height="3.4" rx="1.7" fill={i === 1 ? '#F5F5F0' : '#77777A'} />
              ))}
            </g>
          </g>
        </g>

        {/* ── Notebook + pen (front left) ── */}
        <IsoBox x={1.8} y={2.8} z={3.35} w={1.9} d={1.7} h={0.12} color={shade(p.wall, 0.4)} u={U} ink={INK} />
        <g stroke={shade(p.ink, 0.6)} strokeWidth="1">
          {[0, 1, 2, 3].map((i) => (
            <polyline key={i} points={poly([[2.1, 3.1 + i * 0.32, 3.48], [3.4, 3.1 + i * 0.32, 3.48]])} fill="none" />
          ))}
        </g>
        <polyline points={poly([[2.1, 3.42, 3.49], [3.3, 3.42, 3.49]])} stroke={p.accent} strokeWidth="2.4" fill="none" />
        <polyline points={poly([[2.4, 4.8, 3.42], [3.9, 4.1, 3.42]])} stroke={p.ink} strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* ── Mug with steam (front right) ── */}
        <IsoCylinder x={10.4} y={3.6} z={3.35} r={0.42} h={0.95} color={p.accent} u={U} ink={INK} />
        {(() => {
          const [sx0, sy0] = S([10.4, 3.6, 4.4]);
          return [0, 1, 2].map((k) => (
            <path key={k} d={`M${sx0 - 6 + k * 6},${sy0} q-6,-12 0,-24 q6,-12 0,-24`} fill="none" stroke={p.night ? '#FFFFFF' : shade(p.ink, 0.6)} strokeWidth="2.4" strokeLinecap="round" opacity="0">
              <animate attributeName="opacity" values="0;0.55;0" dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 6;0 -14" dur="2s" begin={`-${(k * 0.66).toFixed(2)}s`} repeatCount="indefinite" />
            </path>
          ));
        })()}

        {/* ── Boom arm + mic capsule + sound rings ── */}
        <polyline points={`${ptx},${pty} ${mx + 30},${my - 34} ${mx},${my}`} stroke={shade(p.ink, 0.25)} strokeWidth="5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <g transform={`translate(${mx} ${my}) rotate(28) scale(1.3)`}>
          <rect x={-13} y={-34} width={26} height={60} rx="13" fill={shade(p.ink, 0.15)} stroke={INK.stroke} strokeWidth="1.2" />
          {[-18, -8, 2].map((y) => (
            <line key={y} x1={-10} y1={y} x2={10} y2={y} stroke={shade(p.ink, 0.45)} strokeWidth="1.6" />
          ))}
          <rect x={-13} y={10} width={26} height={5} fill={p.accent} />
        </g>
        {[0, 1].map((k) => (
          <circle key={k} cx={mx - 16} cy={my + 22} r="10" fill="none" stroke={p.accent} strokeWidth="2">
            <animate attributeName="r" values="10;46" dur="1s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.7;0" dur="1s" begin={`-${k * 0.5}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* ── Plant on the floor (front left), swaying ── */}
        <IsoCylinder x={-0.1} y={7.4} z={0} r={0.7} h={1.4} color={shade(p.desk, -0.05)} u={U} ink={INK} />
        {(() => {
          const [bx, by] = S([-0.1, 7.4, 1.4]);
          return (
            <g transform={`translate(${bx} ${by})`}>
              <animateTransform attributeName="transform" type="rotate" values="-3;3;-3" dur={`${LOOP}s`} repeatCount="indefinite" additive="sum" {...spline} />
              {[-50, -25, 0, 22, 48].map((a, i) => (
                <ellipse key={a} cx="0" cy={-34 - (i % 2) * 10} rx="11" ry="34" transform={`rotate(${a})`} fill={shade(p.plant, i % 2 ? 0.1 : -0.08)} stroke={INK.stroke} strokeWidth="1" />
              ))}
            </g>
          );
        })()}

        {/* ── Moment: ring-light flash + "Take saved" toast ── */}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={flashT} dur={`${LOOP}s`} repeatCount="indefinite" />
          <g transform={`translate(${tx} ${ty})`}>
            <g>
              <animateTransform attributeName="transform" type="scale" values="0.8;0.8;1.5;1.4;1.4;1.4" keyTimes={flashT} dur={`${LOOP}s`} repeatCount="indefinite" />
              <rect x={-92} y={-22} width={184} height={44} rx="22" fill={p.night ? '#F5F5F0' : '#0A0A0A'} />
              <circle cx={-66} cy={0} r="12" fill={p.accent} />
              <path d="M-72,0 l4,5 l9,-10" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={-46} y={6} fontFamily="'Fredoka','Outfit',system-ui,sans-serif" fontWeight="600" fontSize="18" fill={p.night ? '#0A0A0A' : '#F5F5F0'}>
                {p.toast}
              </text>
            </g>
          </g>
        </g>
      </g>

      {/* night: lamp-lit room (darken the corners), flash on top */}
      {p.night && <rect width="1200" height="900" fill="#05060f" opacity="0.18" />}
      <rect width="1200" height="900" fill={p.light} opacity="0">
        <animate attributeName="opacity" values="0;0;0.28;0.04;0;0" keyTimes={flashT} dur={`${LOOP}s`} repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
