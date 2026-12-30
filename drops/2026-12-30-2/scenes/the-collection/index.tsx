// Landing-page hero: a moth night staged as a couture show. The white sheet hangs
// between two trees and runs out across the ground; moths land, walk it, open their
// wings for the camera and fly off.
import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text, toggle } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, clamp, iso, mix, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'The Collection',
  description: 'Animated hero scene: in a wood at night a lamplit white cloth becomes a runway. Large moths land on it, walk, open their wings as the camera flashes and take off, while people watch from log benches.',
  tags: ['hero', 'isometric', 'moth', 'runway', 'night', 'forest', 'landing page', 'animated svg'],
};

// Every SMIL duration divides this loop (12, 6, 4, 3, 2, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 12 };

export const schema = z.object({
  sign: text('Sign, name').default('Lappet'),
  count: text('Sign, tonight').default('94 species'),
  skyTop: color('Sky, top').default('#07100C'),
  skyBottom: color('Sky, bottom').default('#2A4A38'),
  trees: color('Trees').default('#14241B'),
  ground: color('Ground').default('#223A29'),
  cloth: color('Cloth').default('#F3EFD6'),
  lamp: color('Lamp').default('#FFB45A'),
  moth1: color('Moth 1').default('#A9D65A'),
  moth2: color('Moth 2').default('#F2E6CC'),
  moth3: color('Moth 3').default('#D9A93F'),
  moth4: color('Moth 4').default('#F0A9B4'),
  lining: color('Hindwings').default('#FF9F43'),
  coats: color('Coats').default('#4E8A5B'),
  moon: toggle('Moon').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dusk: { skyTop: '#2B1B3E', skyBottom: '#F08A5E', trees: '#2A1A2E', ground: '#4A3048', cloth: '#FFE9D2', lamp: '#FFC56B', moth1: '#E5487A', moth3: '#FFB35C', lining: '#FFD27F', coats: '#7A4A78' },
  'autumn-bronze': { skyTop: '#160B08', skyBottom: '#6B3A1E', trees: '#23130D', ground: '#4C2C1B', cloth: '#F6E8CC', lamp: '#FFA63D', moth1: '#C8553D', moth2: '#F1E4D3', moth3: '#E0A83C', moth4: '#7D9A6A', lining: '#4F8A7A', coats: '#A5553A', count: '61 species' },
  'first-light': { skyTop: '#9FC7C4', skyBottom: '#F6E9C8', trees: '#4E7463', ground: '#8DB07A', cloth: '#FFFDF2', lamp: '#FFD48A', moth1: '#6FA63C', moth3: '#C98B2C', lining: '#F07F4F', coats: '#D9704A', moon: false, count: '118 species' },
  'lilac-frost': { skyTop: '#15102E', skyBottom: '#6C63B8', trees: '#1D1840', ground: '#3A3470', cloth: '#F1EEFF', lamp: '#FFD9A0', moth1: '#8FE0D0', moth2: '#FFFFFF', moth3: '#C3A6FF', moth4: '#F49CBB', lining: '#FFB07A', coats: '#7C6FD6', count: '40 species' },
};

type P = z.infer<typeof schema>;

const U = 47;
const LOOP = scene.loop;
const OX = 545;
const OY = 272;
const ZOOM = 1.13;
const INK = 'rgba(8,14,10,0.62)';
const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const f1 = (n: number) => n.toFixed(1);

const blend = (a: string, b: string, t: number) => {
  const [p, q] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  return '#' + [16, 8, 0].map((s) => Math.round(mix((p >> s) & 255, (q >> s) & 255, clamp(t))).toString(16).padStart(2, '0')).join('');
};
const isDay = (p: P) => parseInt(p.skyTop.slice(1, 3), 16) > 0x70;

const swing = { calcMode: 'spline', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1', keyTimes: '0;0.5;1' } as const;
const Loop = ({ a = 'opacity', v, dur, begin = 0 }: { a?: string; v: string; dur: number; begin?: number }) => (
  <animate attributeName={a} values={v} dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" />
);
const Move = ({ type = 'translate', v, dur, begin = 0 }: { type?: 'translate' | 'rotate' | 'scale'; v: string; dur: number; begin?: number }) => (
  <animateTransform attributeName="transform" type={type} values={v} dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" {...swing} />
);

// ---- wood ---------------------------------------------------------------------

/** One bare trunk with a couple of boughs, in screen space. */
function trunk(x: number, foot: number, w: number, lean: number, seed: number) {
  const top = -20;
  const at = (y: number) => x + lean * ((foot - y) / foot) + Math.sin(y / 90 + seed) * w * 0.16;
  const left = Array.from({ length: 9 }, (_, i) => mix(foot, top, i / 8));
  let d = `M${f1(at(foot) - w * 0.85)} ${foot}` + left.slice(1).map((y) => `L${f1(at(y) - w * 0.5 * mix(1, 0.62, (foot - y) / foot))} ${f1(y)}`).join('');
  d += [...left].reverse().map((y) => `L${f1(at(y) + w * (y === foot ? 0.85 : 0.5) * mix(1, 0.62, (foot - y) / foot))} ${f1(y)}`).join('') + 'Z';
  for (let i = 0; i < 3; i++) {
    const y = foot * (0.2 + 0.17 * i + 0.08 * rand(seed + i));
    const dir = (i + Math.floor(seed)) % 2 ? 1 : -1;
    const l = w * (3 + rand(seed * 3 + i) * 3);
    d += `M${f1(at(y))} ${f1(y + w * 0.3)}q${f1(dir * l * 0.5)} ${f1(-w * 0.8)} ${f1(dir * l)} ${f1(-w * 2.8)}q${f1(-dir * l * 0.35)} ${f1(w * 1.6)} ${f1(-dir * l)} ${f1(w * 1.9)}Z`;
  }
  return d;
}

function Leaves({ x, y, r, c, n, seed }: { x: number; y: number; r: number; c: string; n: number; seed: number }) {
  return (
    <g>
      {/* Sprays of single leaves hanging off drooping twigs, darkest at the back. */}
      {Array.from({ length: n }, (_, i) => {
        const px = x + ((i + 0.5) / n - 0.5) * r * 3 + (rand(seed + i) - 0.5) * 40;
        const len = r * (0.62 + rand(seed + i * 2.9) * 0.75) * (1 - 0.45 * Math.abs((i + 0.5) / n - 0.5) * 2);
        const lean = (rand(seed + i * 4.3) - 0.5) * 70;
        let d = '';
        for (let k = 0; k < 13; k++) {
          const t = (k + 1) / 13;
          const [lx, ly] = [px + lean * t * t, y + len * t];
          for (const s of [-1, 1]) {
            const a = s * (0.7 + rand(seed + i * 13 + k + s) * 0.7);
            const l = 24 + rand(seed + i * 5 + k * 3 + s) * 16;
            const [dx, dy] = [Math.sin(a) * l, Math.cos(a) * l];
            d += `M${f1(lx)} ${f1(ly)}Q${f1(lx + dx * 0.5 - dy * 0.34)} ${f1(ly + dy * 0.5 + dx * 0.34)} ${f1(lx + dx)} ${f1(ly + dy)}Q${f1(lx + dx * 0.5 + dy * 0.34)} ${f1(ly + dy * 0.5 - dx * 0.34)} ${f1(lx)} ${f1(ly)}Z`;
          }
        }
        return <path key={i} d={d} fill={shade(c, -0.3 + (i % 3) * 0.16)} />;
      })}
      <Move v="0 0;5 2;0 0" dur={6} begin={(seed % 5) + 0.3} />
    </g>
  );
}

function Fern({ x, y, s, c, flip = 1 }: { x: number; y: number; s: number; c: string; flip?: number }) {
  const fronds = [-68, -38, -8, 24, 52];
  return (
    <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
      {fronds.map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <g>
            <Move type="rotate" v="-1.4;1.6;-1.4" dur={4} begin={i * 0.7} />
            <path d={`M0 0Q4 -50 ${10 + i * 2} -96`} stroke={shade(c, -0.2)} strokeWidth="2.4" fill="none" />
            {Array.from({ length: 11 }, (_, k) => {
              const t = (k + 1.4) / 12;
              const px = 2 * (1 - t) * t * 4 + t * t * (10 + i * 2);
              const py = 2 * (1 - t) * t * -50 + t * t * -96;
              const l = 25 * Math.sin(Math.PI * (0.18 + t * 0.78));
              return <path key={k} d={`M${f1(px)} ${f1(py)}q${f1(-l * 0.5)} -9 ${f1(-l)} -2q${f1(l * 0.5)} 5 ${f1(l)} 2M${f1(px)} ${f1(py)}q${f1(l * 0.5)} -9 ${f1(l)} -2q${f1(-l * 0.5)} 5 ${f1(-l)} 2`} fill={shade(c, (k % 2) * 0.06)} />;
            })}
          </g>
        </g>
      ))}
    </g>
  );
}

