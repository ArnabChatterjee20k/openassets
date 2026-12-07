import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Flicker, IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Words-to-Answer Machine',
  description:
    'Sumline landing-page hero: word tiles ("3 coffees", "× $4.50", "+ 18% tip") ride a conveyor into a jukebox-like answer machine on a light-up dance floor. Gears spin, VU bars bounce, a receipt prints and the neon answer sign buzzes on under a spinning mirror ball. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'machine', 'neon', 'animated svg'],
};

// Process machine: Sumline turns sentences into numbers, so words go in and an answer comes out.
// Every SMIL duration divides the 6 s loop (6, 3, 2, 1.5, 1, 0.5).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  word1: text('Tile 1').default('3 coffees'),
  word2: text('Tile 2').default('× $4.50'),
  word3: text('Tile 3').default('+ 18% tip'),
  answer: text('Neon answer').default('= $15.93'),
  wallTop: color('Wall top').default('#0B0014'),
  wallBottom: color('Wall bottom').default('#2A0547'),
  stage: color('Stage').default('#2B0A45'),
  body: color('Machine').default('#4A1580'),
  trim: color('Trim').default('#F1E4FF'),
  uv: color('UV light').default('#B026FF'),
  neon: color('Neon').default('#FF2E88'),
  pop: color('Sparks').default('#FFD600'),
  paper: color('Receipt & tiles').default('#FBEFFF'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { wallTop: '#2B1B2E', wallBottom: '#FF8E5E', stage: '#45293F', body: '#8C2F4C', uv: '#E5487A', neon: '#FFD27F', pop: '#FFE9D6', paper: '#FFF4EA' },
  daylight: { wallTop: '#BFE3FF', wallBottom: '#FDF3F8', stage: '#F7DDEB', body: '#8A7BFF', trim: '#FFFFFF', uv: '#FF7EB6', neon: '#FF2E88', pop: '#4FD1C5', paper: '#FFFFFF' },
  blueprint: { wallTop: '#0A2A66', wallBottom: '#134AA8', stage: '#0F3B8C', body: '#1E5FCC', trim: '#EAF2FF', uv: '#7FB2FF', neon: '#FFFFFF', pop: '#FFDD00', paper: '#EAF2FF' },
  lava: { wallTop: '#120604', wallBottom: '#3A140A', stage: '#2E120B', body: '#5A1E0C', trim: '#FFEDE0', uv: '#FF4D00', neon: '#FFB000', pop: '#FF2E63', paper: '#FFEDE0' },
};

type P = z.infer<typeof schema>;

const U = 58;
const K = U / 42; // detail scale: pixel-sized details were drawn at U = 42
const LOOP = scene.loop;
const OX = 500;
const OY = 205;
const C30 = Math.cos(Math.PI / 6);
const INK = { stroke: 'rgba(12,0,24,0.6)', strokeWidth: 1.2 };
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const spline = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;

/** Draw children in the plane of a left-facing wall (plane y = const). Local units are pixels; v grows downward. */
function LeftPlane({ x, y, z, children }: { x: number; y: number; z: number; children: ReactNode }) {
  const [sx, sy] = S([x, y, z]);
  return <g transform={`matrix(${C30} 0.5 0 1 ${sx} ${sy})`}>{children}</g>;
}
/** Plane x = const (right-facing wall); local u runs toward -y so text reads left to right. */
function RightPlane({ x, y, z, children }: { x: number; y: number; z: number; children: ReactNode }) {
  const [sx, sy] = S([x, y, z]);
  return <g transform={`matrix(${C30} -0.5 0 1 ${sx} ${sy})`}>{children}</g>;
}

function Gear({ r, teeth, fill, dur, reverse = false }: { r: number; teeth: number; fill: string; dur: number; reverse?: boolean }) {
  const d: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.8 : r;
    d.push(`${i ? 'L' : 'M'}${(Math.cos(a0) * rr).toFixed(1)},${(Math.sin(a0) * rr).toFixed(1)} L${(Math.cos(a1) * rr).toFixed(1)},${(Math.sin(a1) * rr).toFixed(1)}`);
  }
  return (
    <g>
      <animateTransform attributeName="transform" type="rotate" values={reverse ? '360;0' : '0;360'} dur={`${dur}s`} repeatCount="indefinite" />
      <path d={`${d.join(' ')} Z`} fill={fill} stroke="rgba(12,0,24,0.5)" strokeWidth={1} />
      <circle r={r * 0.35} fill={shade(fill, -0.35)} />
      <circle r={r * 0.12} fill={shade(fill, 0.4)} />
    </g>
  );
}

