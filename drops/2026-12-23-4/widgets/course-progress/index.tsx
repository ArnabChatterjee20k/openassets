// Course progress widget: the student's desk. One bar per lesson, as tall as the
// lesson is long. Point at a lesson and the model on the monitor is as far along
// as you were: wire cube, rounded, ball, then a glossy star.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Course Progress Widget',
  description: 'Home-screen progress card for an online course: a dithered study desk where the 3D model on the monitor grows with every lesson. Scrub the 24 lessons from wire cube to finished star.',
  tags: ['online course', 'progress', 'education', 'e-learning', '3d', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#14172A',
  shade: '#3D5AFE',
  mid: '#A9B6D6',
  light: '#F1F3F8',
  ink: '#F8F9FD',
  accent: '#FF3DB4',
  backdrop: '#C3C8D1',
}).extend({
  course: text('Course').default('Softbody'),
  topics: text('Six topics (comma separated)').default('Shapes, Materials, Light, Camera, Motion, Render'),
  unit: text('Lesson word').default('Lesson'),
  group: text('Week word').default('Week'),
  finished: text('Status: last lesson').default('Certificate ready'),
  now: num(0, 23, 1, 'Lesson now').default(13),
  type: font('Font').default('fredoka'),
  ...widgetParts.title,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-lesson': { now: 0, dark: '#231942', shade: '#5E4AE3', mid: '#BFA8EC', light: '#FBF7FF', ink: '#FBF7FF', accent: '#2EC4B6', backdrop: '#E9E3F5', course: 'Clay Club', topics: 'Blocking, Forms, Faces, Clay, Posing, Turntable' },
  graduated: { now: 23, dark: '#3A1B00', shade: '#C24A00', mid: '#FFA62B', light: '#FFF1CC', ink: '#FFF8E3', accent: '#3FBF5F', backdrop: '#FFD98C', course: 'Juicy', topics: 'Peel, Pulp, Glaze, Droplets, Light, Packshot', finished: 'Packshot approved' },
  'night-class': { now: 9, dark: '#16061F', shade: '#7A12C4', mid: '#D55CFF', light: '#FFE3FA', ink: '#FFEFFF', accent: '#FFD600', backdrop: '#B79CC9', course: 'Night Class', topics: 'Loops, Beat sync, Lasers, Haze, Mapping, Showtime', type: 'outfit' },
  'just-the-desk': { now: 20, showStrip: false },
};

const LESSONS = 24;
const DESK = 432;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
// Lesson length: each week opens with a long one and ends with a short exercise.
const VALUES = Array.from({ length: LESSONS }, (_, i) => clamp([0.82, 0.58, 0.66, 0.36][i % 4] + (scatter(i, 5) - 0.5) * 0.26 + (i === 23 ? 0.6 : 0)));
const MON = { x: 168, y: 128, w: 326, h: 262 };
const SCR = { x: 192, y: 150, w: 278, h: 194 };
const WIN = { x: 538, y: 104, w: 132, h: 176 };
type C2D = CanvasRenderingContext2D;
type V3 = [number, number, number];

/** With the strip off, the desk drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
const step = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ---- The model on the monitor --------------------------------------------------
const N = 20; // cells per face; every fourth edge is drawn as a wire
const FACES: [V3, V3, V3][] = [
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
];

interface Quad {
  p: [number, number][];
  z: number;
  n: V3;
  edge: [boolean, boolean];
}

/** Cube, ball and puffy star are one mesh, so the shape can ease between lessons. */
function model(f: Frame): Quad[] {
  const round = step(f.pos, 2, 12);
  const star = step(f.pos, 13, 19);
  const yaw = mix(0.62, -0.3, star) + f.wave(1) * mix(0.75, 0.55, star);
  const pitch = mix(0.5, 0.14, star);
  const [cy, sy, cx, sx] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  const size = mix(56, 74, step(f.pos, 2, 16)) * (1 + f.wave(2) * 0.015);
  const spot = ([a, b, c]: V3): V3 => {
    const l = Math.hypot(a, b, c);
    const k = mix(1, 1.12 / l, round);
    let [x, y, z] = [a * k, b * k, c * k];
    if (star > 0) {
      const flat = Math.hypot(x, y);
      const arms = 1 + star * 0.4 * Math.cos(5 * (Math.atan2(y, x) - Math.PI / 2)) * clamp(flat * 1.1);
      x *= arms;
      y *= arms;
      z *= mix(1, 0.62, star) * (1 - star * 0.2 * flat);
    }
    const [x1, z1] = [x * cy + z * sy, -x * sy + z * cy];
    return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
  };
  const out: Quad[] = [];
  for (const [n, a, b] of FACES) {
    const at = (i: number, j: number) => {
      const u = (i / N) * 2 - 1;
      const v = (j / N) * 2 - 1;
      return spot([n[0] + a[0] * u + b[0] * v, n[1] + a[1] * u + b[1] * v, n[2] + a[2] * u + b[2] * v]);
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        const [d1, d2] = [[0, 1, 2].map((k) => q[2][k] - q[0][k]), [0, 1, 2].map((k) => q[3][k] - q[1][k])];
        const m: V3 = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]];
        const len = Math.hypot(...m) || 1;
        if (m[2] / len < 0.02) continue;
        out.push({
          p: q.map(([x, y]) => [SCR.x + SCR.w / 2 + x * size, SCR.y + SCR.h / 2 - 2 - y * size]),
          z: q.reduce((s, v) => s + v[2], 0),
          n: [m[0] / len, m[1] / len, m[2] / len],
          edge: [i % 4 === 0, j % 4 === 0],
        });
      }
  }
  return out.sort((x, y) => x.z - y.z);
}

