// Thank-you film seen from the high board: an empty pool floods, people jump in
// on the beat, and on the downbeat their swim caps spell out how many they are.
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { z } from 'zod';
import { color, font, image, text } from '@/lib/params';
import { FONTS, type FontKey } from '@/lib/fonts';
import type { AssetMeta, VideoConfig } from '@/lib/types';
import { FilmOverlay, clamp, displayFace, ease, keys, mix, prog, rand, shade, tempo } from '@/kit';

const T = tempo(60, 120);

export const meta: AssetMeta = {
  kind: 'video',
  category: 'thank-you',
  name: 'Thank You, Owners',
  description: 'Overhead thank-you film: an empty pool floods, supporters jump in on the beat, and hundreds of swim caps race into place to spell the number of people being thanked.',
  tags: ['thank you', 'supporters', 'community', 'crowdfunding', 'milestone', 'pool', 'brutalist', 'overhead'],
};

export const video: VideoConfig = { width: 1920, height: 1080, fps: 60, durationInFrames: T.bars(5) };

export const schema = z.object({
  before1: text('Empty pool, line 1').default('They said'),
  before2: text('Empty pool, line 2').default('drain it.'),
  after1: text('Flooded pool, line 1').default('So you all'),
  after2: text('Flooded pool, line 2').default('jumped in.'),
  number: text('Number made of caps (up to 7 signs)').default('2,418'),
  tail: text('Under the number').default('of you bought it back.'),
  thanks1: text('Thanks, line 1').default('Thank'),
  thanks2: text('Thanks, line 2').default('you.'),
  signoff: text('Sign-off').default('See you in the water. Slab Lido'),
  photo: image('Team or founder photo (optional)').default(''),
  logo: image('Logo (optional)').default(''),
  font: font('Display font').default('archivo'),
  tile: color('Dry tiles').default('#A9BDBA'),
  concrete: color('Deck').default('#5F7A7C'),
  paint: color('Painted type').default('#032230'),
  textColor: color('Lit type and caps').default('#E6FFFA'),
  caps: color('Second cap colour').default('#9BF3DD'),
  water: color('Light on the water').default('#2EF2C4'),
  deep: color('Water').default('#0B6A80'),
  cap: color('The one cap').default('#FF7A59'),
});
type P = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'library-donors': {
    before1: 'The roof', before2: 'fell in.', after1: 'So you', after2: 'chipped in.', number: '£86K', tail: 'raised in eleven days.', signoff: 'Doors open 3 May. Leith Library',
    tile: '#E9DEC8', concrete: '#B9A988', paint: '#111111', textColor: '#FFFBEF', caps: '#F2B90F', water: '#7DB4FF', deep: '#1D4E9E', cap: '#D9381E',
  },
  'app-customers': {
    before1: 'Day one:', before2: 'no users.', after1: 'Then you', after2: 'told friends.', number: '10K', tail: 'teams now plan here.', thanks1: 'Cheers,', thanks2: 'all.', signoff: 'With love from everyone at Rota', font: 'dela',
    tile: '#B5A3CC', concrete: '#5B3F7C', paint: '#1C0033', textColor: '#FBEFFF', caps: '#FF9BD2', water: '#D07BFF', deep: '#5A179E', cap: '#FFD600',
  },
  'race-volunteers': {
    before1: '5 am.', before2: 'Raining.', after1: 'You still', after2: 'turned up.', number: '312', tail: 'volunteers, 9,000 runners.', signoff: 'Same time next year? Forth Half', font: 'anton',
    tile: '#D9C3AE', concrete: '#8C5A41', paint: '#2E120B', textColor: '#FFF3E8', caps: '#FFC46B', water: '#FFB26B', deep: '#A63A16', cap: '#2EF2C4',
  },
};

// ---- Type fitting -------------------------------------------------------------
const WIDE: Record<string, number> = { I: 0.4, J: 0.66, L: 0.64, E: 0.69, F: 0.65, T: 0.69, M: 0.96, W: 1.08, O: 0.82, G: 0.82, Q: 0.82, N: 0.8, H: 0.8, ' ': 0.26, '1': 0.55, '-': 0.4, '.': 0.32, ',': 0.32, ':': 0.32, '?': 0.66 };
const SCALE: Partial<Record<FontKey, number>> = { anton: 0.62, bebas: 0.56, shoulders: 0.6, dela: 1.12, unbounded: 1.2, rubikmono: 1.2, bungee: 1.02, syne: 1.1 };
const em = (s: string, f: FontKey) => Math.max(0.6, [...s.toUpperCase()].reduce((w, c) => w + (WIDE[c] ?? 0.76), 0) * (SCALE[f] ?? 0.96));
const capOf = (f: FontKey) => ({ anton: 0.86, bebas: 0.7, shoulders: 0.72, dela: 0.76 })[f as 'anton'] ?? 0.7;

