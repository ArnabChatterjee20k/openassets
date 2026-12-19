import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Score Screen',
  description:
    'Landing-page hero for Hunch: a giant isometric screen at sunset scores the ad cards rolling in on a conveyor. The needle drops for each new ad, sweeps up to 92 and pops confetti, a score ticket prints, and saved coins drop into the jar. Loops seamlessly.',
  tags: ['hero', 'isometric', 'landing page', 'ads', 'score', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  score: text('Score shown').default('92'),
  ctr: text('Screen caption').default('Predicted CTR 3.8%'),
  saved: text('Jar sign').default('$1,240 saved'),
  skyTop: color('Sky top').default('#FFB59E'),
  skyBottom: color('Sky bottom').default('#FFEDE1'),
  sun: color('Sun').default('#FFB627'),
  stage: color('Stage').default('#FFD3C2'),
  bezel: color('Screen bezel').default('#4A1838'),
  screen: color('Screen').default('#FFF8F3'),
  accent: color('Accent').default('#FF4F6D'),
  accent2: color('Second accent').default('#7B2CBF'),
  ink: color('Ink').default('#3D0E2A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#1B0B2E', skyBottom: '#4A1D5C', sun: '#FFE3B0', stage: '#6B3A6E', bezel: '#1A0A1F', screen: '#2A1235', ink: '#FFE9F0' },
  dusk: { skyTop: '#2B1B2E', skyBottom: '#FF8E5E', sun: '#FFD27F', stage: '#45293F', bezel: '#2B1B2E', accent: '#FF8E5E', accent2: '#E5487A', screen: '#FFF4EA', ink: '#2B1B2E' },
  lilac: { skyTop: '#B9A8EC', skyBottom: '#E9E3F5', sun: '#F49CBB', stage: '#D6CCEC', bezel: '#231942', accent: '#5E4AE3', accent2: '#2EC4B6', ink: '#231942', score: '88' },
  citrus: { skyTop: '#FFD36B', skyBottom: '#FFF8E1', sun: '#FF7A00', stage: '#FFE9A8', bezel: '#1C2B1A', accent: '#FF7A00', accent2: '#2BB24C', ink: '#1C2B1A', score: '95', ctr: 'Predicted CTR 4.6%' },
};

type P = z.infer<typeof schema>;

const U = 48;
const LOOP = scene.loop;
const OX = 556;
const OY = 270;
const C30 = Math.cos(Math.PI / 6);
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const quad = (x: number, y: number, w: number, d: number, z = 0.01) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);
const dur = (s: number) => `${s}s`;
const loop = { dur: dur(LOOP), repeatCount: 'indefinite' } as const;

// Screen content lives in the screen's plane (y = 3.62); local px, 1 world unit = U.
const SCR = { a: 2.3, top: 6.35, w: 7.4, h: 5.4 };
const SW = SCR.w * U;
const SH = SCR.h * U;
const scrOrigin = S([SCR.a, 3.62, SCR.top]);
/** Local screen px → canvas px (relative to the stage origin). */
const toG = (lx: number, ly: number): [number, number] => [scrOrigin[0] + lx * C30, scrOrigin[1] + lx * 0.5 + ly];

// The loop's story: score of the last ad (92) → drop as a new ad slides in →
// scan → sweep to 92 with overshoot at t = 3 s (the moment) → hold.
const NEEDLE_KT = '0;0.14;0.24;0.36;0.47;0.5;0.53;1';
const scoreDeg = (s: number) => (180 * s) / 100;

