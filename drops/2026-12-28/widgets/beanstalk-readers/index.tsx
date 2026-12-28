// Subscriber widget: a newsletter's last 24 issues as a bean climbing the writer's
// cottage. Point at an issue to see how far the list, and the plant, had got by then.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, lumGradient, mix, pixelBars, pixelText, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Beanstalk Reader Count',
  description: 'Home-screen subscriber count for a newsletter: a bean climbs the writer’s cottage as the list grows. Point at any of the last 24 issues to see the count and the plant as they were.',
  tags: ['newsletter', 'subscribers', 'growth', 'creator', 'dashboard', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#132016',
  shade: '#35572F',
  mid: '#86AC4B',
  light: '#F0E6B4',
  ink: '#FFFBEA',
  accent: '#FF6A45',
  backdrop: '#C9D6A8',
}).extend({
  title: text('Newsletter').default('Runner Bean'),
  readers: num(100, 200000, 1, 'Readers now').default(24816),
  issue: num(24, 999, 1, 'Latest issue').default(83),
  now: num(0, 23, 1, 'Issue shown (0 = oldest)').default(23),
  gainWord: text('After the weekly gain').default('new readers'),
  type: font('Font').default('dmserif'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  seedling: { title: 'Soft Launch', readers: 1240, issue: 24, now: 5, type: 'bricolage', dark: '#1B1236', shade: '#4B3796', mid: '#A78BF0', light: '#FFDDEB', ink: '#FFF6FB', accent: '#FFC93C', backdrop: '#D8CCF2' },
  'harvest-moon': { title: 'Second Rise', readers: 8240, issue: 61, type: 'gloock', dark: '#2A120B', shade: '#7E3A1E', mid: '#DD8B3F', light: '#FFE7B0', ink: '#FFF6E2', accent: '#FF4F5E', backdrop: '#EFC28E' },
  frost: { title: 'Cold Frame', readers: 52300, issue: 210, now: 15, type: 'bricolage', dark: '#0D2230', shade: '#2B607D', mid: '#8CBBCD', light: '#F2F7EE', ink: '#FFFFFF', accent: '#FF7A4D', backdrop: '#C9DBE3' },
  'just-the-cottage': { showNumber: false, showStrip: false },
};

const ISSUES = 24;
const GROUND = 468;
const PANEL = 540;
const STRIP = { x: 48, y: 608, w: 624, h: 70 };
type C2D = CanvasRenderingContext2D;

// New readers per issue, as a share of the best week; two shout-outs stand out.
const GAIN = [0.2, 0.17, 0.24, 0.22, 0.3, 0.27, 0.62, 0.41, 0.33, 0.36, 0.32, 0.42, 0.45, 0.4, 0.52, 0.86, 0.6, 0.5, 0.55, 0.62, 0.58, 0.72, 0.8, 1];
const SUM = GAIN.reduce((a, b) => a + b, 0);
/** Share of today's list that joined over these 24 issues. */
const RECENT = 0.46;
const gainAt = (p: Params, i: number) => Math.round((GAIN[i] / SUM) * RECENT * p.readers);
const readersAt = (p: Params, pos: number) => {
  let n = p.readers;
  for (let i = ISSUES - 1; i > pos; i--) n -= gainAt(p, i) * Math.min(1, i - pos);
  return Math.round(n);
};
const group = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

/** With the strip off, the garden drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);

// ---- the plant: up a cane, over the eave, along the thatch, round the chimney ----
const ROUTE: [number, number][] = [[374, 470], [366, 436], [382, 404], [366, 370], [382, 338], [370, 308], [398, 284], [432, 268], [462, 240], [496, 224], [528, 194], [562, 186], [598, 210], [628, 222], [660, 252], [700, 268]];
const STEM: { x: number; y: number }[] = [];
for (let i = 0; i < ROUTE.length - 1; i++) {
  const at = (k: number) => ROUTE[Math.max(0, Math.min(ROUTE.length - 1, k))];
  for (let k = 0; k < 12; k++) {
    const t = k / 12;
    const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
    STEM.push({ x: f(at(i - 1)[0], at(i)[0], at(i + 1)[0], at(i + 2)[0]), y: f(at(i - 1)[1], at(i)[1], at(i + 1)[1], at(i + 2)[1]) });
  }
}
const height = (pos: number) => 0.1 + 0.9 * (pos / (ISSUES - 1)) ** 0.9;

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const D = drop(p);
  ctx.translate(0, D);
  // Dusk: dark overhead, bright along the horizon, with long thin cloud.
  const drift = f.wave(1) * 0.1;
  shadeArea(ctx, { x: 0, y: -D, w: f.w, h: GROUND + D }, (x, y) => {
    const v = (y + D) / (GROUND + D);
    const n = softNoise(x / 210 + drift, y / 34, 9);
    return mix(0.03, 0.72, v ** 2.1) + (n - 0.5) * 0.3 * v;
  });
  // Moon behind the chimney smoke.
  ctx.fillStyle = lum(1);
  ctx.save();
  // With the strip off there is more sky, so the moon rises and swells into it.
  ctx.translate(p.showStrip ? 640 : 590, p.showStrip ? 92 : -36);
  ctx.scale(p.showStrip ? 1 : 1.7, p.showStrip ? 1 : 1.7);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.arc(0, 0, 30, -Math.PI / 2, Math.PI / 2);
  ctx.quadraticCurveTo(30, 0, 0, -30);
  ctx.fill();
  ctx.restore();

  // Two folds of hill, with a hedge line and a far-off village.
  const hill = (base: number, amp: number, len: number, ph: number, tone: number) => {
    ctx.fillStyle = lum(tone);
    ctx.beginPath();
    ctx.moveTo(0, GROUND + 4);
    for (let x = 0; x <= f.w; x += 8) ctx.lineTo(x, base + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.4) + ph * 2) * amp * 0.25);
    ctx.lineTo(f.w, GROUND + 4);
    ctx.fill();
  };
  hill(378, 20, 120, 0.6, 0.38);
  for (let i = 0; i < 7; i++) {
    const x = 62 + i * 22 + scatter(i, 3) * 8;
    ctx.fillStyle = lum(0.2);
    ctx.fillRect(x, 368 - scatter(i, 4) * 12, 16, 30);
    ctx.fillStyle = lum(f.cycle(1, scatter(i, 5)) > 0.2 ? 0.95 : 0.35);
    ctx.fillRect(x + 6, 378 - scatter(i, 4) * 8, 5, 6);
  }
  hill(416, 13, 88, 2.4, 0.19);
  ctx.fillStyle = lum(0.1);
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(8 + i * 25, 446 - scatter(i, 6) * 10, 17 + scatter(i, 7) * 9, 0, 7);
    ctx.fill();
  }

  // Chimney smoke drifts off to the right, clear of the count.
  for (let i = 0; i < 12; i++) {
    const u = f.cycle(1, i / 12);
    ctx.fillStyle = lum(mix(0.66, 0.2, u));
    ctx.beginPath();
    ctx.arc(642 + u * 74 + Math.sin(u * 9 + i) * 5, 158 - u * 44, 5 + u * 13, 0, 7);
    if (u < 0.92) ctx.fill();
  }

  // Cottage: stone wall, thatch, chimney.
  ctx.fillStyle = lum(0);
  ctx.fillRect(620, 166, 42, 80);
  ctx.fillStyle = lum(0.62);
  ctx.fillRect(624, 170, 34, 76);
  ctx.fillStyle = lum(0.34);
  for (let r = 0; r < 6; r++) ctx.fillRect(r % 2 ? 624 : 640, 178 + r * 11, 16, 5);
  ctx.fillStyle = lum(0);
  ctx.fillRect(616, 160, 50, 11);
  ctx.fillStyle = lum(0.44);
  ctx.beginPath();
  ctx.moveTo(400, GROUND);
  ctx.lineTo(400, 296);
  ctx.lineTo(552, 200);
  ctx.lineTo(720, 304);
  ctx.lineTo(720, GROUND);
  ctx.fill();
  for (let r = 0; r < 15; r++)
    for (let c = 0; c < 13; c++) {
      if (scatter(r * 17 + c, 41) < 0.6) continue;
      ctx.fillStyle = lum(scatter(r * 17 + c, 42) > 0.5 ? 0.24 : 0.6);
      ctx.fillRect(404 + c * 26 + (r % 2) * 12, 300 + r * 11.4, 17, 4);
    }
  ctx.strokeStyle = lum(0.14);
  ctx.lineWidth = 38;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(376, 312);
  ctx.lineTo(552, 202);
  ctx.lineTo(740, 318);
  ctx.stroke();
  // Straw catching the last light.
  for (let i = 0; i < 46; i++) {
    const u = i / 45;
    const left = u < 0.5;
    const k = left ? u * 2 : u * 2 - 1;
    const x = left ? mix(374, 548, k) : mix(556, 726, k);
    const y = left ? mix(310, 202, k) : mix(204, 310, k);
    ctx.fillStyle = lum(scatter(i, 44) > 0.45 ? 0.4 : 0.62);
    ctx.fillRect(x - 2, y - 14 + scatter(i, 45) * 9, 3, 10 + scatter(i, 46) * 12);
  }

  // The lit window: this is where the issue gets written.
  const lamp = 0.94 + 0.06 * f.wave(5);
  const W = { x: 436, y: 318, w: 138, h: 96 };
  ctx.fillStyle = lum(0.06);
  ctx.fillRect(W.x - 9, W.y - 9, W.w + 18, W.h + 18);
  ctx.fillStyle = lumGradient(ctx, W.y, W.y + W.h, [[0, 0.8 * lamp], [0.6, lamp], [1, 0.86 * lamp]]);
  ctx.fillRect(W.x, W.y, W.w, W.h);
  // Bookshelf behind her.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = lum([0.5, 0.66, 0.42][i % 3]);
    ctx.fillRect(W.x + 6 + i * 8, W.y + 28 - scatter(i, 48) * 14, 6, 16 + scatter(i, 48) * 14);
  }
  ctx.fillStyle = lum(0.34);
  ctx.fillRect(W.x, W.y + 44, 84, 4);
  // Ground: path from the door, light falling out of the window.
  shadeArea(ctx, { x: 0, y: GROUND, w: f.w, h: PANEL - GROUND }, (x, y) => {
    const d = (y - GROUND) / (PANEL - GROUND);
    if (y < GROUND + 4) return 0.05;
    const n = softNoise(x / 26, y / 7, 31);
    const spill = Math.exp(-(((x - 505 + d * 70) / (74 + d * 60)) ** 2)) * (1 - d * 0.55);
    return 0.13 + (n - 0.5) * 0.22 + spill * 0.62 * lamp;
  });
  // Door
  ctx.fillStyle = lum(0.06);
  ctx.beginPath();
  ctx.roundRect(612, 350, 74, 120, [37, 37, 0, 0]);
  ctx.fill();
  ctx.fillStyle = lum(0.3);
  ctx.beginPath();
  ctx.roundRect(620, 359, 58, 111, [29, 29, 0, 0]);
  ctx.fill();
  ctx.fillStyle = lum(0.12);
  for (const x of [638, 656]) ctx.fillRect(x, 362, 3, 106);
  ctx.fillStyle = lum(0.5);
  ctx.fillRect(604, GROUND - 5, 90, 10);
  // Canes against the wall.
  for (const [x, top] of [[372, 262], [392, 288]]) {
    ctx.fillStyle = lum(0.05);
    ctx.fillRect(x + 5, top, 3, GROUND - top);
    ctx.fillStyle = lum(0.72);
    ctx.fillRect(x, top, 5, GROUND - top + 4);
  }
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

function outlined(ctx: C2D, f: Frame, fill: string, path: () => void, w = 2.4) {
  ctx.beginPath();
  path();
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * w;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Heart-shaped leaf with one lit half. */
function leaf(ctx: C2D, f: Frame, x: number, y: number, a: number, s: number) {
  const { c } = f;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  outlined(ctx, f, c.mid, () => {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * 0.34, s * 0.14, s * 0.62, -s * 0.1, s * 0.5, -s * 0.44);
    ctx.quadraticCurveTo(s * 0.34, -s * 0.8, 0, -s);
    ctx.quadraticCurveTo(-s * 0.34, -s * 0.8, -s * 0.5, -s * 0.44);
    ctx.bezierCurveTo(-s * 0.62, -s * 0.1, -s * 0.34, s * 0.14, 0, 0);
  });
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.08);
  ctx.bezierCurveTo(-s * 0.26, s * 0.04, -s * 0.46, -s * 0.14, -s * 0.38, -s * 0.44);
  ctx.quadraticCurveTo(-s * 0.26, -s * 0.72, 0, -s * 0.88);
  ctx.fill();
  ctx.restore();
}

