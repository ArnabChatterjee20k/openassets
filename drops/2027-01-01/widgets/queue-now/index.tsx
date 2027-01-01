// Queue Now: how long is the line at the photo booth? One bar per half hour. Point
// at a time and friends join or leave the queue while the arcade window goes dark.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, lumGradient, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Queue Now Widget',
  description: 'Live wait time for a walk-in booth: friends line up in a dithered arcade. Point at a half hour to see the queue grow, shrink and the window go dark.',
  tags: ['queue', 'wait time', 'photo booth', 'walk-in', 'arcade', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#25103A',
  shade: '#7A3A94',
  mid: '#FF7EB6',
  light: '#FFD0E4',
  ink: '#FFF6FB',
  accent: '#4FD1C5',
  backdrop: '#F7DDEB',
}).extend({
  place: text('Place').default('Blinked, Unit 9'),
  quiet: text('Status: short queue').default('Walk right in'),
  steady: text('Status: some queue').default('Time to pick a pose'),
  busy: text('Status: long queue').default('Fix your fringe first'),
  unit: text('Unit').default('min wait'),
  now: num(0, 19, 1, 'Half hour now (0 = 11:00)').default(13),
  type: font('Font').default('vt323'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'doors-open': { now: 1, dark: '#2B1540', shade: '#6C5BD0', mid: '#A99BFF', light: '#E4DEFF', ink: '#FFFDFF', accent: '#FF6FAE', backdrop: '#FFC9DF' },
  'passport-desk': {
    place: 'Snap & Stamp', quiet: 'No queue, come in', steady: 'Hats and glasses off', busy: 'Have your form ready', now: 9, type: 'bricolage',
    dark: '#0E2A2E', shade: '#1F6F70', mid: '#4DB8A4', light: '#D8F2DC', ink: '#F6FFF6', accent: '#FF7A59', backdrop: '#F4D9B8',
  },
  'night-market': {
    place: 'Lantern Lane Booth', quiet: 'Straight to the front', steady: 'Grab a skewer first', busy: 'Worth it, promise', now: 16, type: 'outfit',
    dark: '#2A0714', shade: '#96203A', mid: '#FF6B3D', light: '#FFD59A', ink: '#FFF3DF', accent: '#FFC93C', backdrop: '#F3B08A',
  },
  'just-the-queue': { showNumber: false, showStrip: false, now: 12 },
};

// Minutes' wait for each half hour, 11:00 to 20:30.
const WAIT = [3, 5, 8, 14, 18, 12, 8, 6, 9, 15, 21, 25, 28, 22, 19, 26, 32, 29, 17, 7];
const SLOTS = WAIT.length;
const VALUES = WAIT.map((m) => m / 32);
const FLOOR = 470;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const BOOTH = { x: 448, y: 196, w: 240 };
const WIN = { x: 44, y: 250, w: 236, h: 138 };
type C2D = CanvasRenderingContext2D;

const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** 1 in daylight, 0 after the January sunset (about 15:00 to 17:00). */
const daylight = (pos: number) => clamp((11.5 - pos) / 4);
/** Friends in line: a whole number at rest on a slot, so nobody is left half-way in. */
const LINE = WAIT.map((m) => clamp(Math.round(m / 4.4), 1, 7));
const lineAt = (pos: number) => {
  const a = clamp(Math.floor(pos), 0, SLOTS - 1);
  return mix(LINE[a], LINE[Math.min(SLOTS - 1, a + 1)], clamp(pos - a));
};
const clock = (i: number) => `${11 + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`;
/** Two pops per loop, like a real double flash. */
const flashing = (f: Frame) => (f.u > 0.5 && f.u < 0.525) || (f.u > 0.55 && f.u < 0.6);

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const up = drop(p);
  ctx.translate(0, up);
  const day = daylight(f.pos);
  const pop = flashing(f) ? 1 : 0;

  // Arcade wall: dark at the top behind the type, warmer low down and around the booth.
  shadeArea(ctx, { x: 0, y: -up, w: f.w, h: FLOOR + up }, (x, y) => {
    const v = clamp((y + up) / (FLOOR + up));
    const booth = Math.exp(-(((x - 520) / 210) ** 2) - ((y - 400) / 150) ** 2);
    return 0.03 + v ** 2 * mix(0.2, 0.34, day) + booth * mix(0.24, 0.1, day) + (softNoise(x / 120, y / 90, 5) - 0.5) * 0.06 + pop * booth * 0.3;
  });
  // Panelled dado.
  ctx.fillStyle = lum(0.12);
  ctx.fillRect(0, FLOOR - 70, f.w, 70);
  ctx.fillStyle = lum(0.36);
  ctx.fillRect(0, FLOOR - 74, f.w, 5);
  for (let i = 0; i < 9; i++) ctx.fillRect(18 + i * 82, FLOOR - 58, 62, 3);

  // With the strip off there's a tall wall to fill: the arcade's glass roof.
  if (up > 0) {
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = lum(0.3);
      ctx.beginPath();
      ctx.moveTo(360 + (i - 4) * 46, -up);
      ctx.lineTo(360 + (i - 4) * 46 + 4, -up);
      ctx.lineTo(360 + (i - 4) * 118 + 5, 64);
      ctx.lineTo(360 + (i - 4) * 118, 64);
      ctx.fill();
    }
    for (const y of [-100, -24]) ctx.fillRect(0, y, f.w, 4);
    ctx.fillStyle = lum(0.5);
    ctx.fillRect(0, 62, f.w, 9);
    ctx.fillStyle = lum(0.2);
    ctx.fillRect(0, 71, f.w, 12);
  }

  // The window on to the street: sky by the hour, rooftops, lit flats after dark.
  const { x, y, w, h } = WIN;
  const arch = (g: number) => {
    ctx.beginPath();
    ctx.moveTo(x - g, y + h + g);
    ctx.lineTo(x - g, y + 60);
    ctx.ellipse(x + w / 2, y + 60, w / 2 + g, 60 + g, 0, Math.PI, 0);
    ctx.lineTo(x + w + g, y + h + g);
    ctx.closePath();
  };
  ctx.fillStyle = lum(mix(0.4, 0.6, day));
  arch(9);
  ctx.fill();
  ctx.save();
  arch(0);
  ctx.clip();
  ctx.fillStyle = lumGradient(ctx, y, y + h, [[0, mix(0.04, 0.72, day)], [1, mix(0.3, 1, day)]]);
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 7; i++) {
    const bh = 34 + scatter(i, 4) * 54;
    ctx.fillStyle = lum(mix(0.02, 0.5, day));
    ctx.fillRect(x + i * 35, y + h - bh, 32, bh);
    ctx.fillStyle = lum(mix(0.95, 0.32, day));
    for (let k = 0; k < 4; k++) if (scatter(i * 7 + k, 8) > 0.45) ctx.fillRect(x + i * 35 + 6 + (k % 2) * 13, y + h - bh + 10 + Math.floor(k / 2) * 18, 7, 9);
  }
  ctx.restore();
  ctx.fillStyle = lum(mix(0.4, 0.6, day));
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + 70, w, 5);
  ctx.fillRect(x - 16, y + h + 6, w + 32, 9);

  // Floor: checks running to the viewer, daylight patch, flash spill.
  shadeArea(ctx, { x: 0, y: FLOOR, w: f.w, h: PANEL - FLOOR }, (px, py) => {
    const d = (py - FLOOR) / (PANEL - FLOOR);
    const row = Math.floor(Math.sqrt(d) * 3.4);
    const col = Math.floor((px - 360) / (46 + d * 40) + 40);
    const check = (row + col) % 2 ? 0.14 : 0;
    const sun = day * Math.exp(-(((px - 250) / 190) ** 2)) * 0.32;
    const glow = Math.exp(-(((px - 510) / 130) ** 2)) * (0.2 + pop * 0.6);
    return 0.16 + check + sun + glow;
  });
  ctx.fillStyle = lum(0.03);
  ctx.fillRect(0, FLOOR, f.w, 4);

  // Booth carcass: light body, darker roof, black doorway.
  const b = BOOTH;
  ctx.fillStyle = lum(0.02);
  ctx.fillRect(b.x - 6, b.y - 6, b.w + 12, FLOOR - b.y + 6);
  ctx.fillStyle = lumGradient(ctx, b.y, FLOOR, [[0, 0.78], [1, 0.56]]);
  ctx.fillRect(b.x, b.y, b.w, FLOOR - b.y);
  ctx.fillStyle = lum(1 / 3);
  ctx.fillRect(b.x, FLOOR - 16, b.w, 16);
  ctx.fillStyle = lum(pop ? 1 : 0);
  ctx.fillRect(b.x + 14, b.y + 70, 100, FLOOR - b.y - 86);

  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

