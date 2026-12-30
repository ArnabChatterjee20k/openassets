// Night swim invite: one continuous fall. A diver leaves the ten-metre board,
// passes one fact per platform, breaks the surface on the downbeat, reads the
// title under water and comes up beside the booking slab. World units are pixels.
import type { ReactNode } from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, clamp, displayFace, ease, hexA, keys, mix, prog, rand, shade, tempo } from '@/kit';

const T = tempo(60, 120);

export const meta: AssetMeta = {
  kind: 'video',
  category: 'event',
  name: 'Night Swim Invite',
  description: 'Vertical event invite told as one dive: off the ten-metre board, past a fact on every platform, through the surface into a glowing underwater title, then up beside the booking details.',
  tags: ['event', 'invite', 'pool', 'dive', 'story', 'reel', 'brutalist', 'night'],
};

export const video: VideoConfig = { width: 1080, height: 1920, fps: 60, durationInFrames: T.bars(6) };

export const schema = z.object({
  hook: text('Opening question').default('Coming in?'),
  label1: text('Platform 1, label').default('Save the date'),
  fact1a: text('Platform 1, line 1').default('Fri'),
  fact1b: text('Platform 1, line 2').default('22 Jan'),
  label2: text('Platform 2, label').default('After dark'),
  fact2a: text('Platform 2, line 1').default('7–11'),
  fact2b: text('Platform 2, line 2').default('pm'),
  label3: text('Platform 3, label').default('Heated to'),
  fact3a: text('Platform 3, line 1').default('27 °C'),
  fact3b: text('Platform 3, line 2').default('water'),
  label4: text('Platform 4, label').default('Towel included'),
  fact4a: text('Platform 4, line 1').default('£9'),
  fact4b: text('Platform 4, line 2').default('a swim'),
  title1: text('Title, line 1').default('Night'),
  title2: text('Title, line 2').default('Swim'),
  tagline: text('Under the title').default('The first one since 1994'),
  brand: text('Host').default('Slab Lido'),
  when: text('End card, when').default('Fri 22 Jan, 7–11 pm'),
  where: text('End card, where').default('50 m, floodlit, 27 °C'),
  cta: text('Button').default('Book a spot'),
  url: text('Web address').default('slablido.example'),
  photo: image('Guest, DJ or venue photo (optional)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Display font').default('archivo'),
  night: color('Night').default('#021B26'),
  concrete: color('Concrete').default('#8FA9A8'),
  paint: color('Painted type').default('#032230'),
  textColor: color('Lit type').default('#E6FFFA'),
  water: color('Water, lit').default('#2EF2C4'),
  deep: color('Water, deep').default('#0A5570'),
  suit: color('Swimsuit').default('#1B7FA6'),
  cap: color('Swim cap').default('#FF7A59'),
});
type P = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'full-moon-rave': {
    hook: 'You up?', label1: 'Full moon', fact1a: 'Sun', fact1b: '21 Feb', label2: 'Doors', fact2a: '9 pm', fact2b: 'till late', label3: 'Playing', fact3a: 'Ines', fact3b: 'Okoro', label4: 'Over 18s', fact4a: '£14', fact4b: 'on the door',
    title1: 'Wet', title2: 'Room', tagline: 'Sound system in the deep end', brand: 'Wet Room', when: 'Sun 21 Feb, 9 pm', where: 'Slab Lido, all night', cta: 'Join the list', url: 'wetroom.example',
    night: '#12001F', concrete: '#8E7BA8', paint: '#1C0033', textColor: '#FBEFFF', water: '#D07BFF', deep: '#4A0F86', suit: '#FF4FA3', cap: '#FFD600',
  },
  'summer-opening': {
    hook: 'Remember this?', label1: 'We open', fact1a: 'Sat', fact1b: '1 May', label2: 'All day', fact2a: '6 am', fact2b: 'to 8 pm', label3: 'Kids swim', fact3a: 'Free', fact3b: 'all May', label4: 'Everyone else', fact4a: '£6', fact4b: 'a day',
    title1: 'First', title2: 'Dip', tagline: 'Opening weekend at the lido', when: 'Sat 1 May, from 6 am', where: 'Bring a towel and a hat', cta: 'Get day tickets',
    night: '#7FC4E8', concrete: '#E4D9C2', paint: '#111111', textColor: '#FFFDF5', water: '#6FC8F2', deep: '#1A4FA0', suit: '#143C86', cap: '#D9381E',
  },
  'cold-water-gala': {
    hook: 'Too cold?', label1: 'Winter gala', fact1a: 'Sun', fact1b: '7 Feb', label2: 'First heat', fact2a: '9.30', fact2b: 'am', label3: 'Heating off', fact3a: '6 °C', fact3b: 'water', label4: 'Per lane', fact4a: '£20', fact4b: 'a team',
    title1: 'Cold', title2: 'Gala', tagline: 'Relay teams of four, one kettle', when: 'Sun 7 Feb, 9.30 am', where: 'Eight lanes, 32 swimmers', cta: 'Enter a team', font: 'anton',
    night: '#5B7484', concrete: '#CBD7DE', paint: '#17242E', textColor: '#F4FAFC', water: '#A9DCEB', deep: '#1F5A78', suit: '#17242E', cap: '#E4572E',
  },
};

