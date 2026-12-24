// Open house widget: the evening of a viewing at 1420 Juniper Row, one bar per ten
// minutes. Point at a slot and the sky, the lamps and the guests on the path follow.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Open House Live',
  description: 'Home-screen card for the evening of a viewing: guests signed in, and the house itself. Point at a slot and dusk falls, lamps come on and guests walk up the path or head home.',
  tags: ['real estate', 'open house', 'guests', 'viewing', 'house', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#2B1B2E',
  shade: '#7E3560',
  mid: '#F07A5A',
  light: '#FFDDA0',
  ink: '#FFF1E0',
  accent: '#FFB52E',
  backdrop: '#E9A08C',
}).extend({
  address: text('Address').default('1420 Juniper Row'),
  before: text('Status: before the first guest').default('Kettle on, door open'),
  busy: text('Status: arriving').default('Guests are arriving'),
  late: text('Status: winding down').default('Last viewings'),
  unit: text('Unit').default('guests'),
  start: num(0, 23, 0.5, 'Starts at (24 h)').default(16.5),
  total: num(4, 99, 1, 'Guests by the end').default(42),
  now: num(0, 15, 1, 'Slot now').default(6),
  type: font('Font').default('outfit'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-knock': { now: 1, total: 28, address: '88 Harbour Steps', dark: '#06222E', shade: '#1B6478', mid: '#5DB7B0', light: '#FFE9B8', ink: '#F1FFF9', accent: '#FF8A5C', backdrop: '#A9D3CB' },
  'last-call': { now: 13, dark: '#1A1433', shade: '#4A3F8F', mid: '#9C86D9', light: '#FFE3B0', ink: '#FFF6E6', accent: '#FFC23D', backdrop: '#C9BEE8', type: 'bricolage' },
  'garden-party': { address: 'Orchard Mews', busy: 'Garden is filling up', now: 9, total: 64, dark: '#14281C', shade: '#3A6B45', mid: '#D9A441', light: '#FFF0C2', ink: '#FFFBEA', accent: '#FF7A45', backdrop: '#E6D08E', type: 'fraunces' },
  'one-ink': { dither: 'fine', dark: '#2A0A10', shade: '#8E1730', mid: '#E4576A', light: '#FFE0D2', ink: '#FFF0E8', accent: '#FFC24A', backdrop: '#F0B7A8', address: '27 Tern Quay', now: 4 },
  'just-the-house': { showNumber: false, showStrip: false, now: 8, busy: 'Open until 7 pm' },
};

const SLOTS = 16;
const GROUND = 448;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
/** People inside in each ten-minute slot, as a share of the busiest. */
const INSIDE = [0.05, 0.16, 0.3, 0.46, 0.62, 0.8, 0.94, 0.88, 1, 0.9, 0.76, 0.6, 0.44, 0.3, 0.18, 0.08];
/** Share of all guests signed in by the end of each slot. */
const SIGNED = [0, 0.08, 0.18, 0.31, 0.45, 0.58, 0.69, 0.78, 0.86, 0.92, 0.95, 0.98, 1, 1, 1, 1];
type C2D = CanvasRenderingContext2D;

const at = (v: number[], pos: number) => {
  const i = clamp(Math.floor(pos), 0, v.length - 2);
  return mix(v[i], v[i + 1], clamp(pos - i));
};
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** Without the strip the camera steps closer: the house grows to fill the card. */
const frameScene = (ctx: C2D, p: Params) => {
  if (p.showStrip) return;
  ctx.translate(widget.width * 0.7, widget.height);
  ctx.scale(1.14, 1.14);
  ctx.translate(-widget.width * 0.7, -PANEL);
};
const clockLabel = (p: Params, slot: number) => {
  const m = Math.round(p.start * 60 + slot * 10) % 1440;
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${h % 12 || 12}${min ? `:${String(min).padStart(2, '0')}` : ''}${min ? '' : h < 12 ? ' am' : ' pm'}`;
};

// The house on its own grid: ground at y = 0, x from 104 to 914, up is negative.
const HOUSE = { x: 196, k: 0.53 };
const onHouse = (ctx: C2D, draw: () => void) => {
  ctx.save();
  ctx.translate(HOUSE.x, GROUND);
  ctx.scale(HOUSE.k, HOUSE.k);
  draw();
  ctx.restore();
};
const archPath = (ctx: C2D, x: number, y: number, w: number, h: number) => {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w / 2, y - h + w / 2);
  ctx.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
};
const poly = (ctx: C2D, pts: [number, number][]) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
};
/** Lamps come on one room at a time over the first slots: [x, foot, w, h, slot]. */
const WINDOWS: [number, number, number, number, number][] = [
  [176, -74, 46, 100, 3], [262, -74, 46, 100, 4.5], [430, -266, 36, 84, 2], [430, -66, 32, 74, 1.5],
];
const DOOR = { x: 560, w: 104, h: 178 };

function cypress(ctx: C2D, x: number, y: number, h: number, lean: number) {
  const w = h * 0.12;
  ctx.beginPath();
  ctx.moveTo(x + lean, y - h);
  ctx.bezierCurveTo(x + w * 0.7 + lean * 0.7, y - h * 0.8, x + w, y - h * 0.45, x + w * 0.85, y - h * 0.12);
  ctx.quadraticCurveTo(x + w * 0.6, y, x, y);
  ctx.quadraticCurveTo(x - w * 0.6, y, x - w * 0.85, y - h * 0.12);
  ctx.bezierCurveTo(x - w, y - h * 0.45, x - w * 0.7 + lean * 0.7, y - h * 0.8, x + lean, y - h);
  ctx.fill();
}

/** Path from the doorstep, curving to the front left. u = 0 at the door, 1 at the gate. */
const pathAt = (u: number): [number, number, number] => {
  const door = HOUSE.x + DOOR.x * HOUSE.k;
  const x = mix(door, 300, u ** 1.4);
  return [x, mix(GROUND + 6, PANEL + 26, u ** 1.15), mix(0.52, 1.12, u)];
};

function paintScene(ctx: C2D, f: Frame, p: Params) {
  ctx.save();
  frameScene(ctx, p);
  const night = smooth(0, 12, f.pos);
  const top = drop(p);

  // Sunset draining out of the sky, with a few thin clouds.
  const ox = f.wave(1) * 0.1;
  shadeArea(ctx, { x: 0, y: -top, w: f.w, h: GROUND + top }, (x, y) => {
    const v = (y + top) / (GROUND + top);
    const low = Math.exp(-(((x - 210) / 420) ** 2));
    const n = softNoise(x / 200 + ox, y / 26, 5);
    const band = Math.max(0, n - 0.55) * mix(1.5, 0.5, night) * v;
    return mix(0.03, mix(0.8, 0.34, night) + low * mix(0.2, 0.08, night), v ** mix(1.6, 2.3, night)) + band * 0.6;
  });
  // With the strip gone there is sky to spare, so the moon rises into it.
  if (!p.showStrip) {
    const [mx, my] = [560, mix(170, 20, night)];
    ctx.fillStyle = lum(0.94);
    ctx.beginPath();
    ctx.arc(mx, my, 50, 0, 7);
    ctx.fill();
    ctx.fillStyle = lum(0.72);
    for (const [x, y, r] of [[-16, -12, 13], [14, 8, 9], [-8, 22, 7], [20, -22, 6]]) {
      ctx.beginPath();
      ctx.arc(mx + x, my + y, r, 0, 7);
      ctx.fill();
    }
  }
  // Hills
  ctx.fillStyle = lum(mix(0.34, 0.2, night));
  ctx.beginPath();
  ctx.moveTo(0, GROUND);
  ctx.lineTo(0, 356);
  ctx.bezierCurveTo(90, 330, 150, 372, 250, 352);
  ctx.bezierCurveTo(400, 320, 560, 380, f.w, 330);
  ctx.lineTo(f.w, GROUND);
  ctx.fill();
  ctx.fillStyle = lum(mix(0.2, 0.1, night));
  ctx.beginPath();
  ctx.moveTo(0, GROUND);
  ctx.lineTo(0, 404);
  ctx.bezierCurveTo(120, 380, 220, 420, 360, 396);
  ctx.lineTo(f.w, 410);
  ctx.lineTo(f.w, GROUND);
  ctx.fill();

  const lampK = smooth(1, 6, f.pos);
  const wall = mix(0.78, 0.68, night);
  const side = mix(0.44, 0.36, night);
  onHouse(ctx, () => {
    // Left wing in shadow
    ctx.fillStyle = lum(side);
    ctx.fillRect(124, -220, 200, 220);
    ctx.fillStyle = lum(0.17);
    poly(ctx, [[100, -218], [142, -284], [334, -284], [334, -218]]);
    // Main block
    ctx.fillStyle = lum(wall);
    ctx.fillRect(320, -256, 560, 256);
    ctx.fillStyle = lum(side);
    ctx.fillRect(320, -256, 560, 26);
    ctx.fillStyle = lum(0.52);
    poly(ctx, [[284, -252], [372, -360], [826, -360], [918, -252]]);
    // Barrel tiles
    ctx.strokeStyle = lum(0.22);
    ctx.lineWidth = 6;
    for (let i = 1; i < 17; i++) {
      const t = i / 17;
      ctx.beginPath();
      ctx.moveTo(372 + t * 454, -354);
      ctx.lineTo(284 + t * 634, -254);
      ctx.stroke();
    }
    ctx.fillStyle = lum(0.12);
    ctx.fillRect(284, -258, 634, 12);
    // Chimney
    ctx.fillStyle = lum(wall);
    ctx.fillRect(740, -428, 56, 84);
    ctx.fillStyle = lum(0.2);
    ctx.fillRect(730, -440, 76, 16);
    // Tower
    ctx.fillStyle = lum(wall);
    ctx.fillRect(352, -394, 128, 394);
    ctx.fillStyle = lum(side);
    ctx.fillRect(352, -394, 42, 394);
    ctx.fillStyle = lum(0.52);
    poly(ctx, [[330, -392], [416, -486], [502, -392]]);
    ctx.fillStyle = lum(0.22);
    poly(ctx, [[330, -392], [416, -486], [400, -392]]);
    ctx.fillStyle = lum(0.12);
    ctx.fillRect(330, -396, 172, 12);
    // Windows: dark glass until their lamp comes on
    for (const [x, y, w, h] of WINDOWS) {
      ctx.fillStyle = lum(0.06);
      archPath(ctx, x, y + 6, w + 14, h + 13);
      ctx.fill();
    }
    ctx.fillStyle = lum(0.06);
    ctx.fillRect(664, -186, 192, 134);
    archPath(ctx, DOOR.x, 0, DOOR.w + 26, DOOR.h + 18);
    ctx.fill();
  });

  // Lawn, with light falling out of the door along the path.
  const [dx] = pathAt(0);
  shadeArea(ctx, { x: 0, y: GROUND, w: f.w, h: PANEL - GROUND + 1 }, (x, y) => {
    const d = (y - GROUND) / (PANEL - GROUND);
    const n = softNoise(x / 26, y / 7, 31);
    const pool = Math.exp(-(((x - dx + d * 60) / (110 + d * 90)) ** 2)) * lampK;
    return mix(0.2, 0.05, d) + (n - 0.5) * 0.22 + pool * mix(0.42, 0.12, d);
  });
  ctx.fillStyle = lum(mix(0.62, 0.8, lampK));
  ctx.beginPath();
  for (const s of [-1, 1])
    for (let i = 0; i <= 12; i++) {
      const [x, y, k] = pathAt((s < 0 ? i : 12 - i) / 12);
      ctx.lineTo(x + s * 46 * k ** 1.3, y);
    }
  ctx.fill();
  // Joints between the flagstones
  ctx.fillStyle = lum(0.22);
  for (let i = 1; i < 8; i++) {
    const [x, y, k] = pathAt(i / 8);
    ctx.fillRect(x - 48 * k ** 1.3, y, 96 * k ** 1.3, f.px);
  }
  ctx.fillStyle = lum(0.02);
  for (const [x, h, k] of [[214, 214, 0], [244, 150, 1], [704, 190, 2]]) cypress(ctx, x, GROUND + 8, h, f.wave(1, k * 0.3) * 4);
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h);
  ctx.restore();
}

/** Guest from behind or in front: feet on (x, y), `s` 1 = 74 px tall. */
function guest(ctx: C2D, f: Frame, x: number, y: number, s: number, kind: number, step: number, coat: string, facing: boolean) {
  const { c } = f;
  const hop = Math.abs(step) * 4 * s;
  ctx.save();
  ctx.translate(x, y - hop);
  ctx.scale(s, s);
  const blob = (grow: number, body: string, skin: string) => {
    ctx.fillStyle = body;
    ctx.fillRect(-9 - grow, -22 - grow, 7 + grow * 2, 22 + grow + (step > 0 ? 0 : hop / s));
    ctx.fillRect(2 - grow, -22 - grow, 7 + grow * 2, 22 + grow + (step > 0 ? hop / s : 0));
    ctx.beginPath();
    ctx.moveTo(-10 - grow, -54 - grow);
    ctx.lineTo(10 + grow, -54 - grow);
    ctx.lineTo((kind ? 17 : 12) + grow, -18 + grow);
    ctx.lineTo((kind ? -17 : -12) - grow, -18 + grow);
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -64, 9 + grow, 0, 7);
    ctx.fill();
  };
  blob(3.4, c.dark, c.dark);
  blob(0, coat, c.dark);
  if (facing) {
    ctx.fillStyle = c.light;
    ctx.fillRect(-6, -67, 12, 10);
  }
  if (kind) {
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(0, -75, 5, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const inside = at(INSIDE, f.pos);
  const night = smooth(0, 12, f.pos);
  const lampK = smooth(1, 6, f.pos);
  ctx.save();
  frameScene(ctx, p);

  // Stars come out as the evening goes on.
  for (let i = 0; i < 40; i++) {
    const y = mix(-drop(p), 300, scatter(i, 3));
    const x = scatter(i, 2) * f.w;
    if (scatter(i, 1) > night * 1.05 || f.cycle(1 + (i % 2), scatter(i, 4)) > 0.88) continue;
    if (y + drop(p) < 205 && (x < 400 || y + drop(p) < 130) && (p.showNumber || p.showTitle)) continue;
    ctx.fillStyle = i % 4 ? c.mid : c.light;
    ctx.fillRect(x, y, f.px, f.px);
  }
  // Smoke
  for (let i = 0; i < 9; i++) {
    const u = f.cycle(1 + (i % 2), scatter(i, 9));
    ctx.fillStyle = u < 0.55 ? c.light : c.mid;
    ctx.beginPath();
    ctx.arc(HOUSE.x + 768 * HOUSE.k + u * 30 + Math.sin(u * 7 + i) * 5, GROUND - 236 - u * 58, Math.max(f.px * 0.8, 7 * Math.sin(Math.PI * Math.min(1, u + 0.2))), 0, 7);
    if (u < 0.9) ctx.fill();
  }

  onHouse(ctx, () => {
    for (const [x, y, w, h, slot] of WINDOWS) {
      if (f.pos < slot - 0.5) continue;
      ctx.fillStyle = c.accent;
      archPath(ctx, x, y, w, h);
      ctx.fill();
      ctx.fillStyle = c.dark;
      ctx.fillRect(x - 3, y - h, 6, h);
    }
    // Living room: heads bobbing behind the glass, more as the evening fills.
    const lit = f.pos >= 0.5;
    ctx.save();
    ctx.beginPath();
    for (const x of [700, 760, 820]) {
      ctx.moveTo(x - 25, -58);
      ctx.lineTo(x - 25, -140);
      ctx.arc(x, -152, 25, Math.PI, 0);
      ctx.lineTo(x + 25, -58);
    }
    ctx.clip();
    ctx.fillStyle = lit ? c.accent : c.shade;
    ctx.fillRect(660, -190, 200, 140);
    ctx.fillStyle = c.dark;
    const heads = Math.round(inside * 7);
    for (let i = 0; i < heads; i++) {
      const x = 688 + ((i * 53) % 150) + f.wave(1, scatter(i, 20)) * 9;
      const y = -100 - scatter(i, 21) * 22 + Math.max(0, f.wave(2 + (i % 2), scatter(i, 22))) * 5;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, 7);
      ctx.fill();
      ctx.fillRect(x - 17, y + 14, 34, 60);
    }
    ctx.restore();
    // Open doorway, tiled surround and the agent on the step
    ctx.fillStyle = c.mid;
    archPath(ctx, DOOR.x, 0, DOOR.w + 26, DOOR.h + 18);
    ctx.fill();
    ctx.fillStyle = c.dark;
    archPath(ctx, DOOR.x, 0, DOOR.w + 6, DOOR.h + 6);
    ctx.fill();
    ctx.fillStyle = c.accent;
    archPath(ctx, DOOR.x, 0, DOOR.w - 4, DOOR.h);
    ctx.fill();
    ctx.fillStyle = c.shade;
    ctx.fillRect(DOOR.x - DOOR.w / 2 + 2, -DOOR.h + 44, 20, DOOR.h - 44);
    // Lanterns either side
    for (const x of [488, 632]) {
      ctx.fillStyle = c.dark;
      ctx.fillRect(x - 11, -166, 22, 34);
      ctx.fillStyle = lampK > 0.1 && f.cycle(1, x / 700) > 0.03 ? c.ink : c.shade;
      ctx.fillRect(x - 5, -160, 11, 22);
    }
  });

  // Festoon lights from the cypress to the tower, on after five.
  const bulbs = 9;
  const [x0, y0, x1, y1] = [36, 312, HOUSE.x + 126 * HOUSE.k, 330];
  const wireY = (t: number) => mix(y0, y1, t) + Math.sin(Math.PI * t) * 40 + f.wave(1, t * 0.3) * 2;
  ctx.fillStyle = c.dark;
  ctx.fillRect(x0 - 3, y0 - 6, 6, PANEL - y0);
  for (let i = 0; i < 60; i++) ctx.fillRect(mix(x0, x1, i / 60), wireY(i / 60), 5, f.px);
  for (let i = 1; i < bulbs; i++) {
    const t = i / bulbs;
    const bx = mix(x0, x1, t);
    ctx.fillStyle = c.dark;
    ctx.fillRect(bx - 6, wireY(t) + 2, 13, 14);
    ctx.fillStyle = lampK < i / bulbs - 0.05 ? c.shade : f.cycle(2, scatter(i, 40)) < 0.12 ? c.mid : c.accent;
    ctx.fillRect(bx - 3, wireY(t) + 5, 7, 8);
  }

  // Yard sign with a keyhole house on it
  ctx.fillStyle = c.dark;
  ctx.fillRect(92, 408, 9, 128);
  ctx.fillRect(82, 414, 108, 8);
  const sway = f.wave(2) * 3;
  ctx.fillRect(112 + sway * 0.3, 420, 4, 14);
  ctx.fillRect(172 + sway * 0.3, 420, 4, 14);
  ctx.fillRect(100 + sway, 430, 88, 66);
  ctx.fillStyle = c.ink;
  ctx.fillRect(105 + sway, 435, 78, 56);
  ctx.fillStyle = c.shade;
  poly(ctx, [[121 + sway, 463], [144 + sway, 441], [167 + sway, 463]]);
  ctx.fillRect(127 + sway, 463, 34, 22);
  ctx.fillStyle = c.accent;
  ctx.fillRect(140 + sway, 468, 9, 17);

  // Agent at the door, then guests on the path: up it early on, back down later.
  const [ax, ay] = pathAt(0.02);
  guest(ctx, f, ax + 46, ay + 6, 0.66, 0, f.wave(1) * 0.2, c.ink, true);
  const leaving = f.pos > 9.5;
  const flow = clamp(leaving ? 1.05 - Math.abs(f.pos - 12) / 5 : 1.1 - Math.abs(f.pos - 5) / 5.4);
  const walkers = Math.round(flow * 6);
  Array.from({ length: walkers }, (_, i) => {
    const u = f.cycle(1, i / Math.max(1, walkers) + 0.09);
    return { i, along: leaving ? u : 1 - u };
  })
    .sort((a, b) => a.along - b.along)
    .forEach(({ i, along }) => {
      const [x, y, k] = pathAt(along);
      guest(ctx, f, x + (i % 2 ? 13 : -13) * k, y, k * 0.98 * (i % 5 === 4 ? 0.7 : 1), i % 2, f.wave(9, i * 0.31), [c.mid, c.light, c.shade][i % 3], leaving);
    });
  // Cover anyone below the garden's edge.
  if (p.showStrip) ctx.clearRect(0, PANEL, f.w, f.h);
  // Agaves along the front edge
  ctx.fillStyle = c.dark;
  for (const [x, s] of [[24, 1.1], [452, 0.8], [560, 1.2], [648, 0.9], [706, 1.1]])
    for (let a = -3; a <= 3; a++) {
      ctx.save();
      ctx.translate(x, PANEL + 6);
      ctx.rotate(a * 0.4 + f.wave(1, x / 300) * 0.02);
      poly(ctx, [[-6 * s, 0], [-7 * s, -24 * s], [0, -56 * s], [7 * s, -24 * s], [6 * s, 0]]);
      ctx.restore();
    }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(Math.round(at(SIGNED, f.pos) * p.total)), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: INSIDE, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: the house key, standing on its teeth end.
  const mx = slotX(STRIP, SLOTS, f.pos);
  const my = STRIP.y + STRIP.h;
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(mx, my - 58, 21, 0, 7);
  ctx.fill();
  ctx.fillRect(mx - 5, my - 40, 11, 40);
  ctx.fillRect(mx + 4, my - 24, 13, 8);
  ctx.fillRect(mx + 4, my - 9, 13, 9);
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(mx, my - 62, 7, 0, 7);
  ctx.fill();
}

export default function OpenHouseLive(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const guests = Math.round(SIGNED[i] * p.total);
  const status = i === 0 ? p.before : i <= 9 ? p.busy : p.late;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Time of the open house', valueText: `${clockLabel(p, i)}, ${guests} ${p.unit} signed in, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(guests), 138) + 26, top: 154, fontFamily: family, fontSize: 34, lineHeight: 1, fontWeight: 600 }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 340, fontFamily: family }}>
          <div style={{ fontSize: p.address.length > 17 ? 28 : 34, lineHeight: 1.1, fontWeight: 600 }}>{p.address}</div>
          <div style={{ fontSize: 25, lineHeight: 1.35 }}>{status}</div>
        </div>
      )}
      {p.showStrip && [0, 3, 9, 15].map((n) => (
        <div key={n} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, n), transform: n === 15 ? 'translateX(-70%)' : n === 0 ? 'translateX(-14px)' : 'translateX(-50%)', top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.76, whiteSpace: 'nowrap' }}>
          {clockLabel(p, n)}
        </div>
      ))}
    </PixelWidget>
  );
}
