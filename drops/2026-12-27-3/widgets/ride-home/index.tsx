// Ride home widget: you nap on the train while the assistant works through your
// pile. One bar per two minutes of the trip. Point along it and the city turns to
// coast, the sun goes down behind the papers and the pile runs out at your stop.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'The Ride Home Widget',
  description: 'Home-screen card for an AI assistant: you sleep on the train while a small sun at your laptop clears the pile. Scrub the ride to see the papers, the daylight and the city run out.',
  tags: ['ai assistant', 'tasks', 'progress', 'train', 'commute', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#2B0A2C',
  shade: '#7B2480',
  mid: '#FF5C70',
  light: '#FFCDA8',
  ink: '#FFF3E6',
  accent: '#FFB627',
  backdrop: '#FFC3AE',
}).extend({
  product: text('Assistant name').default('Gloam'),
  working: text('Status: working').default('You nap, I type'),
  nearly: text('Status: nearly there').default('Last few now'),
  done: text('Status: finished').default('All done. Your stop.'),
  unit: text('Unit').default('tasks left'),
  unitOne: text('Unit for one').default('task left'),
  from: text('Stop: start').default('Central'),
  via: text('Stop: middle').default('Elmsted'),
  to: text('Stop: end').default('Saltmere'),
  tasks: num(4, 18, 1, 'Tasks at the start').default(16),
  now: num(0, 23, 1, 'Point on the ride').default(8),
  type: font('Font').default('syne'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'last-light': { now: 17, dark: '#1B0B33', shade: '#4C2A8C', mid: '#E0569B', light: '#FFC9B0', ink: '#FFF0E8', accent: '#FFC53D', backdrop: '#C9B3EC' },
  'your-stop': { now: 23, dark: '#0B2230', shade: '#1F5F74', mid: '#5FB3A8', light: '#F6E3B4', ink: '#FFF9E8', accent: '#FF7A4D', backdrop: '#BFE0D4' },
  'invoice-run': {
    product: 'Tallyho', working: 'Matching receipts', nearly: 'Two to check', done: 'Books are closed', unit: 'invoices', unitOne: 'invoice', from: 'Harbour', via: 'Mill Lane', to: 'Oakfield',
    tasks: 18, now: 4, type: 'bricolage', dark: '#1D2414', shade: '#4F6B2C', mid: '#A9BF4E', light: '#FBF0B9', ink: '#FFFCEB', accent: '#FF5A36', backdrop: '#E9E3B0',
  },
  'just-the-carriage': { showNumber: false, showStrip: false, now: 12 },
};

const SLOTS = 24;
const ARRIVE = 22; // the train stands at your stop from here on
const PANEL = 536;
const FLOOR = 518;
const TABLE = 424;
const HORIZON = 352;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const TILE = 720;
const PILE_X = 336;
type C2D = CanvasRenderingContext2D;
type Pt = [number, number];

const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
const left = (pos: number, p: Params) => Math.round(p.tasks * clamp(1 - pos / ARRIVE));
/** The window grows upwards when the strip is off, to use the freed height. */
const win = (p: Params) => {
  const y = p.showStrip ? 226 : 96;
  return { x: 104, y, w: 512, h: 398 - y };
};
/** Ground covered: position on the ride plus whole tiles per loop while moving. */
const travel = (f: Frame, tiles: number, period = TILE) => f.pos * 90 * tiles + (f.pos < ARRIVE - 0.5 ? f.u * period * tiles : 0);
const wrap = (x: number, n: number) => ((x % n) + n) % n;

function path(ctx: C2D, ps: Pt[]) {
  ctx.beginPath();
  ps.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

/** Everything past the glass. */
function outside(ctx: C2D, f: Frame, p: Params) {
  const w = win(p);
  const night = clamp((f.pos - 9) / 11);
  const city = clamp(1 - (f.pos - 5) / 4);
  const sea = clamp((f.pos - 12) / 4);
  const town = clamp((f.pos - 4) / 3) * (1 - sea);
  const stop = clamp(f.pos - ARRIVE + 1);
  const sunX = PILE_X + 4;
  const sunY = mix(p.showStrip ? 276 : 218, HORIZON + 58, clamp(f.pos / 19) ** 1.2);

  // Sky in slabs that lean towards the sun, darkening from the top.
  shadeArea(ctx, w, (x, y) => {
    const v = clamp((y - w.y) / (HORIZON - w.y));
    const slab = softNoise(x / 260 + f.wave(1) * 0.05, y / 26, 9);
    const day = mix(0.5, 0.82, v) + (slab - 0.5) * 0.34;
    const dusk = mix(0.04, 0.5, v ** 2) + (slab - 0.5) * 0.2;
    return mix(day, dusk, night);
  });
  if (night > 0.5)
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = lum(f.wave(1 + (i % 3), scatter(i, 5)) > -0.3 ? 0.9 : 0.4);
      if (scatter(i, 6) < night * 1.2 - 0.3) ctx.fillRect(w.x + scatter(i, 7) * w.w, w.y + scatter(i, 8) * (HORIZON - w.y - 40), f.px, f.px);
    }
  ctx.fillStyle = lum(1);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, 7);
  ctx.fill();

  // Ground, or water once the line reaches the coast.
  shadeArea(ctx, { x: w.x, y: HORIZON, w: w.w, h: w.y + w.h - HORIZON }, (x, y) => {
    const n = softNoise((x + travel(f, 2)) / 60, y / 5, 21);
    const water = mix(0.44, 0.3, night) + (n - 0.5) * 0.5;
    return mix(0.16, water, sea);
  });
  if (sea > 0) {
    // The reflection: bars, each a line of finished work.
    ctx.fillStyle = lum(1);
    for (let i = 0; i < 5; i++) {
      const bw = (92 - i * 13 + f.wave(2 + (i % 2), i * 0.23) * 12) * sea * (1 - stop * 0.6);
      ctx.fillRect(sunX - bw / 2, HORIZON + 5 + i * 9, bw, 4);
    }
  }

  if (night > 0.3 && sea > 0) {
    // Night on the coast: moon up, its glitter on the water, a lit boat going the other way.
    const mx = 500;
    const my = mix(330, w.y + 48, clamp((night - 0.3) / 0.6));
    ctx.fillStyle = lum(1);
    ctx.beginPath();
    ctx.arc(mx, my, 21, 0, 7);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const bw = (54 - i * 5 + f.wave(3 + (i % 2), i * 0.31) * 16) * sea * (1 - stop);
      ctx.fillRect(mx - bw / 2 + (i % 2 ? 8 : -6), HORIZON + 4 + i * 7, bw, 3);
    }
    const bx = 262 - f.wave(1) * 10;
    ctx.fillStyle = lum(0.02);
    path(ctx, [[bx - 34, HORIZON - 6], [bx + 34, HORIZON - 6], [bx + 24, HORIZON + 8], [bx - 26, HORIZON + 8]]);
    ctx.fill();
    ctx.fillRect(bx - 16, HORIZON - 20, 30, 15);
    ctx.fillRect(bx - 2, HORIZON - 40, 4, 22);
    ctx.fillStyle = lum(1);
    for (const dx of [-11, 0]) ctx.fillRect(bx + dx, HORIZON - 16, 7, 7);
    ctx.fillRect(bx - 3, HORIZON - 44, 6, 6);
  }

  // City blocks, far and near. They sink into the ground as you leave.
  for (const [period, count, tiles, max, tone, seed] of [[360, 6, 1, 96, 0.36, 3], [720, 9, 1, 138, 0.1, 17]] as const) {
    const go = wrap(travel(f, tiles, period), period);
    const bw = period / count;
    for (let k = 0; k < (TILE / period + 1) * count + 1; k++) {
      const i = k % count;
      const x = k * bw - go + 60;
      const h = mix(0.45, 1, scatter(i, seed)) * max * city;
      if (h < 3) continue;
      ctx.fillStyle = lum(tone);
      ctx.fillRect(x, HORIZON + 8 - h, bw - (tone < 0.2 ? 12 : -1), h + 30);
      if (tone > 0.2) continue;
      for (let r = 0; r * 17 + 14 < h; r++)
        for (let c = 0; c < 4; c++) {
          if (scatter(i * 40 + r * 5 + c, 33) > 0.52) continue;
          ctx.fillStyle = lum(scatter(i * 40 + r * 5 + c, 34) > 0.4 ? 0.95 : 0.6);
          ctx.fillRect(x + 9 + c * 15, HORIZON + 16 - h + r * 17, 7, 9);
        }
    }
  }
  // Suburbs: gabled houses and round trees.
  if (town > 0.02) {
    const go = wrap(travel(f, 1), TILE);
    for (let k = 0; k < 18; k++) {
      const i = k % 9;
      const x = k * 80 - go + 60;
      const y = HORIZON + 14;
      if (i % 3 === 2) {
        ctx.fillStyle = lum(0.2);
        ctx.beginPath();
        ctx.arc(x + 32, y - 30 * town, 24 * town, 0, 7);
        ctx.fill();
        ctx.fillRect(x + 29, y - 12 * town, 6, 14);
        continue;
      }
      const h = (30 + scatter(i, 41) * 14) * town;
      ctx.fillStyle = lum(0.08);
      ctx.fillRect(x + 6, y - h, 60, h + 6);
      ctx.fillStyle = lum(0.36);
      path(ctx, [[x, y - h], [x + 36, y - h - 30 * town], [x + 72, y - h]]);
      ctx.fill();
      ctx.fillStyle = lum(0.98);
      ctx.fillRect(x + 16, y - h * 0.72, 12, 13 * town);
      if (scatter(i, 42) > 0.4) ctx.fillRect(x + 42, y - h * 0.72, 12, 13 * town);
    }
  }
  // Line-side poles and wire.
  if (stop < 1) {
    const go = wrap(travel(f, 2), 360);
    ctx.fillStyle = lum(0.02);
    ctx.strokeStyle = lum(0.02);
    ctx.lineWidth = f.px;
    for (let k = -1; k < 3; k++) {
      const x = k * 360 - go + 180;
      ctx.fillRect(x, w.y, 8, 190 + drop(p));
      ctx.fillRect(x - 18, w.y + 16, 44, 5);
      ctx.beginPath();
      ctx.moveTo(x + 4, w.y + 20);
      ctx.quadraticCurveTo(x + 184, w.y + 52, x + 364, w.y + 20);
      ctx.stroke();
    }
  }
  // Your stop slides in: platform, lamp and name board.
  if (stop > 0) {
    const x = mix(560, 0, stop);
    ctx.fillStyle = lum(0.5);
    ctx.fillRect(w.x + x, HORIZON + 18, w.w, 60);
    ctx.fillStyle = lum(1);
    ctx.fillRect(w.x + x, HORIZON + 18, w.w, 5);
    ctx.fillStyle = lum(0.02);
    ctx.fillRect(x + 262, HORIZON - 62, 6, 82);
    ctx.fillRect(x + 434, HORIZON - 62, 6, 82);
    ctx.fillRect(x + 246, HORIZON - 84, 210, 46);
    ctx.fillStyle = lum(1);
    ctx.fillRect(x + 252, HORIZON - 78, 198, 34);
    // Lines for letters: the name itself is on the strip below.
    ctx.fillStyle = lum(0.02);
    ctx.beginPath();
    ctx.arc(x + 280, HORIZON - 61, 9, 0, 7);
    ctx.fill();
    ctx.fillRect(x + 300, HORIZON - 69, 126, 6);
    ctx.fillRect(x + 300, HORIZON - 57, 84, 6);
  }
}