/** A word card standing on the belt, riding into the machine. */
function Tile({ word, offset, p }: { word: string; offset: number; p: P }) {
  const a = 0.4;
  const w = 1.68; // tiles are spaced 2 units apart; leave a visible gap
  const yP = 3.95;
  const z0 = 1.42;
  const h = 0.85;
  const [dx, dy] = [6 * C30 * U, 3 * U];
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;${dx.toFixed(1)} ${dy.toFixed(1)}`} dur={`${LOOP}s`} begin={`-${offset}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1" keyTimes="0;0.08;1" dur={`${LOOP}s`} begin={`-${offset}s`} repeatCount="indefinite" />
      {/* card thickness + face */}
      <polygon points={poly([[a + w, yP - 0.12, z0], [a + w, yP, z0], [a + w, yP, z0 + h], [a + w, yP - 0.12, z0 + h]])} fill={shade(p.paper, -0.3)} {...INK} />
      <polygon points={poly([[a, yP - 0.12, z0 + h], [a + w, yP - 0.12, z0 + h], [a + w, yP, z0 + h], [a, yP, z0 + h]])} fill={shade(p.paper, -0.05)} {...INK} />
      <polygon points={poly([[a, yP, z0], [a + w, yP, z0], [a + w, yP, z0 + h], [a, yP, z0 + h]])} fill={p.paper} {...INK} />
      <LeftPlane x={a} y={yP} z={z0 + h}>
        <text x={w * U * 0.5} y={h * U * 0.62} textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight={700} fontSize={12.5 * K} fill={shade(p.body, -0.4)}>
          {word}
        </text>
      </LeftPlane>
    </g>
  );
}

