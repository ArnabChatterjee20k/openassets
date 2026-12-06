import type { ReactNode } from 'react';
import { z } from 'zod';
import { color, text } from '@/lib/params';
import { FONTS } from '@/lib/fonts';
import type { AssetMeta, SceneConfig } from '@/lib/types';
import { Face, IsoBox, IsoCylinder, IsoGrid, iso, rand, shade, type P3 } from '@/kit';

export const meta: AssetMeta = {
  kind: 'scene',
  name: 'Name Workshop',
  description:
    'Landing-page hero for a personalised Santa video: letters slide down a chute into a plum workshop machine, the child’s name lights up on its marquee, a film reel spins, gift boxes with play tags ride a conveyor under a stamp press (slam, flash, ★ READY) into a waiting sleigh. Sunset snow; loops seamlessly.',
  tags: ['hero', 'isometric', 'christmas', 'machine', 'process', 'animated svg'],
};

// Every SMIL duration divides this loop (6, 3, 2, 1.5, 1, 0.5 s).
export const scene: SceneConfig = { width: 1200, height: 900, loop: 6 };

export const schema = z.object({
  childName: text('Name on the marquee').default('MAYA'),
  ready: text('Stamp badge').default('★ READY'),
  skyTop: color('Sky top').default('#7B2CBF'),
  skyBottom: color('Sky bottom').default('#FFB59A'),
  snow: color('Snow').default('#FFF1E8'),
  machine: color('Machine').default('#7B2CBF'),
  accent: color('Coral').default('#FF4F6D'),
  bulbs: color('Bulbs').default('#FFB627'),
  ink: color('Outline').default('#3D0E2A'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  night: { skyTop: '#0E0A2A', skyBottom: '#3B2470', snow: '#DCD8F0', machine: '#5B2A9E' },
  candy: { skyTop: '#8A7BFF', skyBottom: '#FFD1E6', snow: '#FFF6FB', machine: '#8A7BFF', accent: '#FF7EB6', bulbs: '#FFD54F', ink: '#3A1F4A' },
  cherry: { skyTop: '#2A0A10', skyBottom: '#B3263E', snow: '#FFE8E0', machine: '#5C0F22', accent: '#FF3D5E', bulbs: '#F7B32B', ink: '#1F060B', childName: 'THEO' },
  frost: { skyTop: '#2F6F8F', skyBottom: '#D3E6EE', snow: '#F5F9FB', machine: '#2F6F8F', accent: '#E4572E', bulbs: '#FFD27F', ink: '#17242E', childName: 'LEO' },
};

type P = z.infer<typeof schema>;

const U = 42;
const OX = 478;
const OY = 286;
const K = 1.33; // world zoom
const LOOP = scene.loop;
const C30 = Math.cos(Math.PI / 6);

/** World → screen, relative to the world group (which is translated by OX, OY). */
const S = (p: P3): [number, number] => iso(p, U);
const f2 = (n: number) => n.toFixed(2);
/** Local frame on a left face (plane y = Y): u runs along +x, v runs down (−z), in pixels. */
const leftM = (x: number, Y: number, z: number) => {
  const [sx, sy] = S([x, Y, z]);
  return `matrix(${f2(C30)},0.5,0,1,${f2(sx)},${f2(sy)})`;
};
/** Local frame on a right face (plane x = X): u runs along −y (left→right on screen). */
const rightM = (X: number, y: number, z: number) => {
  const [sx, sy] = S([X, y, z]);
  return `matrix(${f2(C30)},-0.5,0,1,${f2(sx)},${f2(sy)})`;
};

function Gear({ cx, cy, r, teeth, fill, ink, dur, reverse }: { cx: number; cy: number; r: number; teeth: number; fill: string; ink: string; dur: number; reverse?: boolean }) {
  const d: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.8 : r;
    const a2 = a + Math.PI / (teeth * 2);
    d.push(`${i ? 'L' : 'M'}${f2(cx + Math.cos(a) * rr)},${f2(cy + Math.sin(a) * rr)} L${f2(cx + Math.cos(a2) * rr)},${f2(cy + Math.sin(a2) * rr)}`);
  }
  return (
    <g>
      <animateTransform attributeName="transform" type="rotate" from={`${reverse ? 360 : 0} ${cx} ${cy}`} to={`${reverse ? 0 : 360} ${cx} ${cy}`} dur={`${dur}s`} repeatCount="indefinite" />
      <path d={`${d.join(' ')} Z`} fill={fill} stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.32} fill={shade(fill, -0.35)} stroke={ink} strokeWidth="1.2" />
    </g>
  );
}

