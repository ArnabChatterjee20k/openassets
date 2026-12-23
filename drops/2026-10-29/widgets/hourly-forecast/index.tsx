// Hourly forecast widget: a dithered lake that takes on the weather and light of
// whichever hour you point at in the strip.
import { useMemo } from 'react';
import { FONTS } from '@/lib/fonts';
import { font, num, select, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, lumGradient, mix, pixelBars, pixelText, rand, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';
import type { z } from 'zod';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Hourly Forecast Widget',
  description: 'Home-screen forecast: a dithered lake house in the rain. Point at an hour and the sky, rain and temperature follow.',
  tags: ['weather', 'forecast', 'rain', 'pixel art', 'dither', 'lake', 'widget', 'home screen'],
};

export const widget: WidgetConfig = { width: 720, height: 760, loop: 6 };

export const schema = ditherSchema({
  dark: '#0F1C24',
  shade: '#31545E',
  mid: '#7FA39A',
  light: '#E9E6CB',
  ink: '#F1EDD2',
  accent: '#FFC65C',
  backdrop: '#93A79A',
}).extend({
  place: text('Place').default('Alder Lake'),
  heavy: text('Condition at the peak').default('Heavy rain'),
  calm: text('Condition otherwise').default('Light showers'),
  weather: select(['rain', 'storm', 'snow', 'clear'], 'Weather').default('rain'),
  high: num(-20, 45, 1, 'High °').default(14),
  low: num(-30, 40, 1, 'Low °').default(8),
  now: num(0, 23, 1, 'Hour now').default(15),
  peak: num(0, 23, 1, 'Peak hour').default(14),
  amount: num(0.2, 1, 0.05, 'Peak strength').default(0.95),
  type: font('Font').default('familjen'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'night-storm': {
    weather: 'storm', place: 'Port Vessel', heavy: 'Thunderstorm', calm: 'Rain easing', high: 23, low: 17, now: 21, peak: 21, amount: 1,
    dark: '#0D1B1E', shade: '#1F4A4A', mid: '#3FA7A0', light: '#D8F2E4', ink: '#EAF4EF', accent: '#D4FF3A', backdrop: '#24403F',
  },
  'first-snow': {
    weather: 'snow', place: 'Tromdal', heavy: 'Heavy snow', calm: 'Flurries', high: -2, low: -9, now: 10, peak: 11, amount: 0.8,
    dark: '#1B2440', shade: '#54648F', mid: '#A9B9D6', light: '#F4F6FA', ink: '#FFFDF6', accent: '#FF9A5C', backdrop: '#C9D2E2', type: 'fraunces',
  },
  'clear-evening': {
    weather: 'clear', place: 'Lago Sereno', heavy: 'Clear and warm', calm: 'Clear', high: 29, low: 18, now: 18, peak: 13, amount: 1,
    dark: '#2B1B2E', shade: '#7A3B57', mid: '#E9805E', light: '#FFD9A0', ink: '#FFF0DC', accent: '#FFE08A', backdrop: '#D9A48C', type: 'bricolage',
  },
  'one-bit-ink': {
    dither: 'fine', pixel: 4, place: 'Alder Lake',
    dark: '#1A1A18', shade: '#1A1A18', mid: '#E8E2D0', light: '#E8E2D0', ink: '#F5F0E0', accent: '#E8E2D0', backdrop: '#CFC8B4', type: 'spacemono',
  },
  'just-the-lake': { showNumber: false, showStrip: false, heavy: 'Rain until six', peak: 15 },
};

const HOURS = 24;
const SHORE = 372;
const STRIP = { x: 48, y: 620, w: 624, h: 78 };
/** With the strip off, the scene drops to fill the card and the sky grows above it. */
const drop = (p: Params) => (p.showStrip ? 0 : 150);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const daylight = (h: number) => smooth(4.5, 8, h) * (1 - smooth(17.5, 21, h));
const hourLabel = (h: number) => (h === 0 ? '12 am' : h === 12 ? 'Noon' : h < 12 ? `${h} am` : `${h - 12} pm`);

/** Strength of the weather for each hour, 0..1: a hump around the peak over a low base. */
function strip(p: Params) {
  return Array.from({ length: HOURS }, (_, h) => {
    if (p.weather === 'clear') return 0.12 + 0.88 * p.amount * daylight(h) * Math.exp(-(((h - p.peak) / 6) ** 2));
    const d = h - p.peak;
    return clamp(0.16 + 0.05 * rand(h + 3) + (p.amount - 0.2) * Math.exp(-((d / (d < 0 ? 4 : 5)) ** 2)), 0.1, 1);
  });
}
const at = (v: number[], pos: number) => {
  const i = clamp(Math.floor(pos), 0, v.length - 2);
  return mix(v[i], v[i + 1], clamp(pos - i));
};
const temperature = (p: Params, h: number) => mix(p.low, p.high, 0.5 + 0.5 * Math.cos(((h - 15) / 24) * Math.PI * 2));
/** Double flash late in the loop, dark at both ends. */
const flash = (p: Params, u: number) => (p.weather === 'storm' ? Math.max(smooth(0.5, 0.51, u) * (1 - smooth(0.52, 0.55, u)), smooth(0.565, 0.572, u) * (1 - smooth(0.6, 0.68, u))) : 0);

function pine(ctx: CanvasRenderingContext2D, x: number, base: number, h: number) {
  const w = h * 0.36;
  ctx.beginPath();
  ctx.moveTo(x, base - h);
  const tiers = 6;
  for (let i = 1; i <= tiers; i++) {
    const y = base - h + (h * i) / tiers;
    const half = (w * i) / tiers / 2 + 1;
    ctx.lineTo(x + half, y);
    if (i < tiers) ctx.lineTo(x + half * 0.5, y - h * 0.02);
  }
  for (let i = tiers; i >= 1; i--) {
    const y = base - h + (h * i) / tiers;
    const half = (w * i) / tiers / 2 + 1;
    if (i < tiers) ctx.lineTo(x - half * 0.5, y - h * 0.02);
    ctx.lineTo(x - half, y);
  }
  ctx.closePath();
  ctx.fill();
}

function ridge(ctx: CanvasRenderingContext2D, points: [number, number][], rough: number, seed: number) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], SHORE);
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    for (let k = 0; k < 10; k++) ctx.lineTo(mix(x0, x1, k / 10), mix(y0, y1, k / 10) + (k ? (rand(seed + i * 10 + k) - 0.5) * rough : 0));
  }
  ctx.lineTo(points.at(-1)![0], SHORE);
  ctx.closePath();
  ctx.fill();
}

