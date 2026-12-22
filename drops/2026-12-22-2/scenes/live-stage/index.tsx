import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, Flicker, IsoBox, IsoCylinder, hexA, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Live Stage',
  description:
    'Landing-page hero for a webinar platform: an isometric studio diorama with an arched slide screen, a speaker at a podium, swaying spotlights, a camera with a tally light, a wall of attendee video tiles and reactions floating up. The ON AIR sign flashes and a burst of hearts pops once per loop.',
  tags: ['hero', 'isometric', 'webinar', 'live', 'stage', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  slideTitle: text('Slide title').default('Q1 PIPELINE'),
  sign: text('Sign').default('ON AIR'),
  bgTop: color('Backdrop top').default('#E9E3F5'),
  bgBottom: color('Backdrop bottom').default('#D6CCEC'),
  wall: color('Walls').default('#DCD3F0'),
  floor: color('Floor').default('#C3B6E6'),
  stage: color('Stage').default('#5E4AE3'),
  screen: color('Screen').default('#231942'),
  light: color('Spotlight').default('#F49CBB'),
  live: color('Live / tally').default('#2EC4B6'),
  ink: color('Outline').default('#231942'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { bgTop: '#120E2A', bgBottom: '#2A2156', wall: '#3A3070', floor: '#2A2358', stage: '#7B68FF', screen: '#0C0820', light: '#FF8FC0', live: '#2EF2C4', ink: '#0C0820' },
  gala: { bgTop: '#0D0D0F', bgBottom: '#221E19', wall: '#2B2722', floor: '#1C1A17', stage: '#C9A45C', screen: '#0D0D0F', light: '#F3E2B5', live: '#E3173E', ink: '#0A0908', slideTitle: 'ANNUAL SUMMIT' },
  sorbet: { bgTop: '#FFEDE1', bgBottom: '#FFD3C2', wall: '#FFE0D2', floor: '#F7C3B0', stage: '#FF4F6D', screen: '#3D0E2A', light: '#FFB627', live: '#7B2CBF', ink: '#3D0E2A', slideTitle: 'LAUNCH WEEK' },
  frost: { bgTop: '#E9EEF1', bgBottom: '#D3DDE3', wall: '#DCE5EA', floor: '#BCCBD4', stage: '#2F6F8F', screen: '#17242E', light: '#A7C4D4', live: '#E4572E', ink: '#17242E', slideTitle: 'WHAT SHIPPED' },
};

type P = z.infer<typeof schema>;

const U = 40;
const LOOP = scene.loop;
const OX = 600;
const OY = 372;
const WALL_H = 8.4;
const C30 = Math.cos(Math.PI / 6);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const MOMENT = 0.54; // fraction of the loop where the ON AIR flash + heart burst happen

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
/** Group transform for drawing flat on the back-right wall (plane y = const): local +x runs along world +x, local +y runs down. */
const onRightWall = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `matrix(${C30} 0.5 0 1 ${a} ${b})`;
};
/** Flat on the back-left wall (plane x = const): local +x runs along world −y (toward the back corner). */
const onLeftWall = (x: number, y: number, z: number) => {
  const [a, b] = S([x, y, z]);
  return `matrix(${C30} -0.5 0 1 ${a} ${b})`;
};

function Heart({ s, fill, ink }: { s: number; fill: string; ink: string }) {
  return <path d={`M0,${s * 0.9} C${-s * 1.4},${-s * 0.1} ${-s * 0.7},${-s * 1.2} 0,${-s * 0.35} C${s * 0.7},${-s * 1.2} ${s * 1.4},${-s * 0.1} 0,${s * 0.9} Z`} fill={fill} stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />;
}

/** Soft cast shadow on the floor, pushed toward +x+y (the key light is behind the camera, up-left). */
function Shadow({ x, y, w, d, k = 0.8 }: { x: number; y: number; w: number; d: number; k?: number }) {
  return <polygon points={poly([[x, y + d, 0.02], [x + w, y + d, 0.02], [x + w + k * 0.6, y + d + k, 0.02], [x + k * 0.6, y + d + k, 0.02]])} fill="#120A30" opacity="0.22" filter="url(#ls-blur)" />;
}