// ---- Type fitting -------------------------------------------------------------
const WIDE: Record<string, number> = { I: 0.4, J: 0.66, L: 0.64, E: 0.69, F: 0.65, T: 0.69, M: 0.96, W: 1.08, O: 0.82, G: 0.82, Q: 0.82, N: 0.8, H: 0.8, ' ': 0.26, '1': 0.55, '-': 0.4, '–': 0.52, '.': 0.32, ',': 0.32, '?': 0.66, '°': 0.4, '!': 0.36 };
const SCALE: Partial<Record<FontKey, number>> = { anton: 0.62, bebas: 0.56, shoulders: 0.6, dela: 1.12, unbounded: 1.2, rubikmono: 1.2, bungee: 1.02, syne: 1.1 };
const em = (s: string, f: FontKey) => Math.max(0.6, [...s.toUpperCase()].reduce((w, c) => w + (WIDE[c] ?? 0.76), 0) * (SCALE[f] ?? 0.96));
const capOf = (f: FontKey) => ({ anton: 0.86, bebas: 0.7, shoulders: 0.72, dela: 0.76 })[f as 'anton'] ?? 0.7;

/** A line of display type set to an exact width, capped in height. (x, y) is the baseline start. */
function Fit({ s, x, y, size, w, p, fill }: { s: string; x: number; y: number; size: number; w: number; p: P; fill: string }) {
  return (
    <text x={x} y={y} textLength={w} lengthAdjust="spacingAndGlyphs" fill={fill} style={{ ...displayFace(p.font), fontSize: size }}>
      {s.toUpperCase()}
    </text>
  );
}
const fit = (s: string, f: FontKey, w: number, max: number) => {
  const size = Math.min(max, w / em(s, f));
  return { size, w: Math.min(w, size * em(s, f)), cap: size * capOf(f) };
};

// ---- World --------------------------------------------------------------------
const LEVEL = 1500; // distance between platforms
const SEA = LEVEL * 4; // y of the water
const SHAFT = 430; // left edge of the tower
const HEIGHTS = ['10 M', '7.5 M', '5 M', '3 M'];
const TIPS = [288, 352, 352, 336];
const LEAP = T.beats(2);
const HIT = T.beats(10);
const RISE = T.beats(16);
const LAND = T.beats(18);
const mono = { fontFamily: FONTS.spacemono, fontWeight: 700 } as const;

const stop = (k: number) => k * LEVEL + 830;
/** Camera height: a fast drop to each platform on the beat, then a slow drift past it. */
const camY = (f: number) =>
  keys(
    f,
    [0, LEAP, LEAP + 34, LEAP + 60, LEAP + 92, LEAP + 120, LEAP + 152, LEAP + 180, LEAP + 212, HIT - 14, HIT + 34, RISE, LAND + 10, T.bars(6)],
    [-300, -270, stop(0) - 70, stop(0) + 60, stop(1) - 70, stop(1) + 60, stop(2) - 70, stop(2) + 60, stop(3) - 70, stop(3) + 60, SEA + 940, SEA + 985, SEA - 330, SEA - 350],
    [ease.linear, ease.inOutSoft, ease.linear, ease.inOutSoft, ease.linear, ease.inOutSoft, ease.linear, ease.inOutSoft, ease.linear, ease.inOutSoft, ease.linear, ease.inOutSoft, ease.linear],
  );
const camX = (f: number) => keys(f, [0, LEAP, LEAP + 40, RISE - 6, LAND + 10], [400, 410, 540, 540, -540], [ease.linear, ease.inOutSoft, ease.linear, ease.inOutSoft]);
const camZ = (f: number) => keys(f, [0, LEAP, LEAP + 40, HIT, HIT + 30, RISE, LAND, T.bars(6)], [1.24, 1.32, 1, 1, 1, 1.05, 1, 1.03], [ease.linear, ease.inOutSoft, ease.linear, ease.outSoft, ease.linear, ease.inOutSoft, ease.linear]);

// ---- Diver --------------------------------------------------------------------
// Angles in degrees. 0 is up and positive turns towards the left, the way they face.
interface Pose { turn: number; arm: number; elbow: number; hip: number; knee: number }
const POSES: [number, Pose][] = [
  [0, { turn: 0, arm: 176, elbow: 6, hip: 0, knee: 0 }],
  [18, { turn: 0, arm: 178, elbow: 4, hip: 0, knee: 0 }],
  [36, { turn: 24, arm: 232, elbow: 4, hip: 62, knee: 78 }],
  [LEAP - 8, { turn: 26, arm: 236, elbow: 4, hip: 66, knee: 84 }],
  [LEAP + 6, { turn: 12, arm: 20, elbow: 0, hip: -4, knee: 0 }],
  [LEAP + 26, { turn: 58, arm: 84, elbow: 12, hip: 30, knee: 10 }],
  [LEAP + 50, { turn: 150, arm: 118, elbow: 58, hip: 128, knee: 132 }],
  [LEAP + 120, { turn: 330, arm: 118, elbow: 60, hip: 132, knee: 136 }],
  [LEAP + 170, { turn: 462, arm: 104, elbow: 34, hip: 118, knee: 60 }],
  [LEAP + 204, { turn: 508, arm: 82, elbow: 0, hip: 96, knee: 0 }],
  [HIT - 12, { turn: 540, arm: 6, elbow: 0, hip: 4, knee: 0 }],
  [HIT + 22, { turn: 540, arm: 0, elbow: 0, hip: 0, knee: 0 }],
  [HIT + 60, { turn: 452, arm: 2, elbow: 0, hip: -8, knee: 4 }],
  [RISE, { turn: 448, arm: 2, elbow: 0, hip: 0, knee: 6 }],
  [RISE + 34, { turn: 392, arm: 6, elbow: 0, hip: 4, knee: 6 }],
  [LAND, { turn: 362, arm: 60, elbow: 20, hip: 10, knee: 16 }],
  [LAND + 26, { turn: 360, arm: 98, elbow: 14, hip: 22, knee: 36 }],
  [T.bars(6), { turn: 360, arm: 98, elbow: 14, hip: 22, knee: 36 }],
];
const poseAt = (f: number): Pose => {
  const at = POSES.map(([t]) => t);
  const of = (k: keyof Pose) => keys(f, at, POSES.map(([, q]) => q[k]), ease.inOutSoft);
  const linear = keys(f, at, POSES.map(([, q]) => q.turn), ease.linear);
  // The somersault keeps its momentum; the limbs snap between shapes.
  return { turn: f > LEAP + 20 && f < HIT ? linear : of('turn'), arm: of('arm'), elbow: of('elbow'), hip: of('hip'), knee: of('knee') };
};
const fallY = (f: number) => camY(f + 4) - 30;
const diverAt = (f: number) => {
  // On the board the heels stay planted: the hip goes wherever the bent legs put it.
  const q = poseAt(Math.min(f, LEAP));
  const [thigh, shin] = [q.turn - q.hip, q.turn - q.hip + q.knee].map((a) => (a * Math.PI) / 180);
  const stand = -9 - 92 * (Math.cos(thigh) + Math.cos(shin));
  const lean = 356 - 92 * (Math.sin(thigh) + Math.sin(shin));
  const jump = keys(f, [LEAP, LEAP + 16, LEAP + 30], [stand, -330, -200], [ease.outSoft, ease.inSoft]);
  const air = mix(f < LEAP ? stand : jump, fallY(f), prog(f, LEAP + 14, 24, ease.inOut));
  const y = f < HIT - 18 ? air : keys(f, [HIT - 18, HIT, HIT + 34, HIT + 70, RISE, LAND + 4, LAND + 22], [fallY(HIT - 18), SEA - 40, SEA + 1500, SEA + 1716, SEA + 1690, SEA + 60, SEA + 138], [ease.inSoft, ease.outSoft, ease.outSoft, ease.linear, ease.inOutSoft, ease.outSoft]);
  const x = f < LEAP ? lean : keys(f, [LEAP, LEAP + 40, HIT + 26, HIT + 80, RISE, LAND, LAND + 30], [lean, 222, 206, 640, 470, -590, -640], [ease.outSoft, ease.linear, ease.inOutSoft, ease.linear, ease.inOutSoft, ease.outSoft]);
  return { x, y: y + (f > LAND ? Math.sin((f - LAND) / 17) * 9 : 0) };
};