const trace = (ctx: C2D, ps: [number, number][]) => {
  ctx.beginPath();
  ps.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const top = -drop(p);
  ctx.translate(0, drop(p));
  // The nights get shorter: dusk at lesson one, dark in the middle, dawn at the end.
  const sky = f.pos < 12 ? mix(0.5, 0.1, step(f.pos, 0, 8)) : mix(0.1, 0.98, step(f.pos, 15, 23));
  const glow = 0.96 + 0.04 * f.wave(5);

  // Wall, lit by the monitor and, later, by the window.
  shadeArea(ctx, { x: 0, y: top, w: f.w, h: DESK - top }, (x, y) => {
    const d = Math.hypot((x - 330) / 300, (y - 262) / 210);
    const w = Math.hypot((x - 604) / 210, (y - 200) / 190);
    const n = softNoise(x / 90, y / 60, 7) - 0.5;
    return clamp(0.03 + 0.42 * glow * Math.exp(-d * d) + 0.3 * sky * Math.exp(-w * w) + n * 0.05);
  });

  // Window: sky, a city roofline, a blind pulled half up.
  ctx.fillStyle = lum(0.62);
  ctx.fillRect(WIN.x - 10, WIN.y - 10, WIN.w + 20, WIN.h + 20);
  shadeArea(ctx, WIN, (_x, y) => clamp(sky * 0.75 + ((y - WIN.y) / WIN.h) * (0.12 + sky * 0.35)));
  ctx.fillStyle = lum(0.02);
  for (let i = 0; i < 6; i++) ctx.fillRect(WIN.x + i * 22, WIN.y + WIN.h - 26 - scatter(i, 3) * 40, 23, 70 * 0 + 26 + scatter(i, 3) * 40);
  ctx.fillStyle = lum(0.62);
  ctx.fillRect(WIN.x + WIN.w / 2 - 3, WIN.y, 6, WIN.h);
  ctx.fillRect(WIN.x, WIN.y + 80, WIN.w, 6);
  ctx.fillStyle = lum(0.86);
  ctx.fillRect(WIN.x - 18, WIN.y + WIN.h + 8, WIN.w + 36, 9);

  // With the strip off there is more wall: a shelf of finished models.
  if (!p.showStrip) {
    ctx.fillStyle = lum(0.86);
    ctx.fillRect(52, 78, 300, 8);
    ctx.fillStyle = lum(0.02);
    ctx.fillRect(52, 86, 300, 5);
    for (const [x, w, h, v] of [[64, 16, 54, 0.6], [82, 20, 46, 0.3], [104, 14, 58, 0.95], [120, 22, 50, 0.45]]) {
      ctx.fillStyle = lum(v);
      ctx.fillRect(x, 78 - h, w, h);
      ctx.fillStyle = lum(0.02);
      ctx.fillRect(x + 3, 78 - h + 9, w - 6, 3);
    }
    shadeArea(ctx, { x: 176, y: 30, w: 48, h: 48 }, (x, y) => {
      const [a, b] = [(x - 200) / 24, (y - 54) / 24];
      return a * a + b * b > 1 ? null : clamp(0.55 - a * 0.35 - b * 0.45);
    });
    ctx.fillStyle = lum(0.66);
    trace(ctx, [[246, 78], [296, 78], [271, 28]]);
    ctx.fill();
    ctx.fillStyle = lum(0.3);
    trace(ctx, [[276, 78], [296, 78], [271, 28]]);
    ctx.fill();
  }

  // Desk top, with the monitor's light spilling over it.
  shadeArea(ctx, { x: 0, y: DESK, w: f.w, h: PANEL - DESK }, (x, y) => {
    if (y < DESK + 6) return 0.92;
    const k = (y - DESK) / (PANEL - DESK);
    const g = Math.exp(-(((x - 330) / (170 + k * 90)) ** 2));
    return clamp(0.2 + g * 0.55 * (1 - k * 0.55) + (softNoise(x / 130, y / 5, 9) - 0.5) * 0.16 - k * 0.12);
  });

  // Monitor: silver tube set with a rounded shell and a foot.
  ctx.fillStyle = lum(0.02);
  ctx.beginPath();
  ctx.roundRect(MON.x - 6, MON.y - 6, MON.w + 12, MON.h + 12, 30);
  ctx.fill();
  ctx.fillRect(MON.x + 74, MON.y + MON.h, MON.w - 148, 44);
  shadeArea(ctx, { x: MON.x + 82, y: MON.y + MON.h + 4, w: MON.w - 164, h: 38 }, (x) => mix(0.9, 0.35, (x - MON.x - 82) / (MON.w - 164)));
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(MON.x, MON.y, MON.w, MON.h, 24);
  ctx.clip();
  shadeArea(ctx, MON, (x, y) => clamp(1.02 - ((x - MON.x) / MON.w) * 0.3 - ((y - MON.y) / MON.h) * 0.24));
  ctx.restore();
  ctx.fillStyle = lum(0.02);
  ctx.beginPath();
  ctx.roundRect(SCR.x - 7, SCR.y - 7, SCR.w + 14, SCR.h + 14, 18);
  ctx.fill();

  // Screen: a floor grid under the model.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(SCR.x, SCR.y, SCR.w, SCR.h, 13);
  ctx.clip();
  shadeArea(ctx, SCR, (x, y) => {
    const d = Math.hypot((x - SCR.x - SCR.w / 2) / 150, (y - SCR.y - 90) / 110);
    return clamp(0.06 + 0.3 * glow * Math.exp(-d * d * 1.3));
  });
  const shine = step(f.pos, 7, 16);
  for (const q of model(f)) {
    // Flat grey at first. Later the light wraps, and in the end it mirrors a studio.
    const [x, y, z] = q.n;
    const matte = clamp(0.5 + x * -0.16 + y * 0.34 + z * 0.1);
    const mirror = y > 0.06 ? 0.78 + y * 0.35 : y > -0.17 ? 0.06 : y > -0.3 ? 0.36 : clamp(0.5 - y * 0.42 + x * 0.16);
    const spot = clamp((x * -0.45 + y * 0.62 + z * 0.64 - 0.93) * 18);
    const v = lum(clamp(mix(matte, Math.max(mirror, spot), shine)));
    trace(ctx, q.p);
    ctx.fillStyle = v;
    ctx.strokeStyle = v;
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Keyboard.
  ctx.fillStyle = lum(0.02);
  trace(ctx, [[214, 462], [446, 462], [470, 508], [190, 508]]);
  ctx.fill();
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 11; c++) {
      const w = 19.4 + r * 1.5;
      const down = f.cycle(3, scatter(r * 11 + c, 21)) < 0.07;
      ctx.fillStyle = lum(down ? 0.35 : 0.9);
      ctx.fillRect(330 + (c - 5.5) * w, 468 + r * 13 + (down ? 2 : 0), w - 5, 8);
    }
  if (p.showStrip) {
    ctx.fillStyle = lum(0);
    ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
  }
}