function Plant({ x, y, p, ink }: { x: number; y: number; p: P; ink: string }) {
  const [cx, cy] = S([x, y, 1.1]);
  return (
    <g>
      <Shadow x={x - 0.4} y={y - 0.4} w={0.8} d={0.8} />
      <IsoCylinder x={x} y={y} r={0.42} h={1.1} color={shade(p.wall, -0.15)} u={U} ink={{ stroke: ink }} />
      {[
        [-14, -34, 18],
        [12, -40, 20],
        [-2, -58, 17],
        [18, -18, 14],
        [-20, -14, 13],
      ].map(([dx, dy, r], i) => (
        <circle key={i} cx={cx + dx} cy={cy + dy} r={r} fill={shade('#4F8A6B', i % 2 ? -0.1 : 0.05)} stroke={ink} strokeWidth="1.1" />
      ))}
    </g>
  );
}

function Chair({ x, y, p, ink, person }: { x: number; y: number; p: P; ink: string; person?: string }) {
  const [hx, hy] = S([x + 0.45, y + 0.75, 2.05]);
  return (
    <g>
      <Shadow x={x} y={y} w={0.9} d={0.9} k={0.5} />
      <IsoBox x={x + 0.1} y={y + 0.1} w={0.7} d={0.7} h={0.8} color={shade(p.floor, -0.35)} u={U} ink={{ stroke: ink }} />
      <IsoBox x={x} y={y} z={0.8} w={0.9} d={0.9} h={0.15} color={p.stage} u={U} ink={{ stroke: ink }} />
      {person && (
        <g>
          <IsoCylinder x={x + 0.45} y={y + 0.5} z={0.95} r={0.3} h={0.9} color={person} u={U} ink={{ stroke: ink }} />
          <circle cx={hx} cy={hy - 4} r="11" fill="#E9B89A" stroke={ink} strokeWidth="1.2" />
          <path d={`M${hx - 11},${hy - 6} A11,11 0 0 1 ${hx + 11},${hy - 6} L${hx + 11},${hy - 9} A11,8 0 0 0 ${hx - 11},${hy - 9} Z`} fill="#3B2A24" />
        </g>
      )}
      <IsoBox x={x} y={y + 0.75} z={0.95} w={0.9} d={0.15} h={0.85} color={p.stage} u={U} ink={{ stroke: ink }} />
    </g>
  );
}

