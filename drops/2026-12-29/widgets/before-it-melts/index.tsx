// Planner widget: today's list is a pop in a glass on the kitchen windowsill. Each
// thing done eats a row; whatever is left melts by midnight. One bar per hour.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Before It Melts Widget',
  description: 'Home-screen planner: today’s three things are an ice pop on the windowsill, beside a sleeping cat. Point at an hour to see rows eaten, the city light up, and only the stick left at midnight.',
  tags: ['productivity', 'to-do', 'daily planner', 'tasks left', 'cat', 'ice pop', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#2B0820',
  shade: '#8C1D55',
  mid: '#FF5470',
  light: '#FFC9A3',
  ink: '#FFF1E4',
  accent: '#FFB627',
  backdrop: '#FFB9A0',
}).extend({
  app: text('App name').default('Stecco'),
  task1: text('Thing 1').default('Call dentist'),
  task2: text('Thing 2').default('Send invoice'),
  task3: text('Thing 3').default('Run 5 km'),
  finished: text('Status: all done').default('All eaten'),
  midnight: text('Status: midnight').default('One more for the jar'),
  unit: text('Unit').default('left'),
  now: num(0, 17, 1, 'Hour now (0 = 7 am)').default(4),
  type: font('Font').default('familjen'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'seven-am': { now: 0, task1: 'Water ferns', task2: 'Ring Mum', task3: 'Bake bread', dark: '#12261C', shade: '#2F6B4A', mid: '#F0704A', light: '#F7DFA6', ink: '#FFFAE8', accent: '#FFC93C', backdrop: '#BFD8A8' },
  'golden-hour': { now: 10, dark: '#2A0B3D', shade: '#7B2CBF', mid: '#FF7A59', light: '#FFD9A0', ink: '#FFF4E2', accent: '#FFE14D', backdrop: '#CDA8EE' },
  'half-past-late': { now: 15, dark: '#0C1B2A', shade: '#1F5673', mid: '#4FA3C7', light: '#D6EEF2', ink: '#F6FCFC', accent: '#FF7A5C', backdrop: '#F3C9B4' },
  'study-day': { app: 'Study pop', task1: 'Read ch. 4', task2: 'Flashcards', task3: 'Essay draft', now: 9, type: 'youngserif', dark: '#2A1408', shade: '#8A3B12', mid: '#EE8A1D', light: '#FFE3A8', ink: '#FFF6E0', accent: '#FF4F6D', backdrop: '#FFD98C' },
  'just-the-sill': { showNumber: false, showStrip: false, now: 4 },
};

const HOURS = 18; // 7 am to midnight
const DONE = [3, 8, 13]; // the hour each row is gone; it is ticked the hour before
const SUNSET = 12;
const SILL = 452;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const POP_X = 312;
type C2D = CanvasRenderingContext2D;
type Pt = [number, number];

const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** Things on the sill grow when they have the whole card. */
const grow = (p: Params) => (p.showStrip ? 1 : 1.25);
const ticked = (i: number) => DONE.filter((d) => i >= d - 1).length;
const rowsLeft = (pos: number) => DONE.reduce((n, d) => n - clamp(pos - d + 1), 3);
const nightAt = (pos: number) => clamp((pos - SUNSET + 2) / 3.5);
const VALUES = Array.from({ length: HOURS }, (_, i) => 0.06 + 0.94 * clamp((rowsLeft(i) / 3) * 0.72 + 0.28 * (1 - i / (HOURS - 1))));

function sun(pos: number, top: number): Pt {
  const u = pos / SUNSET;
  // It rises over the cat and sets over the basil, so it is clear of the pop while the pop is tall.
  return [mix(664, 74, u),mix(SILL - 70, top + 62, Math.sin(clamp(u, 0, 1.1) * Math.PI)) + Math.max(0, u - 0.9) * 420];
}

/** Rooftops with a dome and a bell tower; windows come on after sunset. */
function city(ctx: C2D, f: Frame, o: { seed: number; count: number; min: number; max: number; tone: number; lit: number; k: number }) {
  const w = f.w / o.count;
  for (let i = 0; i < o.count; i++) {
    const x = i * w;
    const h = mix(o.min, o.max, scatter(i, o.seed)) * o.k;
    const y = SILL - h;
    ctx.fillStyle = lum(o.tone);
    ctx.fillRect(x, y, w + 1, h);
    const kind = scatter(i, o.seed + 1);
    if (kind > 0.68) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + w / 2, y - 24 * o.k);
      ctx.lineTo(x + w + 6, y);
      ctx.fill();
    } else if (kind > 0.4) {
      ctx.fillRect(x + w * 0.25, y - 20, 14, 20);
      ctx.fillRect(x + w * 0.6, y - 34, 3, 34);
      ctx.fillRect(x + w * 0.6 - 9, y - 30, 21, 3);
    }
    if (!o.lit) continue;
    for (let r = 0; r < Math.floor((h - 14) / 24); r++)
      for (let c = 0; c < Math.floor((w - 12) / 20); c++) {
        const id = i * 61 + r * 13 + c;
        if (scatter(id, 31) > 0.72) continue;
        const on = scatter(id, 32) < o.lit * 0.8;
        const blink = on && scatter(id, 33) > 0.9 && f.cycle(1, scatter(id, 34)) < 0.35;
        ctx.fillStyle = lum(on && !blink ? 0.92 : 0.02);
        ctx.fillRect(x + 11 + c * 20, y + 13 + r * 24, 9, 12);
      }
  }
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const d = drop(p);
  const k = grow(p);
  const night = nightAt(f.pos);
  const transom = 208 - d;
  ctx.translate(0, d);
  const [sx, sy] = sun(f.pos, transom);
  const span = SILL + d;
  shadeArea(ctx, { x: 0, y: -d, w: f.w, h: span }, (x, y) => {
    const v = (y + d) / span;
    const glow = Math.exp(-(((x - sx) / 200) ** 2 + ((y - sy) / 130) ** 2)) * (1 - night * 0.75);
    const haze = (softNoise(x / 190 + f.wave(1) * 0.1, y / 46, 7) - 0.5) * 0.26 * v;
    return Math.min(mix(0.78, 0.36, night), mix(0.02, mix(0.74, 0.3, night), v ** 1.5) + haze + glow * 0.42 * clamp(v * 2.4 - 0.7));
  });
  if (sy < SILL) {
    ctx.fillStyle = lum(1);
    ctx.beginPath();
    ctx.arc(sx, sy, 38 * k ** 0.5, 0, 7);
    ctx.fill();
  }
  if (night > 0.8) {
    // New moon and a few stars.
    const my = transom + 58;
    ctx.fillStyle = lum(1);
    ctx.beginPath();
    ctx.arc(628, my, 24, 0.35, Math.PI + 0.9);
    ctx.arc(638, my - 9, 23, Math.PI + 0.35, 0.95, true);
    ctx.fill();
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = lum(f.wave(1 + (i % 3), scatter(i, 91)) > -0.3 ? 0.95 : 0.4);
      ctx.fillRect(36 + ((i + scatter(i, 92)) / 13) * 560, transom + 28 + scatter(i, 93) * 74 * k, f.px, f.px);
    }
  }
  // Dome and bell tower on the skyline, then two rows of roofs.
  ctx.fillStyle = lum(mix(0.36, 0.2, night));
  const far = SILL - 118 * k;
  ctx.beginPath();
  ctx.arc(498, far, 40 * k, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(498 - 40 * k, far - 1, 80 * k, 120 * k);
  ctx.fillRect(498 - 7 * k, far - 56 * k, 14 * k, 20 * k);
  ctx.fillRect(158, far - 42 * k, 30 * k, 170 * k);
  ctx.beginPath();
  ctx.moveTo(152, far - 42 * k);
  ctx.lineTo(158 + 15 * k, far - 78 * k);
  ctx.lineTo(164 + 30 * k, far - 42 * k);
  ctx.fill();
  city(ctx, f, { seed: 5, count: 9, min: 84, max: 138, tone: mix(0.34, 0.2, night), lit: 0, k });
  city(ctx, f, { seed: 17, count: 7, min: 62, max: 128, tone: mix(0.1, 0.03, night), lit: Math.max(0.02, night), k });

  // Window frame: a transom over two casements.
  const bar = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = lum(0.02);
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lum(0.34);
    if (w > h) ctx.fillRect(x, y + h - 5, w, 5);
    else ctx.fillRect(x, y, 5, h);
  };
  bar(0, transom, f.w, 17);
  bar(414, transom + 17, 16, SILL - transom - 17);
  ctx.fillStyle = lum(0.02);
  ctx.fillRect(0, -d, 18, span);
  ctx.fillRect(f.w - 18, -d, 18, span);

  // Sill: sunlight lies across it by day.
  shadeArea(ctx, { x: 0, y: SILL, w: f.w, h: PANEL - SILL }, (x, y) => {
    if (y > SILL + 58) return y > SILL + 66 ? 0.12 : 0.02;
    const pool = Math.exp(-(((x - (f.w - sx)) / 230) ** 2));
    return mix(0.62, 0.36, night) + pool * 0.3 * (1 - night) + (softNoise(x / 90, y / 5, 3) - 0.5) * 0.12;
  });
  // Contact shadows under the glass, the pot and the cat.
  ctx.fillStyle = lum(0.12);
  for (const [x, w] of k > 1 ? [[296, 80], [100, 50], [534, 122]] : [[POP_X + 8, 78], [100, 50], [566, 122]]) {
    ctx.beginPath();
    ctx.ellipse(x, SILL + (k > 1 ? 19 : 31), w * k ** 0.6, 9, 0, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

/** Fill a path with the dark outline that lifts it off the dither. */
function solid(ctx: C2D, f: Frame, fill: string, path: () => void, line = 3) {
  ctx.beginPath();
  path();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * line;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

const POP = { w: 116, row: 54, cap: 26, base: -46 };

function pop(ctx: C2D, f: Frame) {
  const { c } = f;
  const left = rowsLeft(f.pos);
  const melt = clamp(f.pos / (HOURS - 1));
  const gone = clamp((f.pos - 14) / 3); // the last nub slides off the stick
  const { w, row, cap, base } = POP;
  const full = row * 3 + cap;
  const r = w / 2;
  const top = base - full;
  // How far down the pop has been eaten.
  const cut = left > 2.98 ? top - 20 : base - left * row - mix(20, -8, gone);

  // Stick, leaning once there is nothing on it.
  ctx.save();
  ctx.translate(0, -6);
  ctx.rotate(gone * 0.24);
  solid(ctx, f, c.light, () => ctx.roundRect(-13, -158, 26, 158, 13));
  ctx.fillStyle = c.mid;
  ctx.fillRect(3, -140, f.px, 96);
  ctx.restore();

  const scallop = (y: number) => {
    // Four scoops, the outer two centred on the sides so no horn is left at the edge.
    const s = w / 6;
    ctx.beginPath();
    ctx.moveTo(-r - s, y);
    for (let i = 0; i < 4; i++) ctx.arc(-r + s * i * 2, y, s, Math.PI, 0, true);
    ctx.lineTo(r + s, 20);
    ctx.lineTo(-r - s, 20);
    ctx.closePath();
  };
  const body = () => {
    ctx.moveTo(-r, base - 14);
    ctx.lineTo(-r, top + r);
    ctx.arc(0, top + r, r, Math.PI, 0);
    ctx.lineTo(r, base - 14);
    ctx.quadraticCurveTo(r, base, r - 14, base);
    ctx.lineTo(-r + 14, base);
    ctx.quadraticCurveTo(-r, base, -r, base - 14);
  };
  if (gone < 0.98) {
    ctx.save();
    scallop(cut - 7);
    ctx.clip();
    solid(ctx, f, c.light, body, 3.4);
    ctx.restore();
    ctx.save();
    scallop(left > 2.98 ? cut : cut + 10);
    ctx.clip();
    ctx.beginPath();
    body();
    ctx.fillStyle = c.mid;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = c.shade;
    ctx.fillRect(r - 13, top + 34, 13, full);
    ctx.fillStyle = c.light;
    ctx.fillRect(-r + 11, top + 42, 7, 22);
    ctx.restore();
    // Rows: ring, line, and the tick that comes just before the bite.
    for (let i = 0; i < 3; i++) {
      const y = base - (2 - i) * row - row / 2 - 4;
      if (y - 16 < cut) continue;
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-24, y, 12, 0, 7);
      ctx.stroke();
      ctx.fillStyle = c.ink;
      ctx.fillRect(0, y - 4, [30, 38, 24][i], 8);
      const t = clamp((f.pos - DONE[i] + 2) * 2);
      if (t > 0.5) {
        for (const [col, lw] of [[c.dark, 13], [c.accent, 7]] as const) {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(-32, y - 2);
          ctx.lineTo(-24, y + 7);
          ctx.lineTo(-7, y - 15);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Glass: melt collects in it, so the pop's day is still in there at midnight.
  const gh = 108;
  const half = (y: number) => mix(54, 72, -y / gh);
  const level = -mix(12, 78, melt ** 0.8);
  const slosh = f.wave(2) * 2;
  ctx.beginPath();
  ctx.moveTo(-half(level) + 5, level + slosh);
  ctx.lineTo(half(level) - 5, level - slosh);
  ctx.lineTo(half(0) - 5, -7);
  ctx.lineTo(-half(0) + 5, -7);
  ctx.closePath();
  ctx.fillStyle = c.shade;
  ctx.fill();
  ctx.fillStyle = c.mid;
  ctx.fillRect(-half(level) + 6, level - 1, half(level) * 2 - 12, 6);
  if (gone < 0.98) {
    // Two drips off the bottom edge, falling into the melt.
    for (const [x, phase] of [[-30, 0], [27, 0.55]]) {
      const u = f.cycle(2, phase);
      const y = mix(base, level, clamp(u * 1.6) ** 2);
      if (u < 0.62 && y < level) {
        ctx.fillStyle = c.mid;
        ctx.fillRect(x - 4, y - 4, 8, 11);
      } else if (u < 0.8) {
        ctx.fillStyle = c.light;
        const s = (u - 0.62) * 90;
        ctx.fillRect(x - s - 5, level - 1, 6, f.px);
        ctx.fillRect(x + s, level - 1, 6, f.px);
      }
    }
  }
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = f.px * 3.2;
  const glass = () => {
    ctx.beginPath();
    ctx.moveTo(-72, -gh);
    ctx.lineTo(-54, 0);
    ctx.lineTo(54, 0);
    ctx.lineTo(72, -gh);
    ctx.stroke();
  };
  glass();
  ctx.strokeStyle = c.ink;
  ctx.lineWidth = f.px * 1.3;
  glass();
  ctx.fillStyle = c.ink;
  ctx.fillRect(-52, -88, f.px * 1.5, 40);
  ctx.fillRect(-49, -40, f.px * 1.5, 10);
}

/** Ginger cat asleep on the sill; it wakes at the end for whatever is on the stick. */
function cat(ctx: C2D, f: Frame) {
  const { c } = f;
  const breath = f.wave(2) * 2.4;
  const up = clamp((f.pos - 15) / 1.5);
  // Tail over the edge of the sill.
  const sway = f.wave(1) * 9 + f.wave(2) * 3;
  for (const [col, lw] of [[c.dark, 24], [c.light, 15]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(84, -14);
    ctx.bezierCurveTo(118, -8, 104, 24, 98 + sway * 0.4, 38);
    ctx.quadraticCurveTo(94 + sway, 54, 80 + sway, 52);
    ctx.stroke();
  }
  ctx.fillStyle = c.mid;
  ctx.fillRect(94 + sway * 0.3, 18, 17, 6);
  ctx.fillRect(91 + sway * 0.5, 32, 17, 6);
  solid(ctx, f, c.light, () => {
    ctx.moveTo(-84, 0);
    ctx.bezierCurveTo(-96, -40, -56, -66 - breath, -8, -78 - breath);
    ctx.bezierCurveTo(48, -92 - breath, 104, -58, 98, -20);
    ctx.quadraticCurveTo(97, 0, 78, 0);
    ctx.closePath();
  });
  // Stripes along the back, and the haunch.
  ctx.fillStyle = c.mid;
  for (const [x, y, h] of [[-6, -76, 26], [18, -80, 30], [42, -78, 28], [64, -68, 24]]) {
    ctx.beginPath();
    ctx.moveTo(x - 6, y - breath);
    ctx.lineTo(x + 7, y - breath + 1);
    ctx.lineTo(x + 3, y + h - breath);
    ctx.fill();
  }
  ctx.strokeStyle = c.shade;
  ctx.lineWidth = f.px * 1.3;
  ctx.beginPath();
  ctx.arc(62, -14, 32, Math.PI * 1.02, Math.PI * 1.62);
  ctx.stroke();
  // Paw, then the head resting on it.
  solid(ctx, f, c.ink, () => ctx.roundRect(-108, -16, 50, 16, 8));
  ctx.save();
  ctx.translate(-70, -34 - up * 38);
  ctx.rotate(mix(-0.12, 0, up));
  const flick = f.cycle(1, 0.3) < 0.08 ? 5 : 0;
  solid(ctx, f, c.light, () => {
    ctx.moveTo(-31, -10);
    ctx.lineTo(-29 - flick, -42);
    ctx.lineTo(-9, -27);
    ctx.lineTo(10, -27);
    ctx.lineTo(29, -42);
    ctx.lineTo(32, -10);
    ctx.bezierCurveTo(40, 22, 20, 28, 0, 28);
    ctx.bezierCurveTo(-20, 28, -40, 22, -31, -10);
    ctx.closePath();
  });
  ctx.fillStyle = c.mid;
  for (const x of [-9, -1, 7]) ctx.fillRect(x - 1, -26, 4, 13);
  ctx.fillStyle = c.ink;
  ctx.beginPath();
  ctx.ellipse(0, 15, 15, 10, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.mid;
  ctx.fillRect(-4, 6, 8, 5);
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = f.px * 1.2;
  for (const x of [-16, 16]) {
    if (up > 0.6) {
      ctx.fillStyle = c.dark;
      ctx.fillRect(x - 5, -8, 10, 12);
      ctx.fillStyle = c.accent;
      ctx.fillRect(x - 5, -8, 4, 5);
    } else {
      ctx.beginPath();
      ctx.arc(x, -3, 7, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function basil(ctx: C2D, f: Frame) {
  const { c } = f;
  const leaves: [number, number, number][] = [[-30, -76, -0.7], [30, -80, 0.7], [-19, -102, -0.35], [22, -106, 0.4], [0, -88, 0], [-38, -58, -1.2], [38, -60, 1.2], [1, -124, 0.05]];
  leaves.forEach(([x, y, a], i) => {
    ctx.save();
    ctx.translate(x + f.wave(1, i * 0.13) * 2.5, y);
    ctx.rotate(a + f.wave(1, i * 0.17) * 0.05);
    solid(ctx, f, c.shade, () => ctx.ellipse(0, 0, 14, 21, 0, 0, 7), 2.4);
    ctx.fillStyle = c.light;
    ctx.fillRect(-1, -12, f.px, 22);
    ctx.restore();
  });
  solid(ctx, f, c.accent, () => {
    ctx.moveTo(-32, -48);
    ctx.lineTo(32, -48);
    ctx.lineTo(24, 0);
    ctx.lineTo(-24, 0);
    ctx.closePath();
  });
  solid(ctx, f, c.accent, () => ctx.rect(-37, -58, 74, 14), 2.4);
  ctx.fillStyle = c.ink;
  ctx.fillRect(-23, -36, 6, 26);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const k = grow(p);
  ctx.save();
  ctx.translate(0, drop(p));
  if (f.pos < SUNSET - 1) {
    // Swifts over the roofs.
    for (let i = 0; i < 4; i++) {
      const u = f.cycle(1, i * 0.06);
      const x = -40 + u * 800;
      const y = 292 - drop(p) * 0.6 + Math.sin(u * 9 + i) * 16 + i * 11;
      const flap = f.wave(9, i * 0.3) > 0 ? -5 : 3;
      ctx.strokeStyle = c.dark;
      ctx.lineWidth = f.px;
      ctx.beginPath();
      ctx.moveTo(x - 10, y + flap);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 10, y + flap);
      ctx.stroke();
    }
  }
  const at = (x: number, y: number, draw: (c: C2D, f: Frame) => void) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    draw(ctx, f);
    ctx.restore();
  };
  at(92, SILL + (k > 1 ? 18 : 26), basil);
  at(k > 1 ? 288 : POP_X, SILL + (k > 1 ? 20 : 32), pop);
  at(k > 1 ? 542 : 574, SILL + (k > 1 ? 20 : 32), cat);
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(3 - ticked(Math.round(f.pos))), 52, 44, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: a small bitten pop, rocking on its stick.
  ctx.save();
  ctx.translate(slotX(STRIP, HOURS, f.pos), STRIP.y + STRIP.h);
  ctx.rotate(f.wave(1) * 0.06);
  solid(ctx, f, c.light, () => ctx.roundRect(-5, -26, 10, 26, 4), 2.6);
  solid(ctx, f, c.accent, () => {
    ctx.moveTo(-18, -22);
    ctx.lineTo(-18, -56);
    ctx.arc(0, -56, 18, Math.PI, -0.95);
    ctx.arc(14, -64, 8, -1.8, 1.5, true);
    ctx.lineTo(18, -52);
    ctx.lineTo(18, -22);
    ctx.closePath();
  }, 2.6);
  ctx.fillStyle = c.ink;
  ctx.fillRect(-11, -54, 5, 20);
  ctx.restore();
}

const clock = (i: number) => (i === 17 ? 'midnight' : i === 5 ? 'noon' : `${((i + 6) % 12) + 1} ${i < 5 ? 'am' : 'pm'}`);

export default function BeforeItMelts(p: Params) {
  const scrub = useScrub(HOURS, p.now);
  const i = scrub.index;
  const done = ticked(i);
  const left = 3 - done;
  const status = i === HOURS - 1 ? p.midnight : left ? `Next: ${[p.task1, p.task2, p.task3][done]}` : p.finished;
  const family = FONTS[p.type];
  const label = { position: 'absolute', top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.76 } as const;
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Hour of the day', valueText: `${clock(i)}, ${left} ${p.unit}, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(left), 138) + 26, top: 150, fontFamily: family, fontSize: 34, lineHeight: 1, fontWeight: 600 }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 370, fontFamily: family }}>
          <div style={{ fontSize: p.app.length > 14 ? 28 : 36, lineHeight: 1.1, fontWeight: 600 }}>{p.app}</div>
          <div style={{ fontSize: 26, lineHeight: 1.35 }}>{status}</div>
        </div>
      )}
      {p.showStrip && [['7 am', 0], ['Noon', 5], ['6 pm', 11]].map(([name, n]) => (
        <div key={name} style={{ ...label, left: slotX(STRIP, HOURS, Number(n)) - 12 }}>
          {name}
        </div>
      ))}
      {p.showStrip && <div style={{ ...label, right: 48 }}>Midnight</div>}
    </PixelWidget>
  );
}