// ---- cloth ----------------------------------------------------------------------

const Y0 = 4;
const Y1 = 8;
const TOP_Z = 6.5;
/** The sweep in profile: down the back, round the bend, out along the ground. q runs 0..1. */
function sweep(q: number): [number, number] {
  if (q < 0.4) return [1, mix(TOP_Z, 1.5, q / 0.4)];
  if (q < 0.52) {
    const a = ((q - 0.4) / 0.12) * (Math.PI / 2);
    return [2.5 - 1.5 * Math.cos(a), 1.5 - 1.5 * Math.sin(a)];
  }
  return [mix(2.5, 11.7, (q - 0.52) / 0.48), 0];
}

function Cloth({ p }: { p: P }) {
  const day = isDay(p);
  const strips = 64;
  const dark = blend(p.cloth, p.ground, day ? 0.28 : 0.5);
  const lampAt: P3 = [2.6, 6, 4.9];
  const tone = (q: number) => {
    const [x, zz] = sweep(q);
    const d = Math.hypot(x - lampAt[0], zz - lampAt[2]);
    return blend(p.cloth, dark, clamp((d - 1.6) / 9) * 0.95 + (q > 0.4 && q < 0.5 ? 0.06 : 0));
  };
  // Pegged at five points; the top edge sags between them.
  const topEdge: P3[] = Array.from({ length: 33 }, (_, i): P3 => [1, mix(Y0, Y1, i / 32), TOP_Z - Math.abs(Math.sin((i / 32) * Math.PI * 4)) * 0.16]);
  const hang = poly([...topEdge, [1, Y1, 1.4], [1, Y0, 1.4]]);
  const end: P3[] = Array.from({ length: 25 }, (_, i): P3 => [11.7 + 0.16 * Math.abs(Math.sin((i / 24) * Math.PI * 5)), mix(Y1, Y0, i / 24), 0.01]);
  const rail = (y: number) => poly(Array.from({ length: 50 }, (_, i): P3 => { const [x, zz] = sweep(i / 49); return [x, y, zz + 0.01]; }));
  return (
    <g>
      {/* Shadow the cloth and its crowd throw on the ground */}
      <polygon points={poly([[2, Y1, 0], [11.9, Y1, 0], [11.9, Y1 + 0.5, 0], [2, Y1 + 0.7, 0]])} fill="#040806" opacity="0.4" filter="url(#tc-blur)" />
      <clipPath id="tc-hang"><polygon points={hang} /></clipPath>
      <g clipPath="url(#tc-hang)">
        {Array.from({ length: 24 }, (_, i) => {
          const za = mix(TOP_Z + 0.1, 1.4, i / 24);
          const zb = mix(TOP_Z + 0.1, 1.4, (i + 1.15) / 24);
          return <polygon key={i} points={poly([[1, Y0, za], [1, Y1, za], [1, Y1, zb], [1, Y0, zb]])} fill={tone(((TOP_Z - Math.min(TOP_Z, (za + zb) / 2)) / 5) * 0.4)} />;
        })}
        {/* Folds */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = mix(Y0 + 0.15, Y1 - 0.15, i / 8) + (rand(i * 3.1) - 0.5) * 0.2;
          const w = 0.1 + rand(i * 5.3) * 0.12;
          return <polygon key={i} points={poly([[1, y, TOP_Z], [1, y + w * 0.4, TOP_Z], [1, y + w * 1.6, 1.4], [1, y - w * 0.4, 1.4]])} fill={i % 2 ? '#FFFFFF' : shade(p.cloth, -0.55)} opacity={i % 2 ? 0.32 : 0.16} filter="url(#tc-soft)" />;
        })}
        <ellipse cx={S([1, 6, 5])[0]} cy={S([1, 6, 5])[1]} rx="175" ry="190" fill="url(#tc-lit)" />
        {/* Moth shadows crossing the light */}
        {[0, 1].map((i) => (
          <g key={i} opacity="0.24" filter="url(#tc-soft)">
            <animateMotion dur={`${[6, 4][i]}s`} begin={`-${i * 1.7}s`} repeatCount="indefinite" path={i ? 'M-250 60C-200 -120 -90 -160 -60 -40C-40 60 -210 170 -250 60Z' : 'M-90 20C-60 -140 -200 -110 -230 0C-250 90 -110 120 -90 20Z'} />
            <path d="M0 0C-14 -34 -52 -44 -64 -28C-62 -4 -36 12 -4 10C-28 18 -36 38 -20 44C-8 40 -2 26 0 14C2 26 8 40 20 44C36 38 28 18 4 10C36 12 62 -4 64 -28C52 -44 14 -34 0 0Z" fill={shade(p.cloth, -0.8)}>
              <animateTransform attributeName="transform" type="scale" values="1 1;0.45 1;1 1" dur="0.5s" repeatCount="indefinite" />
            </path>
          </g>
        ))}
      </g>
      {/* Bend and runway */}
      {Array.from({ length: strips }, (_, i) => {
        const qa = mix(0.39, 1, i / strips);
        const qb = Math.min(1, mix(0.39, 1, (i + 1.2) / strips));
        const [xa, za] = sweep(qa);
        const [xb, zb] = sweep(qb);
        return <polygon key={i} points={poly([[xa, Y0, za], [xa, Y1, za], [xb, Y1, zb], [xb, Y0, zb]])} fill={tone((qa + qb) / 2)} />;
      })}
      <polygon points={poly([[11.68, Y0, 0], ...[...end].reverse(), [11.68, Y1, 0]])} fill={tone(1)} />
      {/* Creases along the runway and a soft pool of light on it */}
      {[4.7, 5.6, 6.6, 7.4].map((y, i) => (
        <polyline key={y} points={poly([[2.4, y, 0.01], [6, y + 0.1 * (i % 2 ? 1 : -1), 0.01], [11.6, y + 0.05, 0.01]])} stroke={shade(p.cloth, i % 2 ? 0.7 : -0.4)} strokeWidth="2.5" fill="none" opacity="0.22" />
      ))}
      <g clipPath="url(#tc-floor)">
        <ellipse cx={S([4.6, 6, 0])[0]} cy={S([4.6, 6, 0])[1]} rx="250" ry="130" fill="url(#tc-lit)" opacity="0.75" />
      </g>
      <clipPath id="tc-floor"><polygon points={poly([[2, Y0, 0], [11.7, Y0, 0], [11.7, Y1, 0], [2, Y1, 0]])} /></clipPath>
      <polyline points={rail(Y1)} stroke={INK} strokeWidth="1.6" fill="none" />
      <polyline points={rail(Y0)} stroke={INK} strokeWidth="1.2" fill="none" />
      <polyline points={poly(topEdge)} stroke={INK} strokeWidth="1.4" fill="none" />
      <polyline points={poly(end)} stroke={INK} strokeWidth="1.6" fill="none" />
      {/* Guests asleep on the cloth */}
      {Array.from({ length: 13 }, (_, i) => {
        const [x, y] = S([1, mix(Y0 + 0.35, Y1 - 0.35, rand(i * 7.3 + 2)), mix(1.9, 6, rand(i * 3.7 + 1))]);
        const c = [p.moth1, p.moth3, p.lining, shade(p.moth3, -0.5), p.moth4][i % 5];
        const s = 0.9 + rand(i * 2.3) * 0.6;
        return (
          <g key={i} transform={`translate(${f1(x)} ${f1(y)}) skewY(-28) rotate(${f1((rand(i * 9.1) - 0.5) * 90)}) scale(${f1(s)})`}>
            <path d="M-1 -8Q-5 -13 -9 -14M1 -8Q5 -13 9 -14" stroke={INK} strokeWidth="1.3" fill="none" />
            <path d="M0 2C-3 10 -8 13 -11 10C-13 6 -8 2 0 0C8 2 13 6 11 10C8 13 3 10 0 2Z" fill={shade(c, -0.25)} stroke={INK} strokeWidth="1" />
            <path d="M0 -6C-7 -8 -16 -8 -18 -4C-17 2 -8 5 0 2C8 5 17 2 18 -4C16 -8 7 -8 0 -6Z" fill={c} stroke={INK} strokeWidth="1.1" />
            <path d="M-13 -5Q-11 -1 -12 1M13 -5Q11 -1 12 1" stroke={shade(c, -0.6)} strokeWidth="1.6" fill="none" />
            <ellipse cy="-3" rx="2.4" ry="5" fill={shade(c, -0.6)} />
          </g>
        );
      })}
      {/* Pole and pegs */}
      <polyline points={poly([[1, 3.1, TOP_Z + 0.06], [1, 8.9, TOP_Z + 0.06]])} stroke={shade('#8A6A46', -0.35)} strokeWidth="8" strokeLinecap="round" />
      <polyline points={poly([[1, 3.1, TOP_Z + 0.1], [1, 8.9, TOP_Z + 0.1]])} stroke="#A98354" strokeWidth="3.4" strokeLinecap="round" />
      {[4, 5, 6, 7, 8].map((y) => {
        const [x, yy] = S([1, y, TOP_Z]);
        return <rect key={y} x={x - 3} y={yy - 9} width="6" height="17" rx="2" fill="#E8C98A" stroke={INK} strokeWidth="1" />;
      })}
    </g>
  );
}