function Diver({ f, p }: { f: number; p: P }) {
  const { x, y } = diverAt(f);
  const q = poseAt(f);
  const swim = clamp((f - HIT - 30) / 20) * (1 - clamp((f - LAND) / 20));
  const tread = clamp((f - LAND - 6) / 20);
  const kick = Math.sin(f / 5) * 13 * swim + Math.sin(f / 13) * 20 * tread;
  const scull = Math.sin(f / 13 + 1) * 16 * tread;
  type V = [number, number];
  const go = ([a, b]: V, deg: number, len: number): V => [a - Math.sin((deg * Math.PI) / 180) * len, b - Math.cos((deg * Math.PI) / 180) * len];
  const hip: V = [0, 0];
  const neck = go(hip, q.turn, 112);
  const tuck = clamp((q.hip - 60) / 60);
  const head = go(neck, q.turn + 6 + tuck * 26, 54);
  const limb = (side: number) => {
    const elbow = go(neck, q.turn + q.arm + side * (5 + scull), 62);
    const hand = go(elbow, q.turn + q.arm - q.elbow + side * (4 + scull * 1.4), 66);
    const knee = go(hip, q.turn + 180 - q.hip + side * (4 + kick), 92);
    const heel = go(knee, q.turn + 180 - q.hip + q.knee + side * kick * 0.7, 92);
    const toe = go(heel, mix(90, q.turn + 166 - q.hip + q.knee, prog(f, LEAP - 6, 10, ease.inOut)), 30);
    return { elbow, hand, knee, heel, toe };
  };
  const line = (...v: V[]) => `M${v.map((c) => c.map((n) => n.toFixed(1)).join(',')).join('L')}`;
  const skin = '#E0A583';
  const [near, far] = [limb(1), limb(-1)];
  const headTurn = -(q.turn + 6 + tuck * 26);
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[far, near].map((l, i) => (
        <g key={i} stroke={i ? skin : shade(skin, -0.3)}>
          {i === 1 && (
            <>
              <path d={line(hip, neck)} stroke={skin} strokeWidth={50} />
              <path d={line(hip, go(hip, q.turn, 88))} stroke={p.suit} strokeWidth={54} />
              <path d={line(go(hip, q.turn, 6), go(hip, q.turn, 80))} stroke={shade(p.suit, 0.3)} strokeWidth={7} transform={`translate(${(Math.cos((q.turn * Math.PI) / 180) * 13).toFixed(1)} ${(-Math.sin((q.turn * Math.PI) / 180) * 13).toFixed(1)})`} />
            </>
          )}
          <path d={line(hip, l.knee)} strokeWidth={38} />
          <path d={line(l.knee, l.heel)} strokeWidth={26} />
          <path d={line(l.heel, l.toe)} strokeWidth={17} />
          {i === 1 && <path d={line(hip, go(hip, q.turn + 180 - q.hip, 16))} stroke={p.suit} strokeWidth={50} />}
          {i === 1 && <path d={line(neck, head)} strokeWidth={24} />}
          <path d={line(neck, l.elbow)} strokeWidth={25} />
          <path d={line(l.elbow, l.hand)} strokeWidth={19} />
        </g>
      ))}
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${headTurn})`} stroke="none">
        <ellipse rx={33} ry={37} fill={skin} />
        <path d="M-32,-2 C-40,4 -40,8 -31,10 Z" fill={skin} />
        <path d="M-33,-8 C-34,-54 40,-56 37,8 C36,20 30,24 26,24 C20,8 -4,-4 -33,-8 Z" fill={p.cap} />
        <path d="M-14,-34 C-4,-42 10,-42 18,-34" stroke={shade(p.cap, 0.55)} strokeWidth={6} fill="none" />
        <path d="M-31,2 L34,6" stroke={p.paint} strokeWidth={6} />
        <ellipse cx={-24} cy={2} rx={11} ry={8.5} fill={p.paint} />
        <ellipse cx={-27} cy={0} rx={4} ry={2.6} fill={p.water} />
      </g>
    </g>
  );
}

// ---- Set pieces ---------------------------------------------------------------
function Sky({ f, p, y }: { f: number; p: P; y: number }) {
  // A light sky colour means daytime: no stars, and the moon becomes the sun.
  const rgb = parseInt(p.night.slice(1), 16);
  const day = ((rgb >> 16) & 255) * 0.3 + ((rgb >> 8) & 255) * 0.59 + (rgb & 255) * 0.11 > 95;
  const drop = y * 0.12;
  const city = 1530 + (SEA - 350 - y) * 0.16;
  const shift = -(camX(f) - 540) * 0.16;
  return (
    <g>
      {!day && Array.from({ length: 70 }, (_, i) => {
        const sy = (((rand(i * 3.7) * 2100 - drop) % 2100) + 2100) % 2100;
        return <circle key={i} cx={rand(i * 9.1) * 1300 - 110 + shift * 0.4} cy={sy} r={1.4 + rand(i * 2.3) * 2.6} fill={p.textColor} opacity={(0.25 + 0.6 * rand(i * 5.9)) * (0.6 + 0.4 * Math.sin(f / 14 + i))} />;
      })}
      {/* The moon starts under the opening question and slides up out of the diver's way. */}
      <g transform={`translate(${shift * 0.5} ${240 - prog(f, LEAP, 60, ease.inOut) * 300 - y * 0.02})`}>
        <circle cx={170} cy={500} r={330} fill="url(#nv-halo)" />
        <circle cx={170} cy={500} r={78} fill={shade(p.textColor, 0.1)} />
        {!day && <circle cx={146} cy={482} r={15} fill={p.concrete} opacity={0.35} />}
        {!day && <circle cx={192} cy={526} r={23} fill={p.concrete} opacity={0.3} />}
      </g>
      {city < 2300 && Array.from({ length: 17 }, (_, i) => {
        const w = 70 + rand(i * 4.1) * 60;
        const h = 180 + rand(i * 7.7) * 420;
        const bx = i * 98 - 260 + shift;
        return (
          <g key={i}>
            <rect x={bx} y={city - h} width={w} height={h + 900} fill={shade(p.night, -0.3)} />
            {Array.from({ length: 16 }, (_, k) => rand(i * 31 + k) > 0.52 && (
              <rect key={k} x={bx + 14 + (k % 3) * ((w - 24) / 3)} y={city - h + 26 + Math.floor(k / 3) * 44} width={11} height={18} fill={p.textColor} opacity={0.18 + rand(i + k * 3) * 0.4} />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Shaft({ p, y }: { p: P; y: number }) {
  const c = p.concrete;
  const from = Math.max(0, Math.floor((y - 1200) / 375));
  const to = Math.min(17, Math.ceil((y + 1200) / 375));
  if (y > SEA + 1400) return null;
  return (
    <g>
      <rect x={SHAFT} y={20} width={1200} height={SEA + 1400} fill="url(#nv-shaft)" />
      {Array.from({ length: 17 }, (_, i) => (
        <rect key={i} x={SHAFT + i * 42} y={20} width={42} height={SEA + 1400} fill={rand(i * 6.3) > 0.5 ? '#FFFFFF' : '#000000'} opacity={0.02 + rand(i * 2.9) * 0.06} />
      ))}
      {Array.from({ length: Math.max(0, to - from) }, (_, j) => {
        const k = from + j;
        const top = k * 375;
        return (
          <g key={k}>
            <rect x={SHAFT} y={top} width={1200} height={5} fill={shade(c, -0.5)} opacity={0.6} />
            <rect x={SHAFT} y={top + 5} width={1200} height={3} fill={shade(c, 0.4)} opacity={0.5} />
            {[0, 1, 2].map((n) => (
              <g key={n}>
                <circle cx={SHAFT + 40 + n * 270} cy={top + 60} r={9} fill={shade(c, -0.5)} />
                <rect x={SHAFT + 34 + n * 270} y={top + 66} width={12} height={60 + rand(k * 3 + n) * 150} fill={shade(c, -0.45)} opacity={0.16} />
              </g>
            ))}
          </g>
        );
      })}
      <rect x={SHAFT} y={20} width={16} height={SEA + 1400} fill={shade(c, 0.35)} opacity={0.55} />
    </g>
  );
}

function Platform({ k, p }: { k: number; p: P }) {
  const y = k * LEVEL;
  const c = p.concrete;
  const tip = TIPS[k];
  return (
    <g>
      {/* Shadow thrown down the shaft, then the wedge. */}
      <polygon points={`${SHAFT},${y + 120} 1640,${y + 120} 1640,${y + 210} ${SHAFT},${y + 270}`} fill="#000000" opacity={0.26} />
      <polygon points={`${tip},${y} 1640,${y} 1640,${y + 132} ${SHAFT + 40},${y + 132} ${tip},${y + 74}`} fill={shade(c, 0.12)} />
      <polygon points={`${tip},${y + 62} ${SHAFT + 40},${y + 118} 1640,${y + 118} 1640,${y + 132} ${SHAFT + 40},${y + 132} ${tip},${y + 74}`} fill={p.water} opacity={0.85} />
      <rect x={tip} y={y} width={1400} height={13} fill={shade(c, 0.6)} />
      <g stroke={shade(c, 0.5)} strokeWidth={12} strokeLinecap="round" fill="none">
        <path d={`M${SHAFT + 90},${y - 150} H1640 M${SHAFT + 90},${y - 82} H1640 M${SHAFT + 90},${y} V${y - 150} M${SHAFT + 350},${y} V${y - 150} M${SHAFT + 610},${y} V${y - 150}`} />
      </g>
      <text x={SHAFT + 54} y={y + 87} fill={p.paint} style={{ ...mono, fontSize: 58 }}>{HEIGHTS[k]}</text>
    </g>
  );
}

function Fact({ k, f, p }: { k: number; f: number; p: P }) {
  const label = [p.label1, p.label2, p.label3, p.label4][k];
  const a = [p.fact1a, p.fact2a, p.fact3a, p.fact4a][k];
  const b = [p.fact1b, p.fact2b, p.fact3b, p.fact4b][k];
  const x = SHAFT + 54;
  const [fa, fb] = [fit(a, p.font, 536, 330), fit(b, p.font, 536, 330)];
  const gap = 34;
  const top = stop(k) - (fa.cap + fb.cap + gap) / 2 + 40;
  const start = LEAP + k * 60 + 10;
  // Paint is rolled on: each line wipes down behind its own mask.
  const wipe = (i: number) => prog(f, start + i * 5, 20, ease.out);
  return (
    <g>
      <clipPath id={`nv-a${k}`}><rect x={x - 10} y={top - 20} width={620} height={(fa.cap + 26) * wipe(1)} /></clipPath>
      <clipPath id={`nv-b${k}`}><rect x={x - 10} y={top + fa.cap + gap - 14} width={620} height={(fb.cap + 40) * wipe(2)} /></clipPath>
      <text x={x} y={top - 46} fill={p.paint} opacity={wipe(0)} style={{ ...mono, fontSize: Math.min(52, 540 / Math.max(1, label.length * 0.6)) }}>{label}</text>
      <g clipPath={`url(#nv-a${k})`}><Fit s={a} x={x} y={top + fa.cap} size={fa.size} w={fa.w} p={p} fill={p.paint} /></g>
      <g clipPath={`url(#nv-b${k})`}><Fit s={b} x={x} y={top + fa.cap + gap + fb.cap} size={fb.size} w={fb.w} p={p} fill={p.paint} /></g>
    </g>
  );
}