/** Two stacked lines sharing one size, fitted to a box. Returns the baselines. */
function stack(a: string, b: string, f: FontKey, w: number, h: number, gap = 44) {
  const cap = capOf(f);
  const size = Math.min(w / Math.max(em(a, f), em(b, f)), (h - gap) / 2 / cap);
  return { size, cap: size * cap, gap, wa: size * em(a, f), wb: size * em(b, f), height: size * cap * 2 + gap };
}

// ---- Caps that spell ----------------------------------------------------------
// 5 x 7 sign-painter's dot font; '1' marks a filled cell.
const DOTS: Record<string, string> = {
  '0': '01110 11011 11011 11011 11011 11011 01110', '1': '00110 01110 11110 00110 00110 00110 11111', '2': '11110 00011 00011 01110 11000 11000 11111',
  '3': '11110 00011 00011 01110 00011 00011 11110', '4': '11011 11011 11011 11111 00011 00011 00011', '5': '11111 11000 11000 11110 00011 00011 11110',
  '6': '01110 11000 11000 11110 11011 11011 01110', '7': '11111 00011 00011 00110 00110 01100 01100', '8': '01110 11011 11011 01110 11011 11011 01110',
  '9': '01110 11011 11011 01111 00011 00011 01110', ',': '00 00 00 00 00 11 11 01', '.': '00 00 00 00 00 11 11', '+': '00000 00100 00100 11111 00100 00100 00000',
  '%': '11001 11011 00010 00100 01000 11011 10011', '£': '00111 01100 01100 11110 01100 01100 11111', $: '01111 10100 10100 01110 00101 00101 11110', '€': '00111 01100 11110 01100 11110 01100 00111',
  '-': '000 000 000 111 000 000 000', ' ': '000 000 000 000 000 000 000', '!': '11 11 11 11 11 00 11',
  A: '01110 11011 11011 11111 11011 11011 11011', B: '11110 11011 11011 11110 11011 11011 11110', C: '01111 11000 11000 11000 11000 11000 01111', D: '11110 11011 11011 11011 11011 11011 11110',
  E: '11111 11000 11000 11110 11000 11000 11111', F: '11111 11000 11000 11110 11000 11000 11000', G: '01111 11000 11000 11011 11011 11011 01111', H: '11011 11011 11011 11111 11011 11011 11011',
  I: '1111 0110 0110 0110 0110 0110 1111', J: '00011 00011 00011 00011 00011 11011 01110', K: '11011 11011 11110 11100 11110 11011 11011', L: '11000 11000 11000 11000 11000 11000 11111',
  M: '10001 11011 11111 11111 10101 10001 10001', N: '10001 11001 11101 11111 10111 10011 10001', O: '01110 11011 11011 11011 11011 11011 01110', P: '11110 11011 11011 11110 11000 11000 11000',
  Q: '01110 11011 11011 11011 11011 11010 01101', R: '11110 11011 11011 11110 11100 11110 11011', S: '01111 11000 11000 01110 00011 00011 11110', T: '11111 01110 01110 01110 01110 01110 01110',
  U: '11011 11011 11011 11011 11011 11011 01110', V: '11011 11011 11011 11011 11011 01110 00100', W: '10001 10001 10101 11111 11111 11011 10001', X: '11011 11011 01110 00100 01110 11011 11011',
  Y: '11011 11011 11011 01110 00110 00110 01110', Z: '11111 00011 00110 01110 01100 11000 11111',
};
function spell(s: string, box: { x: number; y: number; w: number; h: number }) {
  const glyphs = [...s.toUpperCase()].slice(0, 7).map((c) => (DOTS[c] ?? DOTS[' ']).split(' '));
  const cols = glyphs.reduce((n, g) => n + g[0].length, 0) + Math.max(0, glyphs.length - 1);
  const pitch = Math.min(box.w / Math.max(1, cols), box.h / 7);
  const spots: [number, number][] = [];
  let cx = box.x + (box.w - cols * pitch) / 2;
  const top = box.y + (box.h - 7 * pitch) / 2;
  for (const g of glyphs) {
    g.forEach((row, r) => [...row].forEach((bit, c) => {
      if (bit === '1') for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) spots.push([cx + (c + a) * pitch, top + (r + b) * pitch]);
    }));
    cx += (g[0].length + 1) * pitch;
  }
  return { spots, r: pitch * 0.225 };
}

// ---- Layout and timing --------------------------------------------------------
const POOL = { x: 84, y: 84, w: 1752, h: 912 };
const LANE = POOL.h / 8;
const laneY = (n: number) => POOL.y + (n + 0.5) * LANE;
const FLOOD = T.beats(3.5);
const JUMP = T.bars(1);
const HIT = T.bars(2);
const LEAVE = T.beats(13.5);
const THANKS = T.beats(14);
const END = T.bars(5);
const mono = { fontFamily: FONTS.spacemono, fontWeight: 700 } as const;

/** The flood runs in from the left with a ragged front. */
const frontX = (f: number) => keys(f, [FLOOD, FLOOD + 74], [-260, 2280], ease.inOut);
const front = (f: number, y: number) => frontX(f) + Math.sin(y / 88 + f / 12) * 62 + Math.sin(y / 31 - f / 8) * 24 + Math.sin(y / 210 + 1) * 90;