const LEFT_PINES = [6, 26, 44, 62, 118, 134, 156, 172, 196, 214, 304, 318];
const RIGHT_PINES: [number, number][] = [[418, 40], [434, 66], [452, 46], [592, 92], [622, 124], [648, 84], [662, 104], [688, 150], [712, 112]];

/** Cabin with its foot on y = 0, x from 0 to 116. `lit` is the wall brightness. */
function cabin(ctx: CanvasRenderingContext2D, lit: number, roof: number) {
  ctx.fillStyle = lum(lit * 0.72);
  ctx.fillRect(44, -34, 68, 30);
  ctx.fillStyle = lum(lit);
  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.lineTo(4, -34);
  ctx.lineTo(25, -62);
  ctx.lineTo(46, -34);
  ctx.lineTo(46, -4);
  ctx.fill();
  ctx.fillStyle = lum(roof);
  ctx.beginPath();
  ctx.moveTo(25, -66);
  ctx.lineTo(98, -66);
  ctx.lineTo(118, -32);
  ctx.lineTo(47, -32);
  ctx.fill();
  ctx.fillRect(84, -78, 9, 16);
  ctx.lineWidth = 5;
  ctx.strokeStyle = lum(roof);
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(25, -64);
  ctx.lineTo(50, -30);
  ctx.stroke();
  ctx.fillRect(0, -5, 116, 6);
}
const WINDOWS = [[14, -28, 9, 12], [27, -28, 9, 12], [58, -26, 11, 11], [76, -26, 11, 11], [94, -26, 11, 11]];
const CABIN_X = 466;