function envelope(ctx: C2D, f: Frame, x: number, y: number, w: number, a = 0) {
  const { c } = f;
  const h = w * 0.68;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  outlined(ctx, f, c.ink, () => ctx.rect(-w / 2, -h / 2, w, h), 2.6);
  ctx.strokeStyle = c.shade;
  ctx.lineWidth = f.px * 1.1;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(0, h * 0.12);
  ctx.lineTo(w / 2, -h / 2);
  ctx.stroke();
  ctx.fillStyle = c.accent;
  ctx.fillRect(-w * 0.09, -h * 0.06, w * 0.18, w * 0.18);
  ctx.restore();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const D = drop(p);
  // Stars, kept out of the way of the type.
  for (let i = 0; i < 26; i++) {
    const x = scatter(i, 1) * f.w;
    const y = scatter(i, 2) * (190 + D);
    if (y < 236 && x < 500) continue;
    if (x > 520 && y < 250) continue;
    if (f.cycle(1 + (i % 3), scatter(i, 8)) < 0.22) continue;
    ctx.fillStyle = i % 4 ? c.mid : c.ink;
    ctx.fillRect(x, y, f.px, f.px);
  }
  // Full-height card: the issue goes out across the open sky, a loose skein of letters.
  if (!p.showStrip && !p.showNumber)
    for (let i = 0; i < 6; i++) {
      const u = f.cycle(1, i / 6);
      envelope(ctx, f, mix(-40, f.w + 40, u), 262 + (i % 3) * 34 - Math.sin(Math.PI * u) * 48 + f.wave(2, i * 0.3) * 5, 28 + (i % 3) * 8, Math.sin(u * 12 + i) * 0.22);
    }
  ctx.save();
  ctx.translate(0, D);

  // Ines at the typewriter, in the window.
  const tap = f.wave(12) > 0 ? 1 : 0;
  const nod = Math.round(f.wave(1)) * 1.5;
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(512, 354 + nod, 13, 0, 7);
  ctx.arc(521, 340 + nod, 6.5, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(494, 368, 40, 50, 14);
  ctx.fill();
  ctx.fillRect(472, 384 + tap * 3, 30, 7);
  ctx.fillRect(476, 391 - tap * 3, 26, 6);
  // Typewriter and the page coming out of it.
  ctx.fillStyle = c.shade;
  ctx.fillRect(452, 396, 34, 18);
  ctx.fillStyle = c.ink;
  const page = 9 + Math.floor(f.cycle(2) * 5) * 3;
  ctx.fillRect(458, 394 - page, 21, page);
  ctx.fillStyle = c.dark;
  ctx.fillRect(449, 393, 40, 5);
  // Lamp
  ctx.fillRect(552, 372, 4, 42);
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.moveTo(541, 374);
  ctx.lineTo(547, 356);
  ctx.lineTo(562, 356);
  ctx.lineTo(568, 374);
  ctx.fill();
  // Glazing bars over everything inside.
  ctx.fillStyle = c.dark;
  ctx.fillRect(503, 318, 5, 34);
  ctx.fillRect(436, 350, 48, 4);
  ctx.fillRect(534, 350, 40, 4);
  ctx.fillStyle = c.light;
  ctx.fillRect(426, 422, 158, 6);
  // Cat on the sill
  const tail = f.wave(3) * 5;
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.ellipse(424 + 134, 414, 13, 9, 0, 0, 7);
  ctx.fill();
  ctx.fillRect(566, 402, 10, 9);
  ctx.fillRect(566, 398, 3, 5);
  ctx.fillRect(573, 398, 3, 5);
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(548, 418);
  ctx.quadraticCurveTo(542, 434, 550 + tail, 442);
  ctx.stroke();

  // Picket fence and gatepost mailbox.
  for (let i = 0; i < 15; i++) {
    const x = 2 + i * 22;
    if (x > 84 && x < 142) continue;
    outlined(ctx, f, c.light, () => {
      ctx.moveTo(x, 490);
      ctx.lineTo(x, 452);
      ctx.lineTo(x + 6, 444);
      ctx.lineTo(x + 12, 452);
      ctx.lineTo(x + 12, 490);
    }, 1.8);
  }
  ctx.fillStyle = c.mid;
  for (const [a, b] of [[0, 92], [138, 326]]) {
    ctx.fillRect(a, 460, b - a, 4);
    ctx.fillRect(a, 476, b - a, 4);
  }
  outlined(ctx, f, c.mid, () => ctx.rect(110, 432, 12, 74));
  outlined(ctx, f, c.accent, () => {
    ctx.moveTo(74, 434);
    ctx.lineTo(74, 402);
    ctx.arc(94, 402, 20, Math.PI, Math.PI * 1.5);
    ctx.lineTo(144, 382);
    ctx.arc(144, 402, 20, -Math.PI / 2, 0);
    ctx.lineTo(164, 434);
  });
  // Dark mouth, open for the next one.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.moveTo(126, 430);
  ctx.lineTo(126, 402);
  ctx.arc(143, 402, 16, Math.PI, 0);
  ctx.lineTo(159, 430);
  ctx.fill();
  // Flag: up while there is post to go.
  ctx.fillStyle = c.ink;
  ctx.fillRect(92, 364, 5, 42);
  ctx.fillRect(74 + Math.round(f.wave(2)) * 2, 364, 20, 14);

  // Letters leave the window and drop into the box, one after another.
  for (let i = 0; i < 3; i++) {
    const u = f.cycle(1, i / 3);
    if (u > 0.7) continue;
    const k = u / 0.7;
    const e = k * k * (3 - 2 * k);
    const x = mix(436, 146, e);
    const y = mix(372, 412, e) - Math.sin(Math.PI * k) * 88;
    envelope(ctx, f, x, y, mix(20, 32, Math.sin(Math.PI * k)), Math.sin(k * 9) * 0.3);
  }

  // The bean, grown to this issue.
  const g = height(f.pos);
  const end = Math.max(2, Math.floor(g * (STEM.length - 1)));
  for (const [w, col] of [[5.4, c.dark], [2.6, c.mid]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = f.px * w * 0.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    STEM.slice(0, end + 1).forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.stroke();
  }
  const each = 7;
  for (let i = 3, n = 0; i <= end; i += each, n++) {
    const age = clamp((end - i) / 10 + 0.25);
    const q = STEM[i];
    const side = n % 2 ? 1 : -1;
    const onRoof = i > 60;
    const a = (onRoof ? side * 0.9 + (q.x > 555 ? 0.5 : -0.5) + (side > 0 ? 0.5 : 0) : side * 1.25) + f.wave(1 + (n % 2), scatter(n, 60)) * 0.12;
    leaf(ctx, f, q.x, q.y, a, (24 + scatter(n, 61) * 9) * age);
  }
  // Flowers come with the later issues.
  for (let i = 12, n = 0; i <= end - 5; i += 15, n++) {
    const open = clamp((end - i - 5) / 12) * clamp((f.pos - 5) / 5);
    if (open < 0.2) continue;
    const q = STEM[i];
    const s = 8 * open;
    const oy = i > 60 ? -11 : 0;
    const ox = i > 60 ? 0 : n % 2 ? 11 : -11;
    for (const [dx, dy, r] of [[-0.75, 0.1, 0.8], [0.75, 0.1, 0.8], [0, -0.7, 1]]) {
      ctx.fillStyle = c.dark;
      ctx.beginPath();
      ctx.arc(q.x + ox + dx * s, q.y + oy + dy * s, r * s + f.px, 0, 7);
      ctx.fill();
    }
    for (const [dx, dy, r] of [[-0.75, 0.1, 0.8], [0.75, 0.1, 0.8], [0, -0.7, 1]]) {
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(q.x + ox + dx * s, q.y + oy + dy * s, r * s, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = c.ink;
    ctx.fillRect(q.x + ox - f.px / 2, q.y + oy - f.px / 2, f.px * 1.3, f.px * 1.3);
  }
  // Moth at the window.
  const mx = 590 + f.wave(2) * 16;
  const my = 336 + f.wave(3, 0.2) * 15;
  ctx.fillStyle = c.ink;
  const flap = f.wave(16) > 0 ? 2 : 1;
  ctx.fillRect(mx - f.px * flap, my, f.px * flap, f.px * 1.5);
  ctx.fillRect(mx + f.px, my, f.px * flap, f.px * 1.5);
  ctx.restore();

  const count = group(readersAt(p, f.pos));
  if (p.showNumber) pixelText(ctx, count, 50, p.showTitle ? 134 : 56, count.length > 6 ? 72 : 85, { color: c.ink, shadow: c.shade, offset: 5, weight: 2.7 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: GAIN, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: the issue itself, sealed, bobbing over its slot.
  const x = slotX(STRIP, ISSUES, f.pos);
  const y = STRIP.y + STRIP.h - 30 + f.wave(2) * 3;
  ctx.fillStyle = c.accent;
  ctx.fillRect(x - f.px, STRIP.y + STRIP.h - 10, f.px * 2, 10);
  envelope(ctx, f, x, y, 38);
}

export default function BeanstalkReaders(p: Params) {
  const scrub = useScrub(ISSUES, p.now);
  const i = scrub.index;
  const no = p.issue - (ISSUES - 1) + i;
  const status = `Issue ${no}: +${group(gainAt(p, i))} ${p.gainWord}`;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Issue', valueText: `Issue ${no}, ${group(readersAt(p, i))} readers` }}
    >
      {p.showTitle && (
        <div style={{ position: 'absolute', left: 50, top: 42, width: 480 }}>
          <div style={{ fontFamily: family, fontSize: p.title.length > 16 ? 34 : 42, lineHeight: 1.08, letterSpacing: '-0.01em', fontWeight: p.type === 'bricolage' ? 600 : 400 }}>{p.title}</div>
          <div style={{ fontFamily: FONTS.bricolage, fontSize: 24, lineHeight: 1.35 }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        [0, 8, 16].map((n) => (
          <div key={n} style={{ position: 'absolute', left: slotX(STRIP, ISSUES, n) - 9, top: STRIP.y + STRIP.h + 14, fontFamily: FONTS.bricolage, fontSize: 21, lineHeight: 1, opacity: 0.78 }}>
            No. {p.issue - (ISSUES - 1) + n}
          </div>
        ))}
    </PixelWidget>
  );
}