interface Swimmer { x: number; y: number; turn: number; z: number; r: number; body: number; stroke: number; splash: number; shown: boolean }
const JUMPERS = 64;
/** Beat (or half beat) on which jumper i lands. More people go on each one. */
const landing = (i: number) => (i === 0 ? JUMP + 30 : JUMP + 15 * (1 + Math.floor(5 * Math.sqrt(i / JUMPERS))) + rand(i * 3.1) * 6 + 6);

function swimmer(i: number, f: number, spots: [number, number][], r: number, extraRing: boolean): Swimmer {
  const jumps = i < JUMPERS;
  const top = rand(i * 5.3) > 0.5;
  const px = i === 0 ? 560 : 170 + rand(i * 7.9) * 1580;
  const land: [number, number] = jumps
    ? [px + (rand(i * 2.7) - 0.5) * 80, i === 0 ? 226 : top ? 150 + rand(i * 9.7) ** 1.4 * 260 : 930 - rand(i * 9.7) ** 1.4 * 260]
    : [rand(i * 4.7) > 0.5 ? 2010 + rand(i) * 260 : -90 - rand(i) * 260, 60 + rand(i * 8.3) * 960];
  const from: [number, number] = [px, i === 0 ? 40 : top ? -70 : 1150];
  const spot = spots[i];
  const bob = Math.sin(f / 15 + i * 1.3);
  const at = landing(i);

  let [x, y] = land;
  let z = 0;
  let turn = 0;
  let body = 1;
  let shown = true;
  if (jumps && f < at) {
    const u = clamp((f - at + 24) / 24);
    if (i === 0) {
      // They wait on the deck, shift their weight, then go.
      [x, y] = [mix(from[0] + Math.sin(f / 20) * 5, land[0], u), mix(from[1], land[1], u)];
    } else {
      [x, y] = [mix(from[0], land[0], u), mix(from[1], land[1], u)];
      shown = u > 0;
    }
    z = Math.sin(Math.PI * u) * 0.9;
    turn = top || i === 0 ? 180 : 0;
  } else {
    // Race to the spot, arriving on the downbeat.
    const go = HIT - 48 + rand(i * 6.7) * 12;
    const u = prog(f, go, HIT - 8 + rand(i * 2.2) * 9 - go, ease.inOutSoft);
    const bend = Math.sin(Math.PI * u) * (rand(i * 3.9) - 0.5) * 220;
    const [dx, dy] = [spot[0] - land[0], spot[1] - land[1]];
    const len = Math.max(1, Math.hypot(dx, dy));
    const drift = (1 - u) * Math.sin(f / 26 + i) * 9;
    x = mix(land[0], spot[0], u) - (dy / len) * bend + drift;
    y = mix(land[1], spot[1], u) + (dx / len) * bend;
    turn = (Math.atan2(dx, -dy) * 180) / Math.PI;
    body = 1 - prog(f, HIT - 8, 14);
    // A Mexican wave runs through the number on each beat pair.
    const wave = f > HIT + 20 ? Math.max(0, Math.sin((f - HIT - 20) / 19 - spot[0] / 210)) ** 6 : 0;
    y += bob * 1.6 * u - wave * 13;
    z = wave * 0.24;

    // Then everybody goes back to their lanes.
    const off = LEAVE + rand(i * 9.9) * 14;
    const v = prog(f, off, 46, ease.inOutSoft);
    if (v > 0) {
      const lane = [0, 1, 7][i % 3];
      const dir = lane % 2 ? -1 : 1;
      const stay = i % 5 < 2;
      const loop = 2140;
      const home = (((i * 397.3) % loop) + loop) % loop;
      const run = (f - off) * (2.2 + rand(i * 1.7) * 0.5) * dir;
      const sx = stay ? ((((home + run) % loop) + loop) % loop) - 110 : spot[0] < 960 ? -200 - rand(i) * 300 : 2120 + rand(i) * 300;
      const sy = stay ? laneY(lane) + ((i % 2) - 0.5) * 38 : spot[1] + (rand(i * 4) - 0.5) * 500;
      // While travelling, aim at where the lane slot will be; wrapping only happens off screen.
      x = mix(x, sx, v);
      y = mix(y, sy, v);
      turn = v > 0.75 && stay ? dir * 90 : (Math.atan2(sx - spot[0], spot[1] - sy) * 180) / Math.PI;
      body = Math.max(body, prog(f, off, 14));
      z = 0;
    }
    if (i === 0 && f > LEAVE) {
      // The first one in ends the film lying back in the ring, or swims off if a photo has it.
      const w = prog(f, LEAVE, 54, ease.inOutSoft);
      const goal: [number, number] = extraRing ? [2100, 700] : [RING.x + Math.sin(f / 40) * 8, RING.y - 66 + Math.cos(f / 34) * 7];
      x = mix(spot[0], goal[0], w);
      y = mix(spot[1], goal[1], w);
      turn = mix(110, 372, prog(f, LEAVE + 30, 30, ease.inOut)) + Math.sin(f / 40) * 3;
      if (extraRing) turn = 100;
    }
  }
  return { x, y, turn, z, r, body, stroke: f / 7 + i * 1.7, splash: jumps ? f - at : -1, shown };
}
const RING = { x: 1500, y: 540 };