function paintScene(ctx: CanvasRenderingContext2D, f: Frame, p: Params, values: number[]) {
  const day = daylight(f.pos);
  const wet = p.weather === 'clear' ? 0 : at(values, f.pos);
  const bolt = flash(p, f.u);
  ctx.translate(0, drop(p));
  // Everything outdoors dims at night and jumps in a flash.
  const L = (v: number) => clamp(v * mix(0.5, 1, day) + bolt * 0.3);

  // Sky: brighter toward the horizon, with slow cloud banks (seamless: the noise sample moves on a circle).
  const ox = f.wave(1) * 0.16;
  const oy = f.wave(1, 0.25) * 0.05;
  const clear = p.weather === 'clear';
  shadeArea(ctx, { x: 0, y: -drop(p), w: f.w, h: SHORE + drop(p) }, (x, y) => {
    const v = (y + drop(p)) / (SHORE + drop(p));
    if (clear) {
      const bank = Math.max(0, softNoise(x / 210 + ox, y / 34 + 7, 4) - 0.56) * 1.6;
      return L(mix(0.3, 0.98, v ** 1.25) + bank * 0.7);
    }
    const n = softNoise(x / 190 + ox, y / 62 + oy, 9);
    // Calmer and darker behind the place name.
      const type = Math.exp(-(((x - 150) / 190) ** 2) - ((y + drop(p) - 70) / 70) ** 2) * (p.showTitle ? 1 : 0);
      return L(mix(0.17, 0.76, v ** 0.9) + (n - 0.5) * mix(0.75, 0.3, v) * (1 - type * 0.8) - wet * 0.05 - type * 0.14);
  });

  // Far peaks stand in their own mist; the nearer hill is a flat dark band.
  ctx.fillStyle = lumGradient(ctx, 180, SHORE, [[0, L(0.3)], [0.5, L(0.42)], [1, L(0.62)]]);
  ridge(ctx, [[80, 372], [170, 300], [232, 214], [262, 196], [300, 226], [360, 296], [450, 350], [480, 372]], 9, 11);
  ctx.fillStyle = lumGradient(ctx, 220, SHORE, [[0, L(0.36)], [1, L(0.54)]]);
  ridge(ctx, [[420, 372], [520, 300], [590, 254], [640, 262], [720, 230], [730, 372]], 9, 31);
  if (p.weather === 'snow' || p.weather === 'clear') {
    ctx.fillStyle = lum(L(0.95));
    ctx.beginPath();
    for (const [i, [x, y]] of ([[262, 194], [296, 222], [286, 232], [276, 224], [264, 240], [252, 226], [240, 234], [228, 218], [234, 210]] as const).entries()) i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    ctx.fill();
  }
  ctx.fillStyle = lum(L(0.28));
  ridge(ctx, [[-10, 322], [50, 318], [110, 330], [180, 342], [260, 350], [350, 356], [470, 360], [480, 372]], 7, 51);

  // Lake: the sky again, dimmer, broken into horizontal ripples.
  shadeArea(ctx, { x: 0, y: SHORE, w: f.w, h: 240 }, (x, y) => {
    const d = (y - SHORE) / 200;
    const n = softNoise(x / 90 + f.wave(1, y / 90) * 0.12, y / 7 + f.wave(1, 0.3) * 0.3, 21);
    const sheen = Math.exp(-(((x - 250 - d * 120) / 240) ** 2)) * 0.18;
    return L(mix(clear ? 0.72 : 0.5, 0.2, smooth(0, 0.95, d)) + sheen + (n - 0.5) * 0.4 - (d < 0.07 ? 0.2 : 0));
  });
  // Reflections: right-hand pines, then the cabin.
  ctx.save();
  ctx.translate(0, SHORE * 1.62);
  ctx.scale(1, -0.62);
  ctx.fillStyle = lum(L(0.17));
  for (const [x, h] of RIGHT_PINES) pine(ctx, x + f.wave(1, x / 90) * 1.5, SHORE, h);
  ctx.restore();
  ctx.save();
  ctx.translate(CABIN_X + f.wave(2) * 1.2, SHORE + 5);
  ctx.scale(1, -0.72);
  cabin(ctx, mix(0.45, 0.82, day), L(0.12));
  ctx.restore();

  // Near shore: pines and the cabin on its jetty.
  ctx.fillStyle = lum(0.08);
  LEFT_PINES.forEach((x, i) => pine(ctx, x, SHORE + 2, 26 + rand(i + 2) * 30));
  ctx.fillStyle = lum(0.04);
  for (const [x, h] of RIGHT_PINES) pine(ctx, x, SHORE + 4, h);
  ctx.save();
  ctx.translate(CABIN_X, SHORE);
  cabin(ctx, mix(0.55, 1, day), 0.03);
  ctx.restore();
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, SHORE - 1, f.w, 4);
  ctx.fillRect(388, SHORE + 3, 90, 3);
  for (const x of [392, 418, 444]) ctx.fillRect(x, SHORE + 3, 3, 15);

  // Foreground bank, dark enough to carry the strip.
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.bezierCurveTo(120, 512, 190, 556, 350, 560);
  ctx.bezierCurveTo(520, 562, 620, 536, f.w, 520);
  ctx.lineTo(f.w, f.h);
  ctx.lineTo(0, f.h);
  ctx.fill();
}