const surface = (x: number, f: number) => SEA + Math.sin(x / 120 + f / 22) * 9 + Math.sin(x / 47 - f / 16) * 4;

function Water({ f, p }: { f: number; p: P }) {
  const crest = Array.from({ length: 71 }, (_, i) => `${i ? 'L' : 'M'}${-1200 + i * 36},${surface(-1200 + i * 36, f).toFixed(1)}`).join('');
  return (
    <g>
      <path d={`${crest}L1400,${SEA + 2400}L-1200,${SEA + 2400}Z`} fill="url(#nv-water)" />
      {/* Tiles, bent a little by the moving water. */}
      <g stroke={p.paint} strokeWidth={3} fill="none" opacity={0.2}>
        {Array.from({ length: 28 }, (_, i) => {
          const x = -1190 + i * 92;
          return <path key={i} d={Array.from({ length: 14 }, (_, k) => `${k ? 'L' : 'M'}${(x + Math.sin(k * 0.9 + f / 26 + i * 0.3) * 7).toFixed(1)},${SEA + 40 + k * 160}`).join('')} />;
        })}
        {Array.from({ length: 23 }, (_, i) => {
          const y = SEA + 70 + i * 92;
          return <path key={i} d={Array.from({ length: 27 }, (_, k) => `${k ? 'L' : 'M'}${-1200 + k * 100},${(y + Math.sin(k * 0.8 + f / 24 + i * 0.5) * 6).toFixed(1)}`).join('')} />;
        })}
      </g>
      {/* Shafts of floodlight. */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = -1100 + i * 290 + Math.sin(f / 50 + i * 2) * 40;
        const w = 50 + rand(i * 3.1) * 90;
        return <polygon key={i} points={`${x},${SEA} ${x + w},${SEA} ${x + w * 2.4 - 380},${SEA + 1700} ${x - 420},${SEA + 1700}`} fill="url(#nv-ray)" opacity={0.3 + 0.22 * Math.sin(f / 23 + i * 1.7)} style={{ mixBlendMode: 'screen' }} />;
      })}
      <path d={crest} fill="none" stroke={p.water} strokeOpacity={0.5} strokeWidth={40} />
      <path d={crest} fill="none" stroke={shade(p.water, 0.75)} strokeWidth={10} />
    </g>
  );
}

