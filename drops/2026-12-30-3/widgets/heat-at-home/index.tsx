// Heat meter widget: one house with its front off, hour by hour. Point at an hour
// and see who is home, which room is lit and how hard the radiators are working.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Heat at Home Widget',
  description: 'Home-screen heat meter: a pixel house with its front off, pipes under the floor. Point at an hour to see the 7 am shower, the empty house at noon, supper at six and the cat on the radiator.',
  tags: ['heat network', 'smart meter', 'energy', 'home', 'radiator', 'kwh', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#1A0A06',
  shade: '#7A2413',
  mid: '#FF5A0A',
  light: '#FFC46B',
  ink: '#FFEDE0',
  accent: '#FF2E63',
  backdrop: '#E8CDB4',
}).extend({
  home: text('Home').default('14 Elm Rise'),
  asleep: text('Status: night').default('Everyone asleep'),
  wash: text('Status: morning').default('Shower running'),
  breakfast: text('Status: breakfast').default('Porridge on'),
  away: text('Status: daytime').default('Only the cat is in'),
  supper: text('Status: supper').default('Supper on the hob'),
  evening: text('Status: evening').default('Feet up'),
  unit: text('Unit').default('kWh'),
  now: num(0, 23, 1, 'Hour now').default(18),
  type: font('Font').default('outfit'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'seven-am': { now: 7, dark: '#0B1E4B', shade: '#1D4FA8', mid: '#7FB2FF', light: '#FFE98A', ink: '#FFFFFF', accent: '#FF5B3A', backdrop: '#FFD84D' },
  'cat-in-charge': { now: 12, home: 'Flat 3, Quay Street', away: 'Biscuit is in charge', dark: '#20301F', shade: '#3F7046', mid: '#9CC46A', light: '#FFF1B0', ink: '#FFFBE8', accent: '#FF6A1A', backdrop: '#F2B34C' },
  'late-film': { now: 21, home: 'The Okafors', evening: 'Film night', dark: '#150022', shade: '#56168C', mid: '#D43CC8', light: '#FFC4E6', ink: '#FDF0FF', accent: '#FFD600', backdrop: '#BFA4EA', type: 'bricolage' },
  'just-the-house': { now: 19, showNumber: false, showStrip: false },
};

// kWh in each hour of the day; the number adds them up as the day goes by.
const USE = [0.5, 0.4, 0.4, 0.4, 0.5, 1, 2.4, 3.4, 2.5, 0.9, 0.5, 0.4, 0.4, 0.4, 0.6, 1, 1.8, 2.7, 3.2, 2.8, 2.5, 2.1, 1.4, 0.8];
const HOURS = USE.length;
const VALUES = USE.map((v) => 0.06 + (v / 3.4) * 0.94);
const used = (h: number) => Math.round(USE.slice(0, h + 1).reduce((a, b) => a + b, 0));
const heatAt = (pos: number) => mix(VALUES[Math.floor(pos)], VALUES[Math.min(HOURS - 1, Math.ceil(pos))], pos % 1);

const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
type C2D = CanvasRenderingContext2D;
type Room = 'bath' | 'bed' | 'kitchen' | 'living';
interface Box { x: number; y: number; w: number; h: number }
const ROOMS: Record<Room, Box> = {
  bath: { x: 54, y: 262, w: 194, h: 96 },
  bed: { x: 258, y: 262, w: 408, h: 96 },
  kitchen: { x: 54, y: 368, w: 274, h: 98 },
  living: { x: 338, y: 368, w: 328, h: 98 },
};
const RADIATORS: [Room, number, number][] = [['bath', 200, 40], ['bed', 572, 78], ['kitchen', 182, 40], ['living', 350, 78]];
const SHELF = 42; // radiator height

type Pose = 'stand' | 'cook' | 'shower' | 'sit' | 'table' | 'sleep' | 'read';
interface Day { lit: Partial<Record<Room, number>>; adult?: [Pose, number]; child?: [Pose, number]; cat: 'bed' | 'radiator' | 'sofa' | 'floor'; status: 'asleep' | 'wash' | 'breakfast' | 'away' | 'supper' | 'evening' }
/** Who is where at each hour. */
function day(h: number): Day {
  if (h < 6) return { lit: {}, adult: ['sleep', 290], child: ['sleep', 0], cat: 'bed', status: 'asleep' };
  if (h < 8) return { lit: { bath: 1, kitchen: 0.9 }, adult: ['shower', 96], child: ['table', 292], cat: 'floor', status: 'wash' };
  if (h < 9) return { lit: { kitchen: 1 }, adult: ['cook', 150], child: ['table', 292], cat: 'floor', status: 'breakfast' };
  if (h < 16) return { lit: {}, cat: 'radiator', status: 'away' };
  if (h < 17) return { lit: { living: 0.8 }, child: ['sit', 560], cat: 'sofa', status: 'evening' };
  if (h < 20) return { lit: { kitchen: 1, living: h > 18 ? 0.5 : 0 }, adult: ['cook', 150], child: ['table', 292], cat: 'floor', status: 'supper' };
  if (h < 22) return { lit: { living: 1 }, adult: ['sit', 516], child: ['sit', 576], cat: 'radiator', status: 'evening' };
  return { lit: { bed: 0.9 }, adult: ['read', 290], child: ['sleep', 0], cat: 'bed', status: 'evening' };
}

/** With the strip off, the house drops to the bottom of the card and the sky opens up. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
const daylight = (pos: number) => clamp(1.15 - ((pos - 12.5) / 6.2) ** 2);

function skyline(ctx: C2D, f: Frame, k: number, sun: number) {
  const base = 254;
  const tone = mix(0.13, 0.3, sun);
  for (let i = 0; i < 15; i++) {
    const h = (26 + scatter(i, 5) * 34) * k;
    const x = i * 50 - 14;
    ctx.fillStyle = lum(tone);
    ctx.fillRect(x, base - h, 44, h);
    if (i % 2) {
      ctx.beginPath();
      ctx.moveTo(x - 4, base - h);
      ctx.lineTo(x + 22, base - h - 15 * k);
      ctx.lineTo(x + 48, base - h);
      ctx.fill();
    }
    for (let r = 0; r < Math.floor(h / 17); r++) for (let c = 0; c < 3; c++) {
      if (scatter(i * 40 + r * 5 + c, 6) < 0.5) continue;
      ctx.fillStyle = lum(sun > 0.4 ? 0.14 : 0.66);
      ctx.fillRect(x + 7 + c * 12, base - h + 8 + r * 17, 6, 7);
    }
  }
  // The glassworks cone, where the heat comes from.
  const [x, top] = [612, base - 108 * k];
  ctx.fillStyle = lum(tone + 0.09);
  ctx.beginPath();
  ctx.moveTo(x - 40, base);
  ctx.bezierCurveTo(x - 38, base - 44 * k, x - 14, base - 50 * k, x - 12, top);
  ctx.lineTo(x + 12, top);
  ctx.bezierCurveTo(x + 14, base - 50 * k, x + 38, base - 44 * k, x + 40, base);
  ctx.fill();
  ctx.fillStyle = lum(0.95);
  ctx.fillRect(x - 12, top - 3, 24, 5);
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const D = drop(p);
  const d = day(Math.round(f.pos));
  const heat = heatAt(f.pos);
  const sun = daylight(f.pos);
  ctx.translate(0, D);

  // Sky: dark behind the words, lighter over the rooftops.
  const drift = f.wave(1) * 0.1;
  shadeArea(ctx, { x: 0, y: -D, w: f.w, h: 262 + D }, (x, y) => {
    const v = clamp((y + D) / (262 + D));
    return mix(0.01, mix(0.2, 0.52, sun), v ** 2.2) + (softNoise(x / 150 + drift, y / 44, 7) - 0.5) * 0.2 * v;
  });
  if (!p.showNumber) {
    // Room for a moon, or a low sun, opposite the title.
    ctx.fillStyle = lum(1);
    ctx.beginPath();
    ctx.arc(588, 104 - D, 44, 0, 7);
    ctx.fill();
    if (sun < 0.4) {
      ctx.fillStyle = lum(0.72);
      for (const [a, b, r] of [[574, 92, 9], [604, 116, 12], [600, 84, 5], [576, 122, 6]]) { ctx.beginPath(); ctx.arc(a, b - D, r, 0, 7); ctx.fill(); }
    }
  }
  skyline(ctx, f, D ? 2.4 : 0.72, sun);
  // Garden either side of the house: evening air and a clipped hedge.
  for (const x of [0, 680]) {
    ctx.fillStyle = lum(mix(0.2, 0.5, sun));
    ctx.fillRect(x, 254, 40, 216);
    ctx.fillStyle = lum(0.04);
    ctx.beginPath();
    for (const [a, b, r] of [[8, 384, 17], [30, 392, 17], [18, 364, 15]]) ctx.arc(x + a, b, r, 0, 7);
    ctx.fill();
    ctx.fillRect(x, 392, 40, 78);
    ctx.fillStyle = lum(0.334);
    for (let i = 0; i < 16; i++) ctx.fillRect(x + scatter(i, 21) * 36, 366 + scatter(i, 22) * 92, 4, 3);
  }

  // Shell: walls, floors and a tiled roof.
  ctx.fillStyle = lum(0.33);
  ctx.beginPath();
  ctx.moveTo(24, 254);
  ctx.lineTo(96, 208);
  ctx.lineTo(624, 208);
  ctx.lineTo(696, 254);
  ctx.fill();
  ctx.fillStyle = lum(0.04);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 34; c++) ctx.fillRect(30 + c * 20 + (r % 2) * 10, 214 + r * 11, 3, 8);
  ctx.fillStyle = lum(0.66);
  ctx.fillRect(92, 205, 536, 6);
  ctx.fillRect(20, 251, 680, 7);
  ctx.fillStyle = lum(0.04);
  ctx.fillRect(40, 258, 640, 212);

  for (const key of Object.keys(ROOMS) as Room[]) {
    const r = ROOMS[key];
    const on = d.lit[key] ?? 0;
    const rad = RADIATORS.find(([k]) => k === key)!;
    const [hx, hy] = [rad[1] + rad[2] / 2, r.y + r.h - 24];
    const lx = key === 'living' ? 468 : key === 'bed' ? 452 : r.x + r.w / 2;
    shadeArea(ctx, r, (x, y) => {
      const lamp = Math.exp(-(((x - lx) / (r.w * 0.55)) ** 2) - ((y - r.y - 20) / 95) ** 2);
      const warm = Math.exp(-(((x - hx) / 62) ** 2) - ((y - hy) / 52) ** 2) * heat;
      // Unlit rooms stay one flat tone, so the furniture keeps its outline.
      if (!on) return warm > 0.22 ? 0.334 + (warm - 0.22) * 0.5 : 0.334;
      return 0.36 + on * (0.08 + lamp * 0.3) + warm * 0.3;
    });
    // Wallpaper, tiles, skirting.
    ctx.fillStyle = lum(on ? 0.334 : 0.05);
    if (key === 'bath') for (let y = r.y + 12; y < r.y + 60; y += 12) ctx.fillRect(r.x, y, r.w, f.px);
    ctx.fillRect(r.x, r.y + r.h - 6, r.w, 6);
    // Ceiling light.
    if (key !== 'living' && key !== 'bed') {
      ctx.fillStyle = lum(0.03);
      ctx.fillRect(lx - 1, r.y, f.px, 10);
      ctx.fillStyle = lum(on ? 1 : 0.3);
      ctx.fillRect(lx - 12, r.y + 10, 25, 7);
    }
  }

  const win = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = lum(0.03);
    ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
    ctx.fillStyle = lum(mix(0.2, 1, sun));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lum(0.03);
    ctx.fillRect(x + w / 2 - 1.5, y, f.px, h);
  };
  win(584, 272, 54, 32);
  win(362, 378, 54, 32);
  win(190, 380, 26, 28);

  const block = (v: number, x: number, y: number, w: number, h: number) => { ctx.fillStyle = lum(v); ctx.fillRect(x, y, w, h); };
  // Bathroom: tub, basin, mirror.
  block(0.03, 58, 318, 94, 40); block(0.98, 62, 321, 86, 30); block(0.66, 62, 342, 86, 9);
  block(0.03, 160, 316, 34, 9); block(0.95, 163, 316, 28, 6); block(0.6, 173, 325, 8, 33);
  block(0.03, 162, 276, 30, 32); block(0.85, 165, 279, 24, 26);
  // Bedroom: two beds, a lamp, a wardrobe.
  for (const [x, w] of [[266, 128], [404, 0]]) if (w) { block(0.03, x - 4, 306, 9, 52); block(0.03, x, 330, w, 28); block(0.72, x + 5, 333, w - 10, 13); }
  block(0.03, 436, 334, 34, 24); block(0.5, 439, 337, 28, 8);
  block(0.03, 451, 312, 4, 22);
  block(d.lit.bed ? 1 : 0.4, 441, 298, 24, 16);
  block(0.03, 484, 306, 74, 52); block(0.45, 488, 310, 66, 14); block(0.72, 488, 336, 66, 10); // bunk for the child
  block(0.03, 268, 270, 44, 26); block(0.55, 272, 274, 36, 18);
  // Kitchen: units, hob hood, table.
  block(0.03, 58, 424, 116, 42); block(0.6, 58, 424, 116, 5);
  for (let i = 0; i < 4; i++) { block(0.42, 62 + i * 28, 433, 23, 28); block(0.95, 72 + i * 28, 437, 5, 3); }
  block(0.03, 60, 374, 62, 24); block(0.5, 64, 378, 25, 16); block(0.5, 93, 378, 25, 16);
  block(0.03, 132, 368, 24, 14); block(0.5, 124, 380, 40, 7);
  block(0.03, 232, 432, 82, 6); block(0.7, 232, 430, 82, 3); block(0.03, 240, 438, 5, 28); block(0.03, 302, 438, 5, 28);
  // Living room: sofa, lamp, bookcase, picture.
  block(0.03, 488, 414, 122, 48); block(0.66, 493, 418, 112, 22); block(0.4, 493, 440, 112, 14); block(0.03, 548, 418, 3, 22);
  block(0.03, 482, 428, 14, 36); block(0.03, 602, 428, 14, 36); block(0.66, 485, 431, 8, 12); block(0.66, 605, 431, 8, 12);
  block(0.03, 466, 400, 4, 64); block(0.03, 458, 461, 20, 5); block(d.lit.living ? 1 : 0.38, 454, 384, 28, 18);
  block(0.03, 624, 382, 40, 84);
  for (let s = 0; s < 4; s++) for (let b = 0; b < 5; b++) block([0.95, 0.4, 0.66, 0.25][Math.floor(scatter(s * 9 + b, 15) * 4)], 628 + b * 6.6, 386 + s * 20 + scatter(s + b, 16) * 4, 5, 15 - scatter(s + b, 16) * 4);
  block(0.03, 516, 376, 58, 30); block(0.6, 520, 380, 50, 22);
  ctx.fillStyle = lum(0.1);
  ctx.beginPath(); ctx.moveTo(522, 402); ctx.lineTo(538, 386); ctx.lineTo(548, 395); ctx.lineTo(556, 389); ctx.lineTo(568, 402); ctx.fill();

  // Pavement and earth, warm around the pipes.
  shadeArea(ctx, { x: 0, y: 470, w: f.w, h: PANEL - 470 }, (x, y) => {
    if (y < 477) return x < 40 || x > 680 ? 0.5 : 0.04;
    const warm = Math.exp(-(((y - 505) / 17) ** 2)) * (0.16 + heat * 0.3);
    return 0.05 + warm + (softNoise(x / 16, y / 9, 31) - 0.5) * 0.3;
  });
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

/** One person. (x, y) is the floor under them; `s` scales a child down. */
function person(ctx: C2D, f: Frame, x: number, y: number, pose: Pose, o: { s: number; top: string; hair: string; phase: number }) {
  const { c } = f;
  const at = (dx: number, dy: number, w: number, h: number, fill: string) => { ctx.fillStyle = fill; ctx.fillRect(x + dx * o.s, y + dy * o.s, w * o.s, h * o.s); };
  const blob = (dx: number, dy: number, r: number, fill: string) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x + dx * o.s, y + dy * o.s, r * o.s, 0, 7); ctx.fill(); };
  const b = Math.round(f.wave(2, o.phase)) * f.px * 0.5;
  const head = (dx: number, dy: number, look: number) => {
    blob(dx, dy, 14, c.dark);
    blob(dx, dy, 11, c.ink);
    ctx.fillStyle = o.hair;
    ctx.beginPath();
    ctx.arc(x + dx * o.s, y + (dy - 2) * o.s, 12 * o.s, Math.PI, 0);
    ctx.fill();
    at(dx - look * 12 - 3, dy - 4, 7, 9, o.hair);
    at(dx + look * 5 - 1.5, dy + 1, 3.4, 4, c.dark);
  };
  if (pose === 'cook' || pose === 'stand') {
    at(-9, -26, 8, 26, c.dark); at(2, -26, 8, 26, c.dark);
    at(-14, -56 + b, 28, 35, c.dark); at(-11, -53 + b, 22, 29, o.top);
    at(-24, -49 + b, 18, 10, c.dark); at(-22, -47 + b, 15, 6, o.top); at(-27, -47 + b, 6, 6, c.ink);
    head(-1, -65 + b, -1);
  } else if (pose === 'shower') {
    at(-11, -56, 22, 30, c.dark); at(-8, -54, 16, 26, c.ink);
    at(-18, -64, 8, 18, c.dark); at(-16, -62, 4, 14, c.ink); at(10, -64, 8, 18, c.dark); at(12, -62, 4, 14, c.ink);
    head(0, -66, 1);
  } else if (pose === 'sit' || pose === 'table') {
    const lift = pose === 'table' ? -22 : -20;
    const look = -1;
    at(-14, lift - 32 + b, 28, 36, c.dark); at(-11, lift - 29 + b, 22, 30, o.top);
    if (pose === 'sit') { at(-28, lift - 6, 30, 12, c.dark); at(-28, lift + 2, 10, 20, c.dark); at(-26, lift - 4, 26, 7, c.shade); }
    else { at(-8, lift + 2, 8, 22, c.dark); at(-28, lift - 16 + b, 20, 9, c.dark); at(-26, lift - 14 + b, 17, 5, o.top); }
    head(0, lift - 41 + b, look);
  }
}