// ---- Drawing ------------------------------------------------------------------
function Cap({ s, tint, big, float, p }: { s: Swimmer; tint: string; big: number; float: boolean; p: P }) {
  if (!s.shown || s.x < -60 || s.x > 1980) return null;
  const r = s.r * big;
  const skin = '#E0A583';
  const k = 1 + s.z;
  const swing = float ? 0.4 : Math.sin(s.stroke);
  return (
    <g>
      {s.z > 0.02 && <ellipse cx={s.x + s.z * 34} cy={s.y + s.z * 46} rx={r * 1.5} ry={r * 1.3} fill={p.paint} opacity={0.3} />}
      <g transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.turn.toFixed(1)}) scale(${k.toFixed(3)})`}>
        {s.body > 0.03 && (
          <g opacity={s.body} strokeLinecap="round" fill="none">
            <path d={`M${-r * 0.4},${r * 2.6} L${-r * (0.5 + 0.2 * swing)},${r * 4.6} M${r * 0.4},${r * 2.6} L${r * (0.5 - 0.2 * swing)},${r * 4.6}`} stroke={shade(skin, -0.12)} strokeWidth={r * 0.62} />
            <path d={`M${-r},${r * 0.9} L${-r * 1.7},${r * (0.4 - swing * 1.5)} M${r},${r * 0.9} L${r * 1.7},${r * (0.4 + swing * 1.5)}`} stroke={skin} strokeWidth={r * 0.55} />
            <path d={`M0,${r * 1.1} V${r * 2.6}`} stroke={p.paint} strokeWidth={r * 1.65} />
            {float && <path d={`M${-r * 0.42},${r * 1.2} V${r * 2.5} M${r * 0.42},${r * 1.2} V${r * 2.5}`} stroke={p.water} strokeWidth={r * 0.16} />}
          </g>
        )}
        <circle r={r * 1.16} fill={p.paint} opacity={0.3} cy={r * 0.16} />
        <circle r={r} fill={tint} />
        {/* Floating on their back: face up, in sunglasses. */}
        {float && s.y > 200 && (
          <g>
            <path d={`M${-r * 0.97},${-r * 0.12} A${r},${r} 0 1 0 ${r * 0.97},${-r * 0.12} Q0,${-r * 0.46} ${-r * 0.97},${-r * 0.12} Z`} fill={skin} />
            <rect x={-r * 0.72} y={-r * 0.12} width={r * 0.62} height={r * 0.4} rx={r * 0.16} fill={p.paint} />
            <rect x={r * 0.1} y={-r * 0.12} width={r * 0.62} height={r * 0.4} rx={r * 0.16} fill={p.paint} />
            <path d={`M${-r * 0.2},${r * 0.02} H${r * 0.2}`} stroke={p.paint} strokeWidth={r * 0.1} />
            <path d={`M${-r * 0.26},${r * 0.52} Q0,${r * 0.76} ${r * 0.26},${r * 0.52}`} stroke={p.paint} strokeWidth={r * 0.1} strokeLinecap="round" fill="none" />
          </g>
        )}
        <path d={`M0,${-r * 0.92} V${float && s.y > 200 ? -r * 0.32 : r * 0.92}`} stroke={shade(tint, -0.22)} strokeWidth={r * 0.13} />
        <ellipse cx={-r * 0.36} cy={-r * 0.55} rx={r * 0.24} ry={r * 0.17} fill="#FFFFFF" opacity={0.9} />
      </g>
    </g>
  );
}

function EmptyPool({ f, p }: { f: number; p: P }) {
  const t = p.tile;
  return (
    <g>
      <rect x={POOL.x} y={POOL.y} width={POOL.w} height={POOL.h} fill="url(#ty-floor)" />
      <g stroke={shade(t, -0.3)} strokeWidth={2} opacity={0.5}>
        {Array.from({ length: 46 }, (_, i) => <line key={i} x1={POOL.x + i * 38.9} x2={POOL.x + i * 38.9} y1={POOL.y} y2={POOL.y + POOL.h} />)}
        {Array.from({ length: 24 }, (_, i) => <line key={i} x1={POOL.x} x2={POOL.x + POOL.w} y1={POOL.y + i * 38} y2={POOL.y + i * 38} />)}
      </g>
      {/* Stained, missing and mismatched tiles. */}
      {Array.from({ length: 74 }, (_, i) => (
        <rect key={i} x={POOL.x + 1 + Math.floor(rand(i * 3.1) * 45) * 38.9} y={POOL.y + 1 + Math.floor(rand(i * 7.7) * 24) * 38} width={37} height={36} fill={rand(i) > 0.4 ? shade(t, -0.32) : shade(t, 0.35)} opacity={0.2 + rand(i * 2) * 0.35} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${POOL.x + 110},${laneY(i) - 32} v64 M${POOL.x + 110},${laneY(i)} H${POOL.x + POOL.w - 110} M${POOL.x + POOL.w - 110},${laneY(i) - 32} v64`} stroke={p.paint} strokeWidth={15} opacity={0.17} />
      ))}
      {/* Last puddle round the drain. */}
      <ellipse cx={1610} cy={812} rx={150} ry={74} fill={p.deep} opacity={0.4} />
      <ellipse cx={1590} cy={800} rx={86} ry={35} fill={shade(p.water, 0.5)} opacity={0.18 + 0.08 * Math.sin(f / 20)} />
      <circle cx={1610} cy={812} r={27} fill={shade(p.paint, 0.05)} />
      <path d="M1594,800 h32 M1589,812 h42 M1594,824 h32" stroke={shade(t, -0.1)} strokeWidth={4} />
      {/* A crack across the shallow end. */}
      <path d="M1836,250 L1752,274 L1716,262 L1660,310 L1612,304 L1570,352 M1716,262 L1700,214" fill="none" stroke={p.paint} strokeWidth={5} opacity={0.6} strokeLinejoin="round" />
    </g>
  );
}