/** Light net on the pool wall: wavy lines crossing each other. */
function Caustics({ f, p }: { f: number; p: P }) {
  return (
    <g fill="none" stroke={shade(p.water, 0.6)} strokeLinecap="round" style={{ mixBlendMode: 'screen' }}>
      {Array.from({ length: 20 }, (_, i) => {
        const y = SEA + 90 + i * 96;
        const dir = i % 2 ? 1 : -1;
        const d = Array.from({ length: 48 }, (_, k) => {
          const x = -1200 + k * 54;
          return `${k ? 'L' : 'M'}${x},${(y + dir * Math.sin(x / 74 + (f / 30) * dir + i) * 44 + Math.sin(x / 31 + f / 19 + i * 2) * 13).toFixed(1)}`;
        }).join('');
        return <path key={i} d={d} strokeWidth={4 + 3 * Math.sin(f / 18 + i)} opacity={0.27 * (1 - i / 24)} />;
      })}
    </g>
  );
}

function Splash({ f, p, x, at, size }: { f: number; p: P; x: number; at: number; size: number }) {
  const t = (f - at) / 60;
  if (t < 0 || t > 1.3) return null;
  return (
    <g fill={shade(p.water, 0.8)}>
      {Array.from({ length: 34 }, (_, i) => {
        const side = rand(i * 4.3) * 2 - 1;
        const vy = (900 + rand(i * 2.1) * 1000) * size * (1 - Math.abs(side) * 0.45);
        const y = SEA - vy * t + 1500 * t * t;
        if (y > SEA + 8) return null;
        return <ellipse key={i} cx={x + side * (90 + 620 * t) * size} cy={y} rx={(5 + rand(i) * 9) * size} ry={(8 + rand(i * 7) * 15) * size} opacity={clamp(1.4 - t)} />;
      })}
      {[0, 1].map((k) => {
        const u = clamp((t - k * 0.16) / 1.1);
        return <ellipse key={k} cx={x} cy={SEA} rx={60 + 560 * ease.out(u) * size} ry={10 + 26 * u} fill="none" stroke={shade(p.water, 0.8)} strokeWidth={9 * (1 - u)} opacity={1 - u} />;
      })}
    </g>
  );
}