const mirror = (ps: Pt[]): Pt[] => ps.map(([x, y]) => [720 - x, y]);

function paintScene(ctx: C2D, f: Frame, p: Params) {
  ctx.translate(0, drop(p));
  const top = -drop(p);
  const w = win(p);
  const lamps = clamp((f.pos - 8) / 6);
  outside(ctx, f, p);

  // Carriage wall with the window cut out of it.
  const wall = () => {
    ctx.beginPath();
    ctx.rect(0, top, f.w, PANEL - top);
    ctx.roundRect(w.x, w.y, w.w, w.h, 30);
    ctx.fill('evenodd');
  };
  ctx.fillStyle = lum(0); // solid, so the number and title sit on something quiet
  wall();
  for (const x of [52, 668]) {
    const g = ctx.createRadialGradient(x, 244, 4, x, 244, 210);
    g.addColorStop(0, lum(0.8, lamps));
    g.addColorStop(0.35, lum(0.42, lamps * 0.8));
    g.addColorStop(1, lum(0, 0));
    ctx.fillStyle = g;
    wall();
  }
  // Panelling under the window, and rivets along the top rail.
  ctx.fillStyle = lum(0.2);
  ctx.fillRect(0, 432, f.w, 4);
  for (let x = 30; x < f.w; x += 66) ctx.fillRect(x, 444, 4, FLOOR - 452);
  ctx.strokeStyle = lum(1 / 3);
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.roundRect(w.x, w.y, w.w, w.h, 30);
  ctx.stroke();
  ctx.fillStyle = lum(2 / 3);
  ctx.fillRect(w.x - 14, w.y + w.h, w.w + 28, 8);

  if (!p.showStrip) {
    // Luggage rack: only when there is room above the window.
    const y = w.y - 30;
    ctx.fillStyle = lum(1 / 3);
    ctx.beginPath();
    ctx.roundRect(392, y - 66, 128, 66, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(170, y - 48, 96, 48, 20);
    ctx.fill();
    ctx.fillStyle = lum(0.62);
    ctx.fillRect(412, y - 66, 9, 66);
    ctx.fillRect(490, y - 66, 9, 66);
    ctx.fillRect(170, y - 28, 96, 5);
    ctx.beginPath();
    ctx.roundRect(548, y - 30, 82, 30, 4);
    ctx.fill();
    ctx.strokeStyle = lum(0.62);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(436, y - 80, 40, 18, 6);
    ctx.stroke();
    ctx.fillStyle = lum(2 / 3);
    ctx.fillRect(110, y, 540, 7);
    for (const x of [150, 360, 604]) ctx.fillRect(x, y, 6, 20);
  }

  // Wall lamps.
  for (const x of [52, 668]) {
    ctx.fillStyle = lum(mix(0.36, 1, lamps));
    path(ctx, [[x - 13, 232], [x + 13, 232], [x + 21, 256], [x - 21, 256]]);
    ctx.fill();
    ctx.fillStyle = lum(1 / 3);
    ctx.fillRect(x - 3, 222, 6, 10);
  }

  // Facing seats.
  for (const side of [(ps: Pt[]) => ps, mirror]) {
    for (const [tone, ps] of [
      [0, [[20, 278], [84, 270], [112, 440], [226, 440], [226, 490], [206, 490], [206, FLOOR], [66, FLOOR], [66, 490], [40, 490]]],
      [1 / 3, [[27, 285], [78, 277], [105, 447], [105, 483], [46, 483]]],
      [0.46, [[70, 448], [219, 448], [219, 482], [58, 482]]],
      [0.85, [[27, 285], [78, 277], [86, 324], [33, 332]]],
    ] as [number, Pt[]][]) {
      ctx.fillStyle = lum(tone);
      path(ctx, side(ps));
      ctx.fill();
    }
  }
  // Table on one leg.
  ctx.fillStyle = lum(1 / 3);
  ctx.fillRect(384, TABLE + 8, 14, FLOOR - TABLE - 8);
  ctx.fillRect(362, FLOOR - 7, 58, 7);
  // Light from the laptop on the table and seat.
  ctx.fillStyle = lum(0);
  ctx.fillRect(256, TABLE - 3, 272, 15);
  ctx.fillStyle = lum(1);
  ctx.fillRect(260, TABLE, 264, 7);

  // Floor, with the window's light sliding over it.
  shadeArea(ctx, { x: 0, y: FLOOR, w: f.w, h: PANEL - FLOOR }, (x, y) => (y < FLOOR + 4 ? 0.5 : 0.12 + 0.3 * Math.exp(-(((x - 390) / 190) ** 2))));
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const shape = (fill: string, ps: Pt[]) => {
    path(ctx, ps);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px * 2.6;
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const ball = (fill: string, x: number, y: number, r: number) => {
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(x, y, r + f.px * 1.3, 0, 7);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(0, drop(p));
  const n = left(f.pos, p);
  const awake = f.pos > ARRIVE - 0.5;
  const breath = awake ? 0 : f.wave(2) * 2.4;

  // ── The pile: one sheet per open task ──
  const step = Math.max(f.px * 2, 7);
  for (let i = 0; i < n; i++) {
    const x = PILE_X - 43 + (scatter(i, 90) - 0.5) * 16;
    const y = TABLE - 3 - (i + 1) * step;
    ctx.fillStyle = c.dark;
    ctx.fillRect(x - f.px, y - f.px, 86 + f.px * 2, step + f.px);
    ctx.fillStyle = i % 4 === 2 ? c.light : c.ink;
    ctx.fillRect(x, y, 86, step - f.px);
  }
  const pileTop = TABLE - 3 - n * step;

  // ── You, asleep against the seat ──
  shape(c.shade, [[108, 418], [214, 414], [230, 428], [232, 506], [206, 506], [202, 450], [108, 452]]);
  shape(c.dark, [[204, 502], [234, 502], [250, 512], [250, FLOOR], [204, FLOOR]]);
  shape(c.light, [[96, 342 - breath], [122, 328 - breath], [150, 336 - breath], [166, 392], [164, 442], [104, 444]]);
  // Scarf.
  shape(c.mid, [[104, 330 - breath], [148, 326 - breath], [152, 344 - breath], [106, 350 - breath]]);
  if (awake) {
    // Arms up: a proper stretch.
    const s = f.wave(1) * 4;
    shape(c.light, [[108, 352], [128, 346], [112, 300], [92, 262 + s], [78, 268 + s], [92, 310]]);
    ball(c.ink, 84, 258 + s, 9);
    shape(c.light, [[140, 344], [156, 352], [190, 306], [206, 270 - s], [192, 264 - s], [174, 298]]);
    ball(c.ink, 201, 258 - s, 9);
  } else {
    shape(c.light, [[116, 352 - breath], [136, 350 - breath], [158, 398], [194, 404], [194, 420], [146, 418]]);
    ball(c.ink, 198, 412, 9);
  }
  ctx.save();
  ctx.translate(132, 324 - breath);
  ctx.rotate(awake ? -0.04 : 0.34 + breath * 0.012);
  // Head: face to the right, hair swept back into a bun.
  ball(c.dark, -26, -38, 12);
  ball(c.ink, 2, -28, 25);
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(-1, -31, 28, Math.PI * 0.72, Math.PI * 1.86);
  ctx.quadraticCurveTo(12, -34, 2, -34);
  ctx.quadraticCurveTo(-2, -20, -8, -14);
  ctx.closePath();
  ctx.fill();
  if (awake) {
    ctx.fillRect(12, -30, f.px * 1.6, f.wave(1, 0.3) > 0.97 ? f.px : 9);
    ctx.fillStyle = c.mid;
    ctx.fillRect(12, -14, 10, f.px * 1.4);
  } else {
    ctx.fillRect(9, -24, 13, f.px * 1.2);
    ctx.fillStyle = c.mid;
    ctx.fillRect(14, -13, 6, f.px * 1.2);
  }
  ctx.restore();
  if (!awake)
    // Zs drift up in front of the glass.
    for (let i = 0; i < 3; i++) {
      const u = f.cycle(1, i / 3);
      if (u > 0.86) continue;
      const s = 9 + u * 11;
      const x = 182 + u * 46 + Math.sin(u * 8 + i) * 5;
      const y = 292 - u * (p.showStrip ? 48 : 120);
      for (const [col, lw] of [[c.dark, f.px * 3.2], [c.ink, f.px * 1.35]] as const) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + s, y);
        ctx.lineTo(x, y + s);
        ctx.lineTo(x + s, y + s);
        ctx.stroke();
      }
    }

  // ── The assistant: a small sun on the seat opposite ──
  const hop = awake ? Math.abs(f.wave(2)) * 12 : (f.wave(6) + 1) * 1.4;
  const ox = 588;
  const oy = 393 - hop;
  ball(c.accent, ox, oy, 49);
  ctx.fillStyle = c.ink;
  ctx.beginPath();
  ctx.arc(ox + 22, oy - 26, 6, 0, 7);
  ctx.fill();
  const blink = f.cycle(1, 0.35) < 0.035 || f.cycle(1, 0.8) < 0.035;
  ctx.fillStyle = c.dark;
  // On whole cells, so both eyes come out the same width.
  const cell = (v: number) => Math.round(v / f.px) * f.px;
  const dy = drop(p);
  const rect = (x: number, y: number, rw: number, h: number) => ctx.fillRect(cell(x), cell(y + dy) - dy, Math.max(f.px, cell(rw)), Math.max(f.px, cell(h)));
  for (const dx of [-32, -10]) rect(ox + dx, blink ? oy - 2 : oy - 14, 9, blink ? 0 : 22);
  rect(ox - 26, oy + 16, 14, 0);

  // Laptop, in profile: lid towards you, keys towards it.
  shape(c.light, [[444, TABLE - 8], [422, 358], [431, 354], [455, TABLE - 8]]);
  shape(c.light, [[444, TABLE - 11], [526, TABLE - 11], [526, TABLE - 3], [444, TABLE - 3]]);
  if (!awake) {
    ctx.fillStyle = c.ink;
    ctx.fillRect(438, 368, f.px, 36);
    // Two busy hands, and keystrokes jumping off the keys.
    for (const k of [0, 1]) ball(c.accent, 492 + k * 26, TABLE - 21 - Math.max(0, f.wave(12, k * 0.5)) * 8, 7);
    for (let i = 0; i < 6; i++) {
      const u = f.cycle(4, scatter(i, 61));
      if (u > 0.7) continue;
      ctx.fillStyle = i % 2 ? c.ink : c.accent;
      ctx.fillRect(464 + scatter(i, 62) * 56, TABLE - 36 - u * 52, f.px * 1.4, f.px * 1.4);
    }
  }
  // A sheet leaves the pile, crosses over and is gone.
  if (n > 0 && !awake)
    for (const phase of [0, 0.5]) {
      const u = f.cycle(2, phase);
      if (u > 0.82) continue;
      const v = u / 0.82;
      const x = mix(PILE_X, 474, v);
      const y = mix(pileTop - 8, TABLE - 34, v * v) - Math.sin(Math.PI * v) * 44;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.1 + Math.sin(v * 6) * 0.35);
      const s = mix(1, 0.6, v);
      shape(c.ink, [[-24 * s, -8 * s], [20 * s, -12 * s], [25 * s, 8 * s], [-19 * s, 12 * s]]);
      ctx.fillStyle = c.mid;
      ctx.fillRect(-13 * s, -3 * s, 24 * s, f.px);
      ctx.restore();
    }
  if (awake) {
    // Nothing left on the table but a tick.
    const y = TABLE - 62 - Math.abs(f.wave(1)) * 6;
    ball(c.accent, PILE_X, y + 20, 25);
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px * 2.2;
    ctx.beginPath();
    ctx.moveTo(PILE_X - 11, y + 20);
    ctx.lineTo(PILE_X - 3, y + 29);
    ctx.lineTo(PILE_X + 12, y + 12);
    ctx.stroke();
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(n), 52, 48, 132, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: Array.from({ length: SLOTS }, (_, i) => 0.06 + 0.94 * clamp(1 - i / ARRIVE)), area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: the sun, rays turning.
  const mx = slotX(STRIP, SLOTS, f.pos);
  const my = STRIP.y + STRIP.h - 27;
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(mx, my, 15, 0, 7);
  ctx.fill();
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = f.px * 1.5;
  for (let i = 0; i < 8; i++) {
    const a = ((i + f.cycle(2)) / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(mx + Math.cos(a) * 20, my + Math.sin(a) * 20);
    ctx.lineTo(mx + Math.cos(a) * 27, my + Math.sin(a) * 27);
    ctx.stroke();
  }
}

export default function RideHome(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const n = left(scrub.index, p);
  const status = scrub.index >= ARRIVE ? p.done : n <= 4 ? p.nearly : p.working;
  const unit = n === 1 ? p.unitOne : p.unit;
  const family = FONTS[p.type];
  const wide = p.type === 'syne';
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Point on the ride home', valueText: `${n} ${unit},${status}` }}
    >
      {p.showNumber && (
        <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(n), 132) + 26, top: 150, fontFamily: family, fontSize: 32, lineHeight: 1, fontWeight: 700, whiteSpace: 'nowrap' }}>{unit}</div>
      )}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 44, width: 360, fontFamily: family }}>
          <div style={{ fontSize: p.product.length > 10 ? 30 : 40, lineHeight: 1.1, fontWeight: 800 }}>{p.product}</div>
          <div style={{ fontSize: wide ? 23 : 26, lineHeight: 1.4, fontWeight: 500 }}>{status}</div>
        </div>
      )}
      {p.showStrip && (
        <div style={{ position: 'absolute', left: STRIP.x, width: STRIP.w, top: STRIP.y + STRIP.h + 13, display: 'flex', justifyContent: 'space-between', fontFamily: family, fontSize: 22, lineHeight: 1, fontWeight: 500, opacity: 0.8 }}>
          <span>{p.from}</span>
          <span>{p.via}</span>
          <span>{p.to}</span>
        </div>
      )}
    </PixelWidget>
  );
}
