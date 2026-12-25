// Queue widget: the help desk counter, with a line of customers as long as the queue.
// Point at an hour and the line grows or shrinks while the window goes from morning to night.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Queue Live Widget',
  description: 'Support queue for a lead’s home screen: an agent at the counter and a line of customers holding broken things. Point at an hour to see the line grow, shrink and go home.',
  tags: ['support', 'queue', 'help desk', 'waiting', 'agent', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#1A1A2E',
  shade: '#8C2F66',
  mid: '#FF6F91',
  light: '#FFDCC8',
  ink: '#FFF6E9',
  accent: '#00C7B5',
  backdrop: '#FFC93C',
}).extend({
  team: text('Team').default('Unknot Support'),
  busy: text('Status: busy').default('All hands on chat'),
  steady: text('Status: steady').default('Priya is on the desk'),
  clear: text('Status: nobody waiting').default('All straightened out'),
  unit: text('Unit').default('waiting'),
  now: num(0, 13, 1, 'Hour now (0 = 8 AM)').default(7),
  type: font('Font').default('chakra'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'monday-rush': { now: 3 },
  'inbox-zero': { now: 13, dark: '#12001F', shade: '#4B1C80', mid: '#A45CFF', light: '#FFD0F0', ink: '#FBEFFF', accent: '#FFD600', backdrop: '#C9A6E8' },
  'bike-shop': {
    team: 'Fernway Repairs', busy: 'Both stands are full', steady: 'Jo is on the bench', clear: 'Bench is clear', now: 9, type: 'bricolage',
    dark: '#1C2B1A', shade: '#8F4A12', mid: '#FF8A1F', light: '#FFE9A8', ink: '#FFFBE6', accent: '#3CCB6C', backdrop: '#BFE3A6',
  },
  'deep-sea': { now: 1, dark: '#021B26', shade: '#0E5C78', mid: '#2EC4B6', light: '#D8FFF0', ink: '#E6FFFA', accent: '#FF7A59', backdrop: '#7FC4CF' },
  'just-the-desk': { showNumber: false, showStrip: false },
};

type C2D = CanvasRenderingContext2D;
const HOURS = 14;
const QUEUE = [3, 8, 14, 19, 16, 9, 7, 11, 15, 12, 8, 5, 2, 0];
const BUSIEST = Math.max(...QUEUE);
const FLOOR = 462;
const PANEL = 536;
const STRIP = { x: 48, y: 586, w: 624, h: 92 };
const FIRST = 424; // where the customer being served stands
const GAP = 63;
const DESK = 486;

/** Queue length between slots. */
const waiting = (pos: number) => {
  const i = clamp(Math.floor(pos), 0, HOURS - 1);
  return mix(QUEUE[i], QUEUE[Math.min(HOURS - 1, i + 1)], pos - i);
};
/** Daylight, 0..1: full at noon, gone by 7 PM. */
const daylight = (pos: number) => clamp(1.15 - Math.abs(pos - 4) / 7.2) ** 0.8;
/** With the strip off, the room grows to fill the card from its right edge. */
const fit = (ctx: C2D, p: Params) => {
  if (p.showStrip) return;
  const k = widget.height / PANEL;
  ctx.translate(widget.width * (1 - k), 0);
  ctx.scale(k, k);
};

function arch(ctx: C2D, x: number, y: number, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

const WIN = { x: 262, y: 224, w: 150, h: 156 };

function paintScene(ctx: C2D, f: Frame, p: Params) {
  fit(ctx, p);
  const day = daylight(f.pos);
  const lamp = 1 - day;
  const buzz = 1 + f.wave(6) * 0.02;
  // Wall: dark up top for the type, lit by the counter lamp and by the window.
  shadeArea(ctx, { x: 0, y: 0, w: f.w, h: FLOOR }, (x, y) => {
    const v = clamp((y - 60) / 400);
    const cone = y > 178 ? Math.exp(-(((x - 596) / (50 + (y - 178) * 0.75)) ** 2)) * (0.3 + lamp * 0.34) * buzz : 0;
    const win = Math.exp(-(((x - 337) / 200) ** 2 + ((y - 300) / 150) ** 2)) * day * 0.26;
    return 0.03 + v ** 1.4 * (0.2 + day * 0.16) + cone * 0.85 + win;
  });
  // Squiggle wallpaper on the lower wall.
  ctx.lineWidth = 5;
  ctx.lineJoin = ctx.lineCap = 'round';
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 9; c++) {
      const x = 14 + c * 84 + (r % 2) * 42, y = 238 + r * 56;
      ctx.strokeStyle = lum(0.12 + r * 0.05);
      ctx.beginPath();
      if ((r + c) % 2) [[0, 8], [9, 0], [18, 9], [27, 1]].forEach(([a, b], i) => (i ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b)));
      else [[4, -4], [10, 8], [20, 3], [24, 15]].forEach(([a, b], i) => (i ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b)));
      ctx.stroke();
    }

  // Arched window: sky, sun or moon, rooftops with lights.
  arch(ctx, WIN.x - 12, WIN.y - 12, WIN.w + 24, WIN.h + 12);
  ctx.fillStyle = lum(0.72);
  ctx.fill();
  ctx.save();
  arch(ctx, WIN.x, WIN.y, WIN.w, WIN.h);
  ctx.clip();
  shadeArea(ctx, { x: WIN.x - 2, y: WIN.y - 2, w: WIN.w + 4, h: WIN.h + 4 }, (x, y) => {
    const cx = WIN.x + WIN.w / 2, r = WIN.w / 2;
    if (y < WIN.y + r && Math.hypot(x - cx, y - WIN.y - r) > r) return null;
    return mix(0.02, 0.5, day) + ((y - WIN.y) / WIN.h) * mix(0.26, 0.42, day);
  });
  const u = clamp(f.pos / 11);
  ctx.fillStyle = lum(1);
  ctx.beginPath();
  if (day > 0.12) ctx.arc(WIN.x + 14 + u * 126, WIN.y + 108 - Math.sin(u * Math.PI) * 74, 17, 0, 7);
  else ctx.arc(WIN.x + 104, WIN.y + 48, 14, 0, 7);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const h = 34 + scatter(i, 3) * 46, x = WIN.x + i * 26 - 4;
    ctx.fillStyle = lum(mix(0.1, 0.3, day));
    ctx.fillRect(x, WIN.y + WIN.h - h, 25, h);
    for (let k = 0; k < 6; k++) {
      if (scatter(i * 7 + k, 5) > 0.35 + lamp * 0.35) continue;
      ctx.fillStyle = lum(day > 0.5 ? 0.55 : 0.95);
      ctx.fillRect(x + 5 + (k % 2) * 9, WIN.y + WIN.h - h + 8 + Math.floor(k / 2) * 13, 5, 6);
    }
  }
  ctx.restore();
  ctx.fillStyle = lum(0.72);
  ctx.fillRect(WIN.x + WIN.w / 2 - 3, WIN.y, 6, WIN.h);
  ctx.fillRect(WIN.x, WIN.y + 84, WIN.w, 6);
  ctx.fillStyle = lum(1);
  ctx.fillRect(WIN.x - 20, WIN.y + WIN.h, WIN.w + 40, 10);
  ctx.fillStyle = lum(0.05);
  ctx.fillRect(WIN.x - 20, WIN.y + WIN.h + 10, WIN.w + 40, 4);

  // Shelf with a totem: ball, slab, cone.
  ctx.fillStyle = lum(0.9);
  ctx.fillRect(642, 268, 78, 8);
  ctx.fillStyle = lum(0.02);
  ctx.fillRect(642, 276, 78, 4);
  ctx.fillStyle = lum(0.66);
  ctx.fillRect(660, 238, 34, 30);
  ctx.fillStyle = lum(1);
  ctx.beginPath();
  ctx.arc(677, 226, 13, 0, 7);
  ctx.fill();

  // Floor: checker tiles in perspective, daylight thrown across them.
  shadeArea(ctx, { x: 0, y: FLOOR, w: f.w, h: PANEL - FLOOR }, (x, y) => {
    if (y < FLOOR + 5) return 0;
    const z = 60 / (y - FLOOR + 34);
    const tile = (Math.floor(((x - 330) * z) / 74 + 100) + Math.floor(z * 5.2)) % 2 ? 0.66 : 0.27;
    const beam = Math.abs(x - 300 + (y - FLOOR) * 1.6) < 92 ? day * 0.26 : 0;
    const pool = Math.exp(-(((x - 560) / 150) ** 2)) * lamp * 0.2;
    return tile - 0.12 + beam + pool;
  });

  // Counter: striped front, pale top.
  ctx.fillStyle = lum(0);
  ctx.fillRect(DESK - 4, 366, f.w - DESK + 4, FLOOR + 12 - 366);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = lum(i % 2 ? 1 : 0);
    ctx.fillRect(DESK + i * 21, 372, 21, FLOOR + 6 - 372);
  }
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h);
}