// ---- models -----------------------------------------------------------------------

const hem = (from: [number, number], to: [number, number], n: number, deep: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (k: number): [number, number] => [mix(from[0], to[0], k / n), mix(from[1], to[1], k / n)];
    const [mx, my] = [(a(i)[0] + a(i + 1)[0]) / 2, (a(i)[1] + a(i + 1)[1]) / 2];
    return `Q${f1(mx - deep * 0.25)} ${f1(my + deep)} ${f1(a(i + 1)[0])} ${f1(a(i + 1)[1])}`;
  }).join('');
const CLOAK = `M2 -116C-20 -118 -38 -88 -52 -26${hem([-52, -26], [0, -12], 5, 11)}Z`;
const LINING = `M0 -104C-16 -98 -30 -70 -38 -26${hem([-38, -26], [0, -20], 4, 9)}Z`;

// Timeline of one walk, as fractions of the loop.
const LAND = 0.08;
const STOP = 0.845;
const FLASH = 0.925;
const LIFT = 0.945;
const PHASE = 0.87; // where the first moth is at t = 0: posing, wings open
const at0 = S([2.7, 6, 5.2]);
const down = S([2.9, 6, 0]);
const stop = S([10.7, 6.1, 0]);
const away = S([11.6, 4.6, 8]);