function mug(ctx: C2D, f: Frame, x: number, y: number, fill: string, hot: boolean) {
  const { c } = f;
  ctx.fillStyle = c.dark;
  ctx.fillRect(x - 4, y - 42, 42, 46);
  ctx.fillRect(x + 34, y - 34, 18, 26);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y - 38, 34, 38);
  ctx.fillRect(x + 38, y - 30, 10, 18);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 36, y - 26, 6, 10);
  ctx.fillStyle = c.ink;
  ctx.fillRect(x + 4, y - 32, f.px * 1.5, 22);
  if (!hot) return;
  for (let i = 0; i < 9; i++) {
    const u = f.cycle(2, i / 9);
    if (u > 0.85) continue;
    ctx.fillStyle = u < 0.5 ? c.light : c.mid;
    const s = f.px * (u < 0.5 ? 1.6 : 1);
    ctx.fillRect(x + 15 + Math.sin(u * 9 + i) * 6, y - 48 - u * 46, s, s);
  }
}

/** The study partner: asleep by the lamp, tail over the edge. */
function cat(ctx: C2D, f: Frame, x: number, y: number) {
  const { c } = f;
  const breath = Math.round((f.wave(2) + 1) * 1.2) * f.px * 0.5;
  for (const [grow, fill] of [[4, c.dark], [0, c.light]] as const) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x + 66, y - 24 - breath / 2, 52 + grow, 25 + breath / 2 + grow, 0, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 20, y - 20, 25 + grow, 20 + grow, 0, 0, 7);
    ctx.fill();
    for (const s of [-1, 1]) {
      trace(ctx, [[x + 20 + s * 21 - grow * 0.6, y - 26], [x + 20 + s * 19, y - 50 - grow], [x + 20 + s * 4 + grow * 0.6, y - 36]]);
      ctx.fill();
    }
    ctx.lineWidth = 11 + grow * 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 108, y - 12);
    ctx.quadraticCurveTo(x + 136, y + 4, x + 124 + f.wave(1) * 8, y + 36);
    ctx.stroke();
  }
  // Closed eyes, nose, back stripes.
  ctx.fillStyle = c.dark;
  for (const e of [8, 25]) {
    ctx.fillRect(x + e, y - 21, 9, f.px);
    ctx.fillRect(x + e - f.px, y - 21 - f.px, f.px, f.px);
    ctx.fillRect(x + e + 9, y - 21 - f.px, f.px, f.px);
  }
  ctx.fillStyle = c.accent;
  ctx.fillRect(x + 18, y - 14, 6, f.px);
  ctx.fillStyle = c.mid;
  for (const s of [56, 73, 90]) ctx.fillRect(x + s, y - 45 - breath, 8, 16);
  ctx.fillRect(x + 48, y - 10, 34, f.px);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  ctx.save();
  ctx.translate(0, drop(p));

  // Stars over the roofs until dawn.
  if (f.pos > 3 && f.pos < 18)
    for (let i = 0; i < 11; i++) {
      if (f.cycle(2, scatter(i, 44)) < 0.2) continue;
      ctx.fillStyle = i % 3 ? c.mid : c.ink;
      ctx.fillRect(WIN.x + 6 + scatter(i, 41) * (WIN.w - 14), WIN.y + 6 + scatter(i, 42) * 92, f.px, f.px);
    }

  // Wireframe, while the lessons are still about shape.
  const wires = f.pos < 11.5;
  if (wires) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(SCR.x, SCR.y, SCR.w, SCR.h, 13);
    ctx.clip();
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px;
    for (const q of model(f)) {
      ctx.beginPath();
      if (q.edge[1]) { ctx.moveTo(...q.p[0]); ctx.lineTo(...q.p[1]); }
      if (q.edge[0]) { ctx.moveTo(...q.p[0]); ctx.lineTo(...q.p[3]); }
      ctx.stroke();
    }
    ctx.restore();
  }
  // Tool rail on the screen, and the play head under the lesson video.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === Math.floor(f.pos / 6) ? c.accent : c.mid;
    ctx.fillRect(SCR.x + 14, SCR.y + 18 + i * 20, 10, 10);
  }
  ctx.fillStyle = c.shade;
  ctx.fillRect(SCR.x + 16, SCR.y + SCR.h - 17, SCR.w - 32, f.px * 1.4);
  ctx.fillStyle = c.accent;
  ctx.fillRect(SCR.x + 16, SCR.y + SCR.h - 17, (SCR.w - 32) * (0.08 + f.u * 0.84), f.px * 1.4);
  // Shell details: power lamp, knobs.
  ctx.fillStyle = f.cycle(2) < 0.8 ? c.accent : c.dark;
  ctx.fillRect(MON.x + MON.w - 40, MON.y + MON.h - 26, 11, 8);
  ctx.fillStyle = c.dark;
  for (const k of [0, 1, 2]) ctx.fillRect(MON.x + 32 + k * 18, MON.y + MON.h - 25, 10, f.px * 1.4);
  if (f.pos > 18)
    for (let i = 0; i < 4; i++) {
      // Glints on the finished star.
      const u = f.cycle(2, i / 4);
      if (u > 0.28) continue;
      const [gx, gy] = [[-58, -34], [64, -20], [30, 46], [-36, 44]][i];
      const s = (u < 0.07 || u > 0.21 ? 1 : 3) * f.px;
      ctx.fillStyle = c.ink;
      const [px, py] = [SCR.x + SCR.w / 2 + gx, SCR.y + SCR.h / 2 + gy];
      ctx.fillRect(px - s, py, s * 2 + f.px, f.px);
      ctx.fillRect(px, py - s, f.px, s * 2 + f.px);
    }

  // One sticky note for every third lesson.
  const notes = Math.min(8, 1 + Math.floor(f.pos / 3));
  for (let i = 0; i < notes; i++) {
    const x = 40 + (i % 2) * 58 + scatter(i, 61) * 6;
    const y = 158 + Math.floor(i / 2) * 60 + scatter(i, 62) * 8;
    ctx.fillStyle = c.dark;
    ctx.fillRect(x + 4, y + 4, 44, 44);
    ctx.fillStyle = [c.light, c.mid, c.accent, c.light, c.mid, c.light, c.accent, c.mid][i];
    ctx.fillRect(x, y, 44, 44);
    ctx.fillStyle = c.dark;
    for (let l = 0; l < 3; l++) ctx.fillRect(x + 8, y + 11 + l * 10, 14 + scatter(i * 3 + l, 63) * 14, f.px);
  }

  // Mugs pile up; only the newest is still hot.
  const mugs = 1 + Math.floor(f.pos / 8);
  for (let i = 0; i < mugs; i++) mug(ctx, f, 28 + i * 54, 474 + (i % 2) * 20, [c.accent, c.light, c.mid][i], i === mugs - 1);

  cat(ctx, f, 548, 486);

  // Last lesson: the cap goes on the monitor and confetti comes down.
  const done = clamp(f.pos - 22);
  if (done > 0.05) {
    const cx = MON.x + 96;
    const cy = MON.y - 26 - (1 - done) * 90 + f.wave(2) * 1.5;
    ctx.fillStyle = c.dark;
    ctx.fillRect(cx - 34, cy, 68, 30);
    trace(ctx, [[cx - 72, cy - 6], [cx, cy - 36], [cx + 72, cy - 6], [cx, cy + 24]]);
    ctx.fill();
    ctx.fillStyle = c.shade;
    ctx.fillRect(cx - 29, cy + 6, 58, 19);
    ctx.fillStyle = c.light;
    trace(ctx, [[cx - 60, cy - 6], [cx, cy - 30], [cx + 60, cy - 6], [cx, cy + 18]]);
    ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.fillRect(cx - 4, cy - 8, 8, 5);
    ctx.fillRect(cx, cy - 6, 46, f.px * 1.3);
    ctx.fillRect(cx + 43, cy - 6, f.px * 1.4, 30);
    ctx.fillRect(cx + 38 + f.wave(1) * 2, cy + 22, 14, 18);
    for (let i = 0; i < 30; i++) {
      const u = f.cycle(1 + (i % 2), scatter(i, 71));
      const x = 30 + scatter(i, 72) * 660 + Math.sin(u * 8 + i) * 10;
      const y = 130 + u * 300;
      if (x > SCR.x - 12 && x < SCR.x + SCR.w + 12 && y > SCR.y - 8 && y < SCR.y + SCR.h) continue;
      ctx.fillStyle = [c.accent, c.ink, c.mid][i % 3];
      ctx.fillRect(x, y, i % 2 ? 9 : 5, i % 2 ? 5 : 9);
    }
  }
  ctx.restore();
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: a pencil, standing on its tip and scribbling.
  const mx = slotX(STRIP, LESSONS, f.pos) + f.wave(6) * 1.5;
  const my = STRIP.y + STRIP.h;
  ctx.fillStyle = c.dark;
  ctx.fillRect(mx - 15, my - 98, 30, 78);
  trace(ctx, [[mx - 15, my - 22], [mx + 15, my - 22], [mx, my + 6]]);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(mx - 10, my - 93, 20, 12);
  ctx.fillStyle = c.mid;
  ctx.fillRect(mx - 10, my - 80, 20, 7);
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - 10, my - 72, 20, 48);
  ctx.fillStyle = c.mid;
  ctx.fillRect(mx + 3, my - 72, 7, 48);
  ctx.fillStyle = c.light;
  trace(ctx, [[mx - 10, my - 24], [mx + 10, my - 24], [mx, my - 1]]);
  ctx.fill();
  ctx.fillStyle = c.dark;
  trace(ctx, [[mx - 4, my - 10], [mx + 4, my - 10], [mx, my]]);
  ctx.fill();
}

export default function CourseProgress(p: Params) {
  const scrub = useScrub(LESSONS, p.now);
  const i = scrub.index;
  const topics = p.topics.split(',').map((t) => t.trim());
  const status = i === LESSONS - 1 ? p.finished : `${p.unit} ${i + 1} of ${LESSONS}, ${topics[Math.floor(i / 4)] ?? ''}`;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Lesson', valueText: status }}
    >
      {p.showTitle && (
        <div style={{ position: 'absolute', left: 48, right: 48, top: 34, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: family }}>
          <div style={{ fontSize: p.course.length > 12 ? 32 : 40, lineHeight: 1.1, fontWeight: 600 }}>{p.course}</div>
          <div style={{ fontSize: 26, lineHeight: 1.2 }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        [0, 8, 16].map((n) => (
          <div key={n} style={{ position: 'absolute', left: slotX(STRIP, LESSONS, n) - 9, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.78 }}>
            {p.group} {n / 4 + 1}
          </div>
        ))}
    </PixelWidget>
  );
}