/** A small gift box with ribbon and a play tag, drawn around world origin (so it can ride animateMotion). */
function GiftBox({ p, s = 0.8 }: { p: P; s?: number }) {
  const h = s * 0.85;
  const o = -s / 2;
  const ink = { stroke: p.ink, strokeWidth: 1.2 };
  const rel = (q: P3): [number, number] => iso(q, U);
  const rp = (qs: P3[]) => qs.map((q) => rel(q).map(f2).join(',')).join(' ');
  return (
    <g>
      <IsoBox x={o} y={o} z={0} w={s} d={s} h={h} color={p.accent} u={U} ink={ink} />
      {/* ribbon bands on top and both visible faces */}
      <polygon points={rp([[-0.07, o, h], [0.07, o, h], [0.07, -o, h], [-0.07, -o, h]])} fill={p.bulbs} />
      <polygon points={rp([[o, -0.07, h], [-o, -0.07, h], [-o, 0.07, h], [o, 0.07, h]])} fill={p.bulbs} />
      <polygon points={rp([[-0.07, -o, 0], [0.07, -o, 0], [0.07, -o, h], [-0.07, -o, h]])} fill={shade(p.bulbs, -0.15)} />
      <polygon points={rp([[-o, -0.07, 0], [-o, 0.07, 0], [-o, 0.07, h], [-o, -0.07, h]])} fill={shade(p.bulbs, -0.08)} />
      {/* bow */}
      {(() => {
        const [bx, by] = rel([0, 0, h]);
        return (
          <g stroke={p.ink} strokeWidth="1">
            <ellipse cx={bx - 6} cy={by - 4} rx="6" ry="4" fill={p.bulbs} transform={`rotate(-20 ${bx - 6} ${by - 4})`} />
            <ellipse cx={bx + 6} cy={by - 4} rx="6" ry="4" fill={p.bulbs} transform={`rotate(20 ${bx + 6} ${by - 4})`} />
          </g>
        );
      })()}
      {/* play tag on the left face */}
      <g transform={`matrix(${f2(C30)},0.5,0,1,${f2(rel([o + 0.12, -o, h * 0.7])[0])},${f2(rel([o + 0.12, -o, h * 0.7])[1])})`}>
        <rect x="0" y="0" width="13" height="10" rx="2" fill="#FFF8F2" stroke={p.ink} strokeWidth="0.8" />
        <path d="M5,2.5 L9.5,5 L5,7.5 Z" fill={p.accent} />
      </g>
    </g>
  );
}

function Pine({ x, y, s, p }: { x: number; y: number; s: number; p: P }) {
  const green = shade(p.machine, -0.35);
  const [cx, cy] = S([x, y, 0]);
  return (
    <g>
      <ellipse cx={cx + 16 * s} cy={cy + 4} rx={30 * s} ry={10 * s} fill={p.ink} opacity="0.18" filter="url(#nw-blur)" />
      <IsoCylinder x={x} y={y} r={0.12 * s} h={0.5 * s} color="#6B3E2E" u={U} ink={{ stroke: p.ink }} />
      {[0, 1, 2].map((k) => {
        const base = S([x, y, (0.4 + k * 0.62) * s])[1];
        const rx = (0.95 - k * 0.24) * s * U * 1.22;
        const top = base - (1.1 - k * 0.15) * s * U;
        return (
          <g key={k}>
            <path d={`M${f2(cx - rx)},${f2(base)} Q${f2(cx)},${f2(base + rx * 0.35)} ${f2(cx + rx)},${f2(base)} L${f2(cx)},${f2(top)} Z`} fill={green} stroke={p.ink} strokeWidth="1.2" strokeLinejoin="round" />
            {/* snow on the boughs */}
            <path d={`M${f2(cx - rx * 0.55)},${f2(base - (base - top) * 0.45)} L${f2(cx)},${f2(top)} L${f2(cx + rx * 0.3)},${f2(base - (base - top) * 0.55)} Q${f2(cx)},${f2(base - (base - top) * 0.4)} ${f2(cx - rx * 0.55)},${f2(base - (base - top) * 0.45)} Z`} fill={p.snow} />
          </g>
        );
      })}
    </g>
  );
}