const EYES = [[0, 0], [1, 0]] as const;

/** One friend in the queue, about 120 px tall, feet at (x, y). */
function friend(ctx: C2D, f: Frame, i: number, x: number, y: number, walking: boolean) {
  const { c } = f;
  const q = f.px;
  const coats = [c.accent, c.ink, c.mid, c.light, c.accent, c.mid, c.ink];
  const hairs = [c.mid, c.shade, c.accent, c.mid, c.shade, c.accent, c.shade];
  const skins = [c.light, c.ink, c.light, c.ink, c.light, c.ink, c.light];
  const tall = [0, 10, -8, 6, -4, 12, 0][i % 7];
  const step = walking ? f.wave(9, i * 0.3) : 0;
  const bob = Math.round(Math.max(0, f.wave(2 + (i % 2), scatter(i, 3)))) * q;
  ctx.save();
  ctx.translate(Math.round(x), y);
  const box = (bx: number, by: number, bw: number, bh: number, r: number, fill: string, o = q * 1.6) => {
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.roundRect(bx - o, by - o, bw + o * 2, bh + o * 2, r + o);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, r);
    ctx.fill();
  };
  // Legs and shoes.
  for (const s of [-1, 1]) {
    box(s * 9 - 5 + s * step * 5, -34, 10, 30, 2, c.shade);
    box(s * 9 - 6 + s * step * 5, -8, 15, 8, 3, c.ink, q);
  }
  const top = -84 - tall - bob;
  box(-20, top, 40, 56 + tall, 13, coats[i % 7]);
  // Scarf stripe or coat button line.
  ctx.fillStyle = c.dark;
  if (i % 2) ctx.fillRect(-20, top + 32, 40, q);
  else for (let k = 0; k < 3; k++) ctx.fillRect(-q / 2, top + 20 + k * 10, q, q);
  // Phone glow for the one who is always on it.
  if (i % 3 === 1) {
    box(14, top + 18, 11, 17, 2, c.accent, q);
  }
  // Hair, head, fringe.
  const hy = top - 24;
  if (i % 3 === 0) for (const s of [-1, 1]) box(s * 17 - 8, hy - 20, 16, 16, 8, hairs[i % 7]);
  if (i % 3 === 1) box(-24, hy - 16, 48, 46, 15, hairs[i % 7]);
  box(-20, hy - 18, 40, 40, 17, skins[i % 7]);
  ctx.fillStyle = hairs[i % 7];
  ctx.beginPath();
  ctx.roundRect(-20, hy - 19, 40, 15, [15, 15, 2, 2]);
  ctx.fill();
  // Face looks towards the booth; each blinks in turn, which is the whole point.
  const shut = f.cycle(1, scatter(i, 9)) < 0.07;
  ctx.fillStyle = c.dark;
  for (const [k] of EYES) ctx.fillRect(-5 + k * 15, hy + (shut ? 4 : 0), shut ? q * 1.8 : q * 1.4, shut ? q : q * 2);
  ctx.fillRect(0, hy + 11, q * 2, q);
  ctx.restore();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const q = f.px;
  const pop = flashing(f);
  ctx.save();
  ctx.translate(0, drop(p));
  const b = BOOTH;
  const night = 1 - daylight(f.pos);

  // Parts off: pendant lamps and bunting fill the tall wall.
  if (drop(p) > 0) {
    for (let i = 0; i < 24; i++) {
      const bx = i * 30;
      const by = 86 + Math.sin(((i % 8) / 8) * Math.PI) * 20;
      ctx.fillStyle = [c.mid, c.accent, c.light, c.shade][i % 4];
      ctx.beginPath();
      ctx.moveTo(bx + 3, by);
      ctx.lineTo(bx + 27, by);
      ctx.lineTo(bx + 15, by + 26);
      ctx.fill();
    }
    for (const lx of [96, 228, 360]) {
      ctx.fillStyle = c.shade;
      ctx.fillRect(lx - q / 2, 72, q, 72);
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(lx, 168, 26, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = c.ink;
      ctx.fillRect(lx - 12, 168, 24, 7);
    }
  }

  // Who's inside: two pairs of feet on tiptoe.
  for (let i = 0; i < 2; i++) {
    const hop = Math.max(0, f.wave(3, i * 0.4)) > 0.6 ? q : 0;
    for (const s of [0, 16]) {
      ctx.fillStyle = i ? c.accent : c.mid;
      ctx.fillRect(b.x + 28 + i * 44 + s, FLOOR - 50 - hop, 8, 24);
      ctx.fillStyle = pop ? c.dark : c.ink;
      ctx.fillRect(b.x + 26 + i * 44 + s, FLOOR - 27 - hop, 13, 9);
    }
  }
  // Curtain in pleats, swaying at the hem.
  for (let i = 0; i < 8; i++) {
    const sway = f.wave(2, i * 0.09) * 3;
    ctx.fillStyle = i % 2 ? c.shade : c.accent;
    ctx.beginPath();
    ctx.moveTo(b.x + 14 + i * 12.5, b.y + 70);
    ctx.lineTo(b.x + 14 + (i + 1) * 12.5, b.y + 70);
    ctx.lineTo(b.x + 14 + (i + 1) * 12.5 + sway, FLOOR - 58);
    ctx.lineTo(b.x + 14 + i * 12.5 + sway, FLOOR - 58);
    ctx.fill();
  }
  ctx.fillStyle = c.ink;
  ctx.fillRect(b.x + 8, b.y + 64, 112, 7);

  // Sign board with chasing bulbs.
  ctx.fillStyle = c.dark;
  ctx.fillRect(b.x + 8, b.y + 10, b.w - 16, 42);
  for (let i = 0; i < 12; i++) {
    const on = (i + Math.floor(f.u * 12)) % 3 === 0;
    ctx.fillStyle = on ? c.ink : c.mid;
    ctx.fillRect(b.x + 20 + i * 17.6, b.y + 17, 6, 6);
    ctx.fillRect(b.x + 20 + i * 17.6, b.y + 39, 6, 6);
  }
  ctx.fillStyle = c.accent;
  ctx.fillRect(b.x + 22, b.y + 28, b.w - 44, 6);

  // The booth's own winking face, and the slot a sheet slides out of.
  const fx = b.x + 180;
  const fy = b.y + 122;
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.roundRect(fx - 48, fy - 48, 96, 92, 10);
  ctx.fill();
  ctx.fillStyle = c.ink;
  ctx.beginPath();
  ctx.roundRect(fx - 43, fy - 43, 86, 82, 7);
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(fx - 18, fy - 8, 14, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(fx - 18 + f.wave(1) * 3, fy - 8, 8, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.dark;
  for (const [dx, dy] of [[6, 0], [12, -6], [18, -8], [24, -6], [30, 0]]) ctx.fillRect(fx + dx, fy - 8 + dy, 7, 7);
  for (const [dx, dy] of [[-16, 16], [-10, 21], [-3, 23], [4, 23], [11, 21], [17, 16]]) ctx.fillRect(fx + dx, fy + dy, 7, 6);

  const sy = b.y + 184;
  const out = f.u < 0.62 ? 0 : clamp((f.u - 0.62) / 0.14) * (f.u > 0.96 ? 0 : 1);
  ctx.fillStyle = c.dark;
  ctx.fillRect(fx - 36, sy, 72, 9);
  const sh = Math.round((58 * out) / q) * q;
  if (sh > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(fx - 36, sy + 6, 72, sh);
    ctx.clip();
    ctx.translate(0, sh - 58);
    ctx.fillStyle = c.dark;
    ctx.fillRect(fx - 30, sy + 6, 60, 58);
    ctx.fillStyle = c.ink;
    ctx.fillRect(fx - 27, sy + 6, 54, 55);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = [c.mid, c.accent, c.light, c.shade][i];
      ctx.fillRect(fx - 22 + (i % 2) * 23, sy + 11 + Math.floor(i / 2) * 24, 20, 20);
      ctx.fillStyle = i === 3 ? c.ink : c.dark;
      ctx.fillRect(fx - 18 + (i % 2) * 23, sy + 17 + Math.floor(i / 2) * 24, 4, 4);
      ctx.fillRect(fx - 9 + (i % 2) * 23, sy + 17 + Math.floor(i / 2) * 24, 4, 4);
      ctx.fillRect(fx - 15 + (i % 2) * 23, sy + 24 + Math.floor(i / 2) * 24, 7, 3);
    }
    ctx.restore();
  }

  // Flash rays round the curtain.
  if (pop) {
    ctx.fillStyle = c.ink;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.62 + i * 0.095);
      for (let k = 0; k < 4; k++) ctx.fillRect(b.x + 30 + Math.cos(a) * (52 + k * 13), FLOOR - 110 - Math.sin(a) * (52 + k * 13), q * 2 - k, q * 2 - k);
    }
  }

  // Lamp string: comes on with the dusk.
  for (let i = 0; i < 12; i++) {
    const lx = 24 + i * 38;
    if (lx > b.x - 14) break;
    const ly = 220 + Math.sin(((i % 4) / 4) * Math.PI) * 10;
    ctx.fillStyle = c.shade;
    for (let k = 0; k < 10; k++) ctx.fillRect(lx + k * 3.8, 214 + Math.sin((((i % 4) + k / 10) / 4) * Math.PI) * 10, 4.2, q);
    const lit = night > i / 12 && f.cycle(2, i / 4) > 0.2;
    ctx.fillStyle = lit ? c.ink : c.shade;
    ctx.fillRect(lx, ly - 2, 8, 10);
  }

  // The queue. Newcomers walk in from the left edge; the back of the line leaves first.
  const count = lineAt(f.pos);
  for (let i = 6; i >= 0; i--) {
    const here = clamp(count - i);
    if (here <= 0) continue;
    const home = b.x - 36 - i * 58;
    const x = mix(-60, home, 1 - (1 - here) ** 2);
    friend(ctx, f, i, x, FLOOR + 30 + (i % 2) * 8, here < 1);
  }
  ctx.restore();

  const slot = Math.round(f.pos);
  if (p.showNumber) pixelText(ctx, String(WAIT[slot]), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: a die-cut sticker that winks.
  const mx = slotX(STRIP, SLOTS, f.pos);
  const my = STRIP.y + STRIP.h - 28 - Math.max(0, f.wave(3)) * 4;
  for (const [r, col] of [[33, c.dark], [29, c.ink], [23, c.accent]] as const) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(mx - r, my - r, r * 2, r * 2, r * 0.45);
    ctx.fill();
  }
  ctx.fillStyle = c.dark;
  const wink = f.cycle(2) < 0.45;
  ctx.fillRect(mx - 13, my - 11, 7, 11);
  if (wink) {
    ctx.fillRect(mx + 3, my - 7, 5, 5);
    ctx.fillRect(mx + 8, my - 11, 5, 5);
    ctx.fillRect(mx + 13, my - 7, 5, 5);
  } else ctx.fillRect(mx + 6, my - 11, 7, 11);
  ctx.fillRect(mx - 11, my + 6, 5, 5);
  ctx.fillRect(mx - 6, my + 10, 12, 5);
  ctx.fillRect(mx + 6, my + 6, 5, 5);
}

