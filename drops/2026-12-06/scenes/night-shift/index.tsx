import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, toggle } from '@/lib/params';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { IsoBox, IsoCylinder, iso, pts, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Night Shift',
  description:
    'Landing-page hero for Lull: an isometric bedroom corner at night where a phone lies sideways on its dock on the nightstand, glowing as a cherry LED clock. Stars twinkle, the lamp breathes, the charge pips run, and once a loop the alarm fires: the phone buzzes, sound rings out and the window flushes with sunrise.',
  tags: ['hero', 'isometric', 'bedroom', 'clock', 'alarm', 'night', 'animated svg', 'lull'],
};

// Every SMIL duration divides this loop (8, 4, 2, 1 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 8 };

export const schema = z.object({
  backdrop: color('Backdrop').default('#1C060B'),
  wall: color('Walls').default('#4A1420'),
  floor: color('Floor').default('#3A0F18'),
  stand: color('Nightstand').default('#6B1E2C'),
  bed: color('Bedding').default('#F5C6AA'),
  phone: color('Phone').default('#FFE8E0'),
  led: color('LED clock').default('#E3173E'),
  lamp: color('Lamp light').default('#F7B32B'),
  skyTop: color('Night sky top').default('#12030A'),
  skyBottom: color('Night sky bottom').default('#3F1019'),
  sunrise: color('Sunrise').default('#F5C6AA'),
  alarm: toggle('Alarm moment').default(true),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  dawn: { backdrop: '#2B1B2E', wall: '#6B3B5E', floor: '#45293F', stand: '#8C4A63', skyTop: '#45293F', skyBottom: '#FF8E5E', sunrise: '#FFD27F', led: '#FF4D6A' },
  'ink-gold': { backdrop: '#0B0B0D', wall: '#26262B', floor: '#1C1C20', stand: '#3A3328', bed: '#E8D9B5', phone: '#F3EDE2', led: '#C9A45C', lamp: '#E8D9B5', skyTop: '#060608', skyBottom: '#1C1C20', sunrise: '#C9A45C' },
  'deep-sea': { backdrop: '#01131B', wall: '#0B3A4B', floor: '#06303F', stand: '#145A6E', bed: '#BFE9E1', phone: '#E6FFFA', led: '#2EF2C4', lamp: '#FF7A59', skyTop: '#010D13', skyBottom: '#06303F', sunrise: '#FF7A59' },
  quiet: { alarm: false },
};

type P = z.infer<typeof schema>;

const U = 38;
const LOOP = scene.loop;
const OX = 560;
const OY = 352;
const C30 = Math.cos(Math.PI / 6);
const INK = 'rgba(18,3,8,0.6)';
const ink = { stroke: INK, strokeWidth: 1.2 };
const MOMENT = 0.53; // the alarm fires at ~4.2 s of 8 (peaks just after)

const S = (p: P3) => iso(p, U);
const poly = (ps: P3[]) => pts(ps, U);
const kt = (...t: number[]) => t.map((v) => Math.min(1, Math.max(0, v)).toFixed(4)).join(';');

/** A group drawn in a left-facing plane (y = const): local x runs along world +x, local y runs down. */
function PlaneY({ y, x0, zTop, children }: { y: number; x0: number; zTop: number; children: ReactNode }) {
  const [sx, sy] = S([x0, y, zTop]);
  return <g transform={`matrix(${C30 * U} ${0.5 * U} 0 ${U} ${sx} ${sy})`}>{children}</g>;
}
/** A group drawn in a right-facing plane (x = const): local x runs along world +y, local y runs down. */
function PlaneX({ x, y0, zTop, children }: { x: number; y0: number; zTop: number; children: ReactNode }) {
  const [sx, sy] = S([x, y0, zTop]);
  return <g transform={`matrix(${-C30 * U} ${0.5 * U} 0 ${U} ${sx} ${sy})`}>{children}</g>;
}

// ---- seven-segment digits, in plane units (one digit is 0.6 × 1.04 when scaled by 0.01) ----
const DIG: Record<string, string> = { '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '0': 'abcdef', '7': 'abc' };
const ST = 12;
function seg(k: string) {
  const [x0, x1, ym, y1] = [0, 60, 52, 104];
  const h = (y: number) => `${x0 + ST * 0.75},${y} ${x0 + ST * 1.25},${y - ST / 2} ${x1 - ST * 1.25},${y - ST / 2} ${x1 - ST * 0.75},${y} ${x1 - ST * 1.25},${y + ST / 2} ${x0 + ST * 1.25},${y + ST / 2}`;
  const v = (x: number, ya: number, yb: number) => `${x},${ya + ST * 0.75} ${x + ST / 2},${ya + ST * 1.25} ${x + ST / 2},${yb - ST * 1.25} ${x},${yb - ST * 0.75} ${x - ST / 2},${yb - ST * 1.25} ${x - ST / 2},${ya + ST * 1.25}`;
  return { a: h(ST / 2), g: h(ym), d: h(y1 - ST / 2), f: v(x0 + ST / 2, 0, ym), e: v(x0 + ST / 2, ym, y1), b: v(x1 - ST / 2, 0, ym), c: v(x1 - ST / 2, ym, y1) }[k]!;
}
function Digit({ ch, x, c, ghost = true }: { ch: string; x: number; c: string; ghost?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {'abcdefg'.split('').map((k) => (DIG[ch]?.includes(k) ? <polygon key={k} points={seg(k)} fill={c} /> : ghost ? <polygon key={k} points={seg(k)} fill={c} opacity={0.08} /> : null))}
    </g>
  );
}

function Star({ x, y, r, i }: { x: number; y: number; r: number; i: number }) {
  const dur = [2, 4, 1][i % 3];
  return (
    <circle cx={x} cy={y} r={r} fill="#FFF3EA">
      <animate attributeName="opacity" values="1;0.25;1" dur={`${dur}s`} begin={`-${(rand(i * 3.3) * dur).toFixed(2)}s`} repeatCount="indefinite" />
    </circle>
  );
}

export default function NightShift(p: P) {
  // Phone geometry (world units)
  const PX0 = 3.7, PX1 = 8.3, PY = 5.55, PT = 0.28, PZ0 = 3.95, PZ1 = 6.6;
  const SY = PY + PT; // screen plane
  const phoneC = S([(PX0 + PX1) / 2, SY, (PZ0 + PZ1) / 2]);
  const buzzKeys = (() => {
    const vals: string[] = ['0 0', '0 0'];
    const times: number[] = [0, MOMENT];
    for (let i = 1; i <= 14; i++) {
      vals.push(`${i % 2 ? -3.2 : 3.2} ${i % 3 === 0 ? -1 : 0}`);
      times.push(MOMENT + i * 0.006);
    }
    vals.push('0 0', '0 0');
    times.push(MOMENT + 0.1, 1);
    return { values: vals.join(';'), keyTimes: kt(...times) };
  })();
  const moment = (vals: string) => ({ values: vals, keyTimes: kt(0, MOMENT, MOMENT + 0.04, MOMENT + 0.2, 1), dur: `${LOOP}s`, repeatCount: 'indefinite' as const });

  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ns-bg" cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor={shade(p.backdrop, 0.12)} />
          <stop offset="1" stopColor={shade(p.backdrop, -0.35)} />
        </radialGradient>
        <linearGradient id="ns-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="1" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="ns-dawn" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={p.sunrise} />
          <stop offset="0.6" stopColor={shade(p.sunrise, -0.1)} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.sunrise} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ns-led" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.led} stopOpacity="0.65" />
          <stop offset="1" stopColor={p.led} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ns-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={p.lamp} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ns-warm" cx="0.62" cy="0.3" r="0.7">
          <stop offset="0" stopColor={p.sunrise} stopOpacity="0.55" />
          <stop offset="1" stopColor={p.sunrise} stopOpacity="0" />
        </radialGradient>
        <filter id="ns-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="ns-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="ns-win">
          <rect x="0" y="0" width="4.2" height="3.6" />
        </clipPath>
      </defs>

      <rect width={scene.width} height={scene.height} fill="url(#ns-bg)" />
      {/* faint stars around the diorama */}
      {Array.from({ length: 26 }, (_, i) => (
        <Star key={i} i={i + 40} x={rand(i * 9.1) * 1200} y={rand(i * 4.7) * 300} r={0.8 + rand(i * 2.3) * 1.2} />
      ))}

      <g transform={`translate(${OX} ${OY})`}>
        {/* ---- room shell: slab, two walls ---- */}
        <IsoBox x={0} y={0} z={-0.7} w={14} d={11} h={0.7} color={shade(p.floor, -0.2)} u={U} ink={ink} top={false} />
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 11, 0], [0, 11, 0]])} fill={p.floor} stroke={INK} strokeWidth="1.2" />
        {/* floorboards */}
        {Array.from({ length: 10 }, (_, i) => (
          <polyline key={i} points={poly([[0.05, (i + 1) * 1.0, 0], [13.95, (i + 1) * 1.0, 0]])} stroke={shade(p.floor, -0.25)} strokeWidth="1" fill="none" opacity="0.6" />
        ))}
        {/* left-back wall (plane x = 0) and right-back wall (plane y = 0) */}
        <polygon points={poly([[0, 0, 0], [0, 11, 0], [0, 11, 8.6], [0, 0, 8.6]])} fill={shade(p.wall, -0.12)} stroke={INK} strokeWidth="1.2" />
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 0, 8.6], [0, 0, 8.6]])} fill={shade(p.wall, 0.04)} stroke={INK} strokeWidth="1.2" />
        {/* wall tops (thickness) */}
        <polygon points={poly([[0, 0, 8.6], [14, 0, 8.6], [14, -0.4, 8.6], [-0.4, -0.4, 8.6], [-0.4, 11, 8.6], [0, 11, 8.6]])} fill={shade(p.wall, 0.25)} stroke={INK} strokeWidth="1.2" />
        {/* skirting */}
        <polygon points={poly([[0, 0, 0], [14, 0, 0], [14, 0, 0.35], [0, 0, 0.35]])} fill={shade(p.wall, -0.2)} />
        <polygon points={poly([[0, 0, 0], [0, 11, 0], [0, 11, 0.35], [0, 0, 0.35]])} fill={shade(p.wall, -0.32)} />

        {/* ---- window on the right-back wall ---- */}
        <PlaneY y={0} x0={5.4} zTop={7.8}>
          <rect x={-0.2} y={-0.2} width={4.6} height={4.0} fill={shade(p.wall, -0.45)} />
          <g clipPath="url(#ns-win)">
            <rect x={0} y={0} width={4.2} height={3.6} fill="url(#ns-sky)" />
            {Array.from({ length: 12 }, (_, i) => (
              <Star key={i} i={i} x={0.2 + rand(i * 5.3) * 3.8} y={0.15 + rand(i * 8.1) * 2.2} r={0.03 + rand(i * 1.7) * 0.03} />
            ))}
            {/* moon with halo */}
            <circle cx={3.0} cy={1.0} r={0.75} fill="#FFF3EA" opacity="0.12" />
            <circle cx={3.0} cy={1.0} r={0.42} fill="#FFF3EA" />
            <circle cx={3.18} cy={0.9} r={0.36} fill="url(#ns-sky)" />
            {/* drifting cloud */}
            <g opacity="0.7">
              <animateTransform attributeName="transform" type="translate" values="-2.4 0;4.6 0" dur={`${LOOP}s`} repeatCount="indefinite" />
              <ellipse cx={0} cy={1.7} rx={0.8} ry={0.22} fill={shade(p.skyBottom, 0.25)} />
              <ellipse cx={0.35} cy={1.55} rx={0.45} ry={0.24} fill={shade(p.skyBottom, 0.25)} />
            </g>
            {/* city sill line */}
            <path d="M0 3.6 V3.1 H0.5 V2.8 H0.9 V3.2 H1.5 V2.6 H1.9 V3.0 H2.6 V2.9 H3.1 V3.25 H3.6 V2.75 H4.2 V3.6 Z" fill={shade(p.skyTop, -0.2)} />
            {/* sunrise flush at the moment */}
            {p.alarm && (
              <rect x={0} y={0} width={4.2} height={3.6} fill="url(#ns-dawn)" opacity="0">
                <animate attributeName="opacity" {...moment('0;0;0.95;0.85;0')} />
              </rect>
            )}
          </g>
          {/* mullions + sill */}
          <rect x={2.05} y={0} width={0.1} height={3.6} fill={shade(p.wall, -0.45)} />
          <rect x={0} y={1.75} width={4.2} height={0.1} fill={shade(p.wall, -0.45)} />
          <rect x={-0.35} y={3.8} width={4.9} height={0.18} fill={shade(p.wall, 0.3)} />
        </PlaneY>
        {/* moonlight / sunrise spill on the floor */}
        <polygon points={poly([[5.4, 0.2, 0.01], [9.6, 0.2, 0.01], [10.6, 3.4, 0.01], [6.4, 3.4, 0.01]])} fill="#FFF3EA" opacity="0.06" filter="url(#ns-blur)" />
        {p.alarm && (
          <polygon points={poly([[5.4, 0.2, 0.01], [9.6, 0.2, 0.01], [10.6, 3.4, 0.01], [6.4, 3.4, 0.01]])} fill={p.sunrise} opacity="0" filter="url(#ns-blur)">
            <animate attributeName="opacity" {...moment('0;0;0.4;0.3;0')} />
          </polygon>
        )}

        {/* ---- framed print on the left wall ---- */}
        <PlaneX x={0} y0={2.2} zTop={6.9}>
          <rect x={0} y={0} width={2.2} height={2.8} fill={shade(p.wall, -0.5)} />
          <rect x={0.18} y={0.18} width={1.84} height={2.44} fill={shade(p.bed, -0.05)} />
          <circle cx={1.1} cy={1.2} r={0.5} fill={p.led} />
          <rect x={0.18} y={1.75} width={1.84} height={0.87} fill={shade(p.wall, 0.1)} />
        </PlaneX>

        {/* ---- rug ---- */}
        <polygon points={poly([[2.2, 3.6, 0.02], [10.2, 3.6, 0.02], [10.2, 9.6, 0.02], [2.2, 9.6, 0.02]])} fill={shade(p.floor, 0.18)} stroke={INK} strokeWidth="1" />
        <polygon points={poly([[2.6, 4.0, 0.03], [9.8, 4.0, 0.03], [9.8, 9.2, 0.03], [2.6, 9.2, 0.03]])} fill="none" stroke={shade(p.bed, -0.25)} strokeWidth="1.4" strokeDasharray="5 4" opacity="0.6" />

        {/* ---- bed (right) ---- */}
        <polygon points={poly([[10, 11, 0.02], [14, 11, 0.02], [14.8, 12, 0.02], [10.8, 12, 0.02]])} fill="#000" opacity="0.25" filter="url(#ns-blur)" />
        <IsoBox x={10.2} y={0.4} w={3.8} d={10.6} h={1.2} color={shade(p.stand, -0.15)} u={U} ink={ink} />
        <IsoBox x={10.3} y={0.5} w={3.7} d={10.4} h={0.7} z={1.2} color={shade(p.bed, -0.05)} u={U} ink={ink} />
        {/* headboard on the back wall */}
        <IsoBox x={10.0} y={0.05} w={4.0} d={0.4} h={4.2} color={shade(p.stand, -0.05)} u={U} ink={ink} />
        {/* pillow */}
        <IsoBox x={10.7} y={0.9} w={2.9} d={1.6} h={0.55} z={1.9} color={p.bed} u={U} ink={ink} />
        {/* duvet fold */}
        <IsoBox x={10.2} y={4.2} w={3.9} d={6.9} h={0.35} z={1.9} color={shade(p.led, -0.25)} u={U} ink={ink} />
        <polygon points={poly([[10.2, 4.2, 2.26], [14.1, 4.2, 2.26], [14.1, 4.9, 2.26], [10.2, 4.9, 2.26]])} fill={shade(p.bed, 0.1)} stroke={INK} strokeWidth="1" />

        {/* ---- nightstand ---- */}
        <polygon points={poly([[3, 7.6, 0.02], [9.2, 7.6, 0.02], [10.6, 9.4, 0.02], [4.4, 9.4, 0.02]])} fill="#000" opacity="0.3" filter="url(#ns-blur)" />
        <IsoBox x={3.1} y={4.1} w={6.0} d={3.5} h={0.35} color={shade(p.stand, -0.25)} u={U} ink={ink} top={false} />
        <IsoBox x={3.0} y={4.0} z={0.35} w={6.2} d={3.6} h={3.25} color={p.stand} u={U} ink={ink} />
        {/* drawers on the front (left) face */}
        <PlaneY y={7.6} x0={3.0} zTop={3.6}>
          {[0.25, 1.75].map((y0) => (
            <g key={y0}>
              <rect x={0.3} y={y0} width={5.6} height={1.3} fill={shade(p.stand, -0.18)} stroke={INK} strokeWidth="0.03" />
              <rect x={2.6} y={y0 + 0.55} width={1.0} height={0.18} rx={0.09} fill={shade(p.lamp, -0.2)} />
            </g>
          ))}
        </PlaneY>
        {/* LED + lamp light pooling on the nightstand top */}
        <ellipse cx={phoneC[0]} cy={S([6, 6.6, 3.6])[1]} rx={150} ry={40} fill="url(#ns-led)">
          <animate attributeName="opacity" values="0.85;1;0.85" dur="4s" repeatCount="indefinite" />
        </ellipse>

        {/* ---- lamp (back-right of the stand) ---- */}
        {(() => {
          const [lx, ly] = S([8.4, 4.7, 5.6]);
          return (
            <g>
              <ellipse cx={lx} cy={ly + 10} rx={170} ry={120} fill="url(#ns-lamp)">
                <animate attributeName="opacity" values="0.75;1;0.75" dur="4s" repeatCount="indefinite" />
              </ellipse>
              <IsoCylinder x={8.4} y={4.7} z={3.6} r={0.45} h={0.18} color={shade(p.stand, -0.3)} u={U} ink={ink} />
              <IsoCylinder x={8.4} y={4.7} z={3.78} r={0.07} h={1.5} color={shade(p.lamp, -0.5)} u={U} ink={ink} />
              <path
                d={(() => {
                  const [bx, by] = S([8.4, 4.7, 5.0]);
                  const [, ty] = S([8.4, 4.7, 6.1]);
                  const rb = 0.85 * U * 1.2247, rt = 0.5 * U * 1.2247;
                  return `M${bx - rb},${by} A${rb},${rb * 0.577} 0 0 0 ${bx + rb},${by} L${bx + rt},${ty} A${rt},${rt * 0.577} 0 0 0 ${bx - rt},${ty} Z`;
                })()}
                fill={shade(p.bed, -0.02)}
                stroke={INK}
                strokeWidth="1.2"
              />
              <path
                d={(() => {
                  const [bx, by] = S([8.4, 4.7, 5.0]);
                  const rb = 0.85 * U * 1.2247;
                  return `M${bx - rb},${by} A${rb},${rb * 0.577} 0 0 0 ${bx + rb},${by}`;
                })()}
                fill="none"
                stroke={p.lamp}
                strokeWidth="3"
                filter="url(#ns-glow)"
              />
            </g>
          );
        })()}

        {/* ---- the phone on its dock: the hero ---- */}
        <g>
          {p.alarm && <animateTransform attributeName="transform" type="translate" values={buzzKeys.values} keyTimes={buzzKeys.keyTimes} dur={`${LOOP}s`} repeatCount="indefinite" />}
          {/* dock */}
          <IsoBox x={4.0} y={5.2} z={3.6} w={4.0} d={1.25} h={0.42} color={shade(p.stand, -0.4)} u={U} ink={ink} />
          {/* phone body (thin box), screen on its front face */}
          <IsoBox x={PX0} y={PY} z={PZ0} w={PX1 - PX0} d={PT} h={PZ1 - PZ0} color={p.phone} u={U} ink={ink} />
          <PlaneY y={SY + 0.005} x0={PX0} zTop={PZ1}>
            <rect x={0.14} y={0.14} width={PX1 - PX0 - 0.28} height={PZ1 - PZ0 - 0.28} rx={0.14} fill="#0E0306" />
            <rect x={0.14} y={0.14} width={PX1 - PX0 - 0.28} height={PZ1 - PZ0 - 0.28} rx={0.14} fill={p.led} opacity="0.07" />
            {/* clock face: 6:44 until the moment, then 6:45 */}
            <g transform="translate(0.6 0.55) scale(0.0125)" filter="url(#ns-glow)">
              <g>
                {p.alarm && <animate attributeName="opacity" values="1;0" keyTimes={kt(0, MOMENT)} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />}
                <g transform="skewX(-7)">
                  <Digit ch="6" x={0} c={p.led} />
                  <Digit ch="4" x={110} c={p.led} />
                  <Digit ch="4" x={186} c={p.led} />
                </g>
              </g>
              {p.alarm && (
                <g opacity="0">
                  <animate attributeName="opacity" values="0;1" keyTimes={kt(0, MOMENT)} calcMode="discrete" dur={`${LOOP}s`} repeatCount="indefinite" />
                  <g transform="skewX(-7)">
                    <Digit ch="6" x={0} c={p.led} ghost={false} />
                    <Digit ch="4" x={110} c={p.led} ghost={false} />
                    <Digit ch="5" x={186} c={p.led} ghost={false} />
                  </g>
                </g>
              )}
              {/* blinking colon */}
              <g fill={p.led} transform="skewX(-7)">
                <animate attributeName="opacity" values="1;0.15" keyTimes="0;0.5" calcMode="discrete" dur="1s" repeatCount="indefinite" />
                <circle cx={85} cy={32} r={6.5} />
                <circle cx={85} cy={72} r={6.5} />
              </g>
            </g>
            {/* alarm dot */}
            <circle cx={PX1 - PX0 - 0.5} cy={0.55} r={0.09} fill={p.lamp} filter="url(#ns-glow)">
              {p.alarm && <animate attributeName="r" {...moment('0.09;0.09;0.17;0.1;0.09')} />}
            </circle>
            {/* status line */}
            <rect x={0.62} y={2.1} width={1.3} height={0.06} fill={p.led} opacity="0.5" />
            <rect x={2.05} y={2.1} width={0.8} height={0.06} fill={p.led} opacity="0.3" />
            {/* glass glare */}
            <path d={`M0.14 0.14 H1.6 L0.9 ${PZ1 - PZ0 - 0.14} H0.14 Z`} fill="#ffffff" opacity="0.05" />
          </PlaneY>
          {/* charge pips running along the dock front */}
          <PlaneY y={6.45 + 0.005} x0={4.0} zTop={4.02}>
            {Array.from({ length: 5 }, (_, i) => (
              <circle key={i} cx={1.4 + i * 0.3} cy={0.24} r={0.06} fill={p.led}>
                <animate attributeName="opacity" values="0.25;1;0.25;0.25" keyTimes={kt(0, 0.1, 0.25, 1)} dur="2s" begin={`${(i * 0.2).toFixed(1)}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </PlaneY>
        </g>

        {/* sound rings from the phone at the moment */}
        {p.alarm &&
          [0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${phoneC[0]} ${phoneC[1]})`}>
              <ellipse cx={0} cy={0} rx={130} ry={80} fill="none" stroke={i === 1 ? p.lamp : p.led} strokeWidth="3" opacity="0">
                <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={kt(0, MOMENT + i * 0.02, MOMENT + i * 0.02 + 0.01, MOMENT + i * 0.02 + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
                <animate attributeName="rx" values="130;130;130;250;250" keyTimes={kt(0, MOMENT + i * 0.02, MOMENT + i * 0.02 + 0.01, MOMENT + i * 0.02 + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
                <animate attributeName="ry" values="80;80;80;170;170" keyTimes={kt(0, MOMENT + i * 0.02, MOMENT + i * 0.02 + 0.01, MOMENT + i * 0.02 + 0.12, 1)} dur={`${LOOP}s`} repeatCount="indefinite" />
              </ellipse>
            </g>
          ))}

        {/* ---- front of the nightstand: book + water glass ---- */}
        <IsoBox x={3.4} y={6.3} z={3.6} w={1.7} d={1.05} h={0.18} color={shade(p.led, -0.3)} u={U} ink={ink} />
        <IsoBox x={3.5} y={6.35} z={3.78} w={1.5} d={0.95} h={0.16} color={shade(p.bed, -0.1)} u={U} ink={ink} />
        {(() => {
          const [gx, gb] = S([8.4, 6.9, 3.6]);
          const [, gt] = S([8.4, 6.9, 4.6]);
          const r = 0.3 * U * 1.2247;
          return (
            <g>
              <path d={`M${gx - r},${gt} L${gx - r * 0.85},${gb} A${r * 0.85},${r * 0.49} 0 0 0 ${gx + r * 0.85},${gb} L${gx + r},${gt} Z`} fill="#FFF3EA" opacity="0.18" stroke={INK} strokeWidth="1" />
              <path d={`M${gx - r * 0.93},${gt + 14} L${gx - r * 0.85},${gb} A${r * 0.85},${r * 0.49} 0 0 0 ${gx + r * 0.85},${gb} L${gx + r * 0.93},${gt + 14} Z`} fill={shade(p.sunrise, 0.2)} opacity="0.3" />
              <ellipse cx={gx} cy={gt} rx={r} ry={r * 0.58} fill="none" stroke="#FFF3EA" strokeOpacity="0.6" strokeWidth="1.2" />
            </g>
          );
        })()}

        {/* ---- plant on the floor (front-left) ---- */}
        <IsoCylinder x={1.4} y={8.8} r={0.55} h={0.9} color={shade(p.led, -0.35)} u={U} ink={ink} />
        {(() => {
          const [px, py] = S([1.4, 8.8, 0.9]);
          return (
            <g stroke={INK} strokeWidth="1">
              <animateTransform attributeName="transform" type="rotate" values={`-2 ${px} ${py};2 ${px} ${py};-2 ${px} ${py}`} dur="4s" repeatCount="indefinite" />
              {[-50, -20, 10, 40].map((a, i) => (
                <ellipse key={i} cx={px + Math.sin((a * Math.PI) / 180) * 26} cy={py - 34 - (i % 2) * 8} rx={10} ry={30} transform={`rotate(${a} ${px + Math.sin((a * Math.PI) / 180) * 26} ${py - 34 - (i % 2) * 8})`} fill={shade('#4F8A5B', i % 2 ? -0.1 : 0.05)} />
              ))}
            </g>
          );
        })()}

        {/* slippers */}
        <polygon points={poly([[5.2, 9.8, 0.05], [6.4, 9.8, 0.05], [6.4, 10.3, 0.05], [5.2, 10.3, 0.05]])} fill={shade(p.bed, -0.1)} stroke={INK} strokeWidth="1" />
        <polygon points={poly([[5.4, 10.5, 0.05], [6.6, 10.5, 0.05], [6.6, 11.0, 0.05], [5.4, 11.0, 0.05]])} fill={shade(p.bed, -0.1)} stroke={INK} strokeWidth="1" />
      </g>

      {/* warm sunrise wash over the room at the moment */}
      {p.alarm && (
        <rect width={scene.width} height={scene.height} fill="url(#ns-warm)" opacity="0" style={{ mixBlendMode: 'screen' }}>
          <animate attributeName="opacity" {...moment('0;0;0.8;0.5;0')} />
        </rect>
      )}
    </svg>
  );
}