function Bubbles({ f, p }: { f: number; p: P }) {
  if (f < HIT - 2) return null;
  const out: ReactNode[] = [];
  // Burst on entry, then a trail behind the swimmer, then a few strays from the drain.
  for (let i = 0; i < 90; i++) {
    const born = i < 60 ? HIT + rand(i * 3.3) * 16 : HIT + 20 + (i - 60) * 7;
    const age = (f - born) / 60;
    if (age < 0 || age > 3.2) continue;
    const src = i < 60 ? { x: 206, y: SEA + 60 + rand(i * 8.1) * 1250 } : diverAt(born);
    const r = 5 + rand(i * 5.7) ** 2 * (i < 60 ? 40 : 18);
    const spread = i < 60 ? (rand(i * 1.9) - 0.5) * 360 * ease.out(clamp(age / 0.9)) : (rand(i * 1.9) - 0.5) * 60;
    const y = src.y - age * (170 + r * 7);
    if (y < SEA + r) continue;
    out.push(
      <g key={i} transform={`translate(${src.x + spread + Math.sin(age * 6 + i) * 11} ${y})`} opacity={clamp(3.2 - age)}>
        <circle r={r} fill={p.water} fillOpacity={0.25} stroke={shade(p.water, 0.8)} strokeWidth={Math.max(2.5, r * 0.13)} />
        <path d={`M${-r * 0.5},${-r * 0.2} A${r * 0.55},${r * 0.55} 0 0 1 ${-r * 0.05},${-r * 0.56}`} stroke="#FFFFFF" strokeWidth={Math.max(2, r * 0.14)} strokeLinecap="round" fill="none" />
      </g>,
    );
  }
  return <g>{out}</g>;
}

const BAND = 6;
function Title({ f, p }: { f: number; p: P }) {
  if (f < HIT || f > LAND + 10) return null;
  // Capped by letter height, so condensed faces stay between the window and the swimmer.
  const max = 250 / capOf(p.font);
  const [a, b] = [fit(p.title1, p.font, 920, max), fit(p.title2, p.font, 920, max)];
  const gap = 40;
  const top = SEA + 1180 - (a.cap + b.cap + gap) / 2;
  const bottom = top + a.cap + gap + b.cap;
  const arrive = prog(f, HIT + 4, 50, ease.out);
  const amp = mix(150, 8, arrive) + 5 * Math.sin(f / 30);
  const rows = Math.ceil((bottom - top + 60) / BAND);
  return (
    <g opacity={prog(f, HIT + 2, 14, ease.outSoft)}>
      <defs>
        <g id="nv-title">
          <Fit s={p.title1} x={80} y={top + a.cap} size={a.size} w={a.w} p={p} fill={p.textColor} />
          <Fit s={p.title2} x={80} y={bottom} size={b.size} w={b.w} p={p} fill={p.textColor} />
        </g>
      </defs>
      {/* Cut into thin bands that slide past each other: refraction without a filter. */}
      {Array.from({ length: rows }, (_, i) => {
        const y = top - 24 + i * BAND;
        return (
          <g key={i}>
            <clipPath id={`nv-t${i}`}><rect x={-400} y={y} width={1900} height={BAND + 2} /></clipPath>
            <g clipPath={`url(#nv-t${i})`}>
              <use href="#nv-title" x={Math.sin(i * 0.075 + f / 17) * amp + Math.sin(i * 0.17 - f / 23) * amp * 0.25} />
            </g>
          </g>
        );
      })}
      <text x={80} y={bottom + 104} fill={p.textColor} opacity={prog(f, HIT + 32, 22)} style={{ ...mono, fontSize: Math.min(56, 920 / Math.max(1, p.tagline.length * 0.6)) }}>{p.tagline}</text>
    </g>
  );
}