function Shadow({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const l = h * 0.35;
  return <polygon points={poly([[x + w, y, 0.02], [x + w, y + d, 0.02], [x + w + l, y + d + l * 0.2, 0.02], [x + w + l, y + l * 0.2, 0.02]])} fill="#3D0E2A" opacity="0.14" filter="url(#ss-blur)" />;
}

function ScreenContent({ p }: { p: P }) {
  const gx = SW * 0.74;
  const gy = SH * 0.62;
  const gr = SW * 0.19;
  const bands = [p.accent2, shade(p.accent2, 0.25), p.accent, shade(p.accent, 0.3), p.sun];
  const dark = p.screen.toLowerCase() < '#808080';
  const txt = dark ? '#FFE9F0' : p.ink;
  const arc = (a0: number, a1: number, r: number) => {
    const P0 = [gx - Math.cos(a0) * r, gy - Math.sin(a0) * r];
    const P1 = [gx - Math.cos(a1) * r, gy - Math.sin(a1) * r];
    return `M${P0[0]},${P0[1]} A${r},${r} 0 0 1 ${P1[0]},${P1[1]}`;
  };
  const sc = parseFloat(p.score) || 92;
  const hi = scoreDeg(sc);
  const lo = scoreDeg(28);
  const needleVals = [hi, hi, lo, lo, Math.min(180, hi + 9), hi - 3, hi, hi].map((v) => `${v.toFixed(1)} ${gx} ${gy}`).join(';');
  return (
    <g>
      <defs>
        <clipPath id="ss-scr">
          <rect x={0} y={0} width={SW} height={SH} rx={10} />
        </clipPath>
        <linearGradient id="ss-adsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.accent2} />
          <stop offset="0.6" stopColor={p.accent} />
          <stop offset="1" stopColor={p.sun} />
        </linearGradient>
        <clipPath id="ss-adclip">
          <rect x={16} y={40} width={SW * 0.4} height={SH * 0.46} rx={6} />
        </clipPath>
      </defs>
      <g clipPath="url(#ss-scr)">
        <rect width={SW} height={SH} fill={p.screen} />
        {/* app bar */}
        <rect width={SW} height={26} fill={shade(p.screen, dark ? 0.08 : -0.05)} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={12 + i * 10} cy={13} r={3} fill={[p.accent, p.sun, p.accent2][i]} />
        ))}
        <text x={50} y={17.5} fontFamily="Fredoka, system-ui, sans-serif" fontWeight={600} fontSize={12} fill={txt}>
          hunch · score this ad
        </text>
        {/* the ad being scored */}
        <rect x={12} y={36} width={SW * 0.4 + 8} height={SH - 48} rx={9} fill={dark ? shade(p.screen, 0.1) : '#FFFFFF'} stroke={shade(p.screen, -0.15)} />
        <g clipPath="url(#ss-adclip)">
          <rect x={16} y={40} width={SW * 0.4} height={SH * 0.46} fill="url(#ss-adsky)" />
          <circle cx={16 + SW * 0.2} cy={40 + SH * 0.4} r={SW * 0.1} fill="#FFF3D6" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={16} y={40 + SH * (0.35 + i * 0.035)} width={SW * 0.4} height={2.5 + i} fill={p.accent} />
          ))}
          <path d={`M16 ${40 + SH * 0.42} Q ${16 + SW * 0.12} ${40 + SH * 0.37} ${16 + SW * 0.24} ${40 + SH * 0.43} T ${16 + SW * 0.4} ${40 + SH * 0.41} V ${40 + SH * 0.46} H 16 Z`} fill={p.accent2} />
          {/* scan line during scoring */}
          <rect x={16} y={40} width={SW * 0.4} height={6} fill="#FFFFFF" opacity="0">
            <animate attributeName="y" values={`40;40;40;${40 + SH * 0.46};${40 + SH * 0.46}`} keyTimes="0;0.24;0.25;0.45;1" {...loop} />
            <animate attributeName="opacity" values="0;0;0.85;0.85;0;0" keyTimes="0;0.24;0.25;0.44;0.46;1" {...loop} />
          </rect>
        </g>
        <text x={22} y={40 + SH * 0.46 + 22} fontFamily="Fredoka, system-ui, sans-serif" fontWeight={600} fontSize={13} fill={txt}>
          Winter Sale: 30% off
        </text>
        <rect x={22} y={40 + SH * 0.46 + 32} width={SW * 0.28} height={5} rx={2.5} fill={txt} opacity="0.2" />
        <rect x={22} y={40 + SH * 0.46 + 42} width={SW * 0.2} height={5} rx={2.5} fill={txt} opacity="0.2" />
        <rect x={22} y={SH - 38} width={54} height={18} rx={9} fill={txt} />
        <text x={49} y={SH - 25.5} textAnchor="middle" fontFamily="Outfit, system-ui, sans-serif" fontWeight={800} fontSize={9} fill={p.screen}>
          Shop now
        </text>

        {/* sunset gauge */}
        {bands.map((c, i) => {
          const a0 = (i / 5) * Math.PI + 0.03;
          const a1 = ((i + 1) / 5) * Math.PI - 0.03;
          return <path key={i} d={arc(a0, a1, gr)} stroke={c} strokeWidth={15} fill="none" strokeLinecap="round" />;
        })}
        <g>
          <animateTransform attributeName="transform" type="rotate" values={needleVals} keyTimes={NEEDLE_KT} calcMode="spline" keySplines="0 0 1 1;0.6 0 0.4 1;0 0 1 1;0.2 0.8 0.3 1;0.4 0 0.6 1;0.4 0 0.6 1;0 0 1 1" {...loop} />
          <path d={`M${gx} ${gy - 4} L${gx - gr * 0.78} ${gy} L${gx} ${gy + 4} Z`} fill={txt} />
        </g>
        <circle cx={gx} cy={gy} r={8} fill={p.accent} stroke={txt} strokeWidth={2} />
        {/* score number: hidden while scanning, pops at the moment */}
        <g transform={`translate(${gx} ${gy - gr * 0.42})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values="1;1;0.001;0.001;1.35;1;1" keyTimes="0;0.14;0.18;0.47;0.5;0.56;1" {...loop} />
            <text x={0} y={0} textAnchor="middle" fontFamily="Fredoka, system-ui, sans-serif" fontWeight={600} fontSize={30} fill={txt}>
              {p.score}
            </text>
          </g>
          <text x={0} y={-4} textAnchor="middle" fontFamily="Fredoka, system-ui, sans-serif" fontWeight={600} fontSize={20} fill={txt} opacity="0">
            ···
            <animate attributeName="opacity" values="0;0;0.6;0.6;0;0" keyTimes="0;0.18;0.2;0.45;0.47;1" {...loop} />
          </text>
        </g>
        <text x={gx} y={gy + 28} textAnchor="middle" fontFamily="Outfit, system-ui, sans-serif" fontWeight={800} fontSize={11} fill={txt}>
          {p.ctr}
        </text>
        <rect x={gx - gr} y={gy + 38} width={gr * 2} height={7} rx={3.5} fill={txt} opacity="0.12" />
        <rect x={gx - gr} y={gy + 38} width={gr * 2 * 0.76} height={7} rx={3.5} fill={p.accent}>
          <animate attributeName="width" values={`${gr * 1.52};${gr * 1.52};${gr * 0.4};${gr * 0.4};${gr * 1.52};${gr * 1.52}`} keyTimes="0;0.14;0.24;0.36;0.5;1" {...loop} />
        </rect>
        {/* screen glare */}
        <polygon points={`${SW * 0.55},0 ${SW * 0.7},0 ${SW * 0.4},${SH} ${SW * 0.25},${SH}`} fill="#FFFFFF" opacity={dark ? 0.04 : 0.18} />
      </g>
    </g>
  );
}

function AdTile({ p, begin }: { p: P; begin: number }) {
  // A little ad card lying on the conveyor, riding toward the screen.
  const [dx, dy] = (() => {
    const a = S([1.6, 9.6, 0.32]);
    const b = S([1.6, 4.4, 0.32]);
    return [b[0] - a[0], b[1] - a[1]];
  })();
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`0 0;${dx} ${dy}`} dur={dur(LOOP)} begin={`-${begin}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.85;1" dur={dur(LOOP)} begin={`-${begin}s`} repeatCount="indefinite" />
      <polygon points={quad(1.15, 9.2, 0.9, 0.8, 0.32)} fill="#FFFFFF" stroke="rgba(61,14,42,0.6)" strokeWidth="1" />
      <polygon points={quad(1.25, 9.28, 0.7, 0.45, 0.33)} fill={p.accent} />
      <polygon points={quad(1.25, 9.28, 0.7, 0.18, 0.335)} fill={p.accent2} />
    </g>
  );
}

