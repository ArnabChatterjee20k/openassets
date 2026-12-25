// Drop countdown widget: the last three weeks before a single is out, seen from the
// roof it was recorded on. Point at a day and the neighbourhood has woken up that far.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Drop Countdown Widget',
  description: 'Release countdown for fans: an artist rehearses on a tiled roof at dusk. Each day of pre-saves lights more windows, strings more bulbs and brings the audience, until release night.',
  tags: ['music', 'release', 'countdown', 'pre-save', 'rooftop', 'concert', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#2A120C',
  shade: '#87351F',
  mid: '#D9734A',
  light: '#FBDDB0',
  ink: '#FFF3E2',
  accent: '#8CC79B',
  backdrop: '#B4BF9F',
}).extend({
  song: text('Single').default('Kiln'),
  waiting: text('Status before').default('Marla Teja, out 29 January'),
  released: text('Status on the day').default('Out now. Come up to the roof!'),
  unit: text('Unit').default('days to go'),
  now: num(0, 20, 1, 'Day now').default(12),
  first: text('First day').default('9 Jan'),
  middle: text('Middle day').default('19 Jan'),
  last: text('Release day').default('29 Jan'),
  type: font('Font').default('fraunces'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'just-announced': { now: 2 },
  'release-night': { now: 20, dark: '#1B0F1F', shade: '#6B2A57', mid: '#E5487A', light: '#FFD27F', ink: '#FFE9D6', accent: '#7FE0D0', backdrop: '#E7A58C' },
  'low-tide': {
    song: 'Low Tide', waiting: 'Ivo Lanterna, out 12 February', first: '23 Jan', middle: '2 Feb', last: '12 Feb', now: 15, type: 'youngserif',
    dark: '#0B1B2B', shade: '#1F4F6B', mid: '#5FA3A8', light: '#F6E7BE', ink: '#F4F7EE', accent: '#FF8E5E', backdrop: '#C9B79A',
  },
  'slow-steam': {
    song: 'Slow Steam', waiting: 'Hana & the Ferns, out 12 March', first: '20 Feb', middle: '2 Mar', last: '12 Mar', now: 8, type: 'bricolage',
    dark: '#18230F', shade: '#46652A', mid: '#A4B75A', light: '#FFF1B8', ink: '#FFFDEB', accent: '#FF7D54', backdrop: '#D8C48E',
  },
  'just-the-roof': { showNumber: false, showStrip: false, now: 17 },
};

const DAYS = 21;
const LAST = DAYS - 1;
const ROOF = 448; // where the terrace meets the houses behind it
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
type C2D = CanvasRenderingContext2D;

/** With the strip off, we step closer: the roof fills the card down to its bottom edge. */
const CLOSE = 1.26;
const skyTop = (p: Params) => (p.showStrip ? 0 : PANEL - widget.height / CLOSE);
const stage = (ctx: C2D, p: Params) => {
  if (p.showStrip) return;
  ctx.translate(widget.width / 2 - 356 * CLOSE, widget.height - PANEL * CLOSE);
  ctx.scale(CLOSE, CLOSE);
};
const party = (pos: number) => clamp((pos - LAST + 1.2) / 1.2);

/** Pre-saves per day up to today: announcement, a preview clip on day 8, then the last-week climb. Days ahead are stubs. */
const bars = (now: number) =>
  Array.from({ length: DAYS }, (_, i) => {
    if (i > now) return 0.09;
    const spike = 0.42 * Math.exp(-i / 1.6) + 0.5 * Math.exp(-(((i - 8) / 1.5) ** 2));
    return clamp(0.18 + 0.1 * scatter(i, 3) + spike + 0.62 * (i / LAST) ** 3);
  });

interface House { x: number; w: number; h: number; roof: number; tone: number }
const HOUSES: House[] = [
  { x: -24, w: 150, h: 104, roof: 40, tone: 0.2 },
  { x: 118, w: 128, h: 142, roof: 36, tone: 0.13 },
  { x: 240, w: 158, h: 86, roof: 44, tone: 0.22 },
  { x: 392, w: 122, h: 122, roof: 34, tone: 0.12 },
  { x: 506, w: 140, h: 96, roof: 42, tone: 0.2 },
  { x: 640, w: 120, h: 146, roof: 36, tone: 0.14 },
];
/** Windows of every house, each with the day it lights up. */
const WINDOWS = HOUSES.flatMap((h, k) => {
  const cols = Math.floor((h.w - 22) / 34);
  const gap = (h.w - cols * 18) / (cols + 1);
  return Array.from({ length: Math.floor((h.h - 14) / 40) * cols }, (_, i) => ({
    x: h.x + gap + (i % cols) * (18 + gap),
    y: ROOF - h.h + 14 + Math.floor(i / cols) * 40,
    on: 0.5 + scatter(k * 31 + i, 21) * 18.5,
    someone: scatter(k * 31 + i, 22) > 0.5,
  }));
}).filter((w) => w.x > 4 && w.x < 700);

const POLES: [number, number][] = [[26, 236], [250, 224], [694, 236]];
/** Bulbs hang on two sagging wires between the three poles. */
const SAG = [26, 52];
const BULBS = Array.from({ length: 21 }, (_, i) => {
  const side = i < 7 ? 0 : 1;
  const t = side ? (i - 7 + 0.5) / 14 : (i + 0.5) / 7;
  const [ax, ay] = POLES[side];
  const [bx, by] = POLES[side + 1];
  return { x: mix(ax, bx, t), y: mix(ay, by, t) + Math.sin(Math.PI * t) * SAG[side], day: 5 + (side ? i - 7 : 6 - i) * 0.8 };
});

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const top = skyTop(p);
  const gala = party(f.pos);
  stage(ctx, p);

  // Dusk: dark and calm behind the words, brightest where the sun has just gone.
  const drift = f.wave(1) * 0.14;
  shadeArea(ctx, { x: 0, y: top, w: f.w, h: ROOF - top }, (x, y) => {
    const v = clamp((y - top) / (330 - top));
    const sun = Math.exp(-(((x - 556) / 250) ** 2) - ((y - 338) / 130) ** 2);
    const cloud = Math.max(0, softNoise(x / 190 + drift, y / 26 + 3, 8) - 0.52) * clamp((v - 0.45) * 2.4);
    return 0.02 + 0.6 * v ** 2.4 + sun * 0.42 - cloud * 0.85;
  });
  ctx.fillStyle = lum(1);
  ctx.beginPath();
  ctx.arc(556, 326, 44, 0, 7);
  ctx.fill();

  // Far town: a flat band of roofs, a bell tower and a dome.
  ctx.fillStyle = lum(0.4);
  for (let i = 0; i < 17; i++) {
    const h = 34 + scatter(i, 4) * 36;
    const x = i * 44 - 10;
    ctx.beginPath();
    ctx.moveTo(x, ROOF);
    ctx.lineTo(x, 372 - h * 0.5);
    ctx.lineTo(x + 23, 358 - h * 0.5);
    ctx.lineTo(x + 46, 372 - h * 0.5);
    ctx.lineTo(x + 46, ROOF);
    ctx.fill();
  }
  ctx.fillRect(292, 268, 30, 120);
  ctx.beginPath();
  ctx.moveTo(286, 270);
  ctx.lineTo(307, 240);
  ctx.lineTo(328, 270);
  ctx.fill();
  ctx.fillRect(305, 230, 4, 14);
  ctx.beginPath();
  ctx.arc(452, 344, 34, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(449, 296, 5, 18);
  ctx.fillStyle = lum(0.72);
  ctx.fillRect(300, 280, 14, 20);

  // Neighbours: tiled roofs, plaster fronts, shutters. Windows light as people pre-save.
  for (const h of HOUSES) {
    const y = ROOF - h.h;
    ctx.fillStyle = lum(h.tone);
    ctx.fillRect(h.x, y, h.w, h.h);
    ctx.fillStyle = lum(h.tone + 0.24);
    ctx.beginPath();
    ctx.moveTo(h.x - 9, y + 3);
    ctx.lineTo(h.x + 18, y - h.roof);
    ctx.lineTo(h.x + h.w - 18, y - h.roof);
    ctx.lineTo(h.x + h.w + 9, y + 3);
    ctx.fill();
    ctx.fillStyle = lum(0.06);
    for (let r = 1; r < 4; r++) {
      const ry = y - h.roof + (h.roof * r) / 4;
      for (let x = h.x - 4 + (r % 2) * 7; x < h.x + h.w + 4; x += 14) {
        const edge = 18 - (27 * r) / 4;
        if (x > h.x + edge && x < h.x + h.w - edge - 6) ctx.fillRect(x, ry, 8, f.px);
      }
    }
    ctx.fillRect(h.x - 9, y + 1, h.w + 18, 4);
    ctx.fillStyle = lum(h.tone + 0.12);
    ctx.fillRect(h.x + h.w * 0.62, y - h.roof - 16, 17, 22);
    ctx.fillStyle = lum(0.06);
    ctx.fillRect(h.x + h.w * 0.62 - 3, y - h.roof - 19, 23, 4);
  }
  for (const w of WINDOWS) {
    const on = f.pos >= w.on || gala > 0.5;
    ctx.fillStyle = lum(0.42);
    ctx.fillRect(w.x - 3, w.y - 3, 24, 32);
    ctx.fillStyle = lum(on ? 1 : 0.02);
    ctx.fillRect(w.x, w.y, 18, 26);
    ctx.fillStyle = lum(on ? 0.33 : 0.18);
    if (on && w.someone) {
      const sway = Math.round(f.wave(3, w.on)) * f.px * 0.6;
      ctx.beginPath();
      ctx.arc(w.x + 9 + sway, w.y + 11, 5, 0, 7);
      ctx.fill();
      ctx.fillRect(w.x + 3 + sway, w.y + 16, 12, 10);
    } else {
      ctx.fillRect(w.x + 8, w.y, 2.5, 26);
      ctx.fillRect(w.x, w.y + 11, 18, 2.5);
    }
  }

  // Terrace: terracotta tiles running away from us, lit around the player.
  shadeArea(ctx, { x: 0, y: ROOF, w: f.w, h: PANEL - ROOF }, (x, y) => {
    const d = (y - ROOF) / (PANEL - ROOF);
    const pool = Math.exp(-(((x - 352) / mix(150, 330, gala)) ** 2) - ((d - 0.3) / 0.5) ** 2);
    const row = [0.05, 0.22, 0.46, 0.78].some((r) => Math.abs(d - r) < 0.022);
    const u = (x - 352) / mix(0.55, 1.25, d);
    const seam = Math.abs(((((u / 64) % 1) + 1) % 1) - 0.5) < 0.03;
    if (row || seam) return 0.05;
    return 0.2 + pool * mix(0.42, 0.62, gala) + (softNoise(x / 30, y / 12, 6) - 0.5) * 0.12;
  });
  // Parapet along the back edge.
  ctx.fillStyle = lum(0.52);
  ctx.fillRect(0, ROOF - 10, f.w, 7);
  ctx.fillStyle = lum(0.05);
  ctx.fillRect(0, ROOF - 3, f.w, 5);
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

const shaped = (ctx: C2D, f: Frame, fill: string, pts: [number, number][]) => {
  ctx.beginPath();
  pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * 2.6;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
};
const disc = (ctx: C2D, f: Frame, fill: string, x: number, y: number, r: number, line = true) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  if (line) {
    ctx.strokeStyle = f.c.dark;
    ctx.lineWidth = f.px * 2.6;
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  ctx.fill();
};
const limb = (ctx: C2D, f: Frame, color: string, w: number, pts: [number, number][]) => {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [c, k] of [[f.c.dark, w + f.px * 2.6], [color, w]] as const) {
    ctx.strokeStyle = c;
    ctx.lineWidth = k;
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.stroke();
  }
};

/** The singer on a crate with her guitar. Feet on y = 0. */
function singer(ctx: C2D, f: Frame, x: number, y: number) {
  const { c } = f;
  const nod = Math.round(f.wave(6) * 1.2) * f.px * 0.5;
  const strum = f.wave(12) * 7;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.22, 1.22);
  shaped(ctx, f, c.shade, [[-32, -40], [14, -40], [14, 0], [-32, 0]]);
  ctx.fillStyle = c.dark;
  ctx.fillRect(-28, -28, 38, f.px);
  ctx.fillRect(-28, -14, 38, f.px);
  // Hair behind, legs, dress.
  disc(ctx, f, c.shade, -12, -110 + nod, 17);
  shaped(ctx, f, c.shade, [[-26, -96 + nod], [-6, -100 + nod], [-10, -66], [-28, -68]]);
  shaped(ctx, f, c.light, [[16, -30], [30, -34], [32, -6], [42, -4], [42, 0], [20, 0]]);
  shaped(ctx, f, c.accent, [[-18, -92], [8, -92], [12, -54], [38, -48], [36, -28], [-22, -30]]);
  // Head, fringe, open mouth on the beat.
  disc(ctx, f, c.light, -2, -109 + nod, 13.5);
  ctx.fillStyle = c.shade;
  ctx.beginPath();
  ctx.arc(-4, -113 + nod, 14, Math.PI * 0.9, Math.PI * 1.95);
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.fillRect(4, -111 + nod, f.px, f.px);
  if (f.wave(6, 0.1) > -0.2) ctx.fillRect(5, -103 + nod, f.px * 1.4, f.px * 1.2);
  // Guitar: neck first, then the body over it.
  limb(ctx, f, c.ink, 5, [[18, -66], [70, -92]]);
  shaped(ctx, f, c.ink, [[68, -98], [82, -104], [85, -96], [72, -88]]);
  ctx.beginPath();
  ctx.ellipse(-2, -57, 20, 18, -0.4, 0, 7);
  ctx.ellipse(19, -66, 14, 13, -0.4, 0, 7);
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = f.px * 2.6;
  ctx.stroke();
  ctx.fillStyle = c.mid;
  ctx.fill();
  disc(ctx, f, c.dark, 12, -63, 5.5, false);
  ctx.fillStyle = c.ink;
  ctx.fillRect(-11, -56, 5, 10);
  // Arms over the guitar.
  limb(ctx, f, c.light, 6, [[-12, -86], [-20, -66], [4, -58 + strum]]);
  limb(ctx, f, c.light, 6, [[6, -86], [36, -66], [48, -79]]);
  ctx.restore();
}

/** Somebody watching, seen from behind; y is the bottom of the coat. */
function guest(ctx: C2D, f: Frame, x: number, y: number, i: number, gala: number) {
  const { c } = f;
  const coat = [c.mid, c.shade, c.accent, c.shade, c.light, c.mid][i % 6];
  const hair = [c.shade, c.mid, c.light, c.mid, c.shade, c.ink][i % 6];
  const bob = Math.round((f.wave(6, scatter(i, 61) * 0.25) + gala * f.wave(12, i * 0.13)) * 1.6) * f.px * 0.7;
  const s = 1 + scatter(i, 62) * 0.18;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(s, s);
  if (gala > 0.5 && i % 2 === 0) {
    limb(ctx, f, coat, 8, [[-18, -38], [-27, -78]]);
    limb(ctx, f, coat, 8, [[18, -38], [27, -78]]);
  }
  shaped(ctx, f, coat, [[-27, 12], [-25, -28], [-14, -41], [14, -41], [25, -28], [27, 12]]);
  disc(ctx, f, hair, 0, -54, 14);
  if (i % 3 === 1) disc(ctx, f, hair, 0, -72, 7);
  if (i % 3 === 2) shaped(ctx, f, hair, [[-14, -56], [14, -56], [13, -30], [-13, -30]]);
  ctx.restore();
}
/** Where they sit, in order of arrival: outside in, never in front of the player. */
const SEATS = [[88, 548], [628, 546], [172, 552], [548, 552], [30, 556], [688, 556], [240, 558], [480, 558]];

function note(ctx: C2D, f: Frame, x: number, y: number, k: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 7 * k, 5.4 * k, -0.4, 0, 7);
  ctx.fill();
  ctx.fillRect(x + 4 * k, y - 23 * k, Math.max(f.px, 3 * k), 23 * k);
  ctx.fillRect(x + 4 * k, y - 23 * k, 11 * k, Math.max(f.px, 4.5 * k));
}