function cat(ctx: C2D, f: Frame, x: number, y: number, curled: boolean) {
  const { c } = f;
  const breathe = Math.round((f.wave(2) + 1) / 2) * f.px;
  const paint = (grow: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    if (curled) {
      ctx.ellipse(x, y - 9 - breathe / 2, 23 + grow, 10 + grow + breathe / 2, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 19, y - 11, 9 + grow, 0, 7);
      ctx.fill();
      for (const e of [-25, -16]) { ctx.beginPath(); ctx.moveTo(x + e - 4 - grow, y - 15); ctx.lineTo(x + e, y - 26 - grow); ctx.lineTo(x + e + 4 + grow, y - 15); ctx.fill(); }
    } else {
      ctx.ellipse(x, y - 11, 11 + grow, 13 + grow, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 3, y - 27, 9 + grow, 0, 7);
      ctx.fill();
      for (const e of [-9, 2]) { ctx.beginPath(); ctx.moveTo(x + e - 4 - grow, y - 31); ctx.lineTo(x + e, y - 42 - grow); ctx.lineTo(x + e + 4 + grow, y - 31); ctx.fill(); }
    }
  };
  paint(3, c.dark);
  paint(0, c.accent);
  // Tail
  const sw = Math.round(f.wave(3)) * f.px;
  ctx.fillStyle = c.accent;
  if (curled) { ctx.fillRect(x + 20, y - 6, 7, 8); ctx.fillRect(x + 22, y, 6, 14 + sw); }
  else ctx.fillRect(x + 9, y - 6, 12 + sw, 5);
  ctx.fillStyle = c.dark;
  if (curled) { ctx.fillRect(x - 25, y - 11, 5, f.px); ctx.fillRect(x - 17, y - 11, 5, f.px); }
  else { ctx.fillRect(x - 8, y - 28, f.px, 4); ctx.fillRect(x - 1, y - 28, f.px, 4); }
}