/** Round window in the pool wall. The guest's photo looks out of it; without one it is a lamp. */
function Porthole({ f, p }: { f: number; p: P }) {
  const [x, y, r] = [p.photo ? 690 : 760, SEA + 560, p.photo ? 292 : 190];
  const on = keys(f, [HIT + 10, HIT + 16, HIT + 20, HIT + 34], [0, 0.8, 0.35, 1], ease.linear);
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.6} fill="url(#nv-lamp)" opacity={on * (0.75 + 0.08 * Math.sin(f / 20))} style={{ mixBlendMode: 'screen' }} />
      <circle cx={x} cy={y} r={r + 44} fill={shade(p.concrete, -0.25)} />
      <circle cx={x} cy={y} r={r + 44} fill="none" stroke={shade(p.concrete, 0.4)} strokeWidth={7} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <circle key={i} cx={x + Math.cos(a) * (r + 22)} cy={y + Math.sin(a) * (r + 22)} r={9} fill={shade(p.concrete, -0.6)} />;
      })}
      <circle cx={x} cy={y} r={r} fill={shade(p.deep, -0.4)} />
      {!p.photo && (
        <g opacity={0.25 + on * 0.75}>
          <circle cx={x} cy={y} r={r} fill={p.water} />
          <circle cx={x} cy={y} r={r * 0.82} fill={shade(p.water, 0.5)} />
          <circle cx={x} cy={y} r={r * 0.5} fill={shade(p.water, 0.9)} />
          <path d={[-0.6, -0.2, 0.2, 0.6].map((k) => `M${x + r * k},${y - r * Math.sqrt(1 - k * k)} V${y + r * Math.sqrt(1 - k * k)}`).join('')} stroke={shade(p.concrete, -0.5)} strokeWidth={12} />
        </g>
      )}
      {p.photo && (
        <foreignObject x={x - r} y={y - r} width={r * 2} height={r * 2}>
          <div style={{ width: r * 2, height: r * 2, borderRadius: '50%', overflow: 'hidden' }}>
            <Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover', scale: String(1.12 - 0.08 * prog(f, HIT, 180, ease.linear)) }} />
          </div>
        </foreignObject>
      )}
      <path d={`M${x - r * 0.76},${y - r * 0.28} A${r * 0.8},${r * 0.8} 0 0 1 ${x - r * 0.2},${y - r * 0.78}`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={13} strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Freestanding concrete sign on the far side of the pool. */
function Slab({ f, p }: { f: number; p: P }) {
  if (f < RISE - 4) return null;
  const c = p.concrete;
  const [x, y, w, h] = [-1000, SEA - 1110, 920, 930];
  const t = fit(`${p.title1} ${p.title2}`, p.font, w - 120, 112 / capOf(p.font));
  const inAt = (i: number) => prog(f, LAND - 14 + i * 6, 26, ease.out);
  const row = (i: number) => ({ opacity: inAt(i), transform: `translate(0 ${(1 - inAt(i)) * 36})` });
  const press = keys(f, [LAND + 44, LAND + 58, LAND + 76], [1, 1.05, 1], ease.inOut);
  const ctaSize = Math.min(62, (w - 220) / Math.max(1, p.cta.length * 0.6));
  const textSize = (s: string, max: number) => Math.min(max, (w - 120) / Math.max(1, s.length * 0.6));
  const top = y + 250;
  return (
    <g>
      {/* Deck behind the pool. */}
      <rect x={-1400} y={SEA - 182} width={1700} height={230} fill={shade(c, -0.52)} />
      <rect x={-1400} y={SEA - 182} width={1700} height={16} fill={shade(c, -0.2)} />
      <rect x={-1400} y={SEA - 60} width={1700} height={80} fill={p.water} opacity={0.2} />
      <polygon points={`${x + w},${y} ${x + w + 34},${y - 26} ${x + w + 34},${y + h} ${x + w},${y + h}`} fill={shade(c, -0.5)} />
      <polygon points={`${x},${y} ${x + 34},${y - 26} ${x + w + 34},${y - 26} ${x + w},${y}`} fill={shade(c, 0.5)} />
      <rect x={x} y={y} width={w} height={h} fill="url(#nv-slab)" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={x} y={y + i * (h / 22)} width={w} height={h / 22} fill={rand(i * 8.7) > 0.5 ? '#FFFFFF' : '#000000'} opacity={0.02 + rand(i * 3.9) * 0.06} />
      ))}
      {[[40, 40], [w - 40, 40], [40, h - 40], [w - 40, h - 40]].map(([a, b]) => (
        <circle key={`${a}${b}`} cx={x + a} cy={y + b} r={9} fill={shade(c, -0.5)} />
      ))}
      <g {...row(0)}>
        {p.logo ? (
          <foreignObject x={x + 60} y={y + 76} width={w - 120} height={96}><Img src={p.logo} style={{ height: 96, maxWidth: w - 120, objectFit: 'contain', objectPosition: 'left' }} /></foreignObject>
        ) : (
          <g>
            <rect x={x + 60} y={y + 80} width={p.brand.length * 0.6 * 56 + 48} height={88} fill={p.paint} />
            <text x={x + 84} y={y + 143} fill={shade(c, 0.5)} style={{ ...mono, fontSize: 56 }}>{p.brand}</text>
          </g>
        )}
      </g>
      <g {...row(1)}><Fit s={`${p.title1} ${p.title2}`} x={x + 60} y={top + t.cap} size={t.size} w={t.w} p={p} fill={p.paint} /></g>
      <g {...row(2)}><text x={x + 60} y={top + t.cap + 118} fill={p.paint} style={{ ...mono, fontSize: textSize(p.when, 62) }}>{p.when}</text></g>
      <g {...row(3)}><text x={x + 60} y={top + t.cap + 200} fill={p.paint} style={{ ...mono, fontSize: textSize(p.where, 54) }}>{p.where}</text></g>
      <g {...row(4)}>
        <g transform={`translate(${x + 60} ${y + h - 260}) scale(${press})`}>
          <rect width={p.cta.length * 0.6 * ctaSize + 100} height={126} fill={p.paint} />
          <text x={50} y={63 + ctaSize * 0.34} fill={shade(p.water, 0.2)} style={{ ...mono, fontSize: ctaSize }}>{p.cta}</text>
        </g>
        <text x={x + 60} y={y + h - 62} fill={p.paint} style={{ ...mono, fontSize: textSize(p.url, 50) }}>{p.url}</text>
      </g>
    </g>
  );
}