function Spotlight({ x, y, p, ink, aim, sway, begin }: { x: number; y: number; p: P; ink: string; aim: [number, number]; sway: number; begin: string }) {
  const [bx, by] = S([x, y, 0]);
  const [hx, hy] = S([x, y, 4.6]);
  // Cone from the lamp head to an ellipse around the aim point.
  const dx = aim[0] - hx;
  const dy = aim[1] - hy;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const spread = 72;
  return (
    <g>
      <g style={{ mixBlendMode: 'screen' }}>
        <animateTransform attributeName="transform" type="rotate" values={`${-sway} ${hx} ${hy};${sway} ${hx} ${hy};${-sway} ${hx} ${hy}`} dur="6s" begin={begin} repeatCount="indefinite" {...spline} />
        <polygon points={`${hx + nx * 8},${hy + ny * 8} ${hx - nx * 8},${hy - ny * 8} ${aim[0] - nx * spread},${aim[1] - ny * spread} ${aim[0] + nx * spread},${aim[1] + ny * spread}`} fill="url(#ls-beam)" opacity="0.6" filter="url(#ls-blur)" />
        <ellipse cx={aim[0]} cy={aim[1]} rx={spread * 1.15} ry={spread * 0.5} fill={p.light} opacity="0.35" filter="url(#ls-blur)" />
      </g>
      {/* tripod stand */}
      <ellipse cx={bx} cy={by} rx="26" ry="11" fill="#120A30" opacity="0.25" filter="url(#ls-blur)" />
      <path d={`M${bx - 20},${by + 6} L${hx},${hy + 40} L${bx + 20},${by + 6} M${hx},${hy + 40} L${bx},${by + 10}`} stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <line x1={hx} y1={hy + 40} x2={hx} y2={hy + 6} stroke={ink} strokeWidth="4" />
      {/* lamp can, angled at the stage */}
      <g transform={`translate(${hx} ${hy}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}>
        <rect x="-22" y="-15" width="40" height="30" rx="7" fill={shade(p.screen, 0.2)} stroke={ink} strokeWidth="1.4" />
        <rect x="14" y="-18" width="10" height="36" rx="3" fill={shade(p.screen, 0.35)} stroke={ink} strokeWidth="1.4" />
        <ellipse cx="24" cy="0" rx="5" ry="15" fill="#FFF7FB" filter="url(#ls-glow)" />
      </g>
    </g>
  );
}

export default function LiveStage(p: P) {
  const ink = hexA(p.ink, 0.7);
  const dark = parseInt(p.bgTop.slice(1, 3), 16) < 100;

  // Key points.
  const [podX, podY] = S([6.75, 3.6, 3.4]); // speaker's chest height
  const [headX, headY] = S([6.75, 2.55, 3.75]);
  const [camX, camY] = S([9.6, 8.2, 2.9]);

  // ON AIR flash + heart burst keyframes.
  const mT = `0;${MOMENT - 0.01};${MOMENT};${MOMENT + 0.04};${MOMENT + 0.06};${MOMENT + 0.18};1`;

  const hearts: ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32;
    const d = 110 + rand(i * 3.1) * 70;
    const tx = Math.cos(a) * d;
    const ty = Math.sin(a) * d;
    const col = [p.light, p.live, '#FFFFFF'][i % 3];
    hearts.push(
      <g key={i} opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${MOMENT};${MOMENT + 0.01};${MOMENT + 0.2};${MOMENT + 0.32};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values={`${headX} ${headY - 20};${headX} ${headY - 20};${headX + tx} ${headY - 20 + ty};${headX + tx * 1.1} ${headY - 40 + ty}`} keyTimes={`0;${MOMENT};${MOMENT + 0.16};1`} dur={`${LOOP}s`} repeatCount="indefinite" />
        <Heart s={9 + rand(i * 7.7) * 6} fill={col} ink={ink} />
      </g>,
    );
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ls-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bgTop} />
          <stop offset="1" stopColor={p.bgBottom} />
        </linearGradient>
        <linearGradient id="ls-beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor={p.light} stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="ls-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(p.screen, 0.12)} />
          <stop offset="1" stopColor={shade(p.stage, -0.35)} />
        </linearGradient>
        <radialGradient id="ls-halo">
          <stop offset="0" stopColor={p.light} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.light} stopOpacity="0" />
        </radialGradient>
        <filter id="ls-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="ls-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="ls-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill={p.ink} opacity={dark ? 0.25 : 0.12} />
        </pattern>
      </defs>

      {/* ── Backdrop ── */}
      <rect width="1200" height="900" fill="url(#ls-bg)" />
      <rect width="1200" height="900" fill="url(#ls-dots)">
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -22" dur="6s" repeatCount="indefinite" />
      </rect>
      <circle cx="600" cy="420" r="560" fill="url(#ls-halo)">
        <animate attributeName="r" values="540;590;540" dur="6s" repeatCount="indefinite" {...spline} />
      </circle>
      {/* floating Q&A bubble */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -10;0 0" dur="3s" repeatCount="indefinite" {...spline} />
        <g transform="translate(1010 150)">
          <rect x="-62" y="-34" width="124" height="68" rx="34" fill={dark ? shade(p.screen, 0.2) : '#FBF8FF'} stroke={p.ink} strokeWidth="2.5" />
          <path d="M-30,30 L-44,54 L-10,33 Z" fill={dark ? shade(p.screen, 0.2) : '#FBF8FF'} stroke={p.ink} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="-28" y="30" width="22" height="6" fill={dark ? shade(p.screen, 0.2) : '#FBF8FF'} />
          {[-26, 0, 26].map((dx, i) => (
            <circle key={dx} cx={dx} cy="0" r="7" fill={p.stage}>
              <animate attributeName="cy" values="0;-7;0;0" keyTimes="0;0.2;0.4;1" dur="1.5s" begin={`${i * 0.15}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      </g>
      {/* hand-raise chip on the left */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 8;0 0" dur="3s" repeatCount="indefinite" {...spline} />
        <g transform="translate(150 190)">
          <rect x="-70" y="-26" width="140" height="52" rx="26" fill={dark ? shade(p.screen, 0.2) : '#FBF8FF'} stroke={p.ink} strokeWidth="2.5" />
          <circle cx="-42" cy="0" r="15" fill={p.light} stroke={p.ink} strokeWidth="2" />
          <text x="-42" y="6" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="16" fill={p.ink}>
            ?
          </text>
          <text x="-18" y="6" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="15" fill={dark ? '#FBF8FF' : p.ink} letterSpacing="1">
            +12 Q's
          </text>
        </g>
      </g>

      <g transform={`translate(${OX} ${OY})`}>
        {/* floor shadow under the diorama */}
        <polygon points={poly([[0.5, 11.5, -1.2], [12.8, 11.5, -1.2], [12.8, 0.5, -1.2]])} fill="#120A30" opacity="0.18" filter="url(#ls-blur)" />

        {/* ── Room shell: slab + two walls ── */}
        <IsoBox x={0} y={0} z={-0.7} w={12} d={11} h={0.7} color={shade(p.floor, -0.2)} u={U} top={false} ink={{ stroke: ink }} />
        <Face u={U} ink={{ stroke: ink }} fill={p.floor} p={[[0, 0, 0], [12, 0, 0], [12, 11, 0], [0, 11, 0]]} />
        {/* floor boards */}
        <g stroke={shade(p.floor, -0.18)} strokeWidth="1">
          {Array.from({ length: 11 }, (_, i) => (
            <polyline key={i} points={poly([[0, i + 1, 0.01], [12, i + 1, 0.01]])} fill="none" />
          ))}
        </g>
        <Face u={U} ink={{ stroke: ink }} fill={shade(p.wall, -0.1)} p={[[0, 0, 0], [0, 11, 0], [0, 11, WALL_H], [0, 0, WALL_H]]} />
        <Face u={U} ink={{ stroke: ink }} fill={p.wall} p={[[0, 0, 0], [12, 0, 0], [12, 0, WALL_H], [0, 0, WALL_H]]} />
        {/* skirting + wall caps */}
        <Face u={U} ink={{ stroke: ink }} fill={shade(p.wall, -0.3)} p={[[0, 0, 0], [12, 0, 0], [12, 0, 0.3], [0, 0, 0.3]]} />
        <Face u={U} ink={{ stroke: ink }} fill={shade(p.wall, -0.35)} p={[[0, 0, 0], [0, 11, 0], [0, 11, 0.3], [0, 0, 0.3]]} />
        <Face u={U} ink={{ stroke: ink }} fill={shade(p.wall, 0.2)} p={[[-0.25, -0.25, WALL_H], [12, -0.25, WALL_H], [12, 0, WALL_H], [0, 0, WALL_H], [0, 11, WALL_H], [-0.25, 11, WALL_H]]} />

        {/* ── Back-right wall: arched slide screen, poster, ON AIR sign ── */}
        <g transform={onRightWall(3.2, 0, 7.8)}>
          {/* local units: px; screen arch 220 × 230 */}
          <path d="M-12,242 L-12,110 A122,122 0 0 1 232,110 L232,242 Z" fill={shade(p.wall, -0.2)} stroke={ink} strokeWidth="1.5" />
          <path d="M0,232 L0,110 A110,110 0 0 1 220,110 L220,232 Z" fill="url(#ls-screen)" stroke={ink} strokeWidth="2" />
          <text x="110" y="78" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="13" letterSpacing="3" fill="#FBF8FF" opacity="0.9">
            {p.slideTitle}
          </text>
          <circle cx="110" cy="56" r="4" fill={p.light} />
          {/* growing bar chart */}
          {[0, 1, 2, 3].map((i) => {
            const h0 = 18 + i * 10;
            const h1 = 38 + i * 26;
            const x = 34 + i * 40;
            return (
              <rect key={i} x={x} width="26" y={208 - h0} height={h0} rx="3" fill={i === 3 ? p.light : hexA('#FBF8FF', 0.75)}>
                <animate attributeName="height" values={`${h0};${h1};${h1};${h0}`} keyTimes="0;0.4;0.85;1" dur="6s" begin={`${-i * 0.15}s`} repeatCount="indefinite" calcMode="spline" keySplines="0.2 0.9 0.1 1;0 0 1 1;0.5 0 0.5 1" />
                <animate attributeName="y" values={`${208 - h0};${208 - h1};${208 - h1};${208 - h0}`} keyTimes="0;0.4;0.85;1" dur="6s" begin={`${-i * 0.15}s`} repeatCount="indefinite" calcMode="spline" keySplines="0.2 0.9 0.1 1;0 0 1 1;0.5 0 0.5 1" />
              </rect>
            );
          })}
          <line x1="24" y1="210" x2="196" y2="210" stroke="#FBF8FF" strokeWidth="2" opacity="0.6" />
          {/* screen flash at the moment */}
          <path d="M0,232 L0,110 A110,110 0 0 1 220,110 L220,232 Z" fill="#ffffff" opacity="0">
            <animate attributeName="opacity" values="0;0;0.5;0.1;0.3;0;0" keyTimes={mT} dur={`${LOOP}s`} repeatCount="indefinite" />
          </path>
        </g>
        {/* framed poster left of the screen */}
        <g transform={onRightWall(0.7, 0, 6.6)}>
          <rect x="0" y="0" width="70" height="104" fill={p.stage} stroke={ink} strokeWidth="1.5" />
          <path d="M14,92 L14,46 A21,21 0 0 1 56,46 L56,92 Z" fill={p.light} opacity="0.9" />
          <text x="35" y="22" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="9" letterSpacing="1.5" fill="#FBF8FF">
            SALA LIVE
          </text>
          <text x="35" y="80" textAnchor="middle" fontFamily={FONTS.gloock} fontSize="22" fill={p.ink}>
            07
          </text>
        </g>
        {/* ON AIR sign */}
        <g transform={onRightWall(9.4, 0, 7.4)}>
          <rect x="0" y="0" width="92" height="36" rx="6" fill={shade(p.screen, 0.1)} stroke={ink} strokeWidth="1.5" />
          <rect x="5" y="5" width="82" height="26" rx="4" fill={p.light} opacity="0.35">
            <animate attributeName="opacity" values="0.35;0.35;1;0.5;1;0.35;0.35" keyTimes={mT} dur={`${LOOP}s`} repeatCount="indefinite" />
          </rect>
          <text x="46" y="24" textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight="700" fontSize="15" letterSpacing="2.5" fill="#FBF8FF" filter="url(#ls-glow)">
            {p.sign}
            <Flicker dur={3} seed={5} low={0.75} />
          </text>
        </g>
        {/* wall clock */}
        <g transform={onRightWall(10.3, 0, 5.6)}>
          <circle cx="18" cy="18" r="18" fill="#FBF8FF" stroke={ink} strokeWidth="1.5" />
          <line x1="18" y1="18" x2="18" y2="7" stroke={p.ink} strokeWidth="2" strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" values="0 18 18;360 18 18" dur="6s" repeatCount="indefinite" />
          </line>
          <line x1="18" y1="18" x2="26" y2="18" stroke={p.ink} strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* ── Back-left wall: attendee video tiles ── */}
        <g transform={onLeftWall(0, 10, 7.4)}>
          <rect x="-10" y="-10" width="304" height="172" rx="8" fill={shade(p.screen, 0.05)} stroke={ink} strokeWidth="1.5" />
          {Array.from({ length: 6 }, (_, i) => {
            const c = i % 3;
            const r = Math.floor(i / 3);
            const x = c * 96;
            const y = r * 78;
            const tone = ['#E9B89A', '#B97F5E', '#F2CDB4', '#8C5A3C', '#E0A98A', '#C68E6E'][i];
            const shirt = [p.stage, p.light, p.live, shade(p.stage, 0.3), shade(p.light, -0.2), '#FBF8FF'][i];
            return (
              <g key={i}>
                <rect x={x} y={y} width="88" height="70" rx="6" fill={shade(p.screen, 0.25)} />
                <circle cx={x + 44} cy={y + 30} r="12" fill={tone} />
                <path d={`M${x + 22},${y + 70} Q${x + 22},${y + 46} ${x + 44},${y + 46} Q${x + 66},${y + 46} ${x + 66},${y + 70} Z`} fill={shirt} />
                {/* talking ring moves round the grid */}
                <rect x={x - 2} y={y - 2} width="92" height="74" rx="8" fill="none" stroke={p.live} strokeWidth="3" opacity="0">
                  <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.02;0.15;0.17;1" dur="6s" begin={`${i}s`} repeatCount="indefinite" />
                </rect>
                <circle cx={x + 78} cy={y + 10} r="3.5" fill={i % 2 ? p.live : p.light} />
              </g>
            );
          })}
        </g>
        {/* reactions floating up off the tile wall */}
        {Array.from({ length: 6 }, (_, i) => {
          const [rx, ry] = S([0.2, 9 - i * 1.1, 4.6 + (i % 2) * 1.2]);
          const begin = `-${(rand(i * 4.4) * 3).toFixed(2)}s`;
          return (
            <g key={i} opacity="0">
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.7;1" dur="3s" begin={begin} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values={`${rx + 20} ${ry};${rx + 34} ${ry - 90}`} dur="3s" begin={begin} repeatCount="indefinite" />
              <Heart s={7} fill={i % 2 ? p.light : '#FBF8FF'} ink={ink} />
            </g>
          );
        })}

        <Plant x={1.0} y={1.0} p={p} ink={ink} />
        <Plant x={11.2} y={1.0} p={p} ink={ink} />

        {/* ── Stage ── */}
        <Shadow x={2.4} y={1.2} w={8.2} d={4.6} k={0.6} />
        <IsoBox x={2.4} y={1.2} w={8.2} d={4.6} h={0.7} color={p.stage} u={U} ink={{ stroke: ink }} />
        {/* stage edge LEDs chase */}
        {Array.from({ length: 16 }, (_, i) => {
          const [lx, ly] = S([2.7 + i * 0.5, 5.8, 0.35]);
          return (
            <circle key={i} cx={lx} cy={ly} r="2.6" fill="#FBF8FF">
              <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" begin={`-${(i * 0.0625).toFixed(4)}s`} repeatCount="indefinite" />
            </circle>
          );
        })}
        <IsoBox x={5.6} y={5.8} w={1.6} d={0.7} h={0.35} color={shade(p.stage, 0.15)} u={U} ink={{ stroke: ink }} />

        {/* stage monitor wedge */}
        <IsoBox x={4.4} y={4.4} z={0.7} w={0.8} d={0.6} h={0.45} color={shade(p.screen, 0.2)} u={U} ink={{ stroke: ink }} />

        {/* ── Speaker behind the podium ── */}
        <IsoCylinder x={6.75} y={2.55} z={0.7} r={0.42} h={2.55} color={shade(p.screen, 0.25)} u={U} ink={{ stroke: ink }} />
        <circle cx={headX} cy={headY - 12} r="16" fill="#B97F5E" stroke={ink} strokeWidth="1.3" />
        <path d={`M${headX - 15},${headY - 14} A15,15 0 0 1 ${headX + 15},${headY - 14} Q${headX + 18},${headY - 2} ${headX + 12},${headY + 2} L${headX + 12},${headY - 12} Q${headX},${headY - 22} ${headX - 12},${headY - 12} L${headX - 13},${headY + 2} Q${headX - 18},${headY - 2} ${headX - 15},${headY - 14} Z`} fill="#231942" />
        {/* gesturing arm */}
        <g>
          <animateTransform attributeName="transform" type="rotate" values={`0 ${headX + 12} ${headY + 22};-28 ${headX + 12} ${headY + 22};-6 ${headX + 12} ${headY + 22};-28 ${headX + 12} ${headY + 22};0 ${headX + 12} ${headY + 22}`} dur="3s" repeatCount="indefinite" />
          <path d={`M${headX + 12},${headY + 22} L${headX + 34},${headY + 34}`} stroke={shade(p.screen, 0.25)} strokeWidth="8" strokeLinecap="round" />
          <circle cx={headX + 36} cy={headY + 35} r="5" fill="#B97F5E" stroke={ink} strokeWidth="1" />
        </g>

        {/* podium with the Sala arch on its front */}
        <IsoBox x={6.2} y={3.2} z={0.7} w={1.1} d={0.9} h={1.9} color={shade(p.wall, 0.25)} u={U} ink={{ stroke: ink }} />
        <IsoBox x={6.1} y={3.1} z={2.6} w={1.3} d={1.1} h={0.12} color={shade(p.wall, 0.4)} u={U} ink={{ stroke: ink }} />
        <g transform={onRightWall(6.4, 4.1, 2.3)}>
          <path d="M0,50 L0,24 A15,15 0 0 1 30,24 L30,50 Z" fill={p.stage} stroke={ink} strokeWidth="1.2" />
          <circle cx="15" cy="30" r="3.5" fill={p.live}>
            <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
          </circle>
        </g>
        {/* mic on gooseneck */}
        {(() => {
          const [mx, my] = S([6.7, 3.4, 2.72]);
          return (
            <g>
              <path d={`M${mx},${my} Q${mx - 4},${my - 20} ${mx + 4},${my - 30}`} stroke={p.ink} strokeWidth="2.5" fill="none" />
              <rect x={mx} y={my - 38} width="8" height="12" rx="4" fill={p.ink} transform={`rotate(-30 ${mx + 4} ${my - 32})`} />
            </g>
          );
        })()}
        {/* heart burst: the moment */}
        {hearts}

        {/* ── Audience chairs ── */}
        <Chair x={2.8} y={8.4} p={p} ink={ink} person={p.light} />
        <Chair x={4.3} y={8.6} p={p} ink={ink} />
        <Chair x={5.8} y={8.4} p={p} ink={ink} person={p.live} />

        {/* ── Camera on tripod with tally light ── */}
        {(() => {
          const [bx, by] = S([9.6, 8.2, 0]);
          return (
            <g>
              <ellipse cx={bx} cy={by} rx="24" ry="10" fill="#120A30" opacity="0.25" filter="url(#ls-blur)" />
              <path d={`M${bx - 20},${by + 4} L${camX},${camY + 24} L${bx + 20},${by + 4} M${camX},${camY + 24} L${bx + 2},${by + 10}`} stroke={p.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
              <g transform={`translate(${camX} ${camY}) rotate(-24)`}>
                <rect x="-30" y="-18" width="52" height="34" rx="6" fill={shade(p.screen, 0.2)} stroke={ink} strokeWidth="1.4" />
                <rect x="-26" y="-30" width="22" height="12" rx="3" fill={shade(p.screen, 0.35)} stroke={ink} strokeWidth="1.2" />
                <rect x="-48" y="-12" width="20" height="22" rx="4" fill={shade(p.screen, 0.35)} stroke={ink} strokeWidth="1.2" />
                <ellipse cx="-48" cy="-1" rx="4" ry="11" fill={p.light} opacity="0.8" />
                <circle cx="12" cy="-24" r="4.5" fill="#FF3B5C" filter="url(#ls-glow)">
                  <animate attributeName="opacity" values="1;1;0.2;0.2;1" keyTimes="0;0.5;0.55;0.95;1" dur="1s" repeatCount="indefinite" />
                </circle>
              </g>
            </g>
          );
        })()}

        {/* ── Spotlights (front corners), aimed at the speaker ── */}
        <Spotlight x={1.0} y={6.8} p={p} ink={p.ink} aim={[podX, podY]} sway={3} begin="0s" />
        <Spotlight x={11.2} y={6.0} p={p} ink={p.ink} aim={[podX + 10, podY + 6]} sway={3} begin="-3s" />
      </g>

      {/* the moment: a soft flash over the whole stage */}
      <circle cx={OX + S([6.75, 3.6, 3])[0]} cy={OY + S([6.75, 3.6, 3])[1]} r="260" fill={p.light} opacity="0" filter="url(#ls-blur)" style={{ mixBlendMode: 'screen' }}>
        <animate attributeName="opacity" values="0;0;0.55;0.1;0.35;0;0" keyTimes={mT} dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