export default function QueueNow(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const wait = WAIT[i];
  const mood = wait < 9 ? p.quiet : wait < 20 ? p.steady : p.busy;
  const family = FONTS[p.type];
  const k = p.type === 'vt323' ? 1.28 : 1; // VT323 runs small for its size
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Time of day', valueText: `${clock(i)}: ${wait} ${p.unit}, ${mood}` }}
    >
      {p.showNumber && (
        <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(wait), 138) + 24, top: 158, fontFamily: family, fontSize: 30 * k, lineHeight: 1, fontWeight: 600, whiteSpace: 'nowrap' }}>{p.unit}</div>
      )}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 340, fontFamily: family }}>
          <div style={{ fontSize: (p.place.length > 16 ? 29 : 34) * k, lineHeight: 1.05, fontWeight: 600 }}>{p.place}</div>
          <div style={{ fontSize: 25 * k, lineHeight: 1.2 }}>{mood}</div>
          {p.showStrip && <div style={{ fontSize: 25 * k, lineHeight: 1.2, opacity: 0.72 }}>{clock(i)}</div>}
        </div>
      )}
      {p.showStrip &&
        [0, 6, 12, 18].map((n) => (
          <div key={n} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, n) - 12, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22 * k, lineHeight: 1, opacity: 0.72 }}>
            {clock(n)}
          </div>
        ))}
    </PixelWidget>
  );
}