export default function NightSwimInvite(p: P) {
  const f = useCurrentFrame();
  const [x, y, z] = [camX(f), camY(f), camZ(f)];
  const speed = Math.abs(camY(f + 1) - camY(f - 1)) / 2;
  const shake = f >= HIT ? 26 * Math.exp(-(f - HIT) / 9) : 0;
  const view = `translate(${540 + Math.sin(f * 1.9) * shake} ${960 + Math.cos(f * 2.3) * shake}) scale(${z}) translate(${-x} ${-y})`;
  const hook = fit(p.hook, p.font, 700, 190);
  const hookOut = prog(f, LEAP + 4, 16, ease.in);
  const d = diverAt(f);
  return (
    <AbsoluteFill style={{ background: p.night, overflow: 'hidden' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="nv-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.night, -0.35)} />
            <stop offset="0.6" stopColor={p.night} />
            <stop offset="1" stopColor={shade(p.night, 0.16)} />
          </linearGradient>
          <radialGradient id="nv-halo">
            <stop offset="0" stopColor={p.textColor} stopOpacity="0.4" />
            <stop offset="1" stopColor={p.textColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="nv-shaft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={shade(p.concrete, 0.06)} />
            <stop offset="0.55" stopColor={shade(p.concrete, -0.16)} />
          </linearGradient>
          <linearGradient id="nv-slab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.concrete, 0.24)} />
            <stop offset="1" stopColor={shade(p.concrete, -0.06)} />
          </linearGradient>
          <linearGradient id="nv-water" x1="0" y1={SEA} x2="0" y2={SEA + 2000} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={p.water} />
            <stop offset="0.2" stopColor={mixHex(p.water, p.deep, 0.5)} />
            <stop offset="0.5" stopColor={p.deep} />
            <stop offset="1" stopColor={shade(p.deep, -0.45)} />
          </linearGradient>
          <linearGradient id="nv-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.water, 0.5)} stopOpacity="0.75" />
            <stop offset="1" stopColor={p.water} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="nv-lamp">
            <stop offset="0.3" stopColor={shade(p.water, 0.5)} stopOpacity="0.75" />
            <stop offset="1" stopColor={p.water} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nv-glow">
            <stop offset="0" stopColor={p.water} stopOpacity="0.55" />
            <stop offset="1" stopColor={p.water} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#nv-sky)" />
        <Sky f={f} p={p} y={y} />
        <g transform={view}>
          {/* The pool lights the night from below, more as it gets closer. */}
          <ellipse cx={0} cy={SEA} rx={1500} ry={1500} fill="url(#nv-glow)" />
          <Shaft p={p} y={y} />
          <ellipse cx={SHAFT + 300} cy={SEA} rx={900} ry={900} fill="url(#nv-glow)" />
          {[0, 1, 2, 3].map((k) => Math.abs(stop(k) - y) < 2100 && <Fact key={k} k={k} f={f} p={p} />)}
          {[0, 1, 2, 3].map((k) => Math.abs(k * LEVEL - y) < 1300 && <Platform key={k} k={k} p={p} />)}
          {hookOut < 1 && (
            <g opacity={1 - hookOut} transform={`translate(0 ${-hookOut * 160})`}>
              {[...p.hook.toUpperCase()].length > 0 && (
                <g transform={`translate(${(1 - prog(f, 2, 22, ease.out)) * -90} 0)`} opacity={prog(f, 0, 12)}>
                  <Fit s={p.hook} x={52} y={-690} size={hook.size} w={hook.w} p={p} fill={p.textColor} />
                </g>
              )}
            </g>
          )}
          <Slab f={f} p={p} />
          {y > SEA - 1300 && (
            <>
              <Water f={f} p={p} />
              <Porthole f={f} p={p} />
              <Caustics f={f} p={p} />
              <Bubbles f={f} p={p} />
              <Title f={f} p={p} />
            </>
          )}
          <Diver f={f} p={p} />
          {/* A film of water over whatever is below the line. */}
          {y > SEA - 1300 && d.y > SEA - 200 && <rect x={d.x - 330} y={SEA + 6} width={660} height={2300} fill={p.water} opacity={f > RISE ? 0.3 : 0.1} style={{ mixBlendMode: 'multiply' }} />}
          <Splash f={f} p={p} x={206} at={HIT - 2} size={1} />
          <Splash f={f} p={p} x={-600} at={LAND} size={0.42} />
          {f > LAND && [0, 1, 2].map((k) => {
            const u = ((f - LAND) / 90 + k / 3) % 1;
            return <ellipse key={k} cx={d.x} cy={SEA + 2} rx={50 + u * 330} ry={6 + u * 15} fill="none" stroke={shade(p.water, 0.8)} strokeWidth={6 * (1 - u)} opacity={(1 - u) * prog(f, LAND + 10, 20)} />;
          })}
        </g>
        {/* Air rushing past while the camera is moving fast. */}
        {speed > 14 && f < HIT && Array.from({ length: 22 }, (_, i) => {
          const len = Math.min(900, speed * (5 + rand(i * 2.7) * 7));
          const sy = 2300 - ((((rand(i * 6.1) * 2600 + f * (speed * 0.6 + 34)) % 2900) + 2900) % 2900);
          return <rect key={i} x={rand(i * 3.9) * 420} y={sy} width={3 + rand(i) * 4} height={len} rx={3} fill={p.textColor} opacity={clamp((speed - 14) / 50) * (0.15 + rand(i * 8) * 0.35)} />;
        })}
        <rect width={1080} height={1920} fill={shade(p.water, 0.85)} opacity={keys(f, [HIT - 3, HIT + 2, HIT + 24], [0, 0.92, 0], [ease.in, ease.outSoft])} />
      </svg>
      <FilmOverlay grain={0.07} vignette={0.32} frame={f} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${hexA(p.night, 0)} 80%, ${hexA(p.night, 0.25)})` }} />
    </AbsoluteFill>
  );
}

/** Blend two hex colours. */
function mixHex(a: string, b: string, t: number) {
  const [m, n] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  return `#${[16, 8, 0].map((s) => Math.round(mix((m >> s) & 255, (n >> s) & 255, t)).toString(16).padStart(2, '0')).join('')}`;
}