/** Fills a polygon with a dark outline so figures stand off the dither. */
function shape(ctx: C2D, f: Frame, fill: string, draw: () => void) {
  ctx.beginPath();
  draw();
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** The broken thing each customer brought, held at (0, 0). */
const THINGS: ((ctx: C2D, f: Frame, c: Frame['c']) => void)[] = [
  (ctx, f, c) => {
    // Ball of tangled cord
    shape(ctx, f, c.accent, () => ctx.arc(0, 0, 13, 0, 7));
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px;
    for (const r of [5, 9]) {
      ctx.beginPath();
      ctx.arc(2, 1, r, 0.4, 4.6);
      ctx.stroke();
    }
  },
  (ctx, f, c) => {
    // Box, wrong size
    shape(ctx, f, c.light, () => ctx.rect(-14, -13, 28, 25));
    ctx.fillStyle = c.shade;
    ctx.fillRect(-3, -13, 6, 25);
  },
  (ctx, f, c) => {
    // Lamp with a bent neck
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(-3, -4);
    ctx.lineTo(9, -14);
    ctx.stroke();
    shape(ctx, f, c.ink, () => {
      ctx.moveTo(2, -24);
      ctx.lineTo(18, -18);
      ctx.lineTo(16, -1);
      ctx.lineTo(-2, -10);
    });
  },
  (ctx, f, c) => {
    // Phone, screen cracked
    shape(ctx, f, c.accent, () => ctx.rect(-8, -15, 17, 28));
    ctx.fillStyle = c.dark;
    for (let i = 0; i < 5; i++) ctx.fillRect(-5 + i * 2.6, -11 + i * 4 + (i % 2) * 3, f.px, f.px);
  },
];

/** A customer facing the counter; feet at (x, y). */
function customer(ctx: C2D, f: Frame, x: number, y: number, i: number) {
  const { c } = f;
  const coat = [c.mid, c.ink, c.shade, c.light, c.accent, c.mid, c.ink, c.shade][i % 8];
  const tall = [0, 12, -10, 5, -4, 14, -8, 4][i % 8];
  const sway = Math.round(f.wave(1 + (i % 2), scatter(i, 9)) * 1.5) * f.px * 0.5;
  const tap = f.wave(6, scatter(i, 12)) > 0.4 && i % 3 === 1 ? f.px * 1.5 : 0;
  ctx.save();
  ctx.translate(x, y);
  // Legs and shoes
  ctx.fillStyle = c.dark;
  ctx.fillRect(-13, -34, 11, 32);
  ctx.fillRect(3, -34, 11, 32);
  ctx.fillRect(-14, -6, 18, 7);
  ctx.fillRect(2, -6 - tap, 19, 7);
  ctx.translate(sway, 0);
  const top = -92 - tall;
  shape(ctx, f, coat, () => {
    ctx.moveTo(-17, -30);
    ctx.lineTo(-15, top + 12);
    ctx.quadraticCurveTo(-12, top, 0, top);
    ctx.quadraticCurveTo(13, top, 15, top + 12);
    ctx.lineTo(18, -30);
  });
  // Coat pattern: stripes, dots or a plain hem
  ctx.fillStyle = coat === c.shade || coat === c.accent ? c.ink : c.dark;
  if (i % 3 === 0) for (let k = 0; k < 3; k++) ctx.fillRect(-14, top + 24 + k * 13, 28, 4);
  if (i % 3 === 2) for (let k = 0; k < 6; k++) ctx.fillRect(-11 + (k % 2) * 13, top + 20 + Math.floor(k / 2) * 13, 5, 5);
  // Head, looking right
  const hy = top - 15;
  const skin = [c.light, c.shade, c.ink, c.mid][(i * 3 + 1) % 4];
  shape(ctx, f, skin, () => ctx.arc(1, hy, 15, 0, 7));
  ctx.fillStyle = c.dark;
  ctx.fillRect(7, hy - 3, 4, 5);
  const style = i % 4;
  if (style === 0) {
    ctx.beginPath();
    ctx.arc(-1, hy - 4, 16, Math.PI * 0.85, Math.PI * 1.9);
    ctx.fill();
  } else if (style === 1) {
    // Beret
    shape(ctx, f, c.accent, () => ctx.ellipse(-2, hy - 13, 19, 7, -0.12, 0, 7));
  } else if (style === 2) {
    // Bun
    ctx.beginPath();
    ctx.arc(-1, hy - 4, 16, Math.PI * 0.8, Math.PI * 1.85);
    ctx.arc(-9, hy - 20, 8, 0, 7);
    ctx.fill();
  } else {
    // Cap with a peak
    shape(ctx, f, c.ink, () => {
      ctx.arc(0, hy - 5, 14, Math.PI, 0);
      ctx.lineTo(25, hy - 5);
      ctx.lineTo(25, hy - 1);
      ctx.lineTo(-14, hy - 1);
    });
  }
  // Arm and the broken thing
  ctx.translate(21, top + 40 + f.wave(2, scatter(i, 20)) * 1.5);
  THINGS[i % 4](ctx, f, c);
  ctx.restore();
}

function bubble(ctx: C2D, f: Frame, x: number, y: number, w: number, h: number, fill: string, tail: number) {
  shape(ctx, f, fill, () => {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + tail + 12, y + h);
    ctx.lineTo(x + tail, y + h + 13);
    ctx.lineTo(x + tail - 1, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  });
}

function agent(ctx: C2D, f: Frame, idle: boolean) {
  const { c } = f;
  const x = 604, y = 366;
  const nod = idle ? 0 : Math.round(f.wave(3) * 1.4) * f.px * 0.5;
  // Coat, arms on the counter
  shape(ctx, f, c.accent, () => {
    ctx.moveTo(x - 32, y);
    ctx.quadraticCurveTo(x - 32, y - 52, x, y - 54);
    ctx.quadraticCurveTo(x + 32, y - 52, x + 32, y);
  });
  ctx.fillStyle = c.dark;
  ctx.fillRect(x - 2, y - 46, 4, 46);
  ctx.fillStyle = c.ink;
  ctx.fillRect(x + 9, y - 32, 15, 11);
  // Head, headset, face towards the line
  const hy = y - 76 + nod;
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(x + 4, hy - 1, 27, 0, 7);
  ctx.fill();
  ctx.fillRect(x + 4, hy, 26, 32);
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.arc(x - 3, hy + 3, 19, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(x - 1, hy - 8, 19, Math.PI, 0);
  ctx.fill();
  if (f.cycle(2, 0.3) > 0.05) {
    ctx.fillRect(x - 15, hy + 1, 4, 6);
    ctx.fillRect(x - 3, hy + 1, 4, 6);
  }
  ctx.fillRect(x - 12, hy + 13, 9, f.px);
  ctx.strokeStyle = c.ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 2, hy, 25, Math.PI * 1.02, Math.PI * 1.96);
  ctx.stroke();
  ctx.fillStyle = c.ink;
  ctx.fillRect(x + 15, hy - 6, 11, 20);
  ctx.beginPath();
  ctx.moveTo(x + 20, hy + 13);
  ctx.quadraticCurveTo(x + 14, hy + 24, x - 6, hy + 19);
  ctx.lineWidth = f.px * 1.2;
  ctx.stroke();
  ctx.fillRect(x - 11, hy + 16, 8, 6);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const q = waiting(f.pos);
  ctx.save();
  fit(ctx, p);
  const idle = q < 0.5;

  // Pendant lamp over the counter
  ctx.fillStyle = c.shade;
  ctx.fillRect(595, 118, f.px, 34);
  shape(ctx, f, c.accent, () => {
    ctx.moveTo(596, 146);
    ctx.lineTo(630, 180);
    ctx.lineTo(562, 180);
    ctx.closePath();
  });
  ctx.fillStyle = c.ink;
  ctx.fillRect(582, 180, 28, 7);
  // Cone on the shelf
  shape(ctx, f, c.accent, () => {
    ctx.moveTo(708, 230);
    ctx.lineTo(720, 266);
    ctx.lineTo(697, 266);
    ctx.closePath();
  });

  agent(ctx, f, idle);
  // Counter top, laptop, bell
  ctx.fillStyle = c.dark;
  ctx.fillRect(DESK - 12, 358, 260, 18);
  ctx.fillStyle = c.ink;
  ctx.fillRect(DESK - 9, 361, 260, 9);
  shape(ctx, f, c.mid, () => {
    ctx.moveTo(646, 322);
    ctx.lineTo(694, 322);
    ctx.lineTo(688, 358);
    ctx.lineTo(640, 358);
    ctx.closePath();
  });
  ctx.fillStyle = c.ink;
  ctx.beginPath();
  ctx.arc(667, 340, 5, 0, 7);
  ctx.fill();
  const ding = f.cycle(1) > 0.5 && f.cycle(1) < 0.66 && !idle;
  shape(ctx, f, c.light, () => ctx.arc(522 + (ding ? f.wave(24) * 2 : 0), 357, 15, Math.PI, 0));
  ctx.fillStyle = c.accent;
  ctx.fillRect(518, 335 + (ding ? 3 : 0), 8, 6);
  if (ding)
    for (const s of [-1, 1]) {
      ctx.fillStyle = c.ink;
      ctx.fillRect(520 + s * 26, 336, 9, f.px * 1.3);
      ctx.fillRect(522 + s * 20, 324, 5, f.px * 1.3);
    }
  if (idle) {
    // Nobody waiting: tea, with steam.
    shape(ctx, f, c.ink, () => ctx.rect(556, 338, 18, 20));
    for (let i = 0; i < 4; i++) {
      const s = f.cycle(2, i / 4);
      ctx.fillStyle = s < 0.6 ? c.ink : c.light;
      ctx.fillRect(562 + Math.sin(s * 8 + i) * 4, 330 - s * 34, f.px * 1.3, f.px * 1.3);
    }
  }

  // The line, back to front. The last one walks in from the street as the queue grows.
  for (let i = Math.min(8, Math.ceil(q)) - 1; i >= 0; i--) {
    const here = clamp(q - i);
    if (here <= 0) continue;
    customer(ctx, f, mix(-70, FIRST - i * GAP, here), FLOOR + 34 + (i % 2) * 9, i);
  }

  // Who is talking: first the customer asks, then the agent answers.
  if (!idle) {
    const beat = f.cycle(1);
    if (beat < 0.46) {
      bubble(ctx, f, FIRST + 4, 268, 46, 36, c.ink, 12);
      ctx.strokeStyle = c.dark;
      ctx.lineWidth = 5;
      ctx.beginPath();
      const wob = f.wave(6) * 2;
      ctx.moveTo(FIRST + 13, 291 + wob);
      for (const [a, b] of [[20, 278], [27, 291], [34, 279], [42, 289]]) ctx.lineTo(FIRST + a, b + (a % 2 ? wob : -wob));
      ctx.stroke();
    } else if (beat > 0.52 && beat < 0.96) {
      bubble(ctx, f, 508, 224, 56, 38, c.accent, 42);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      const s = clamp((beat - 0.56) / 0.08);
      ctx.moveTo(520, 243);
      ctx.lineTo(530, 252);
      if (s > 0.2) ctx.lineTo(mix(530, 551, s), mix(252, 233, s));
      ctx.stroke();
    }
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(Math.round(q)), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: QUEUE.map((v) => 0.08 + (0.92 * v) / BUSIEST), area: STRIP, now: p.now, past: c.shade, future: c.mid, fill: 0.56 });
  // Marker: a speech bubble, typing
  const mx = slotX(STRIP, HOURS, f.pos);
  const my = STRIP.y + STRIP.h;
  bubble(ctx, f, mx - 25, my - 52, 50, 36, c.accent, 14);
  for (let i = 0; i < 3; i++) {
    const u = (f.cycle(3) - i * 0.14 + 1) % 1;
    ctx.fillStyle = c.ink;
    ctx.fillRect(mx - 17 + i * 13, my - 37 - (u < 0.3 ? Math.sin((u / 0.3) * Math.PI) * 7 : 0), 8, 8);
  }
}