function plant(ctx: C2D, f: Frame, x: number, y: number, s: number) {
  const { c } = f;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42 + f.wave(1, i * 0.1) * 0.05;
    limb(ctx, f, i % 2 ? c.accent : c.shade, 6, [[x, y - 26 * s], [x + Math.cos(a) * 40 * s, y - 26 * s + Math.sin(a) * 46 * s]]);
  }
  shaped(ctx, f, c.mid, [[x - 19 * s, y - 32 * s], [x + 19 * s, y - 32 * s], [x + 14 * s, y], [x - 14 * s, y]]);
  ctx.fillStyle = c.light;
  ctx.fillRect(x - 17 * s, y - 27 * s, 34 * s, f.px);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const gala = party(f.pos);
  ctx.save();
  stage(ctx, p);

  // The open sky of the close view gets first stars and swallows going round.
  if (!p.showStrip) {
    for (let i = 0; i < 26; i++) {
      const lit = f.wave(1 + (i % 3), scatter(i, 92)) > -0.5;
      ctx.fillStyle = i % 5 === 0 ? c.ink : c.mid;
      if (lit) ctx.fillRect(66 + scatter(i, 90) * 580, 66 + scatter(i, 91) * 120, f.px * (i % 5 === 0 ? 1.3 : 0.8), f.px * (i % 5 === 0 ? 1.3 : 0.8));
    }
    for (let i = 0; i < 6; i++) {
      const a = (f.u + i * 0.045 + scatter(i, 93) * 0.03) * Math.PI * 2;
      const x = 430 + Math.cos(a) * (150 + i * 7);
      const y = 134 + Math.sin(a) * 34 + (i % 3) * 13;
      const flap = f.wave(18, i * 0.21) * 5;
      limb(ctx, f, c.light, 3, [[x - 11, y - 4 - flap], [x, y], [x + 11, y - 4 - flap]]);
    }
  }

  // Poles go up first, then the wire, then a bulb or so a day.
  const wired = f.pos > 4.2;
  if (wired) {
    ctx.fillStyle = c.dark;
    for (const [x, y] of POLES) ctx.fillRect(x - f.px, y - 6, f.px * 2, ROOF - y);
    for (let side = 0; side < 2; side++) {
      const [ax, ay] = POLES[side];
      const [bx, by] = POLES[side + 1];
      for (let k = 0; k < 150; k++) {
        const t = k / 149;
        ctx.fillRect(mix(ax, bx, t), mix(ay, by, t) + Math.sin(Math.PI * t) * SAG[side] - 9, f.px, f.px);
      }
    }
    BULBS.forEach((b, i) => {
      if (f.pos < b.day) return;
      const dim = gala > 0.5 ? (i + Math.floor(f.u * 12)) % 3 === 0 : f.cycle(1, scatter(i, 40)) < 0.06;
      disc(ctx, f, dim ? c.mid : gala > 0.5 && i % 4 === 0 ? c.accent : c.ink, b.x, b.y, 6.5);
    });
  }

  plant(ctx, f, 66, ROOF + 24, 1);
  plant(ctx, f, 640, ROOF + 22, 1.12);
  // Amp, with its light on.
  shaped(ctx, f, c.shade, [[448, ROOF - 26], [506, ROOF - 26], [506, ROOF + 28], [448, ROOF + 28]]);
  ctx.fillStyle = c.dark;
  ctx.fillRect(454, ROOF - 8, 46, 30);
  ctx.fillStyle = c.mid;
  for (let i = 0; i < 4; i++) ctx.fillRect(457, ROOF - 4 + i * 7, 40, f.px);
  ctx.fillStyle = c.light;
  for (let i = 0; i < 4; i++) ctx.fillRect(456 + i * 9, ROOF - 19, 5, 5);
  ctx.fillStyle = f.cycle(6) < 0.6 ? c.accent : c.dark;
  ctx.fillRect(495, ROOF - 19, 6, 6);

  singer(ctx, f, 352, ROOF + 40);

  // Notes leave the guitar and lean toward the lit windows.
  const count = 4 + Math.round(gala * 8);
  for (let i = 0; i < count; i++) {
    const u = f.cycle(1 + (i % 2), i / count + scatter(i, 51) * 0.2);
    if (u > 0.93) continue;
    const dir = i % 2 ? 1 : -1;
    // From the head of the guitar, up and clear of her face.
    const x = 452 + dir * (6 + u * (70 + scatter(i, 52) * 150)) + Math.sin(u * 9 + i) * 9;
    const y = ROOF - 104 - Math.sqrt(u) * (84 + scatter(i, 53) * 30);
    note(ctx, f, x, y, 0.8 + 0.35 * Math.sin(Math.PI * u), u < 0.6 ? c.ink : c.light);
  }
  // Release night: paper falls through the lights.
  if (gala > 0.5)
    for (let i = 0; i < 46; i++) {
      const u = f.cycle(1 + (i % 2), scatter(i, 81));
      ctx.fillStyle = [c.ink, c.accent, c.mid, c.light][i % 4];
      ctx.fillRect(scatter(i, 82) * f.w + Math.sin(u * 8 + i) * 14, 216 + u * 300, f.px * 2, f.px * (1 + (Math.floor(u * 14 + i) % 2)));
    }

  SEATS.forEach(([x, y], i) => {
    const arrive = clamp((f.pos - (7 + i * 1.5)) / 0.8);
    if (arrive > 0) guest(ctx, f, x, y + (1 - arrive) * 90, i, gala);
  });
  ctx.restore();
  // Anything below the roof edge belongs to the panel.
  if (p.showStrip) {
    ctx.fillStyle = c.dark;
    ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
  }

  if (p.showNumber) pixelText(ctx, String(LAST - Math.round(f.pos)), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: bars(p.now), area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: the record itself, turning.
  const mx = slotX(STRIP, DAYS, f.pos);
  const my = STRIP.y + STRIP.h - 27;
  disc(ctx, f, c.accent, mx, my, 27);
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = f.px;
  ctx.beginPath();
  ctx.arc(mx, my, 19, 0, 7);
  ctx.stroke();
  const a = f.u * Math.PI * 2 * 3;
  ctx.strokeStyle = c.ink;
  ctx.lineWidth = f.px * 1.3;
  for (const k of [0, Math.PI]) {
    ctx.beginPath();
    ctx.arc(mx, my, 23, a + k, a + k + 0.7);
    ctx.stroke();
  }
  disc(ctx, f, c.light, mx, my, 10, false);
  disc(ctx, f, c.dark, mx, my, 3, false);
}