/** A moth walking the cloth. Its cloak is a pair of forewings that swing open at the end of the runway. */
function Model({ c, p, i, front, look }: { c: string; p: P; i: number; front: boolean; look: number }) {
  const u0 = (PHASE + i * 0.25) % 1;
  const begin = `${-(u0 * LOOP).toFixed(2)}s`;
  const times = `0;${LAND};${STOP};${LIFT};1`;
  const dark = shade(c, -0.72);
  const line = shade(c, -0.38);
  const pale = shade(c, 0.6);
  const fur = shade(c, 0.5);
  // Static fallback for viewers without SMIL: where the moth is at t = 0.
  const k = clamp((u0 - LAND) / (STOP - LAND));
  const rest = u0 < LAND ? at0 : [mix(down[0], stop[0], k), mix(down[1], stop[1], k)];
  const visible = front ? u0 >= 0.7 : u0 < 0.7;
  const wingTurn = (deg: number) => (
    <animateTransform
      attributeName="transform"
      type="rotate"
      values={[deg, deg * 0.9, 0, 0, deg, deg, deg * 0.55, deg * 1.12, deg * 0.5, deg * 1.1].map((v) => `${f1(v)} 0 -108`).join(';')}
      keyTimes={`0;0.05;0.1;${STOP};${(STOP + 0.02).toFixed(3)};${LIFT};0.958;0.971;0.985;1`}
      dur={`${LOOP}s`}
      begin={begin}
      repeatCount="indefinite"
    />
  );
  const open = u0 > STOP;
  return (
    <g opacity={visible ? 1 : 0}>
      <animate attributeName="opacity" values={front ? '0;1' : '1;0'} keyTimes="0;0.7" calcMode="discrete" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
      {/* Shadow stays on the cloth while the moth lands and leaves. */}
      <g transform={`translate(${f1(rest[0])} ${f1(rest[1])})`}>
        <animateTransform attributeName="transform" type="translate" values={[down, down, stop, stop, stop].map((q) => q.map(f1).join(' ')).join(';')} keyTimes={times} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
        <ellipse cx="10" cy="4" rx="50" ry="17" fill="#0A120C" opacity="0.34" filter="url(#tc-soft)">
          <animate attributeName="opacity" values="0.04;0.34;0.34;0.34;0" keyTimes={times} dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
        </ellipse>
      </g>
      <g transform={`translate(${f1(rest[0])} ${f1(rest[1])})`}>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={[at0, down, stop, stop, away].map((q) => q.map(f1).join(' ')).join(';')}
          keyTimes={times}
          calcMode="spline"
          keySplines="0.2 0 0.4 1;0 0 1 1;0 0 1 1;0.6 0 0.9 0.6"
          dur={`${LOOP}s`}
          begin={begin}
          repeatCount="indefinite"
        />
        <g>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.035;0.965;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
          {/* Legs step in turn; the body rises on each step. */}
          {[-1, 1].map((s) => (
            <g key={s}>
              <Move v={s > 0 ? '0 0;3 -7;0 0' : '3 -7;0 0;3 -7'} dur={1} />
              <path d={`M${s * 7} -38Q${s * 11} -20 ${s * 8} -3`} stroke={dark} strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d={`M${s * 8 - 5} 1q5 -8 13 -1q1 3 -3 3h-8q-3 0 -2 -2Z`} fill={dark} />
            </g>
          ))}
          <g>
            <Move v="0 0;0 -4;0 0" dur={0.5} />
            {/* Hindwings: the bright lining */}
            {[1, -1].map((s) => (
              <g key={s} transform={`scale(${s} 1)`}>
                <g transform={open ? 'rotate(30 0 -108)' : undefined}>
                  {wingTurn(30)}
                  <path d={LINING} fill={p.lining} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
                  <path d={`M-33 -40${hem([-33, -40], [-2, -34], 4, 7)}`} stroke={shade(p.lining, -0.6)} strokeWidth="4" fill="none" />
                  <circle cx="-19" cy="-58" r="6.5" fill={shade(p.lining, -0.7)} />
                  <circle cx="-20" cy="-59" r="2.6" fill={shade(p.lining, 0.7)} />
                </g>
              </g>
            ))}
            <path d="M-13 -104C-17 -70 -11 -34 0 -22C11 -34 17 -70 13 -104Z" fill={shade(fur, -0.12)} stroke={INK} strokeWidth="1.4" />
            {[-84, -70, -56, -43].map((y, j) => <path key={y} d={`M${-14 + j} ${y}Q0 ${y + 7} ${14 - j} ${y}`} stroke={dark} strokeWidth="2.6" opacity="0.6" fill="none" />)}
            {/* Forewings: the cloak */}
            {[1, -1].map((s) => (
              <g key={s} transform={`scale(${s} 1)`}>
                <g transform={open ? 'rotate(62 0 -108)' : undefined}>
                  {wingTurn(62)}
                  <path d={CLOAK} fill={c} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
                  <path d={`M-49 -37${hem([-49, -37], [0, -24], 5, 9)}L0 -12L-52 -26Z`} fill={shade(c, -0.24)} opacity="0.8" />
                  <path d={`M-45 -52${hem([-45, -52], [-1, -40], 5, 9)}`} stroke={pale} strokeWidth="7" fill="none" />
                  <path d={`M-45 -52${hem([-45, -52], [-1, -40], 5, 9)}`} stroke={dark} strokeWidth="3.6" fill="none" />
                  <path d={`M-31 -86${hem([-31, -86], [-1, -78], 3, 8)}`} stroke={pale} strokeWidth="6" fill="none" />
                  <path d={`M-31 -86${hem([-31, -86], [-1, -78], 3, 8)}`} stroke={dark} strokeWidth="3" fill="none" />
                  {look === 1 && [[-30, -62, 9, 6], [-12, -56, 7, 5], [-36, -33, 7, 4], [-14, -26, 7, 4], [-15, -98, 7, 4]].map(([x, y, a, b]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={a} ry={b} fill="#5B3220" />)}
                  {look !== 1 && <><circle cx="-23" cy="-65" r="7.5" fill={dark} /><circle cx="-23" cy="-65" r="4.8" fill={pale} /><circle cx="-23" cy="-65" r="2.2" fill={dark} /></>}
                  <path d="M2 -114C-12 -92 -20 -60 -26 -22M2 -114C-6 -84 -8 -54 -10 -18" stroke={line} strokeWidth="1.2" opacity="0.6" fill="none" />
                </g>
              </g>
            ))}
            {/* Collar */}
            {Array.from({ length: 15 }, (_, j) => {
              const a = mix(Math.PI * 1.08, -Math.PI * 0.08, j / 14);
              return <path key={j} d={`M0 -116Q${f1(Math.cos(a) * 17)} ${f1(-114 + Math.sin(a) * 6)} ${f1(Math.cos(a) * 27)} ${f1(-110 + Math.sin(a) * 19)}`} stroke={shade(fur, j % 3 ? 0.2 : -0.22)} strokeWidth="8" strokeLinecap="round" fill="none" />;
            })}
            {/* Head */}
            <circle cy="-131" r="15" fill={shade(fur, -0.12)} stroke={INK} strokeWidth="1.4" />
            {[-1, 1].map((s) => (
              <g key={s}>
                <circle cx={s * 7.5} cy="-131" r="5.6" fill="#10150F" />
                <circle cx={s * 7.5 - 1.6} cy="-133" r="1.8" fill="#FFFFFF" />
                <g>
                  <Move type="rotate" v={`${s * -3} 0 -140;${s * 4} 0 -140;${s * -3} 0 -140`} dur={2} begin={i * 0.4} />
                  <path d={`M${s * 5} -143Q${s * 12} -166 ${s * 35} -174`} stroke={dark} strokeWidth="2.6" fill="none" strokeLinecap="round" />
                  <path
                    d={[0.24, 0.38, 0.52, 0.66, 0.8, 0.92].map((t) => {
                      const x = (1 - t) ** 2 * 5 + 2 * (1 - t) * t * 12 + t * t * 35;
                      const y = (1 - t) ** 2 * -143 + 2 * (1 - t) * t * -166 + t * t * -174;
                      const l = 10 * Math.sin(Math.PI * (0.2 + t * 0.7));
                      return `M${f1(s * x)} ${f1(y)}l${f1(s * l * 0.35)} ${f1(-l)}M${f1(s * x)} ${f1(y)}l${f1(s * l)} ${f1(l * 0.3)}`;
                    }).join('')}
                    stroke={dark}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            ))}
          </g>
        </g>
      </g>
    </g>
  );
}

// ---- people ------------------------------------------------------------------------

const SKIN = ['#F0C9A4', '#8A5A3C', '#C98F63', '#5E3B28', '#E8B58C', '#A9714A'];

/** Somebody sitting on a bench. `back` for the near row, who face away from us. */
function Person({ x, y, coat, hat, skin, back = false, hold, seed }: { x: number; y: number; coat: string; hat: string; skin: string; back?: boolean; hold?: 'torch' | 'phone' | 'cup' | 'book'; seed: number }) {
  const [px, py] = S([x, y, 0.5]);
  const leg = shade(coat, -0.6);
  return (
    <g transform={`translate(${f1(px)} ${f1(py)})`}>
      {!back && (
        <g stroke={leg} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M6 -4L-10 6L-10 26" />
          <path d="M-7 -8L-22 0L-22 20" />
          <path d="M-12 28h-5M-24 22h-5" stroke="#1B1A16" strokeWidth="8" />
        </g>
      )}
      <g>
        <Move type="rotate" v={`-1.5;1.8;-1.5`} dur={[4, 6, 3][seed % 3]} begin={seed * 0.7} />
        <path d="M-17 2C-20 -26 -16 -44 0 -45C16 -44 20 -26 17 2Q0 8 -17 2Z" fill={coat} stroke={INK} strokeWidth="1.4" />
        <path d="M6 -43C16 -40 19 -24 17 2Q12 5 6 5Z" fill={shade(coat, -0.3)} />
        {/* Rim of lamplight on the side facing the cloth */}
        <path d={back ? 'M8 -43C15 -40 18 -26 17 -4' : 'M-9 -43C-16 -38 -18 -26 -17 -4'} stroke={blend(coat, '#FFE9B8', 0.6)} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M-12 -44Q0 -36 12 -44L12 -37Q0 -29 -12 -37Z" fill={hat} stroke={INK} strokeWidth="1" />
        <circle cy="-56" r="13" fill={back ? shade(skin, -0.45) : skin} stroke={INK} strokeWidth="1.3" />
        {!back && <><circle cx="-8" cy="-55" r="1.7" fill="#17130F" /><circle cx="0" cy="-54" r="1.7" fill="#17130F" /><path d="M-7 -49q3 3 6 1" stroke="#17130F" strokeWidth="1.4" fill="none" strokeLinecap="round" /></>}
        <path d="M-14 -58C-14 -75 14 -75 14 -58Q0 -64 -14 -58Z" fill={hat} stroke={INK} strokeWidth="1.3" />
        <path d="M-14.5 -57Q0 -64 14.5 -57" stroke={shade(hat, 0.35)} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <circle cy="-73" r="4.6" fill={shade(hat, 0.45)} stroke={INK} strokeWidth="1" />
        {hold === 'phone' && (
          <g>
            <path d="M-12 -30L-24 -44" stroke={shade(coat, 0.1)} strokeWidth="8" strokeLinecap="round" />
            <rect x="-32" y="-62" width="13" height="21" rx="2.5" fill="#12181A" stroke={INK} />
            <rect x="-30.5" y="-60" width="10" height="17" rx="1" fill="#DFF7C9"><Loop v="1;0.72;1;0.9;1" dur={2} /></rect>
          </g>
        )}
        {hold === 'cup' && (
          <g>
            <path d="M-10 -28L-20 -22" stroke={shade(coat, 0.1)} strokeWidth="8" strokeLinecap="round" />
            <path d="M-28 -32h12l-2 12h-8Z" fill="#E9E2CC" stroke={INK} strokeWidth="1.1" />
            {[0, 1].map((k) => <path key={k} d="M-22 -36q-4 -6 0 -11t0 -11" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0"><Loop v="0;0.55;0" dur={3} begin={k * 1.5} /><Move v="0 4;0 -4;0 -10" dur={3} begin={k * 1.5} /></path>)}
          </g>
        )}
        {hold === 'book' && (
          <g>
            <path d="M-26 -18l14 -6l14 8l-14 7Z" fill="#F3EFD6" stroke={INK} strokeWidth="1.1" />
            <path d="M-19 -19l8 4M-15 -21l8 4" stroke="#8B8A78" strokeWidth="1.3" />
            <path d="M8 -26L-2 -20" stroke={shade(coat, 0.1)} strokeWidth="7" strokeLinecap="round" />
          </g>
        )}
        {hold === 'torch' && (
          <g>
            <path d="M-26 -22L-54 14L-24 22Z" fill="#FF5A3C" opacity="0.28"><Loop v="0.3;0.2;0.3" dur={2} begin={seed} /></path>
            <path d="M-10 -30L-22 -27" stroke={shade(coat, 0.1)} strokeWidth="8" strokeLinecap="round" />
            <path d="M-20 -32l-9 5l3 7l9 -6Z" fill="#2B2F2A" stroke={INK} />
            <circle cx="-27" cy="-23" r="3.6" fill="#FF6A4A" />
          </g>
        )}
      </g>
    </g>
  );
}

function Bench({ x, y, w }: { x: number; y: number; w: number }) {
  const bark = '#6A4C33';
  return (
    <g>
      <polygon points={poly([[x, y + 0.6, 0], [x + w, y + 0.6, 0], [x + w + 0.2, y + 1.1, 0], [x + 0.2, y + 1.1, 0]])} fill="#040806" opacity="0.4" filter="url(#tc-soft)" />
      <IsoBox x={x + 0.3} y={y + 0.08} w={0.35} d={0.44} h={0.24} color={shade(bark, -0.25)} u={U} ink={{ stroke: INK }} />
      <IsoBox x={x + w - 0.65} y={y + 0.08} w={0.35} d={0.44} h={0.24} color={shade(bark, -0.25)} u={U} ink={{ stroke: INK }} />
      <IsoBox x={x} y={y} z={0.24} w={w} d={0.6} h={0.24} color={bark} u={U} ink={{ stroke: INK }} />
      {[0.2, 0.4].map((k) => <polyline key={k} points={poly([[x + 0.1, y + k, 0.485], [x + w - 0.1, y + k, 0.485]])} stroke={shade(bark, -0.3)} strokeWidth="1.2" fill="none" />)}
    </g>
  );
}

/** Stands at the end of the runway with a plate camera on a tripod. Its flash is the scene's moment. */
function Photographer({ p }: { p: P }) {
  const [x, y] = S([13.1, 3.7, 0]);
  const coat = shade(p.lining, -0.1);
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <ellipse cx="6" cy="2" rx="56" ry="17" fill="#040806" opacity="0.42" filter="url(#tc-soft)" />
      <g stroke="#2B2A22" strokeWidth="4.5" strokeLinecap="round"><path d="M-34 -62L-52 6M-34 -62L-32 12M-34 -62L-14 2" /></g>
      <path d="M22 -44L16 0M34 -44L36 2" stroke="#232A33" strokeWidth="11" strokeLinecap="round" />
      <path d="M10 2h9M31 4h9" stroke="#14130F" strokeWidth="8" strokeLinecap="round" />
      <g>
        <Move type="rotate" v="-1;1.5;-1" dur={3} />
        <path d="M10 -40C6 -74 12 -96 28 -97C46 -96 50 -72 46 -40Q28 -34 10 -40Z" fill={coat} stroke={INK} strokeWidth="1.4" />
        <path d="M34 -96C46 -92 49 -70 46 -40Q40 -37 34 -37Z" fill={shade(coat, -0.32)} />
        <path d="M16 -82L-16 -76" stroke={shade(coat, 0.12)} strokeWidth="10" strokeLinecap="round" />
        <circle cx="-18" cy="-76" r="5" fill={SKIN[2]} />
        <circle cx="25" cy="-110" r="13.5" fill={SKIN[2]} stroke={INK} strokeWidth="1.3" />
        <circle cx="17" cy="-110" r="1.7" fill="#17130F" />
        <path d="M11 -115C12 -130 40 -131 39 -112Q26 -119 11 -115Z" fill="#26241E" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="22" cy="-116" rx="19" ry="4" fill="#26241E" transform="rotate(-8 22 -116)" />
      </g>
      <path d="M-50 -88L-20 -96L-12 -66L-44 -58Z" fill="#7A4E30" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M-50 -88L-66 -82L-62 -58L-44 -58Z" fill="#2E2A24" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      <ellipse cx="-65" cy="-70" rx="6" ry="12" fill="#9BB0B4" stroke={INK} strokeWidth="1.4" transform="rotate(-8 -65 -70)" />
      <path d="M-34 -92L-38 -112" stroke="#2E2A24" strokeWidth="4" />
      <ellipse cx="-42" cy="-122" rx="13" ry="15" fill="#D6D8CC" stroke={INK} strokeWidth="1.3" />
      <circle cx="-45" cy="-121" r="5" fill="#FFF8DC" />
    </g>
  );
}

const FLASH_AT = (((FLASH - PHASE) * LOOP) % 3) / 3; // each of the four moths gets one, three seconds apart
const flashTimes = [0, FLASH_AT - 0.008, FLASH_AT, FLASH_AT + 0.05, FLASH_AT + 0.16, 1].map((n) => n.toFixed(3)).join(';');

function Spark({ children, peak }: { children: ReactNode; peak: number }) {
  return (
    <g opacity="0">
      <animate attributeName="opacity" values={`0;0;${peak};${peak * 0.7};0;0`} keyTimes={flashTimes} dur="3s" repeatCount="indefinite" />
      {children}
    </g>
  );
}

export default function TheCollection(p: P) {
  const day = isDay(p);
  const [lx, ly] = S([2.6, 6, 4.9]);
  const [cx, cy] = S([13.1, 3.7, 0]);
  const horizon = 372;
  const models = [
    { c: p.moth1, look: 0 },
    { c: p.moth2, look: 1 },
    { c: p.moth3, look: 0 },
    { c: p.moth4, look: 2 },
  ];
  const signAt = S([8.95, 11.35, 0.98]);
  const coats = [p.coats, shade(p.lining, -0.2), shade(p.moth3, -0.25), shade(p.coats, 0.3), '#6B7A8C', shade(p.moth4, -0.3)];
  const near = (n: number) => blend(p.trees, p.skyBottom, n);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="tc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="tc-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={blend(p.ground, p.trees, 0.55)} />
          <stop offset="0.45" stopColor={p.ground} />
          <stop offset="1" stopColor={blend(p.ground, p.trees, 0.85)} />
        </linearGradient>
        <radialGradient id="tc-lit">
          <stop offset="0" stopColor="#FFF9DE" stopOpacity="0.95" />
          <stop offset="0.45" stopColor={shade(p.lamp, 0.55)} stopOpacity="0.4" />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tc-glow">
          <stop offset="0" stopColor={p.lamp} stopOpacity={day ? 0.4 : 0.62} />
          <stop offset="0.35" stopColor={p.lamp} stopOpacity={day ? 0.12 : 0.2} />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tc-moon">
          <stop offset="0" stopColor="#FFF6D8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFF6D8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tc-flash">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.3" stopColor="#FFFBE8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFFBE8" stopOpacity="0" />
        </radialGradient>
        <filter id="tc-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id="tc-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2" /></filter>
      </defs>

      {/* ── The wood ── */}
      <rect width="1200" height="900" fill="url(#tc-sky)" />
      {!day && Array.from({ length: 34 }, (_, i) => (
        <circle key={i} cx={f1(rand(i * 3.1) * 1200)} cy={f1(rand(i * 7.7) * 250)} r={f1(0.7 + rand(i * 1.3) * 1.3)} fill="#FFFBE6"><Loop v="0.2;0.95;0.2" dur={[2, 3, 4][i % 3]} begin={+(rand(i * 5.9) * 4).toFixed(2)} /></circle>
      ))}
      {p.moon && (
        <g>
          <circle cx="905" cy="128" r="165" fill="url(#tc-moon)" />
          <circle cx="905" cy="128" r="46" fill="#FFF3D0" />
          <circle cx="890" cy="116" r="8" fill="#E9D9AE" /><circle cx="920" cy="140" r="6" fill="#E9D9AE" /><circle cx="912" cy="108" r="4" fill="#E9D9AE" />
        </g>
      )}
      {[0, 1, 2].map((layer) => (
        <g key={layer} fill={near([0.62, 0.36, 0.14][layer])}>
          {Array.from({ length: [15, 11, 8][layer] }, (_, i) => {
            const n = [15, 11, 8][layer];
            const x = ((i + 0.5 + (rand(i * 3.7 + layer * 9) - 0.5) * 0.8) / n) * 1260 - 30;
            if (layer === 2 && x > 330 && x < 800) return null; // clear the middle for the cloth
            if (p.moon && Math.abs(x - 905) < 95) return null; // and a gap for the moon
            return <path key={i} d={trunk(x, horizon + 14 + layer * 16, [11, 19, 32][layer] * (0.7 + rand(i * 2.1 + layer) * 0.6), (rand(i * 5.1 + layer) - 0.5) * 60, i * 1.9 + layer * 7)} />;
          })}
          {layer < 2 && <rect x="0" y={horizon - 150 + layer * 70} width="1200" height={190 - layer * 60} fill={p.skyBottom} opacity="0.16" filter="url(#tc-blur)" />}
        </g>
      ))}
      {/* Undergrowth along the edge of the clearing */}
      {Array.from({ length: 30 }, (_, i) => (
        <ellipse key={i} cx={f1((i / 29) * 1240 - 20)} cy={f1(horizon + 18 + rand(i * 4.7) * 20)} rx={f1(38 + rand(i * 2.7) * 34)} ry={f1(22 + rand(i * 6.1) * 26)} fill={shade(near(0.12), (rand(i * 1.1) - 0.5) * 0.14)} />
      ))}
      <path d={`M-10 ${horizon + 44}Q300 ${horizon + 16} 600 ${horizon + 26}T1210 ${horizon + 40}V910H-10Z`} fill="url(#tc-ground)" />
      <ellipse cx={OX - 30} cy="560" rx="610" ry="290" fill="url(#tc-glow)" opacity="0.85" />
      {/* Leaf litter and tufts */}
      {Array.from({ length: 120 }, (_, i) => {
        const x = rand(i * 2.3) * 1200;
        const y = mix(horizon + 60, 890, rand(i * 5.1));
        const c = [p.lining, p.coats, shade(p.ground, 0.24), shade(p.ground, -0.3)][i % 4];
        return i % 3 ? (
          <ellipse key={i} cx={f1(x)} cy={f1(y)} rx="5.5" ry="2.3" transform={`rotate(${Math.round(rand(i * 9.7) * 180)} ${f1(x)} ${f1(y)})`} fill={c} opacity="0.5" />
        ) : (
          <path key={i} d={`M${f1(x)} ${f1(y)}q-3 -9 -8 -13M${f1(x)} ${f1(y)}q0 -10 1 -17M${f1(x)} ${f1(y)}q3 -8 9 -11`} stroke={shade(p.ground, i % 2 ? 0.2 : -0.25)} strokeWidth="2" fill="none" strokeLinecap="round" />
        );
      })}

      <g transform={`translate(${OX} ${OY}) scale(${ZOOM})`}>
        {/* ── The two trees that hold the cloth ── */}
        {[[1, 3.1, 46, 0.6], [1, 8.9, 54, 3.7]].map(([x, y, w, s], i) => {
          const [tx, ty] = S([x, y, 0]);
          return (
            <g key={i}>
              <ellipse cx={tx} cy={ty + 6} rx={w * 1.5} ry={w * 0.5} fill="#040806" opacity="0.4" filter="url(#tc-soft)" />
              <g transform={`translate(${f1(tx - 300)} ${f1(ty - 620)})`}>
                <path d={trunk(300, 630, w, i ? -30 : 26, s)} fill={blend(p.trees, '#6B4A30', day ? 0.6 : 0.4)} stroke={INK} strokeWidth="1.5" />
                {Array.from({ length: 16 }, (_, k) => (
                  <path key={k} d={`M${f1(300 + (rand(k * 3.3 + s) - 0.5) * w * 0.7)} ${620 - k * 38}q${f1((rand(k + s) - 0.5) * 8)} -14 0 -26`} stroke={shade(p.trees, -0.35)} strokeWidth="2.2" fill="none" strokeLinecap="round" />
                ))}
                {/* The side towards the lamp catches the light. */}
                <path d={i ? `M${300 + w * 0.42} 600Q${300 + w * 0.44} 430 ${288 + w * 0.36} 260` : `M${300 - w * 0.42} 600Q${300 - w * 0.44} 430 ${310 - w * 0.36} 260`} stroke={shade(p.lamp, 0.2)} strokeWidth="4" opacity="0.5" fill="none" strokeLinecap="round" />
              </g>
            </g>
          );
        })}

        {/* ── Far row ── */}
        <Bench x={3.3} y={2.2} w={2.6} />
        <Person x={3.9} y={2.5} coat={coats[0]} hat={p.lining} skin={SKIN[0]} hold="phone" seed={1} />
        <Person x={5.2} y={2.5} coat={coats[2]} hat={shade(p.coats, -0.3)} skin={SKIN[3]} hold="cup" seed={2} />
        <Bench x={7} y={2.2} w={2.6} />
        <Person x={7.6} y={2.5} coat={coats[5]} hat="#F3EFD6" skin={SKIN[4]} hold="book" seed={3} />
        <Person x={8.9} y={2.5} coat={coats[4]} hat={p.moth3} skin={SKIN[1]} hold="torch" seed={4} />

        <Cloth p={p} />

        {/* ── Lamp ── */}
        <path d={`M${lx} ${ly - 24}Q${lx - 4} ${ly - 160} ${lx + 26} ${-OY - 10}`} stroke="#0D120E" strokeWidth="2.6" fill="none" />
        <circle cx={lx} cy={ly} r="235" fill="url(#tc-glow)"><Loop v="1;0.88;1;0.94;1" dur={3} /></circle>
        <path d={`M${lx - 6} ${ly - 18}C${lx - 8} ${ly - 12} ${lx - 17} ${ly - 8} ${lx - 17} ${ly + 3}A17 17 0 0 0 ${lx + 17} ${ly + 3}C${lx + 17} ${ly - 8} ${lx + 8} ${ly - 12} ${lx + 6} ${ly - 18}Z`} fill="#FFFDF0" stroke={shade(p.lamp, -0.2)} strokeWidth="1.6" />
        <path d={`M${lx - 5} ${ly - 10}L${lx - 7} ${ly + 5}L${lx - 2} ${ly - 1}L${lx} ${ly + 6}L${lx + 2} ${ly - 1}L${lx + 7} ${ly + 5}L${lx + 5} ${ly - 10}`} stroke={shade(p.lamp, -0.12)} strokeWidth="2.2" fill="none" strokeLinejoin="round"><Loop v="1;0.6;1;1;0.75;1" dur={2} /></path>
        <rect x={lx - 8} y={ly - 36} width="16" height="19" rx="3" fill="#23261F" stroke={INK} />
        {/* Small moths round the lamp */}
        {Array.from({ length: 7 }, (_, i) => {
          const a = 38 + i * 11;
          const b = 22 + ((i * 7) % 30);
          const s = i % 2;
          return (
            <g key={i}>
              <animateMotion dur={`${[2, 3, 4][i % 3]}s`} begin={`${-(i * 0.63).toFixed(2)}s`} repeatCount="indefinite" path={`M${f1(lx - a)} ${f1(ly)}A${a} ${b} ${i * 17 - 40} 0 ${s} ${f1(lx + a)} ${f1(ly)}A${a} ${b} ${i * 17 - 40} 0 ${s} ${f1(lx - a)} ${f1(ly)}`} />
              <path d="M0 0C-3 -7 -10 -8 -11 -4C-10 0 -5 2 0 1C5 2 10 0 11 -4C10 -8 3 -7 0 0Z" fill={i % 3 ? '#FFF6DC' : p.moth3} stroke="rgba(40,28,10,0.55)" strokeWidth="0.9">
                <animateTransform attributeName="transform" type="scale" values="1 1;0.3 1;1 1" dur="0.25s" repeatCount="indefinite" />
              </path>
            </g>
          );
        })}

        {/* ── The show ── */}
        {models.map((m, i) => <Model key={i} {...m} p={p} i={i} front={false} />)}
        {models.map((m, i) => <Model key={i} {...m} p={p} i={i} front />)}

        <Photographer p={p} />

        {/* ── Near row, backs to us ── */}
        <Bench x={2.6} y={9.2} w={2.6} />
        <Person x={3.2} y={9.5} coat={coats[3]} hat={p.moth4} skin={SKIN[1]} back seed={5} />
        <Person x={4.5} y={9.5} coat={coats[1]} hat="#F3EFD6" skin={SKIN[0]} back seed={6} />
        <Bench x={6.1} y={9.2} w={2.6} />
        <Person x={6.7} y={9.5} coat={coats[4]} hat={p.moth1} skin={SKIN[5]} back seed={7} />
        <Person x={8} y={9.5} coat={coats[0]} hat={p.lining} skin={SKIN[2]} back seed={8} />

        {/* ── Sign, basket of pots, flask ── */}
        <polygon points={poly([[8.7, 11.4, 0], [10.7, 11.4, 0], [10.9, 12.1, 0], [8.9, 12.1, 0]])} fill="#040806" opacity="0.4" filter="url(#tc-soft)" />
        <IsoBox x={8.7} y={11.15} z={0.12} w={2} d={0.14} h={1.55} color="#2A3329" u={U} ink={{ stroke: INK }} />
        <polygon points={poly([[8.82, 11.3, 0.24], [10.58, 11.3, 0.24], [10.58, 11.3, 1.55], [8.82, 11.3, 1.55]])} fill="#131A15" stroke="#B98F57" strokeWidth="3" strokeLinejoin="round" />
        <g transform={`translate(${f1(signAt[0])} ${f1(signAt[1])}) matrix(0.866 0.5 0 1 0 0)`}>
          <text x="38" y="2" textAnchor="middle" fontFamily={FONTS.bodoni} fontSize={Math.min(22, 132 / Math.max(5, p.sign.length))} fill="#F3EFD6">{p.sign}</text>
          <text x="38" y="24" textAnchor="middle" fontFamily={FONTS.familjen} fontWeight="500" fontSize={Math.min(13.5, 140 / Math.max(8, p.count.length))} fill={shade(p.lamp, 0.25)}>{p.count}</text>
        </g>
        <IsoBox x={4.2} y={11} w={1.2} d={0.8} h={0.5} color="#B98F57" u={U} ink={{ stroke: INK }} />
        {[0.14, 0.28].map((k) => <polyline key={k} points={poly([[4.2, 11.8, k], [5.4, 11.8, k], [5.4, 11, k]])} stroke="#7A5930" strokeWidth="1.4" fill="none" />)}
        {[[4.5, 11.3], [4.95, 11.3], [4.7, 11.6], [5.15, 11.6]].map(([x, y], i) => {
          const [px, py] = S([x, y, 0.5]);
          return (
            <g key={i}>
              <rect x={f1(px - 7)} y={f1(py - 19)} width="14" height="20" rx="4" fill="#E9F4EA" fillOpacity="0.55" stroke={INK} strokeWidth="1.1" />
              <rect x={f1(px - 7.5)} y={f1(py - 23)} width="15" height="6" rx="2" fill={[p.moth1, p.lining, p.moth4, p.moth3][i]} stroke={INK} strokeWidth="1" />
            </g>
          );
        })}

        {/* ── Moment: the flash ── */}
        <Spark peak={1}>
          <circle cx={cx - 42} cy={cy - 122} r="210" fill="url(#tc-flash)" />
          <path d={`M${f1(cx - 42)} ${f1(cy - 212)}L${f1(cx - 36)} ${f1(cy - 128)}L${f1(cx + 60)} ${f1(cy - 122)}L${f1(cx - 36)} ${f1(cy - 116)}L${f1(cx - 42)} ${f1(cy - 32)}L${f1(cx - 48)} ${f1(cy - 116)}L${f1(cx - 144)} ${f1(cy - 122)}L${f1(cx - 48)} ${f1(cy - 128)}Z`} fill="#FFFFFF" />
        </Spark>
      </g>

      {/* ── Canopy and foreground, out of the light ── */}
      <Leaves x={130} y={-50} r={175} c={near(0.05)} n={22} seed={3} />
      <Leaves x={600} y={-66} r={125} c={near(0.05)} n={17} seed={11} />
      <Leaves x={1110} y={-54} r={150} c={near(0.05)} n={19} seed={21} />
      <Fern x={96} y={905} s={1.75} c={blend(p.trees, p.coats, 0.3)} />
      <Fern x={235} y={915} s={1.15} c={blend(p.trees, p.coats, 0.42)} flip={-1} />
      <Fern x={1120} y={908} s={1.7} c={blend(p.trees, p.coats, 0.3)} flip={-1} />
      <Fern x={985} y={916} s={1.05} c={blend(p.trees, p.coats, 0.42)} />
      {/* Fireflies */}
      {!day && Array.from({ length: 16 }, (_, i) => {
        const x = i % 2 ? 40 + rand(i * 3.3) * 280 : 860 + rand(i * 3.3) * 310;
        const y = 420 + rand(i * 6.7) * 400;
        return (
          <g key={i}>
            <Move v={`0 0;${f1((rand(i) - 0.5) * 60)} ${f1(-20 - rand(i * 2) * 30)};0 0`} dur={[6, 4, 12][i % 3]} begin={i * 0.8} />
            <circle cx={f1(x)} cy={f1(y)} r="9" fill={p.moth1} opacity="0.2"><Loop v="0;0.3;0;0;0" dur={[3, 4, 2][i % 3]} begin={+(i * 0.37).toFixed(2)} /></circle>
            <circle cx={f1(x)} cy={f1(y)} r="2.6" fill={shade(p.moth1, 0.5)}><Loop v="0.1;1;0.1;0.1;0.1" dur={[3, 4, 2][i % 3]} begin={+(i * 0.37).toFixed(2)} /></circle>
          </g>
        );
      })}
      <Spark peak={0.13}><rect width="1200" height="900" fill="#FFFBE8" /></Spark>
    </svg>
  );
}