function pipework(ctx: C2D, f: Frame, heat: number) {
  const { c } = f;
  const flow = heat > 0.3 ? c.mid : c.shade;
  const pipe = (x: number, y: number, w: number, h: number, fill: string) => { ctx.fillStyle = c.dark; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); };
  // Risers in the walls, then the pair under the floor.
  pipe(250, 300, 5, 190, flow);
  pipe(330, 420, 5, 70, flow);
  pipe(0, 488, f.w, 12, flow);
  pipe(0, 509, f.w, 12, c.light);
  const n = 12;
  for (let i = 0; i < n + 1; i++) {
    // Heat goes in one way and the cooler water comes back the other.
    const u = f.cycle(6);
    ctx.fillStyle = c.ink;
    ctx.fillRect(((i + u) / n) * f.w - 60, 490, 6 + heat * 26, f.px);
    ctx.fillStyle = c.shade;
    ctx.fillRect(((i + 1 - u) / n) * f.w - 60, 515, 14, f.px);
  }
  for (const x of [250, 330]) { ctx.fillStyle = c.dark; ctx.fillRect(x - 9, 482, 23, 24); ctx.fillStyle = c.ink; ctx.fillRect(x - 6, 485, 17, 18); }
}

function radiator(ctx: C2D, f: Frame, x: number, floor: number, w: number, heat: number, seed: number) {
  const { c } = f;
  const y = floor - SHELF;
  ctx.fillStyle = c.dark;
  ctx.fillRect(x - 3, y - 3, w + 6, SHELF - 3);
  const n = Math.round(w / 10);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = heat > 0.55 ? c.light : heat > 0.24 ? c.mid : c.shade;
    ctx.fillRect(x + i * (w / n), y, w / n - 3, SHELF - 9);
    if (heat > 0.75) { ctx.fillStyle = c.ink; ctx.fillRect(x + i * (w / n), y, w / n - 3, 9); }
  }
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 3, floor - 6, 5, 6);
  ctx.fillRect(x + w - 8, floor - 6, 5, 6);
  // Warm air: wavering threads, more of them when it works harder.
  const threads = Math.round(heat * (w / 13));
  for (let i = 0; i < threads; i++) {
    const u = f.cycle(3, scatter(i, seed));
    const sx = x + ((i + 0.5) / threads) * w;
    for (let k = 0; k < 4; k++) {
      const yy = y - 8 - u * 30 - k * 5;
      if (u > 0.85 || yy < y - 46) continue;
      ctx.fillStyle = u < 0.5 ? c.ink : c.light;
      ctx.fillRect(sx + Math.sin(yy / 6 + i) * 4, yy, f.px, 5);
    }
  }
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const hour = Math.round(f.pos);
  const d = day(hour);
  const heat = heatAt(f.pos);
  ctx.save();
  ctx.translate(0, drop(p));

  // Sparks over the glassworks.
  const top = 254 - 108 * (p.showStrip ? 0.72 : 2.4);
  for (let i = 0; i < 6; i++) {
    const u = f.cycle(3, scatter(i, 90));
    if (u > 0.8) continue;
    ctx.fillStyle = u < 0.4 ? c.light : c.mid;
    ctx.fillRect(612 + (scatter(i, 91) - 0.5) * 14 + u * 12, top - 6 - u * 30, f.px, f.px);
  }

  pipework(ctx, f, heat);
  RADIATORS.forEach(([room, x, w], i) => radiator(ctx, f, x, ROOMS[room].y + ROOMS[room].h, w, heat, 100 + i * 7));

  const adult = { s: 1, top: c.accent, hair: c.dark, phase: 0 };
  const child = { s: 0.8, top: c.light, hair: c.shade, phase: 0.3 };
  const floor = 466;

  if (d.adult) {
    const [pose, x] = d.adult;
    if (pose === 'sleep' || pose === 'read') {
      // In bed: a head on the pillow and a hill of blanket that breathes.
      const sit = pose === 'read' ? 14 : 0;
      const b = Math.round((f.wave(2) + 1) / 2) * f.px;
      ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(x, 322 - sit, 14, 0, 7); ctx.fill();
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(x, 322 - sit, 11, 0, 7); ctx.fill();
      ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(x - 2, 319 - sit, 11, Math.PI * 0.9, Math.PI * 1.9); ctx.fill();
      ctx.fillRect(x + 3, 322 - sit, 6, f.px);
      ctx.beginPath(); ctx.roundRect(x + 6, 318 - b - sit * 0.3, 98, 32 + b, 13); ctx.fill();
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.roundRect(x + 9, 321 - b - sit * 0.3, 92, 27 + b, 11); ctx.fill();
      ctx.fillStyle = c.ink; ctx.fillRect(x + 9, 336, 92, 4);
      if (sit) { ctx.fillStyle = c.dark; ctx.fillRect(x + 18, 294, 26, 22); ctx.fillStyle = c.light; ctx.fillRect(x + 21, 297, 20, 16); ctx.fillStyle = c.dark; ctx.fillRect(x + 30, 297, f.px, 16); }
    } else person(ctx, f, x, pose === 'shower' ? 350 : floor, pose, adult);
    if (pose === 'shower') {
      // Tub rim in front, water, steam.
      ctx.fillStyle = c.dark; ctx.fillRect(58, 318, 94, 5); ctx.fillStyle = c.ink; ctx.fillRect(61, 322, 88, 26); ctx.fillStyle = c.light; ctx.fillRect(61, 340, 88, 8);
      ctx.fillStyle = c.dark; ctx.fillRect(62, 272, 6, 48); ctx.fillRect(62, 270, 34, 6); ctx.fillRect(84, 274, 24, 6);
      for (let i = 0; i < 16; i++) {
        const u = f.cycle(6 + (i % 3), scatter(i, 40));
        ctx.fillStyle = i % 2 ? c.ink : c.light;
        ctx.fillRect(84 + scatter(i, 41) * 26 + (u - 0.2) * 6, 281 + u * 38, f.px, 8);
      }
      for (let i = 0; i < 8; i++) {
        const u = f.cycle(2, scatter(i, 44));
        if (u > 0.85) continue;
        ctx.fillStyle = u < 0.5 ? c.ink : c.light;
        ctx.beginPath(); ctx.arc(128 + scatter(i, 45) * 34 + Math.sin(u * 6 + i) * 5, 316 - u * 42, 2 + Math.sin(u * 3.1) * 5, 0, 7); ctx.fill();
      }
    }
    if (pose === 'cook') {
      // Pot on a ring, lid rattling, steam under the hood.
      ctx.fillStyle = c.accent; ctx.fillRect(98, 421, 26, f.px);
      ctx.fillStyle = c.dark; ctx.fillRect(93, 402, 34, 20); ctx.fillRect(125, 407, 10, 5);
      ctx.fillStyle = c.light; ctx.fillRect(96, 407, 28, 12);
      ctx.fillStyle = c.ink; ctx.fillRect(96, 403 - Math.max(0, Math.round(f.wave(6))) * f.px, 28, f.px);
      for (let i = 0; i < 6; i++) {
        const u = f.cycle(3, scatter(i, 50));
        if (u > 0.85) continue;
        ctx.fillStyle = u < 0.5 ? c.ink : c.light;
        ctx.beginPath(); ctx.arc(104 + scatter(i, 51) * 14 + u * 14, 398 - u * 18, 1.5 + u * 5, 0, 7); ctx.fill();
      }
    }
  }
  if (d.child) {
    const [pose, x] = d.child;
    if (pose === 'sleep') {
      const b = Math.round((f.wave(2, 0.3) + 1) / 2) * f.px;
      ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(499, 328, 11, 0, 7); ctx.fill();
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(499, 328, 8.5, 0, 7); ctx.fill();
      ctx.fillStyle = c.shade; ctx.beginPath(); ctx.arc(498, 326, 9, Math.PI * 0.9, Math.PI * 1.9); ctx.fill();
      ctx.fillStyle = c.dark; ctx.beginPath(); ctx.roundRect(504, 324 - b, 50, 24 + b, 9); ctx.fill();
      ctx.fillStyle = c.light; ctx.beginPath(); ctx.roundRect(507, 327 - b, 44, 19 + b, 7); ctx.fill();
    } else person(ctx, f, x, floor - (pose === 'table' ? 4 : 0), pose, child);
    if (pose === 'table') {
      ctx.fillStyle = c.dark; ctx.fillRect(247, 420, 28, 11); ctx.fillStyle = c.ink; ctx.fillRect(250, 423, 22, 6);
      ctx.fillStyle = c.accent; ctx.fillRect(254, 418, 14, 5);
      ctx.fillStyle = c.dark; ctx.fillRect(232, 429, 82, 3); ctx.fillStyle = c.light; ctx.fillRect(232, 432, 82, 5);
    }
  }
  // Two sleepers, two threads of Z.
  if (d.adult?.[0] === 'sleep') for (const [sx, sy, phase] of [[312, 306, 0], [312, 306, 0.5], [514, 304, 0.25]]) {
    const u = f.cycle(2, phase);
    if (u > 0.85) continue;
    const [zx, zy, s] = [sx + u * 26 + Math.sin(u * 6) * 4, sy - u * 26, u < 0.3 ? 9 : 12];
    ctx.fillStyle = u < 0.6 ? c.ink : c.light;
    ctx.fillRect(zx, zy, s, f.px); ctx.fillRect(zx, zy + s, s, f.px);
    for (let k = 1; k < s / f.px; k++) ctx.fillRect(zx + s - k * f.px, zy + k * f.px, f.px, f.px);
  }

  if (d.cat === 'radiator') cat(ctx, f, 392, 466 - SHELF - 3, true);
  if (d.cat === 'sofa') cat(ctx, f, 516, 440, true);
  if (d.cat === 'bed') cat(ctx, f, 372, 321, true);
  if (d.cat === 'floor') cat(ctx, f, 446, 463, false);
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(used(hour)), 52, 48, 128, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: a valve wheel that turns as you move along the day.
  const mx = slotX(STRIP, HOURS, f.pos);
  const my = STRIP.y + STRIP.h - 24;
  const ring = (r: number, w: number, col: string) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.stroke(); };
  const a = f.pos * 0.55 + f.wave(1) * 0.12;
  ring(19, 14, c.dark);
  for (const [col, w] of [[c.dark, 12], [c.ink, 5.5]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) { const t = a + (k * Math.PI * 2) / 3; ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(t) * 19, my + Math.sin(t) * 19); }
    ctx.stroke();
  }
  ring(19, 7, c.ink);
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(mx, my, 9.5, 0, 7); ctx.fill();
  ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx, my, 6.5, 0, 7); ctx.fill();
}

const clock = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

export default function HeatAtHome(p: Params) {
  const scrub = useScrub(HOURS, p.now);
  const h = scrub.index;
  const status = p[day(h).status];
  const total = used(h);
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Hour of the day', valueText: `${clock(h)}, ${total} ${p.unit} used, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(total), 128) + 24, top: 146, fontFamily: family, fontSize: 34, lineHeight: 1, fontWeight: 600 }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 330, fontFamily: family }}>
          <div style={{ fontSize: p.home.length > 14 ? 28 : 36, lineHeight: 1.1, fontWeight: 600 }}>{p.home}</div>
          <div style={{ fontSize: 25, lineHeight: 1.35 }}>{status}, {clock(h)}</div>
        </div>
      )}
      {p.showStrip && [0, 7, 12, 18].map((n) => (
        <div key={n} style={{ position: 'absolute', left: slotX(STRIP, HOURS, n) - 9, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.72 }}>
          {clock(n)}
        </div>
      ))}
    </PixelWidget>
  );
}