export default function DropCountdown(p: Params) {
  const scrub = useScrub(DAYS, p.now);
  const left = LAST - scrub.index;
  const status = left === 0 ? p.released : p.waiting;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Days before release', valueText: `${left} ${p.unit}, ${status}` }}
    >
      {p.showNumber && (
        <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(left), 138) + 26, top: 158, fontFamily: family, fontSize: 32, lineHeight: 1, fontWeight: 600, whiteSpace: 'nowrap' }}>{p.unit}</div>
      )}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 44, width: p.showNumber ? 400 : 560, fontFamily: family }}>
          <div style={{ fontSize: p.song.length > 12 ? 34 : 46, lineHeight: 1.05, fontWeight: 900 }}>{p.song}</div>
          <div style={{ fontSize: 24, lineHeight: 1.3, marginTop: 4 }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        ([[p.first, 0, 'left'], [p.middle, 10, 'center'], [p.last, LAST, 'right']] as const).map(([label, n, align]) => (
          <div
            key={n}
            style={{ position: 'absolute', left: align === 'left' ? STRIP.x : align === 'center' ? slotX(STRIP, DAYS, n) - 80 : STRIP.x + STRIP.w - 160, width: 160, textAlign: align, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.8 }}
          >
            {label}
          </div>
        ))}
    </PixelWidget>
  );
}