const clock = (i: number) => `${((i + 7) % 12) + 1} ${i < 4 ? 'AM' : 'PM'}`;

export default function QueueLive(p: Params) {
  const scrub = useScrub(HOURS, p.now);
  const i = scrub.index;
  const n = QUEUE[i];
  const status = n === 0 ? p.clear : n >= 12 ? p.busy : p.steady;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 30, h: 160 } : null, label: 'Hour of the day', valueText: `${clock(i)}, ${n} ${p.unit}, ${status}` }}
    >
      {p.showNumber && (
        <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(n), 138) + 26, top: 118, fontFamily: family, lineHeight: 1.05 }}>
          <div style={{ fontSize: 34, fontWeight: 700 }}>{p.unit}</div>
          <div style={{ fontSize: 25 }}>{i === p.now ? 'right now' : `at ${clock(i)}`}</div>
        </div>
      )}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 330, fontFamily: family }}>
          <div style={{ fontSize: p.team.length > 16 ? 28 : 36, lineHeight: 1.1, fontWeight: 700 }}>{p.team}</div>
          <div style={{ fontSize: 25, lineHeight: 1.35 }}>{status}</div>
        </div>
      )}
      {p.showStrip && [0, 4, 8, 12].map((k) => (
        <div key={k} style={{ position: 'absolute', left: slotX(STRIP, HOURS, k) - 14, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.72 }}>
          {clock(k)}
        </div>
      ))}
    </PixelWidget>
  );
}