/** Moon opening up and to the right, as one closed outline. */
function crescent(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 6);
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI * 0.3, Math.PI * 1.7);
  // The inner edge runs back between the same two tips.
  const tip = r * Math.sin(Math.PI * 0.3);
  const cx = r * Math.cos(Math.PI * 0.3);
  ctx.arc(cx, 0, tip, Math.PI * 1.5, Math.PI * 0.5, true);
  ctx.fill();
  ctx.restore();
}

const bankY = (x: number) => (x < 350 ? mix(488, 562, smooth(0, 300, x)) : mix(562, 522, smooth(430, 720, x)));

function paintPixels(ctx: CanvasRenderingContext2D, f: Frame, p: Params, values: number[]) {
  const { c } = f;
  const strength = at(values, f.pos);
  const night = 1 - daylight(f.pos);

  ctx.save();
  ctx.translate(0, drop(p));
  // Lamps come on in the cabin as it gets dark.
  for (const [i, [x, y, w, h]] of WINDOWS.entries()) {
    ctx.fillStyle = night > 0.35 + i * 0.06 ? c.accent : c.shade;
    ctx.fillRect(CABIN_X + x, SHORE + y, w, h);
    ctx.fillStyle = c.dark;
    ctx.fillRect(CABIN_X + x + w / 2 - f.px / 2, SHORE + y, f.px, h);
  }
  if (night > 0.5)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = c.accent;
      const w = 34 - i * 4 + f.wave(2, i * 0.3) * 6;
      ctx.fillRect(CABIN_X + 74 - w / 2 + f.wave(1, i * 0.23) * 4, SHORE + 28 + i * 9, w, f.px);
    }

  if (p.weather === 'clear') {
    // The sun arcs across by hour; after dark a moon takes its place.
    const u = clamp((f.pos - 5) / 15);
    const up = f.pos > 5 && f.pos < 20;
    const x = up ? mix(60, 470, u) : 120;
    const y = up ? 330 - Math.sin(u * Math.PI) * 150 : 172;
    if (up) {
      ctx.save();
      // Behind the peaks: only the part above the ridge line shows.
      ctx.beginPath();
      ctx.rect(0, 0, f.w, 340);
      ctx.clip();
    } else ctx.save();
    ctx.fillStyle = c.accent;
    if (up) {
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();
    } else crescent(ctx, x, y, 24);
    ctx.restore();
    for (let i = 0; i < 26 && night > 0.4; i++) {
      if (f.cycle(1 + (i % 2), rand(i + 70)) > 0.86) continue;
      ctx.fillStyle = i % 4 ? c.light : c.ink;
      ctx.fillRect(rand(i + 5) * f.w, rand(i + 40) * (170 + drop(p)) - drop(p), f.px * 1.1, f.px * 1.1);
    }
    // Glints on the water under the light, and two gulls.
    for (let i = 0; i < 16; i++) {
      if (f.cycle(2, rand(i + 7)) > 0.6) continue;
      ctx.fillStyle = c.light;
      ctx.fillRect(x + (rand(i + 20) - 0.5) * (30 + i * 7), SHORE + 14 + i * 9, 10 + rand(i) * 22, f.px);
    }
  }

  if (p.weather === 'storm' && flash(p, f.u) > 0.15) {
    ctx.strokeStyle = c.accent;
    ctx.lineJoin = 'miter';
    for (const [w, path] of [[f.px * 2.2, [[150, 132], [132, 184], [156, 190], [124, 250], [142, 256], [112, 330]]], [f.px * 1.1, [[156, 190], [184, 222], [178, 244], [198, 270]]]] as [number, number[][]][]) {
      ctx.lineWidth = w;
      ctx.beginPath();
      path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }

  if (p.weather === 'rain' || p.weather === 'storm') {
    // Rings on the lake: small and bright, then wide and dim. Far ones are flatter.
    const rings = Math.round(8 + strength * 26);
    for (let i = 0; i < rings; i++) {
      const u = f.cycle(3 + (i % 3), scatter(i, 1));
      const d = scatter(i, 2);
      const y = SHORE + 26 + d * 150;
      const x = scatter(i, 3) * f.w;
      if (y > bankY(x) - 10 || u > 0.85) continue;
      const r = mix(5, 16 + d * 24, Math.sqrt(u));
      if (u < 0.1) {
        // Splash.
        ctx.fillStyle = c.light;
        ctx.fillRect(x, y - 9, f.px, 8);
        ctx.fillRect(x - f.px * 2, y - 4, f.px, f.px);
        ctx.fillRect(x + f.px * 2, y - 4, f.px, f.px);
        continue;
      }
      ctx.lineWidth = f.px * 1.1;
      ctx.strokeStyle = u < 0.5 ? c.light : c.mid;
      ctx.beginPath();
      ctx.ellipse(x, y, r, Math.max(f.px * 1.6, r * 0.32), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Rain starts under the title.
    const top = (p.showTitle || p.showNumber ? 132 : -40) - drop(p);
    const drops = Math.round((30 + strength * 130) * (1 + drop(p) / 300));
    for (let i = 0; i < drops; i++) {
      const u = f.cycle(5 + (i % 4), scatter(i, 4));
      const near = scatter(i, 5);
      const len = 12 + near * 24;
      const y = mix(top, SHORE + 20 + near * 150, u);
      const x = scatter(i, 6) * (f.w + 180) - (y - top) * 0.3;
      if (y + len > bankY(x) + 6) continue;
      ctx.lineWidth = f.px * (near > 0.7 ? 1.5 : 1.05);
      ctx.strokeStyle = near > 0.35 ? c.light : c.mid;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * 0.3, y + len);
      ctx.stroke();
    }
  }
  if (p.weather === 'snow') {
    const flakes = Math.round(90 + strength * 380);
    for (let i = 0; i < flakes; i++) {
      const u = f.cycle(1 + (i % 2), scatter(i, 7));
      const near = scatter(i, 8);
      const x = scatter(i, 9) * (f.w + 40) + f.wave(1, near) * 16 - u * 40;
      const y = mix(-10 - drop(p), SHORE + 30 + near * 170, u);
      // Keep the name and condition clear.
      if (y > bankY(x) || (p.showTitle && x < 350 && y + drop(p) > 36 && y + drop(p) < 124)) continue;
      const s = f.px * (near > 0.88 ? 3 : near > 0.5 ? 2 : 1);
      ctx.fillStyle = near > 0.3 ? c.ink : c.mid;
      ctx.fillRect(x, y, s, s);
    }
  }

  // Reeds and grass along the bank, leaning with the wind.
  ctx.strokeStyle = ctx.fillStyle = c.dark;
  for (let i = 0; i < 130; i++) {
    const x = (i / 130) * f.w + rand(i + 600) * 5;
    const edge = Math.abs(x / f.w - 0.52) * 2;
    const h = 8 + rand(i + 640) * (12 + edge * 34);
    const y = bankY(x);
    ctx.lineWidth = f.px * 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.quadraticCurveTo(x, y - h * 0.5, x + f.wave(1 + (i % 2), x / 300) * 3 + 2, y - h);
    ctx.stroke();
  }
  for (const [x, h, k] of [[20, 74, 1], [58, 88, 2], [88, 108, 1], [96, 60, 2], [152, 54, 1], [660, 46, 1], [704, 56, 2]]) {
    const tip = x + f.wave(k, x / 200) * 4 + 3;
    const y = bankY(x);
    ctx.lineWidth = f.px * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.quadraticCurveTo(x, y - h * 0.5, tip, y - h);
    ctx.stroke();
    ctx.fillRect(tip - 4, y - h + 6, 8, 24);
  }

  ctx.restore();

  if (p.showNumber) {
    const deg = Math.round(temperature(p, f.pos));
    pixelText(ctx, `${deg}°`, f.w - 50, 46, 150, { color: c.ink, shadow: c.dark, offset: 6, align: 'right' });
  }
  if (!p.showStrip) return;

  // Strip, with a marker shaped like the weather standing in the gap.
  pixelBars(ctx, f, { values, area: STRIP, now: p.now, past: c.mid, future: c.shade === c.dark ? c.mid : c.shade, hollow: c.shade === c.dark });
  const mx = slotX(STRIP, HOURS, f.pos);
  const my = STRIP.y + STRIP.h - 30;
  ctx.fillStyle = c.ink;
  ctx.strokeStyle = c.ink;
  ctx.beginPath();
  if (p.weather === 'rain') {
    ctx.moveTo(mx, my - 40);
    ctx.bezierCurveTo(mx + 9, my - 20, mx + 25, my - 12, mx + 25, my + 6);
    ctx.arc(mx, my + 5, 25, 0, Math.PI);
    ctx.bezierCurveTo(mx - 25, my - 12, mx - 9, my - 20, mx, my - 40);
    ctx.fill();
  } else if (p.weather === 'storm') {
    ctx.fillStyle = c.accent;
    for (const [i, [x, y]] of [[8, -40], [-20, 4], [-2, 4], [-9, 30], [20, -12], [3, -12]].entries()) i ? ctx.lineTo(mx + x, my + y) : ctx.moveTo(mx + x, my + y);
    ctx.fill();
  } else if (p.weather === 'snow') {
    ctx.lineWidth = f.px * 1.9;
    for (let a = 0; a < 6; a++) {
      const [cx, sy] = [Math.cos((a * Math.PI) / 3 + Math.PI / 6), Math.sin((a * Math.PI) / 3 + Math.PI / 6)];
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + cx * 28, my + sy * 28);
      for (const side of [-1, 1]) {
        ctx.moveTo(mx + cx * 15, my + sy * 15);
        ctx.lineTo(mx + cx * 23 - sy * side * 9, my + sy * 23 + cx * side * 9);
      }
    }
    ctx.stroke();
  } else if (night > 0.5) {
    ctx.fillStyle = c.accent;
    crescent(ctx, mx, my, 24);
  } else {
    ctx.fillStyle = c.accent;
    ctx.arc(mx, my, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = f.px * 1.7;
    ctx.beginPath();
    for (let a = 0; a < 8; a++) {
      const r = (a * Math.PI) / 4 + f.u * (Math.PI / 4);
      ctx.moveTo(mx + Math.cos(r) * 22, my + Math.sin(r) * 22);
      ctx.lineTo(mx + Math.cos(r) * 30, my + Math.sin(r) * 30);
    }
    ctx.stroke();
  }
}

export default function HourlyForecast(p: Params) {
  const values = useMemo(() => strip(p), [p.weather, p.peak, p.amount]);
  const scrub = useScrub(HOURS, p.now);
  const h = scrub.index;
  const strong = values[h] > 0.55;
  const condition = strong ? p.heavy : p.calm;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p, values)}
      pixels={(ctx, f) => paintPixels(ctx, f, p, values)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 160 } : null, label: 'Hour', valueText: `${hourLabel(h)}, ${Math.round(temperature(p, h))} degrees, ${condition}` }}
    >
      {p.showTitle && <div style={{ position: 'absolute', left: 50, top: 42, width: 330, fontFamily: family }}>
        <div style={{ fontSize: p.place.length > 14 ? 28 : 38, lineHeight: 1.1, fontWeight: 500, letterSpacing: '-0.01em' }}>{p.place}</div>
        <div style={{ fontSize: 26, lineHeight: 1.3 }}>{condition}</div>
      </div>}
      {p.showStrip && <div style={{ position: 'absolute', left: clamp(slotX(STRIP, HOURS, h), 80, 640), top: STRIP.y - 44, transform: 'translateX(-50%)', fontFamily: family, fontSize: 28, lineHeight: 1, whiteSpace: 'nowrap' }}>{hourLabel(h)}</div>}
      {p.showStrip && [0, 6, 12, 18].map((n) => (
        <div key={n} style={{ position: 'absolute', left: slotX(STRIP, HOURS, n) - 9, top: STRIP.y + STRIP.h + 12, fontFamily: family, fontSize: 21, lineHeight: 1, opacity: 0.68, whiteSpace: 'nowrap' }}>
          {hourLabel(n)}
        </div>
      ))}
    </PixelWidget>
  );
}