function Leaves({ f, p }: { f: number; p: P }) {
  // Leaves scud over the floor in the wind, then ride the flood out.
  const push = Math.max(0, frontX(f) - 100);
  return (
    <g>
      {Array.from({ length: 26 }, (_, i) => {
        const x0 = 130 + rand(i * 6.1) * 1660 + f * (0.5 + rand(i) * 1.1);
        const x = Math.max(x0, push + 40 + rand(i * 2) * 120);
        if (x > 1830) return null;
        const y = 120 + rand(i * 3.3) * 840 + Math.sin(f / 22 + i) * 10;
        const s = 0.7 + rand(i * 8) * 0.7;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 47 + f * (0.6 + rand(i * 5) * 1.4)}) scale(${s})`}>
            <path d="M-20,0 C-8,-15 10,-13 22,0 C10,13 -8,15 -20,0 Z" fill={i % 7 ? shade(p.concrete, -0.35) : shade(p.cap, -0.4)} />
            <path d="M-26,0 H18" stroke={p.tile} strokeWidth={2} opacity={0.5} />
          </g>
        );
      })}
    </g>
  );
}

function Net({ f, p }: { f: number; p: P }) {
  return (
    <g fill="none" stroke={p.water} strokeLinecap="round" style={{ mixBlendMode: 'screen' }}>
      {Array.from({ length: 19 }, (_, i) => {
        const y = 76 + i * 52;
        const dir = i % 2 ? 1 : -1;
        const d = Array.from({ length: 62 }, (_, k) => {
          const x = 60 + k * 30;
          return `${k ? 'L' : 'M'}${x},${(y + dir * Math.sin(x / 47 + (dir * f) / 26 + i * 0.6) * 25 + Math.sin(x / 113 + f / 33 + i * 2) * 15).toFixed(1)}`;
        }).join('');
        return <path key={i} d={d} strokeWidth={3.4 + 2 * Math.sin(f / 21 + i * 1.4)} opacity={0.3 + 0.1 * Math.sin(f / 27 + i)} />;
      })}
    </g>
  );
}

function Rope({ y, f, p, opacity }: { y: number; f: number; p: P; opacity: number }) {
  if (opacity <= 0.01) return null;
  return (
    <g opacity={opacity}>
      <path d={`M${POOL.x},${y + 9} H${POOL.x + POOL.w}`} stroke={p.paint} strokeWidth={11} opacity={0.25} />
      {Array.from({ length: 73 }, (_, i) => (
        <rect key={i} x={POOL.x + 1 + i * 24} y={y - 7 + Math.sin(i * 0.4 + f / 16) * 2.4} width={21} height={14} rx={6} fill={i % 8 < 4 ? p.textColor : p.caps} />
      ))}
    </g>
  );
}

function Deck({ p }: { p: P }) {
  const c = p.concrete;
  const hole = `M0,0H1920V1080H0Z M${POOL.x},${POOL.y}V${POOL.y + POOL.h}H${POOL.x + POOL.w}V${POOL.y}Z`;
  return (
    <g>
      <path d={hole} fillRule="evenodd" fill={c} />
      {Array.from({ length: 17 }, (_, i) => (
        <g key={i} fill={i % 2 ? '#FFFFFF' : '#000000'} opacity={0.03 + rand(i * 4) * 0.05}>
          <rect x={i * 120} y={0} width={120} height={POOL.y} />
          <rect x={i * 120} y={POOL.y + POOL.h} width={120} height={84} />
        </g>
      ))}
      {/* Coping stones and the shadow they drop into the pool. */}
      <rect x={POOL.x} y={POOL.y} width={POOL.w} height={26} fill={p.paint} opacity={0.34} />
      <rect x={POOL.x} y={POOL.y} width={20} height={POOL.h} fill={p.paint} opacity={0.26} />
      <rect x={POOL.x - 8} y={POOL.y - 8} width={POOL.w + 16} height={POOL.h + 16} fill="none" stroke={shade(c, 0.5)} strokeWidth={16} />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x={10} y={laneY(i) - 31} width={62} height={62} fill={shade(c, 0.28)} />
          <rect x={10} y={laneY(i) + 24} width={62} height={7} fill={shade(c, -0.4)} />
          <text x={41} y={laneY(i) + 14} textAnchor="middle" fill={p.paint} style={{ ...mono, fontSize: 40 }}>{i + 1}</text>
        </g>
      ))}
    </g>
  );
}

function RingFloat({ f, p }: { f: number; p: P }) {
  const inn = prog(f, LEAVE + 8, 54, ease.out);
  if (inn <= 0) return null;
  const R = p.photo ? 236 : 176;
  const x = mix(2300, RING.x, inn) + Math.sin(f / 40) * 8;
  const y = RING.y + Math.cos(f / 34) * 7;
  const w = R * (p.photo ? 0.15 : 0.27); // a slim ring leaves room for the faces
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 1].map((k) => {
        const u = (f / 110 + k / 2) % 1;
        return <circle key={k} r={R + 20 + u * 90} fill="none" stroke={p.textColor} strokeWidth={5 * (1 - u)} opacity={0.5 * (1 - u)} />;
      })}
      <circle r={R} cx={16} cy={24} fill="none" stroke={p.paint} strokeWidth={w * 1.7} opacity={0.3} />
      {p.photo && (
        <foreignObject x={-R} y={-R} width={R * 2} height={R * 2}>
          <div style={{ width: R * 2, height: R * 2, borderRadius: '50%', overflow: 'hidden' }}><Img src={p.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        </foreignObject>
      )}
      <g transform={`rotate(${mix(-120, 0, inn) + Math.sin(f / 46) * 7})`} fill="none">
        <circle r={R} stroke={p.textColor} strokeWidth={w * 1.7} />
        <circle r={R} stroke={p.water} strokeWidth={w * 1.7} strokeDasharray={`${(Math.PI * R) / 4} ${(Math.PI * R) / 4}`} />
        <circle r={R + w * 0.62} stroke={p.paint} strokeWidth={w * 0.4} opacity={0.14} />
      </g>
      <path d={`M${-R * 0.92},${-R * 0.42} A${R},${R} 0 0 1 ${-R * 0.42},${-R * 0.92}`} stroke="#FFFFFF" strokeWidth={w * 0.3} strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Display line that rises out of the water, one line after the other. */
function Rise({ s, x, y, size, w, t, p, fill }: { s: string; x: number; y: number; size: number; w: number; t: number; p: P; fill: string }) {
  if (t <= 0) return null;
  return (
    <g opacity={clamp(t * 1.6)} transform={`translate(0 ${(1 - t) * 60})`}>
      <text x={x + 7} y={y + 11} textLength={w} lengthAdjust="spacingAndGlyphs" fill={p.paint} opacity={0.35} style={{ ...displayFace(p.font), fontSize: size }}>{s.toUpperCase()}</text>
      <text x={x} y={y} textLength={w} lengthAdjust="spacingAndGlyphs" fill={fill} style={{ ...displayFace(p.font), fontSize: size }}>{s.toUpperCase()}</text>
    </g>
  );
}

export default function ThankYouOwners(p: P) {
  const f = useCurrentFrame();
  const { spots, r } = spell(p.number || '1', { x: 190, y: 176, w: 1540, h: 470 });
  const hasPhoto = p.photo !== '';

  const one = stack(p.before1, p.before2, p.font, 1440, 560);
  const two = stack(p.after1, p.after2, p.font, 1440, 560);
  const end = stack(p.thanks1, p.thanks2, p.font, hasPhoto ? 960 : 1040, 404, 36);
  const oneTop = 540 - one.height / 2;
  const twoTop = 540 - two.height / 2;
  const endTop = 540 - end.height / 2;
  const x0 = 210;

  const wet = Array.from({ length: 39 }, (_, i) => `L${front(f, i * 29).toFixed(1)},${i * 29}`).join('');
  const twoOut = prog(f, HIT - 34, 20, ease.in);
  const dim = keys(f, [HIT - 30, HIT, LEAVE, LEAVE + 30], [0, 0.34, 0.34, 0.16]);
  const quiet = keys(f, [HIT - 40, HIT - 12, LEAVE, LEAVE + 30], [1, 0.12, 0.12, 0], ease.inOut);
  const shake = f >= HIT ? 13 * Math.exp(-(f - HIT) / 8) : 0;
  const zoom = keys(f, [0, JUMP, HIT - 6, HIT + 16, LEAVE, LEAVE + 50, END], [1.1, 1.045, 1.02, 1.05, 1.085, 1.0, 1.03], [ease.linear, ease.linear, ease.out, ease.linear, ease.inOutSoft, ease.linear]);
  const all = spots.map((_, i) => swimmer(i, f, spots, r, hasPhoto));
  const tailSize = Math.min(118, 1500 / em(p.tail, p.font));
  const sign = Math.min(56, 1000 / Math.max(1, p.signoff.length * 0.6));
  const wipe = (n: number) => prog(f, 4 + n * 12, 26, ease.out);

  return (
    <AbsoluteFill style={{ background: p.concrete, overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="ty-floor" x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0" stopColor={shade(p.tile, 0.2)} />
            <stop offset="1" stopColor={shade(p.tile, -0.16)} />
          </linearGradient>
          <radialGradient id="ty-water" cx="0.45" cy="0.4" r="0.8">
            <stop offset="0" stopColor={shade(p.deep, 0.16)} />
            <stop offset="0.6" stopColor={p.deep} />
            <stop offset="1" stopColor={shade(p.deep, -0.4)} />
          </radialGradient>
          <radialGradient id="ty-lamp">
            <stop offset="0" stopColor={p.water} stopOpacity="0.75" />
            <stop offset="1" stopColor={p.water} stopOpacity="0" />
          </radialGradient>
          <clipPath id="ty-pool"><rect x={POOL.x} y={POOL.y} width={POOL.w} height={POOL.h} /></clipPath>
          <clipPath id="ty-wet"><path d={`M-400,0 ${wet} L-400,1102 Z`} /></clipPath>
          <clipPath id="ty-l1"><rect x={0} y={0} width={(x0 + one.wa + 20) * wipe(0)} height={1080} /></clipPath>
          <clipPath id="ty-l2"><rect x={0} y={0} width={(x0 + one.wb + 20) * wipe(1)} height={1080} /></clipPath>
        </defs>
        <g transform={`translate(${960 + Math.sin(f * 1.7) * shake} ${540 + Math.cos(f * 2.1) * shake}) scale(${zoom}) translate(-960 -540)`}>
          <g clipPath="url(#ty-pool)">
            {f < FLOOD + 80 && (
              <>
                <EmptyPool f={f} p={p} />
                {[p.before1, p.before2].map((s, i) => (
                  <g key={i} clipPath={`url(#ty-l${i + 1})`}>
                    <text x={x0} y={oneTop + one.cap + i * (one.cap + one.gap)} textLength={i ? one.wb : one.wa} lengthAdjust="spacingAndGlyphs" fill={p.paint} opacity={0.92} style={{ ...displayFace(p.font), fontSize: one.size }}>{s.toUpperCase()}</text>
                  </g>
                ))}
                <Leaves f={f} p={p} />
              </>
            )}
            {f > FLOOD && (
              <g clipPath="url(#ty-wet)">
                <rect x={0} y={0} width={1920} height={1080} fill="url(#ty-water)" />
                <g stroke={p.paint} strokeWidth={2} opacity={0.2} fill="none">
                  {Array.from({ length: 24 }, (_, i) => <path key={i} d={Array.from({ length: 25 }, (_, k) => `${k ? 'L' : 'M'}${POOL.x + k * 74},${(POOL.y + i * 38 + Math.sin(k * 0.9 + f / 22 + i * 0.4) * 5).toFixed(1)}`).join('')} />)}
                </g>
                {Array.from({ length: 8 }, (_, i) => (
                  <path key={i} d={Array.from({ length: 41 }, (_, k) => `${k ? 'L' : 'M'}${POOL.x + 110 + k * 38.3},${(laneY(i) + Math.sin(k * 0.7 + f / 18 + i) * 6).toFixed(1)}`).join('')} fill="none" stroke={p.paint} strokeWidth={15} opacity={0.24} />
                ))}
                {/* Pool lamps along both long walls. */}
                {[260, 700, 1220, 1660].map((x, i) => [84, 996].map((y) => (
                  <ellipse key={`${x}${y}`} cx={x} cy={y} rx={330} ry={220} fill="url(#ty-lamp)" opacity={0.5 + 0.08 * Math.sin(f / 25 + i * 2)} />
                )))}
                <Net f={f} p={p} />
                <rect x={0} y={0} width={1920} height={1080} fill={shade(p.deep, -0.6)} opacity={dim} />
                {Array.from({ length: 7 }, (_, i) => {
                  const edge = i === 0 || i === 1 || i === 6;
                  return <Rope key={i} y={POOL.y + (i + 1) * LANE} f={f} p={p} opacity={Math.max(quiet * (f < LEAVE ? 1 : 0) * 0.55, edge ? prog(f, LEAVE + 14, 30) : 0)} />;
                })}
              </g>
            )}
            {/* Foam along the front. */}
            {f > FLOOD && f < FLOOD + 84 && Array.from({ length: 90 }, (_, i) => {
              const y = 70 + (i / 90) * 950;
              const back = rand(i * 2.9) ** 2 * 120;
              return <circle key={i} cx={front(f, y) - back + 6} cy={y + Math.sin(f / 6 + i) * 6} r={7 + rand(i * 5.5) * 19 * (1 - back / 170)} fill={p.textColor} opacity={0.9 - back / 190} />;
            })}
            {f > FLOOD && f < HIT && (
              <g opacity={1 - twoOut} clipPath="url(#ty-wet)">
                <Rise s={p.after1} x={x0} y={twoTop + two.cap} size={two.size} w={two.wa} t={prog(f, JUMP + 12, 30)} p={p} fill={p.textColor} />
                <Rise s={p.after2} x={x0} y={twoTop + two.cap * 2 + two.gap} size={two.size} w={two.wb} t={prog(f, JUMP + 24, 30)} p={p} fill={p.textColor} />
              </g>
            )}
            {/* Landing rings, and one big one when the number lands. */}
            {all.slice(0, JUMPERS).map((s, i) => s.splash >= 0 && s.splash < 44 && (
              <g key={i} fill="none" stroke={p.textColor}>
                {[0, 9].map((d) => {
                  const u = clamp((s.splash - d) / 34);
                  return <circle key={d} cx={s.x} cy={s.y} r={14 + ease.out(u) * 74} strokeWidth={7 * (1 - u)} opacity={s.splash > d ? 1 - u : 0} />;
                })}
                {s.splash < 22 && Array.from({ length: 9 }, (_, k) => {
                  const a = (k / 9) * 6.283 + i;
                  const d = 18 + ease.out(s.splash / 22) * (46 + rand(i + k * 3) * 44);
                  return <circle key={k} cx={s.x + Math.cos(a) * d} cy={s.y + Math.sin(a) * d} r={6 * (1 - s.splash / 24)} fill={p.textColor} stroke="none" />;
                })}
              </g>
            ))}
            {f >= HIT && f < HIT + 70 && [0, 10].map((d) => {
              const u = prog(f, HIT + d, 58, ease.outSoft);
              return <ellipse key={d} cx={960} cy={411} rx={1080 + u * 600} ry={350 + u * 620} fill="none" stroke={p.textColor} strokeWidth={26 * (1 - u)} opacity={0.7 * (1 - u)} />;
            })}
            <RingFloat f={f} p={p} />
            {f > LEAVE && (
              <g>
                <Rise s={p.thanks1} x={150} y={endTop + end.cap} size={end.size} w={end.wa} t={prog(f, THANKS + 16, 34)} p={p} fill={p.textColor} />
                <Rise s={p.thanks2} x={150} y={endTop + end.cap * 2 + end.gap} size={end.size} w={end.wb} t={prog(f, THANKS + 30, 34)} p={p} fill={p.textColor} />
                <g opacity={prog(f, THANKS + 52, 26)}>
                  {p.logo ? (
                    <foreignObject x={150} y={laneY(6) - 40} width={1100} height={80}><Img src={p.logo} style={{ height: 80, maxWidth: 500, objectFit: 'contain', objectPosition: 'left' }} /></foreignObject>
                  ) : (
                    <text x={154} y={laneY(6) + 16} fill={p.textColor} style={{ ...mono, fontSize: sign }}>{p.signoff}</text>
                  )}
                </g>
              </g>
            )}
            {f > HIT && f < LEAVE + 20 && (
              <g opacity={1 - prog(f, LEAVE - 6, 18, ease.in)}>
                <Rise s={p.tail} x={960 - (tailSize * em(p.tail, p.font)) / 2} y={846} size={tailSize} w={tailSize * em(p.tail, p.font)} t={prog(f, T.beats(9.5), 34)} p={p} fill={p.textColor} />
              </g>
            )}
          </g>
          <Deck p={p} />
          {/* Jumpers cross the deck in the air; everyone already swimming stays inside the pool walls. */}
          {f >= JUMP - 30 && [true, false].map((dry) => (
            <g key={String(dry)} clipPath={dry ? undefined : 'url(#ty-pool)'}>
              {all.map((s, i) => i > 0 && (i < JUMPERS && f < landing(i)) === dry && <Cap key={i} s={s} tint={rand(i * 7.3) > 0.72 ? p.caps : p.textColor} big={1} float={false} p={p} />)}
            </g>
          ))}
          {!(hasPhoto && all[0]?.x > 1836) && all[0] && <Cap s={all[0]} tint={p.cap} big={keys(f, [0, HIT - 30, HIT, LEAVE, LEAVE + 50], [2, 2, 1.25, 1.25, 3.1], ease.inOut)} float={f > LEAVE + 30 || f < JUMP - 10} p={p} />}
        </g>
        <rect width={1920} height={1080} fill={p.textColor} opacity={keys(f, [HIT - 3, HIT + 1, HIT + 18], [0, 0.42, 0], [ease.in, ease.outSoft])} />
      </svg>
      <FilmOverlay grain={0.07} vignette={0.3} frame={f} />
    </AbsoluteFill>
  );
}