function Snowfall() {
  const out: ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const dur = [6, 3][i % 2];
    const x = rand(i * 2.7) * 1200;
    const r = 1.2 + rand(i * 4.1) * 2.4;
    out.push(
      <circle key={i} cx={x} cy={0} r={r} fill="#FFFFFF" opacity={0.55 + rand(i * 9.2) * 0.4}>
        <animateTransform attributeName="transform" type="translate" values={`0 -20;${f2((rand(i) - 0.5) * 60)} 920`} dur={`${dur}s`} begin={`-${f2(rand(i * 5.3) * dur)}s`} repeatCount="indefinite" />
      </circle>,
    );
  }
  return <g>{out}</g>;
}

export default function NameWorkshop(p: P) {
  const ink = { stroke: p.ink, strokeWidth: 1.3 };
  const night = parseInt(p.skyTop.slice(1, 3), 16) < 0x40 && parseInt(p.skyTop.slice(5, 7), 16) < 0x60;
  const NAME = p.childName.toUpperCase().slice(0, 10);
  const nameSize = Math.min(54, 150 / Math.max(3, NAME.length * 0.68) * 1.6);

  // The moment: the stamp press slams at t = 3 s (half the loop).
  const pressKT = '0;0.44;0.5;0.54;0.66;1';
  const flashKT = '0;0.49;0.5;0.56;1';

  // Key screen points
  const chuteTop = S([-2.2, 1.6, 8.4]);
  const chuteEnd = S([1.5, 4, 3.7]);
  const beltA = S([7.6, 3.8, 0.9]);
  const beltB = S([11.1, 3.8, 0.9]);
  const pressHit = S([8.6, 3.8, 1.7]);
  const badge = S([8.6, 3.8, 4.6]);
  const chim = S([4.3, 2.6, 4.7]);

  // Bulbs around the marquee on the machine's left face (local px)
  const mW = 3.2 * U, mH = 1.6 * U;
  const bulbs: [number, number][] = [];
  const gap = 13;
  for (let x = 6; x <= mW - 6; x += gap) bulbs.push([x, 6], [x, mH - 6]);
  for (let y = 6 + gap; y < mH - 6; y += gap) bulbs.push([6, y], [mW - 6, y]);

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="nw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.skyTop} />
          <stop offset="0.75" stopColor={p.skyBottom} />
        </linearGradient>
        <radialGradient id="nw-sun">
          <stop offset="0" stopColor="#FFF4D6" stopOpacity="0.95" />
          <stop offset="0.3" stopColor={p.bulbs} stopOpacity="0.45" />
          <stop offset="1" stopColor={p.bulbs} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nw-bulb">
          <stop offset="0" stopColor="#FFFBEA" />
          <stop offset="0.4" stopColor={p.bulbs} stopOpacity="0.7" />
          <stop offset="1" stopColor={p.bulbs} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nw-flash">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="0.4" stopColor={p.bulbs} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.bulbs} stopOpacity="0" />
        </radialGradient>
        <filter id="nw-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="nw-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Sky ── */}
      <rect width="1200" height="900" fill="url(#nw-sky)" />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={rand(i * 3.3) * 1200} cy={rand(i * 6.1) * 300} r={0.7 + rand(i * 2.2) * 1.4} fill="#FFF6D8" opacity={night ? 0.9 : 0.5}>
          <animate attributeName="opacity" values="0.15;0.9;0.15" dur={`${[2, 3, 6][i % 3]}s`} begin={`-${f2(rand(i * 8.8) * 3)}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx="960" cy="330" r="230" fill="url(#nw-sun)" opacity={night ? 0.35 : 1} />
      <circle cx="960" cy="330" r="62" fill={night ? '#F3EEDC' : '#FFE9B8'} opacity="0.95" />
      {/* distant hills */}
      <path d="M0 360 C 160 300, 300 330, 420 310 S 700 280, 860 320 S 1100 300, 1200 330 L1200 900 L0 900 Z" fill={shade(p.skyBottom, -0.12)} opacity="0.7" />
      <path d="M0 400 C 200 360, 380 390, 560 370 S 900 350, 1200 380 L1200 900 L0 900 Z" fill={shade(p.snow, -0.08)} />

      {/* a sleigh silhouette crossing the sky */}
      <g opacity="0.75">
        <animateMotion dur={`${LOOP}s`} repeatCount="indefinite" path="M-120,150 C 200,90 600,140 1320,60" />
        <path d="M-26,0 L14,0 Q22,0 22,-8 M-26,0 Q-30,-6 -24,-10 L10,-10 L14,-2" fill="none" stroke={p.ink} strokeWidth="2.2" strokeLinecap="round" />
        <rect x="-20" y="-16" width="26" height="8" rx="2" fill={p.ink} />
        {[30, 48].map((dx) => (
          <path key={dx} d={`M${dx},-8 l6,-6 l4,0 l2,4 l-4,2 l0,6 m-6,-6 l-4,6`} fill="none" stroke={p.ink} strokeWidth="2" strokeLinecap="round" />
        ))}
        <line x1="14" y1="-8" x2="56" y2="-12" stroke={p.ink} strokeWidth="1" />
      </g>

      <g transform={`translate(${OX} ${OY}) scale(${K})`}>
      {/* ── Snow slab ── */}
      <ellipse cx={S([6, 4, 0])[0]} cy={S([6, 4, 0])[1] + 30} rx="420" ry="110" fill={p.ink} opacity="0.14" filter="url(#nw-blur)" />
      <IsoBox x={-0.8} y={0.8} z={-0.6} w={14} d={6.2} h={0.6} color={p.snow} u={U} ink={ink} />
      <IsoGrid x={-0.6} y={1} w={13} d={6} u={U} color={p.ink} opacity={0.07} />
      {/* sled tracks */}
      <polyline points={[S([-0.6, 6.4, 0]), S([4, 6.0, 0]), S([9, 6.3, 0]), S([13, 5.9, 0])].map((q) => q.map(f2).join(',')).join(' ')} fill="none" stroke={shade(p.snow, -0.15)} strokeWidth="4" strokeLinecap="round" />
      {/* warm light spilling from the marquee onto the snow */}
      <ellipse cx={S([5.5, 6, 0])[0]} cy={S([5.5, 6, 0])[1]} rx="110" ry="34" fill={p.bulbs} opacity="0.35" filter="url(#nw-blur)">
        <animate attributeName="opacity" values="0.3;0.42;0.3" dur="1s" repeatCount="indefinite" />
      </ellipse>

      {/* back trees */}
      <Pine x={-0.2} y={1.4} s={1.2} p={p} />
      <Pine x={1.6} y={1.0} s={0.9} p={p} />
      <Pine x={11.6} y={1.3} s={1.1} p={p} />

      {/* ── Letter chute + hopper ── */}
      <line x1={chuteTop[0]} y1={chuteTop[1]} x2={chuteEnd[0]} y2={chuteEnd[1]} stroke={p.ink} strokeWidth="26" strokeLinecap="round" />
      <line x1={chuteTop[0]} y1={chuteTop[1]} x2={chuteEnd[0]} y2={chuteEnd[1]} stroke={p.accent} strokeWidth="21" strokeLinecap="round" />
      <line x1={chuteTop[0]} y1={chuteTop[1]} x2={chuteEnd[0]} y2={chuteEnd[1]} stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="5" strokeDasharray="14 16" strokeLinecap="round">
        <animate attributeName="stroke-dashoffset" values="30;0" dur="0.5s" repeatCount="indefinite" />
      </line>
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <animateMotion dur="3s" begin={`-${k}s`} repeatCount="indefinite" path={`M${f2(chuteTop[0])},${f2(chuteTop[1])} L${f2(chuteEnd[0])},${f2(chuteEnd[1])}`} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
          <g transform="rotate(32)">
            <rect x="-15" y="-10" width="30" height="20" rx="2" fill="#FFF8F2" stroke={p.ink} strokeWidth="1.2" />
            <path d="M-15,-10 L0,1 L15,-10" fill="none" stroke={p.ink} strokeWidth="1.1" />
            <circle cx="0" cy="2" r="3" fill={p.accent} />
          </g>
        </g>
      ))}
      <IsoBox x={0.6} y={3.1} w={1.8} d={1.8} h={2.6} color={shade(p.machine, 0.15)} u={U} ink={ink} />
      {/* funnel top */}
      <Face u={U} ink={ink} fill={shade(p.machine, -0.25)} p={[[0.3, 5.2, 3.4], [2.7, 5.2, 3.4], [2.4, 4.9, 2.6], [0.6, 4.9, 2.6]]} />
      <Face u={U} ink={ink} fill={shade(p.machine, -0.05)} p={[[2.7, 2.8, 3.4], [2.7, 5.2, 3.4], [2.4, 4.9, 2.6], [2.4, 3.1, 2.6]]} />
      <Face u={U} ink={ink} fill={shade(p.machine, -0.55)} p={[[0.3, 2.8, 3.4], [2.7, 2.8, 3.4], [2.7, 5.2, 3.4], [0.3, 5.2, 3.4]]} />
      {/* hopper label */}
      <g transform={leftM(0.8, 4.9, 2.1)}>
        <rect x="0" y="0" width={1.4 * U} height="20" rx="3" fill="#FFF8F2" stroke={p.ink} strokeWidth="1" />
        <text x={0.7 * U} y="15" textAnchor="middle" fontFamily={FONTS.vt323} fontSize="15" fill={p.ink} letterSpacing="1">LETTERS IN</text>
      </g>
      {/* pipe to the machine */}
      <IsoBox x={2.4} y={3.6} z={1} w={1.2} d={0.8} h={0.6} color={shade(p.accent, -0.1)} u={U} ink={ink} />

      {/* ── Main machine ── */}
      <ellipse cx={S([7.5, 5, 0])[0] + 30} cy={S([7.5, 5, 0])[1] + 10} rx="150" ry="36" fill={p.ink} opacity="0.2" filter="url(#nw-blur)" />
      <IsoBox x={3.5} y={2} w={4} d={3} h={0.4} color={shade(p.machine, -0.3)} u={U} ink={ink} />
      <IsoBox x={3.6} y={2.1} z={0.4} w={3.8} d={2.8} h={3.2} color={p.machine} u={U} ink={ink} />
      {/* roof trim band */}
      <IsoBox x={3.45} y={1.95} z={3.6} w={4.1} d={3.1} h={0.25} color={p.accent} u={U} ink={ink} />
      {/* rivet line */}
      {Array.from({ length: 9 }, (_, i) => {
        const [x, y] = S([3.8 + i * 0.42, 4.9, 3.35]);
        return <circle key={i} cx={x} cy={y} r="2.2" fill={shade(p.machine, 0.4)} stroke={p.ink} strokeWidth="0.6" />;
      })}

      {/* left face: SLEIGHMAIL plate + marquee with the name + gears */}
      <g transform={leftM(3.9, 4.9, 3.25)}>
        <rect x="0" y="0" width={3.2 * U} height="24" rx="4" fill={p.ink} />
        <text x={1.6 * U} y="18" textAnchor="middle" fontFamily={FONTS.bungee} fontSize="17" fill={p.bulbs} letterSpacing="2">SLEIGHMAIL</text>
      </g>
      <g transform={leftM(3.9, 4.9, 2.6)}>
        <rect x="-4" y="-4" width={mW + 8} height={mH + 8} rx="10" fill={p.ink} />
        <rect x="0" y="0" width={mW} height={mH} rx="8" fill={shade(p.machine, -0.55)} />
        {bulbs.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="7" fill="url(#nw-bulb)">
              <animate attributeName="opacity" values="1;1;0.15" calcMode="discrete" dur="0.5s" begin={`-${f2(((i % 3) / 3) * 0.5)}s`} repeatCount="indefinite" />
            </circle>
            <circle cx={x} cy={y} r="2.8" fill="#FFF6D8" stroke={p.ink} strokeWidth="0.6" />
          </g>
        ))}
        <text x={mW / 2} y={mH / 2 + nameSize * 0.36} textAnchor="middle" fontFamily={FONTS.bungee} fontSize={nameSize} fill="#FFF4F0" stroke={p.accent} strokeWidth="1.5" filter="url(#nw-glow)">
          {NAME}
          <animate attributeName="opacity" values="1;1;0.75;1;1" keyTimes="0;0.48;0.5;0.53;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </text>
      </g>
      <g transform={leftM(4.3, 4.9, 0.95)}>
        <Gear cx={14} cy={8} r={17} teeth={10} fill={p.bulbs} ink={p.ink} dur={3} />
        <Gear cx={42} cy={14} r={12} teeth={8} fill={shade(p.accent, 0.1)} ink={p.ink} dur={2} reverse />
        <rect x="70" y="-6" width="56" height="30" rx="4" fill="#FFF8F2" stroke={p.ink} strokeWidth="1" />
        <text x="98" y="14" textAnchor="middle" fontFamily={FONTS.vt323} fontSize="15" fill={p.ink}>×6 NAMES</text>
      </g>

      {/* right face: film reel + gauge */}
      <g transform={rightM(7.4, 4.6, 3.0)}>
        <circle cx={38} cy={44} r={36} fill={p.ink} />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 38 44" to="360 38 44" dur="2s" repeatCount="indefinite" />
          <circle cx={38} cy={44} r={32} fill={shade(p.machine, 0.55)} stroke={p.ink} strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((k) => {
            const a = (k / 5) * Math.PI * 2;
            return <circle key={k} cx={38 + Math.cos(a) * 18} cy={44 + Math.sin(a) * 18} r={7.5} fill={shade(p.machine, -0.4)} />;
          })}
          <circle cx={38} cy={44} r={5} fill={p.accent} />
        </g>
        {/* gauge */}
        <circle cx={100} cy={30} r={17} fill="#FFF8F2" stroke={p.ink} strokeWidth="1.5" />
        <path d="M86,30 A14,14 0 0 1 114,30" fill="none" stroke={p.accent} strokeWidth="3" />
        <line x1={100} y1={30} x2={100} y2={17} stroke={p.ink} strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="-60 100 30;50 100 30;-60 100 30" dur="3s" repeatCount="indefinite" />
        </line>
        <rect x={84} y={62} width={34} height={10} rx="5" fill={shade(p.machine, -0.4)} />
        <rect x={84} y={62} width={34} height={10} rx="5" fill={p.bulbs}>
          <animate attributeName="width" values="4;34;34;4" keyTimes="0;0.45;0.55;1" dur={`${LOOP}s`} repeatCount="indefinite" />
        </rect>
      </g>

      {/* chimney + steam */}
      <IsoCylinder x={4.3} y={2.6} z={3.85} r={0.32} h={0.9} color={p.accent} u={U} ink={ink} />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={chim[0]} cy={chim[1]} r="8" fill="#FFFFFF" opacity="0">
          <animate attributeName="cy" values={`${f2(chim[1] - 6)};${f2(chim[1] - 120)}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
          <animate attributeName="cx" values={`${f2(chim[0])};${f2(chim[0] + 40)}`} dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
          <animate attributeName="r" values="7;26" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.85;0" keyTimes="0;0.2;1" dur="3s" begin={`-${k}s`} repeatCount="indefinite" />
        </circle>
      ))}
      {/* antenna with a blinking star */}
      {(() => {
        const [ax, ay] = S([6.7, 2.6, 3.85]);
        return (
          <g>
            <line x1={ax} y1={ay} x2={ax} y2={ay - 52} stroke={p.ink} strokeWidth="3" />
            <path d={`M${ax},${ay - 66} l4,9 l10,1 l-8,6 l3,10 l-9,-6 l-9,6 l3,-10 l-8,-6 l10,-1 Z`} fill={p.bulbs} stroke={p.ink} strokeWidth="1" filter="url(#nw-glow)">
              <animate attributeName="opacity" values="1;0.35;1" dur="1s" repeatCount="indefinite" />
            </path>
          </g>
        );
      })()}

      {/* ── Conveyor ── */}
      {/* back pillar of the press (behind the belt) */}
      <IsoBox x={8.35} y={2.7} w={0.5} d={0.4} h={3.3} color={shade(p.machine, 0.1)} u={U} ink={ink} />
      {[8.2, 10.6].map((x) => (
        <IsoBox key={x} x={x} y={3.3} w={0.25} d={1} h={0.6} color={shade(p.ink, 0.3)} u={U} ink={ink} />
      ))}
      <IsoBox x={7.5} y={3.15} z={0.6} w={3.9} d={1.3} h={0.3} color={shade(p.ink, 0.25)} u={U} ink={ink} />
      {/* moving belt stripes */}
      <line x1={beltA[0]} y1={beltA[1] - 0} x2={beltB[0]} y2={beltB[1]} stroke={shade(p.ink, 0.5)} strokeWidth="10" strokeDasharray="6 12">
        <animate attributeName="stroke-dashoffset" values="18;0" dur="0.5s" repeatCount="indefinite" />
      </line>
      {/* boxes riding the belt: one is under the press exactly at t = 3 s */}
      {[4.5, 2.5, 0.5].map((off) => (
        <g key={off}>
          <animateMotion dur={`${LOOP}s`} begin={`-${off}s`} repeatCount="indefinite" path={`M${f2(beltA[0])},${f2(beltA[1])} L${f2(beltB[0])},${f2(beltB[1])}`} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.92;1" dur={`${LOOP}s`} begin={`-${off}s`} repeatCount="indefinite" />
          <GiftBox p={p} />
        </g>
      ))}
      {/* press head (slams at the moment) */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${0.75 * U};0 ${0.75 * U};0 0;0 0`} keyTimes={pressKT} dur={`${LOOP}s`} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.7 0 1 1;0 0 1 1;0.3 0 0.3 1;0 0 1 1" />
        <IsoCylinder x={8.6} y={3.8} z={2.55} r={0.08} h={1.1} color="#C9CCD3" u={U} ink={ink} />
        <IsoBox x={8.2} y={3.4} z={2.45} w={0.8} d={0.8} h={0.25} color={p.accent} u={U} ink={ink} />
      </g>
      {/* front pillar + crossbeam */}
      <IsoBox x={8.35} y={4.6} w={0.5} d={0.4} h={3.3} color={shade(p.machine, 0.1)} u={U} ink={ink} />
      <IsoBox x={8.25} y={2.6} z={3.3} w={0.7} d={2.5} h={0.4} color={p.machine} u={U} ink={ink} />
      <g transform={leftM(8.25, 5.1, 3.68)}>
        <text x={0.35 * U} y="12" textAnchor="middle" fontFamily={FONTS.vt323} fontSize="12" fill={p.bulbs}>HD</text>
      </g>
      {/* flash + READY badge */}
      <circle cx={pressHit[0]} cy={pressHit[1]} r="70" fill="url(#nw-flash)" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="r" values="30;30;30;110;110" keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
      <circle cx={pressHit[0]} cy={pressHit[1]} r="20" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0">
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
        <animate attributeName="r" values="20;20;20;80;80" keyTimes={flashKT} dur={`${LOOP}s`} repeatCount="indefinite" />
      </circle>
      <g transform={`translate(${f2(badge[0])} ${f2(badge[1])})`}>
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.5;0.53;0.75;0.8;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="scale" values="0.4;0.4;1.15;1;1;1" keyTimes="0;0.5;0.54;0.58;0.8;1" dur={`${LOOP}s`} repeatCount="indefinite" />
          <rect x="-58" y="-20" width="116" height="40" rx="20" fill={p.accent} stroke={p.ink} strokeWidth="2" />
          <text x="0" y="8" textAnchor="middle" fontFamily={FONTS.bungee} fontSize="20" fill="#FFF4F0">{p.ready}</text>
        </g>
      </g>

      {/* ── Sleigh ── */}
      {(() => {
        const sx = 11.5, sy = 3.15;
        const [r1x, r1y] = S([sx - 0.1, sy + 1.6, 0.05]);
        const [r2x, r2y] = S([sx + 1.9, sy + 1.6, 0.05]);
        const [t1x, t1y] = S([sx + 2.3, sy + 1.6, 0.9]);
        return (
          <g>
            <ellipse cx={S([sx + 1, sy + 0.8, 0])[0] + 20} cy={S([sx + 1, sy + 0.8, 0])[1] + 6} rx="80" ry="22" fill={p.ink} opacity="0.2" filter="url(#nw-blur)" />
            <IsoBox x={sx} y={sy} z={0.25} w={1.8} d={1.5} h={0.9} color={p.accent} u={U} ink={ink} />
            <IsoBox x={sx - 0.05} y={sy - 0.05} z={1.1} w={1.9} d={1.6} h={0.12} color={p.bulbs} u={U} ink={ink} />
            {/* stacked delivered gifts */}
            <g transform={`translate(${f2(S([sx + 0.6, sy + 0.6, 1.2])[0])} ${f2(S([sx + 0.6, sy + 0.6, 1.2])[1])})`}>
              <GiftBox p={p} s={0.6} />
            </g>
            <g transform={`translate(${f2(S([sx + 1.2, sy + 0.8, 1.2])[0])} ${f2(S([sx + 1.2, sy + 0.8, 1.2])[1])})`}>
              <GiftBox p={{ ...p, accent: shade(p.machine, 0.25) }} s={0.55} />
            </g>
            {/* runner with a curled front */}
            <path d={`M${f2(r1x)},${f2(r1y)} L${f2(r2x)},${f2(r2y)} Q${f2(t1x + 6)},${f2(t1y + 30)} ${f2(t1x)},${f2(t1y)} q-10,-6 -16,4`} fill="none" stroke={p.ink} strokeWidth="5" strokeLinecap="round" />
            <path d={`M${f2(r1x)},${f2(r1y)} L${f2(r2x)},${f2(r2y)} Q${f2(t1x + 6)},${f2(t1y + 30)} ${f2(t1x)},${f2(t1y)} q-10,-6 -16,4`} fill="none" stroke={p.bulbs} strokeWidth="2.2" strokeLinecap="round" />
            {/* jingle bell sparkle */}
            <circle cx={t1x - 10} cy={t1y + 4} r="5" fill={p.bulbs} stroke={p.ink} strokeWidth="1">
              <animate attributeName="r" values="5;6.5;5" dur="1s" repeatCount="indefinite" />
            </circle>
          </g>
        );
      })()}

      {/* front trees + lamp-post bulbs */}
      <Pine x={1.4} y={6.2} s={1} p={p} />
      <Pine x={0.1} y={5.6} s={0.75} p={p} />
      <Pine x={12.7} y={6.3} s={0.9} p={p} />
      {/* garland of bulbs along the front edge of the slab */}
      {(() => {
        const a = S([-0.7, 6.9, 0.02]);
        const b = S([13.1, 6.9, 0.02]);
        const n = 26;
        return Array.from({ length: n }, (_, i) => {
          const t = i / (n - 1);
          const x = a[0] + (b[0] - a[0]) * t;
          const y = a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI * 6) * 4;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="8" fill="url(#nw-bulb)">
                <animate attributeName="opacity" values="1;1;0.2" calcMode="discrete" dur="1.5s" begin={`-${f2((i % 3) * 0.5)}s`} repeatCount="indefinite" />
              </circle>
              <circle cx={x} cy={y} r="3" fill={i % 2 ? p.bulbs : p.accent} stroke={p.ink} strokeWidth="0.7" />
            </g>
          );
        });
      })()}

      </g>
      <Snowfall />
    </svg>
  );
}