export default function AnswerMachine(p: P) {
  const dark = parseInt(p.wallTop.slice(1, 3), 16) < 120;
  // Machine footprint
  const M = { x: 6.2, y: 2, w: 3.8, d: 3.5, z: 0.5, h: 4.2 };
  const MX = M.x + M.w;
  const MY = M.y + M.d;
  const MZ = M.z + M.h;
  const moment = '0;0.68;0.69;0.7;0.71;0.72;1';

  // Dance floor tiles
  const tiles: ReactNode[] = [];
  const floorCols = [p.uv, p.neon, p.pop, p.uv, p.neon];
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 8; j++) {
      const r = rand(i * 17.3 + j * 5.1);
      const c = floorCols[Math.floor(r * floorCols.length)];
      const dur = r > 0.5 ? 1.5 : 3;
      tiles.push(
        <polygon key={`${i}-${j}`} points={poly([[i + 0.06, j + 0.06, 0.5], [i + 0.94, j + 0.06, 0.5], [i + 0.94, j + 0.94, 0.5], [i + 0.06, j + 0.94, 0.5]])} fill={c} opacity={0.15}>
          <animate attributeName="opacity" values={`0.08;${(0.35 + r * 0.4).toFixed(2)};0.08`} dur={`${dur}s`} begin={`-${(rand(i * 3 + j * 11) * dur).toFixed(2)}s`} repeatCount="indefinite" />
        </polygon>,
      );
    }
  }

  const [ballX, ballY] = [210, 118];

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="am-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.wallTop} />
          <stop offset="1" stopColor={p.wallBottom} />
        </linearGradient>
        <linearGradient id="am-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.uv} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.uv} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="am-beam2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.neon} stopOpacity="0.45" />
          <stop offset="1" stopColor={p.neon} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="am-halo">
          <stop offset="0" stopColor={p.neon} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.neon} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="am-ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.5" />
        </radialGradient>
        <filter id="am-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="am-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="am-ballclip">
          <circle cx={ballX} cy={ballY} r={52} />
        </clipPath>
      </defs>

      {/* club wall + faint ruled lines */}
      <rect width="1200" height="900" fill="url(#am-wall)" />
      {Array.from({ length: 22 }, (_, i) => (
        <line key={i} x1={0} x2={1200} y1={i * 42 + 20} y2={i * 42 + 20} stroke={p.trim} strokeOpacity={dark ? 0.04 : 0.12} />
      ))}

      {/* swinging spotlights from the ceiling */}
      {[
        { x: 360, g: 'am-beam', v: '-18;14;-18' },
        { x: 860, g: 'am-beam2', v: '16;-12;16' },
        { x: 620, g: 'am-beam', v: '8;-16;8' },
      ].map((b, i) => (
        <g key={i} style={{ mixBlendMode: 'screen' }} opacity={dark ? 1 : 0.5}>
          <polygon points={`${b.x - 6},-10 ${b.x + 6},-10 ${b.x + 150},820 ${b.x - 150},820`} fill={`url(#${b.g})`} filter="url(#am-blur)">
            <animateTransform attributeName="transform" type="rotate" values={b.v.split(';').map((a) => `${a} ${b.x} -10`).join(';')} dur={`${LOOP}s`} repeatCount="indefinite" {...spline} />
          </polygon>
        </g>
      ))}

      {/* mirror ball */}
      <line x1={ballX} y1={0} x2={ballX} y2={ballY - 52} stroke={p.trim} strokeOpacity={0.5} strokeWidth={2} />
      <circle cx={ballX} cy={ballY} r={90} fill="url(#am-halo)" opacity={0.5} />
      <circle cx={ballX} cy={ballY} r={52} fill={shade(p.uv, -0.3)} />
      <g clipPath="url(#am-ballclip)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;-26 0" dur="2s" repeatCount="indefinite" />
          {Array.from({ length: 10 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => {
              const seed = r * 13 + c * 7;
              const lit = rand(seed) > 0.75;
              return (
                <rect key={`${r}-${c}`} x={ballX - 60 + c * 13} y={ballY - 56 + r * 11.5} width={11} height={9.5} rx={1.5} fill={lit ? '#FFFFFF' : shade(p.uv, 0.2 + rand(seed + 1) * 0.5)}>
                  {lit && <animate attributeName="opacity" values="0.2;1;0.2" dur="1s" begin={`-${rand(seed + 2).toFixed(2)}s`} repeatCount="indefinite" />}
                </rect>
              );
            }),
          )}
        </g>
      </g>
      <circle cx={ballX} cy={ballY} r={52} fill="url(#am-ball)" stroke="rgba(12,0,24,0.5)" strokeWidth={1.2} />

      {/* specks thrown by the ball */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = 80 + rand(i * 3.7) * 1040;
        const y = 60 + rand(i * 8.1) * 330;
        const c = i % 3 === 0 ? p.pop : i % 3 === 1 ? p.neon : shade(p.uv, 0.4);
        return (
          <ellipse key={i} cx={x} cy={y} rx={4} ry={2.6} fill={c}>
            <animate attributeName="opacity" values="0;0.9;0" dur={i % 2 ? '1.5s' : '3s'} begin={`-${(rand(i * 5.3) * 3).toFixed(2)}s`} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values="0 0;40 6" dur="3s" begin={`-${(rand(i) * 3).toFixed(2)}s`} repeatCount="indefinite" />
          </ellipse>
        );
      })}

      <g transform={`translate(${OX} ${OY})`}>
        {/* stage */}
        <ellipse cx={S([6, 4, 0])[0]} cy={S([6, 4, 0])[1] + 40} rx={460 * K} ry={120 * K} fill="#000" opacity={dark ? 0.35 : 0.1} filter="url(#am-blur)" />
        <IsoBox x={0} y={0} w={12} d={8} h={0.5} color={p.stage} u={U} ink={INK} />
        {/* stage edge light strip */}
        <polyline points={poly([[0, 8, 0.25], [12, 8, 0.25], [12, 0, 0.25]])} fill="none" stroke={p.neon} strokeWidth={2.5} filter="url(#am-glow)" opacity={0.85}>
          <Flicker dur={LOOP} seed={3} low={0.6} />
        </polyline>
        {tiles}
        {/* moment: the whole floor flashes when the answer lands */}
        <polygon points={poly([[0, 0, 0.5], [12, 0, 0.5], [12, 8, 0.5], [0, 8, 0.5]])} fill={p.neon} opacity={0}>
          <animate attributeName="opacity" values="0;0;0.35;0.05;0.25;0;0" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
        </polygon>

        {/* machine shadow */}
        <polygon points={poly([[M.x, MY, 0.52], [MX, MY, 0.52], [MX + 1.2, MY + 1.6, 0.52], [M.x + 1.2, MY + 1.6, 0.52]])} fill="#05000c" opacity={0.4} filter="url(#am-blur)" />

        {/* conveyor (behind the machine in painter's order) */}
        <IsoBox x={0.3} y={3.2} w={6} d={1.5} h={0.9} color={shade(p.body, -0.25)} u={U} ink={INK} />
        <g>
          <clipPath id="am-belt">
            <polygon points={poly([[0.3, 3.2, 1.4], [6.3, 3.2, 1.4], [6.3, 4.7, 1.4], [0.3, 4.7, 1.4]])} />
          </clipPath>
          <polygon points={poly([[0.3, 3.2, 1.4], [6.3, 3.2, 1.4], [6.3, 4.7, 1.4], [0.3, 4.7, 1.4]])} fill="#1A0A26" />
          <g clipPath="url(#am-belt)">
            <g>
              <animateTransform attributeName="transform" type="translate" values={`0 0;${(0.5 * C30 * U).toFixed(2)} ${(0.25 * U).toFixed(2)}`} dur="0.5s" repeatCount="indefinite" />
              {Array.from({ length: 15 }, (_, i) => (
                <polyline key={i} points={poly([[i * 0.5 - 0.5, 3.2, 1.4], [i * 0.5 - 0.5, 4.7, 1.4]])} stroke={shade(p.trim, -0.5)} strokeWidth={1.6} opacity={0.6} />
              ))}
            </g>
          </g>
        </g>
        {/* rollers on the belt's front face */}
        {Array.from({ length: 6 }, (_, i) => {
          const [cx, cy] = S([0.8 + i, 4.7, 1.0]);
          return (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              <ellipse rx={7 * K} ry={7 * K} fill={shade(p.trim, -0.35)} stroke="rgba(12,0,24,0.5)" />
              <line x1={-5} y1={0} x2={5} y2={0} stroke={shade(p.body, -0.5)} strokeWidth={1.5}>
                <animateTransform attributeName="transform" type="rotate" values="0;360" dur="1s" repeatCount="indefinite" />
              </line>
            </g>
          );
        })}
        <Tile word={p.word1} offset={0} p={p} />
        <Tile word={p.word2} offset={2} p={p} />
        <Tile word={p.word3} offset={4} p={p} />

        {/* the answer machine */}
        <IsoBox x={M.x} y={M.y} z={M.z} w={M.w} d={M.d} h={M.h} color={p.body} u={U} ink={INK} />
        {/* crown cap with neon edge */}
        <IsoBox x={M.x - 0.15} y={M.y - 0.15} z={MZ} w={M.w + 0.3} d={M.d + 0.3} h={0.35} color={shade(p.body, -0.3)} u={U} ink={INK} />
        <polyline points={poly([[M.x - 0.15, MY + 0.15, MZ + 0.17], [MX + 0.15, MY + 0.15, MZ + 0.17], [MX + 0.15, M.y - 0.15, MZ + 0.17]])} fill="none" stroke={p.uv} strokeWidth={3} filter="url(#am-glow)" />
        {/* plinth */}
        <polyline points={poly([[M.x, MY, M.z + 0.35], [MX, MY, M.z + 0.35], [MX, M.y, M.z + 0.35]])} fill="none" stroke={shade(p.body, -0.5)} strokeWidth={2} />

        {/* LEFT FACE: hopper mouth, gear window, VU meter and the neon equals */}
        <LeftPlane x={M.x} y={MY} z={MZ}>
          {/* intake mouth where the tiles go in */}
          <rect x={4} y={(MZ - 2.45) * U} width={0.5 * U} height={1.05 * U} rx={4} fill="#0A0014" opacity={0.85} />
          {/* gear porthole */}
          <circle cx={1.45 * U} cy={1.45 * U} r={0.92 * U} fill={shade(p.trim, -0.6)} stroke={p.trim} strokeWidth={5} />
          <g transform={`translate(${1.2 * U} ${1.3 * U})`}>
            <Gear r={22 * K} teeth={10} fill={p.pop} dur={3} />
          </g>
          <g transform={`translate(${1.85 * U} ${1.75 * U})`}>
            <Gear r={15 * K} teeth={8} fill={shade(p.trim, -0.15)} dur={2} reverse />
          </g>
          <circle cx={1.45 * U} cy={1.45 * U} r={0.92 * U} fill="#FFFFFF" opacity={0.08} />
          {/* neon equals tube */}
          <g filter="url(#am-glow)">
            <rect x={2.75 * U} y={0.75 * U} width={0.8 * U} height={9 * K} rx={4.5 * K} fill={p.neon} />
            <rect x={2.75 * U} y={0.75 * U + 18 * K} width={0.8 * U} height={9 * K} rx={4.5 * K} fill={p.neon} />
            <animate attributeName="opacity" values="1;1;0.2;1;0.3;1;1" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
          </g>
          {/* VU meter */}
          <rect x={2.55 * U} y={1.75 * U} width={1.1 * U} height={1.3 * U} rx={5} fill="#0A0014" stroke={p.trim} strokeOpacity={0.6} strokeWidth={2} />
          {Array.from({ length: 5 }, (_, i) => {
            const bx = 2.62 * U + i * 0.19 * U;
            const base = 3.0 * U;
            const hs = [0.3, 0.9, 0.5, 1.05, 0.4].map((k) => (k * (0.4 + rand(i * 9.1) * 0.6) * U).toFixed(1));
            const vals = [hs[0], hs[3], hs[1], hs[4], hs[2], hs[0]].join(';');
            const ys = vals.split(';').map((h) => (base - Number(h)).toFixed(1)).join(';');
            return (
              <rect key={i} x={bx} width={0.13 * U} y={base - 20} height={20} fill={i === 2 ? p.neon : p.uv}>
                <animate attributeName="height" values={vals} dur="1s" begin={`-${(i * 0.17).toFixed(2)}s`} repeatCount="indefinite" />
                <animate attributeName="y" values={ys} dur="1s" begin={`-${(i * 0.17).toFixed(2)}s`} repeatCount="indefinite" />
              </rect>
            );
          })}
          {/* brand plate */}
          <rect x={0.4 * U} y={2.75 * U} width={1.9 * U} height={0.42 * U} rx={4} fill={shade(p.body, -0.45)} />
          <text x={1.35 * U} y={2.75 * U + 12 * K} textAnchor="middle" fontFamily={FONTS.spacemono} fontWeight={700} fontSize={11 * K} letterSpacing={3 * K} fill={p.trim}>
            SUMLINE
          </text>
          {/* grille */}
          {Array.from({ length: 5 }, (_, i) => (
            <rect key={i} x={0.4 * U} y={3.35 * U + i * 6} width={3.2 * U} height={2.5} rx={1.2} fill={shade(p.body, -0.5)} />
          ))}
        </LeftPlane>

        {/* RIGHT FACE: button bank, status lights and the receipt slot */}
        <RightPlane x={MX} y={MY} z={MZ}>
          {Array.from({ length: 3 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => {
              const lit = (r * 4 + c) % 3 === 0;
              return (
                <rect key={`${r}-${c}`} x={0.45 * U + c * 0.66 * U} y={0.5 * U + r * 0.5 * U} width={0.48 * U} height={0.32 * U} rx={4} fill={lit ? p.pop : shade(p.trim, -0.1)} stroke="rgba(12,0,24,0.5)">
                  {lit && <Flicker dur={r === 1 ? 1.5 : 3} seed={r * 4 + c} low={0.35} />}
                </rect>
              );
            }),
          )}
          <circle cx={0.7 * U} cy={2.3 * U} r={7} fill={p.neon} filter="url(#am-glow)">
            <animate attributeName="opacity" values="1;0.25;1" dur="1s" repeatCount="indefinite" />
          </circle>
          <circle cx={1.15 * U} cy={2.3 * U} r={7} fill={p.uv} filter="url(#am-glow)">
            <animate attributeName="opacity" values="0.25;1;0.25" dur="1s" repeatCount="indefinite" />
          </circle>
          {/* receipt slot */}
          <rect x={0.75 * U} y={2.95 * U} width={1.15 * U} height={10} rx={4} fill="#0A0014" />
        </RightPlane>

        {/* receipt curling out of the slot onto the floor */}
        {(() => {
          const ya = MY - 0.7 - 0.05;
          const yb = ya - 1.05;
          const zs = MZ - 2.95 - 0.12;
          const hang: P3[] = [[MX + 0.02, ya, zs], [MX + 0.02, yb, zs], [MX + 0.12, yb, 0.56], [MX + 0.12, ya, 0.56]];
          const floor: P3[] = [[MX + 0.12, ya, 0.53], [MX + 0.12, yb, 0.53], [MX + 1.9, yb, 0.53], [MX + 1.9, ya, 0.53]];
          return (
            <g>
              <clipPath id="am-receipt">
                <polygon points={poly(floor)} />
              </clipPath>
              <polygon points={poly(floor)} fill={p.paper} {...INK} />
              <g clipPath="url(#am-receipt)">
                <g>
                  <animateTransform attributeName="transform" type="translate" values={`0 0;${(0.4 * C30 * U).toFixed(2)} ${(0.2 * U).toFixed(2)}`} dur="1.5s" repeatCount="indefinite" />
                  {Array.from({ length: 7 }, (_, i) => (
                    <polyline key={i} points={poly([[MX + 0.0 + i * 0.4, ya - 0.18, 0.54], [MX + 0.0 + i * 0.4, yb + 0.3 + rand(i) * 0.3, 0.54]])} stroke={shade(p.body, -0.2)} strokeWidth={2.2} strokeLinecap="round" opacity={0.65} />
                  ))}
                </g>
              </g>
              <polygon points={poly(hang)} fill={shade(p.paper, -0.08)} {...INK} />
              {/* the curl at the end */}
              {(() => {
                const [cx, cy] = S([MX + 1.95, (ya + yb) / 2, 0.68]);
                return <ellipse cx={cx} cy={cy} rx={12 * K} ry={18 * K} fill={shade(p.paper, -0.12)} {...INK} transform={`rotate(-60 ${cx} ${cy})`} />;
              })()}
            </g>
          );
        })()}

        {/* exhaust pipe with sparks rising */}
        <IsoCylinder x={M.x + 0.8} y={M.y + 0.9} z={MZ + 0.35} r={0.28} h={0.9} color={shade(p.trim, -0.25)} u={U} ink={INK} />
        {Array.from({ length: 5 }, (_, i) => {
          const [cx, cy] = S([M.x + 0.8, M.y + 0.9, MZ + 1.3]);
          return (
            <path key={i} d="M0-6C1-1 1-1 6 0 1 1 1 1 0 6-1 1-1 1-6 0-1-1-1-1 0-6Z" fill={i % 2 ? p.pop : p.neon} transform={`translate(${cx} ${cy})`}>
              <animateTransform attributeName="transform" type="translate" values={`${cx} ${cy};${cx + (i - 2) * 14} ${cy - 90}`} dur="1.5s" begin={`-${(i * 0.3).toFixed(1)}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;0" dur="1.5s" begin={`-${(i * 0.3).toFixed(1)}s`} repeatCount="indefinite" />
            </path>
          );
        })}

        {/* the neon answer sign on top, in the right-facing plane */}
        {(() => {
          const sx = MX - 0.6;
          const y0 = MY - 0.1;
          const len = 3.4;
          const z0 = MZ + 0.55;
          const h = 1.25;
          const [hx, hy] = S([sx, y0 - len / 2, z0 + h / 2]);
          return (
            <g>
              {/* posts */}
              {[y0 - 0.5, y0 - len + 0.5].map((y, i) => (
                <polyline key={i} points={poly([[sx, y, MZ + 0.35], [sx, y, z0]])} stroke={shade(p.trim, -0.4)} strokeWidth={4} />
              ))}
              <circle cx={hx} cy={hy} r={150 * K} fill="url(#am-halo)" opacity={0.7}>
                <animate attributeName="opacity" values="0.7;0.7;0.15;1;0.2;1;0.7" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
              </circle>
              {/* burst ring at the moment */}
              <ellipse cx={hx} cy={hy} rx={40} ry={24} fill="none" stroke={p.neon} strokeWidth={3} opacity={0}>
                <animate attributeName="rx" values="40;40;40;300;300" keyTimes="0;0.71;0.72;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                <animate attributeName="ry" values="24;24;24;160;160" keyTimes="0;0.71;0.72;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.71;0.72;0.9;1" dur={`${LOOP}s`} repeatCount="indefinite" />
              </ellipse>
              <polygon points={poly([[sx, y0, z0], [sx, y0 - len, z0], [sx, y0 - len, z0 + h], [sx, y0, z0 + h]])} fill="#0A0014" stroke={p.uv} strokeWidth={2} />
              <RightPlane x={sx} y={y0} z={z0 + h}>
                <text x={(len * U) / 2} y={h * U * 0.7} textAnchor="middle" fontFamily={FONTS.monoton} fontSize={34 * K} fill={p.neon} filter="url(#am-glow)">
                  {p.answer}
                  <animate attributeName="opacity" values="1;1;0.15;1;0.25;1;1" keyTimes={moment} dur={`${LOOP}s`} repeatCount="indefinite" />
                </text>
              </RightPlane>
            </g>
          );
        })()}
      </g>
    </svg>
  );
}