function Cloud({ x, y, s, p, k }: { x: number; y: number; s: number; p: P; k: number }) {
  return (
    <g opacity="0.85">
      <animateTransform attributeName="transform" type="translate" values={`0 0;${k % 2 ? -30 : 30} 0;0 0`} dur={dur(LOOP)} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
      <g fill={shade(p.skyBottom, 0.35)}>
        <ellipse cx={x} cy={y} rx={60 * s} ry={18 * s} />
        <circle cx={x - 18 * s} cy={y - 12 * s} r={20 * s} />
        <circle cx={x + 14 * s} cy={y - 16 * s} r={26 * s} />
      </g>
    </g>
  );
}

function Sparkle({ x, y, r, c, begin }: { x: number; y: number; r: number; c: string; begin: number }) {
  const d = `M${x} ${y - r} Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y} Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r} Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y} Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`;
  return (
    <path d={d} fill={c}>
      <animate attributeName="opacity" values="0.2;1;0.2" dur="2s" begin={`-${begin}s`} repeatCount="indefinite" />
    </path>
  );
}

export default function ScoreScreen(p: P) {
  const night = p.skyTop.toLowerCase() < '#555555';
  const [gcx, gcy] = toG(SW * 0.74, SH * 0.62);
  const confetti: ReactNode[] = Array.from({ length: 24 }, (_, i) => {
    const a = -Math.PI / 2 + (rand(i * 3.3) - 0.5) * 2.4;
    const dist = 90 + rand(i * 7.1) * 90;
    const dx = Math.cos(a) * dist;
    const dy = Math.sin(a) * dist;
    const c = [p.accent, p.sun, p.accent2, '#FFFFFF'][i % 4];
    return (
      <g key={i} opacity="0">
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`0 0;0 0;${dx.toFixed(1)} ${dy.toFixed(1)};${(dx * 1.15).toFixed(1)} ${(dy + 70).toFixed(1)};${(dx * 1.15).toFixed(1)} ${(dy + 70).toFixed(1)}`}
          keyTimes="0;0.5;0.6;0.85;1"
          calcMode="spline"
          keySplines="0 0 1 1;0.1 0.8 0.3 1;0.4 0 0.8 0.6;0 0 1 1"
          {...loop}
        />
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.5;0.51;0.75;0.85;1" {...loop} />
        <rect x={-6} y={-3.5} width={i % 3 ? 12 : 8} height={i % 3 ? 7 : 8} rx={i % 3 ? 2 : 4} fill={c} transform={`rotate(${(rand(i * 9.2) * 180).toFixed(0)})`} />
      </g>
    );
  });

  // Jar + ticket printer positions.
  const [jx, jy] = S([9.6, 7.6, 1.5]);
  const [tkx, tky] = S([10.55, 3.5, 1.42]);
  const signAt = S([11.22, 7.35, 0.98]);
  const [fx, fy] = S([6.6, 6.6, 0]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="ss-halo">
          <stop offset="0" stopColor={p.sun} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ss-glow">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ss-sunclip">
          <circle cx="600" cy="430" r="270" />
        </clipPath>
        <filter id="ss-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* ── Sky with a banded setting sun ── */}
      <rect width="1200" height="900" fill="url(#ss-sky)" />
      {night &&
        Array.from({ length: 50 }, (_, i) => (
          <circle key={i} cx={rand(i * 3.1) * 1200} cy={rand(i * 7.7) * 380} r={0.7 + rand(i * 1.3) * 1.4} fill="#FFFFFF">
            <animate attributeName="opacity" values="0.2;1;0.2" dur={dur([2, 3, 6][i % 3])} begin={`-${(rand(i * 5.9) * 2).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
      <circle cx="600" cy="420" r="420" fill="url(#ss-halo)">
        <animate attributeName="r" values="420;450;420" dur="3s" repeatCount="indefinite" />
      </circle>
      <g clipPath="url(#ss-sunclip)">
        <circle cx="600" cy="430" r="270" fill={p.sun} opacity={night ? 0.9 : 1} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="300" y={430 - 40 - i * 46 + 120} width="600" height={10 + i * 4} fill={p.skyBottom} opacity={night ? 0.5 : 0.85} />
        ))}
      </g>
      <Cloud x={190} y={170} s={1.2} p={p} k={0} />
      <Cloud x={1010} y={250} s={0.9} p={p} k={1} />
      <Cloud x={880} y={110} s={0.6} p={p} k={2} />

      <g transform={`translate(${OX} ${OY})`}>
        {/* ── Stage slab ── */}
        <IsoBox x={0} y={0} z={-1.1} w={12.5} d={10.5} h={1.1} color={shade(p.stage, -0.12)} u={U} top={false} ink={{ stroke: 'rgba(61,14,42,0.5)' }} />
        <polygon points={quad(0, 0, 12.5, 10.5, 0)} fill={p.stage} stroke="rgba(61,14,42,0.5)" strokeWidth="1.2" />
        <g stroke={shade(p.stage, -0.12)} strokeWidth="1" opacity="0.7">
          {Array.from({ length: 12 }, (_, i) => (
            <polyline key={`a${i}`} points={poly([[i + 0.5, 0, 0.01], [i + 0.5, 10.5, 0.01]])} fill="none" />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <polyline key={`b${i}`} points={poly([[0, i + 0.5, 0.01], [12.5, i + 0.5, 0.01]])} fill="none" />
          ))}
        </g>
        {/* front lip in accent, like a stage edge */}
        <polygon points={poly([[0, 10.5, 0], [12.5, 10.5, 0], [12.5, 10.5, -0.25], [0, 10.5, -0.25]])} fill={p.accent} stroke="rgba(61,14,42,0.5)" strokeWidth="1" />
        <polygon points={poly([[12.5, 0, 0], [12.5, 10.5, 0], [12.5, 10.5, -0.25], [12.5, 0, -0.25]])} fill={shade(p.accent, -0.15)} stroke="rgba(61,14,42,0.5)" strokeWidth="1" />

        <Shadow x={2} y={3} w={8} d={0.6} h={6.6} />
        <Shadow x={10.4} y={3} w={1.3} d={1.2} h={1.4} />

        {/* ── Screen on its stand ── */}
        <IsoBox x={4.3} y={2.6} z={0} w={3.4} d={1.8} h={0.18} color={shade(p.bezel, 0.25)} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        <IsoBox x={5.5} y={3.05} z={0.18} w={1} d={0.4} h={0.6} color={shade(p.bezel, 0.15)} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        <IsoBox x={2} y={3} z={0.75} w={8} d={0.6} h={5.9} color={p.bezel} u={U} ink={{ stroke: 'rgba(20,5,15,0.7)' }} />
        <g transform={`translate(${scrOrigin[0]} ${scrOrigin[1]}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <ScreenContent p={p} />
        </g>
        {/* the moment: a flash ring + confetti from the gauge */}
        <circle cx={gcx} cy={gcy - 30} r="20" fill="none" stroke={p.sun} strokeWidth="4" opacity="0">
          <animate attributeName="r" values="20;20;130;130" keyTimes="0;0.5;0.62;1" {...loop} />
          <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.5;0.51;0.62;1" {...loop} />
        </circle>
        <circle cx={gcx} cy={gcy - 30} r="90" fill="url(#ss-glow)" opacity="0">
          <animate attributeName="opacity" values="0;0;0.7;0;0" keyTimes="0;0.5;0.51;0.6;1" {...loop} />
        </circle>
        <g transform={`translate(${gcx} ${gcy - 30})`}>{confetti}</g>

        {/* ── Ticket printer: prints the score after the moment ── */}
        <IsoBox x={10.4} y={3} z={0} w={1.3} d={1.2} h={1.4} color={p.screen} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        <polygon points={poly([[10.6, 3.3, 1.41], [11.5, 3.3, 1.41], [11.5, 3.6, 1.41], [10.6, 3.6, 1.41]])} fill={p.ink} />
        <circle cx={S([11.7, 3.9, 0.9])[0]} cy={S([11.7, 3.9, 0.9])[1]} r="4" fill={p.accent}>
          <animate attributeName="opacity" values="1;0.2;1" dur="1.5s" repeatCount="indefinite" />
        </circle>
        <g transform={`translate(${tkx} ${tky}) matrix(${C30}, 0.5, 0, 1, 0, 0)`}>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 26;0 26;0 -6;0 -6;0 26" keyTimes="0;0.55;0.68;0.9;1" {...loop} />
            <rect x={-2} y={-26} width={34} height={30} rx={2} fill="#FFFFFF" stroke="rgba(61,14,42,0.6)" />
            <text x={15} y={-6} textAnchor="middle" fontFamily="Fredoka, system-ui, sans-serif" fontWeight={600} fontSize={15} fill={p.accent}>
              {p.score}
            </text>
          </g>
        </g>
        {/* cover the ticket's lower part so it seems to come out of the slot */}
        <IsoBox x={10.4} y={3} z={1.15} w={1.3} d={1.2} h={0.25} color={p.screen} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        <polygon points={poly([[10.6, 3.35, 1.41], [11.5, 3.35, 1.41], [11.5, 3.55, 1.41], [10.6, 3.55, 1.41]])} fill={p.ink} />

        {/* ── Conveyor feeding new ads to the screen ── */}
        <IsoBox x={1} y={4.2} z={0} w={1.2} d={5.8} h={0.3} color={shade(p.accent2, 0.1)} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        <g stroke={shade(p.accent2, -0.35)} strokeWidth="1.2">
          {Array.from({ length: 11 }, (_, i) => (
            <polyline key={i} points={poly([[1, 4.5 + i * 0.5, 0.31], [2.2, 4.5 + i * 0.5, 0.31]])} fill="none" />
          ))}
        </g>
        {[0, 2, 4].map((b) => (
          <AdTile key={b} p={p} begin={b} />
        ))}

        {/* ── Coin jar: budget saved ── */}
        <ellipse cx={jx + 40} cy={jy + 66} rx="52" ry="18" fill="#3D0E2A" opacity="0.14" filter="url(#ss-blur)" />
        <IsoCylinder x={9.6} y={7.6} z={0} r={0.85} h={1.5} color={shade(p.sun, 0.55)} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={jx + (i - 1) * 12} cy={jy + 44 - i * 7} rx="14" ry="6" fill={p.sun} stroke={shade(p.sun, -0.35)} strokeWidth="1.2" />
        ))}
        <g>
          {[0, 0.75].map((b, i) => (
            <ellipse key={i} cx={jx + (i ? 8 : -6)} cy={jy - 70} rx="9" ry="9" fill={p.sun} stroke={shade(p.sun, -0.35)} strokeWidth="1.4">
              <animate attributeName="cy" values={`${jy - 80};${jy + 26}`} dur="1.5s" begin={`-${b}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.5 0 1 1" />
              <animate attributeName="rx" values="9;2;9;2;9" dur="1.5s" begin={`-${b}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="1.5s" begin={`-${b}s`} repeatCount="indefinite" />
            </ellipse>
          ))}
        </g>
        <ellipse cx={jx} cy={jy - 4 + 0} rx={0.85 * U * 1.2247} ry={0.85 * U * 0.7071} fill="none" stroke="rgba(61,14,42,0.6)" strokeWidth="2" />
        {/* jar sign on a little stake */}
        <polyline points={poly([[11.2, 6.6, 0], [11.2, 6.6, 1.3]])} stroke={p.ink} strokeWidth="2.5" />
        <polygon points={poly([[11.21, 5.2, 0.85], [11.21, 7.5, 0.85], [11.21, 7.5, 1.4], [11.21, 5.2, 1.4]])} fill={p.screen} stroke="rgba(61,14,42,0.6)" strokeWidth="1.2" />
        <g transform={`translate(${signAt[0]} ${signAt[1]}) matrix(${C30}, -0.5, 0, 1, 0, 0)`}>
          <text x={0} y={0} fontFamily="Fredoka, system-ui, sans-serif" fontWeight={600} fontSize={15} fill={p.accent}>
            {p.saved}
          </text>
        </g>

        {/* ── A teammate cheering ── */}
        <ellipse cx={fx} cy={fy} rx="20" ry="8" fill="#3D0E2A" opacity="0.18" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -10;0 0;0 0" keyTimes="0;0.5;0.55;0.62;1" {...loop} />
          <rect x={fx - 11} y={fy - 44} width="22" height="38" rx="11" fill={p.accent2} stroke="rgba(61,14,42,0.7)" strokeWidth="1.2" />
          <rect x={fx - 8} y={fy - 10} width="6" height="12" rx="3" fill={p.ink} />
          <rect x={fx + 2} y={fy - 10} width="6" height="12" rx="3" fill={p.ink} />
          <circle cx={fx} cy={fy - 54} r="11" fill="#F2B79A" stroke="rgba(61,14,42,0.7)" strokeWidth="1.2" />
          <path d={`M${fx - 11} ${fy - 56} Q ${fx} ${fy - 72} ${fx + 11} ${fy - 56} Q ${fx + 4} ${fy - 62} ${fx - 11} ${fy - 56}Z`} fill={p.ink} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values={`-10 ${fx + 9} ${fy - 38};25 ${fx + 9} ${fy - 38};-10 ${fx + 9} ${fy - 38}`} dur="1.5s" repeatCount="indefinite" />
            <rect x={fx + 6} y={fy - 64} width="6" height="28" rx="3" fill={p.accent2} stroke="rgba(61,14,42,0.7)" strokeWidth="1" />
          </g>
          <rect x={fx - 14} y={fy - 38} width="6" height="22" rx="3" fill={p.accent2} stroke="rgba(61,14,42,0.7)" strokeWidth="1" transform={`rotate(15 ${fx - 11} ${fy - 38})`} />
        </g>

        {/* low-score bin: the ads you didn't pay to learn were weak */}
        <IsoBox x={7.5} y={9.1} z={0} w={1.1} d={0.9} h={0.8} color={p.accent2} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        <polygon points={poly([[7.6, 9.2, 0.81], [8.5, 9.2, 0.81], [8.5, 9.9, 0.81], [7.6, 9.9, 0.81]])} fill={shade(p.accent2, -0.45)} />
        {(() => {
          const [bx, by] = S([7.75, 9.5, 0.8]);
          return (
            <g>
              <animateTransform attributeName="transform" type="rotate" values={`-4 ${bx} ${by};4 ${bx} ${by};-4 ${bx} ${by}`} dur="2s" repeatCount="indefinite" />
              <g transform={`translate(${bx} ${by}) matrix(${C30}, 0.5, 0, 1, 0, 0) rotate(-18)`}>
                <rect x={0} y={-30} width={30} height={34} rx={3} fill="#FFFFFF" stroke="rgba(61,14,42,0.6)" />
                <rect x={3} y={-27} width={24} height={13} rx={2} fill={shade(p.stage, -0.2)} />
                <text x={15} y={1} textAnchor="middle" fontFamily="Fredoka, system-ui, sans-serif" fontWeight={600} fontSize={11} fill={p.accent2}>
                  34
                </text>
              </g>
            </g>
          );
        })()}
        <polygon points={poly([[7.5, 10, 0.25], [8.6, 10, 0.25], [8.6, 10, 0.55], [7.5, 10, 0.55]])} fill={shade(p.accent2, 0.35)} opacity="0.9" />

        {/* potted plant, front-left */}
        <IsoCylinder x={3.6} y={9.2} z={0} r={0.45} h={0.7} color={p.accent} u={U} ink={{ stroke: 'rgba(61,14,42,0.6)' }} />
        {(() => {
          const [px, py] = S([3.6, 9.2, 0.7]);
          return (
            <g>
              <animateTransform attributeName="transform" type="rotate" values={`-3 ${px} ${py};3 ${px} ${py};-3 ${px} ${py}`} dur="3s" repeatCount="indefinite" />
              {[-0.5, 0, 0.5].map((a, i) => (
                <ellipse key={i} cx={px + a * 26} cy={py - 22 - (i === 1 ? 10 : 0)} rx="9" ry="24" fill={shade('#4F9D69', i * 0.08)} stroke="rgba(61,14,42,0.6)" strokeWidth="1.1" transform={`rotate(${a * 40} ${px + a * 26} ${py - 22})`} />
              ))}
            </g>
          );
        })()}
      </g>

      {/* sparkles around the screen */}
      <Sparkle x={250} y={330} r={14} c={p.sun} begin={0} />
      <Sparkle x={960} y={420} r={10} c={p.accent} begin={0.7} />
      <Sparkle x={1010} y={360} r={7} c={p.accent2} begin={1.3} />
      <Sparkle x={300} y={250} r={8} c={p.accent} begin={1.6} />
    </svg>
  );
}
