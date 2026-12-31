// My Wash widget: your machine at the launderette, one bar per minute of the
// cycle. Point at a minute and the drum fills, foams, rinses, spins or stands open.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'My Wash Widget',
  description: 'Home-screen timer for a wash: your drum in dithered pixels with the minutes left. Point at a minute to see it fill, foam, rinse, spin or stand open on a clean load.',
  tags: ['laundry', 'washing machine', 'timer', 'minutes left', 'launderette', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#170E30',
  shade: '#4B389E',
  mid: '#A08CEC',
  light: '#EEE4FF',
  ink: '#FFFFFF',
  accent: '#3FE0CF',
  backdrop: '#F4B5CC',
}).extend({
  machine: text('Machine').default('Washer 9'),
  filling: text('Status: fill').default('Filling up'),
  washing: text('Status: wash').default('Washing at 40°'),
  rinsing: text('Status: rinse').default('Rinsing'),
  spinning: text('Status: spin').default('Last spin'),
  done: text('Status: done').default('Done, door’s open'),
  unit: text('Unit').default('min'),
  now: num(0, 28, 1, 'Minute now').default(10),
  type: font('Font').default('outfit'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'last-spin': { now: 25, backdrop: '#CDBFF2' },
  'load-ready': { now: 28, dark: '#0B2A2E', shade: '#1D6C70', mid: '#6CC9BD', light: '#E2FFF6', ink: '#FFFFFF', accent: '#FFB3CE', backdrop: '#F9D9A8' },
  'cherry-hotel': { machine: 'Hotel linen, load 3', washing: 'Sheets at 60°', now: 13, type: 'dmserif', dark: '#2A0710', shade: '#94142F', mid: '#F0788A', light: '#FFE3D6', ink: '#FFF8F2', accent: '#FFC23D', backdrop: '#EBC4AF' },
  'citrus-dorm': { machine: 'Block C, washer 2', washing: 'Cold wash', now: 18, type: 'bricolage', dark: '#2B1A05', shade: '#A3490B', mid: '#FFA62B', light: '#FFF0BF', ink: '#FFFBEA', accent: '#7FE36A', backdrop: '#CFE6B4' },
  'just-the-drum': { showNumber: false, showStrip: false, now: 8 },
};

const SLOTS = 29;
const WASH = 3, RINSE = 15, SPIN = 20, DONE = 28;
const FLOOR = 496;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
/** Drum speed for each minute. */
const VALUES = Array.from({ length: SLOTS }, (_, i) =>
  i >= DONE ? 0.05 : i < WASH ? 0.14 + i * 0.05 : i < RINSE ? 0.4 + 0.1 * Math.sin(i * 2.1) : i < SPIN ? 0.28 + 0.07 * Math.sin(i * 2.6) : 0.52 + 0.48 * clamp((i - SPIN) / 5),
);
type C2D = CanvasRenderingContext2D;

const M = { x: 218, w: 284, top: 204 }; // your machine
const HOLE = { x: 360, y: 382, r: 82, ring: 112 };

/** With the strip off, the room drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);

/** Everything about the cycle at a (fractional) minute. */
function cycleAt(pos: number) {
  const spin = clamp((pos - SPIN) / 2.5) * (1 - clamp((pos - DONE + 1) / 0.8));
  const open = clamp((pos - DONE + 0.7) / 0.7);
  const water = pos < WASH ? mix(0.02, 0.5, pos / WASH) : pos < RINSE ? 0.5 : pos < SPIN ? 0.5 + 0.16 * Math.sin(((pos - RINSE) / (SPIN - RINSE)) * Math.PI) : 0.5 * (1 - clamp((pos - SPIN) / 1.2));
  const suds = clamp((pos - WASH + 1) / 7) * (1 - clamp((pos - RINSE) / 3.4));
  return { spin, open, water, suds };
}

const shake = (f: Frame, spin: number) => (spin > 0.5 ? Math.round(f.wave(27) * 1.4) * f.px : 0);

function machineBody(ctx: C2D, x: number, w: number, top: number, tone: number) {
  ctx.fillStyle = lum(0);
  ctx.beginPath();
  ctx.roundRect(x - 6, top - 6, w + 12, FLOOR - top + 6, 26);
  ctx.fill();
  ctx.fillStyle = lum(tone);
  ctx.beginPath();
  ctx.roundRect(x, top, w, FLOOR - top - 8, 21);
  ctx.fill();
  // Shaded right side and kick plate
  ctx.fillStyle = lum(tone - 0.2);
  ctx.fillRect(x + w - 20, top + 22, 12, FLOOR - top - 60);
  ctx.fillRect(x + 14, FLOOR - 30, w - 28, 6);
  // Panel
  ctx.fillStyle = lum(1 / 3);
  ctx.beginPath();
  ctx.roundRect(x + 14, top + 12, w - 28, 48, 10);
  ctx.fill();
  ctx.fillStyle = lum(tone);
  ctx.fillRect(x + 24, top + 22, 62, 28);
  ctx.fillStyle = lum(0);
  ctx.fillRect(x + 36, top + 38, 38, 5);
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const D = drop(p);
  ctx.translate(0, D);
  const s = cycleAt(f.pos);
  // Tiled wall: dark behind the type, lit from the machines upwards.
  shadeArea(ctx, { x: 0, y: -D, w: f.w, h: FLOOR + D }, (x, y) => {
    const v = clamp((y + D) / (FLOOR + D));
    const lamp = Math.exp(-(((x - 360) / 250) ** 2) - ((y - 250) / 150) ** 2);
    const moon = p.showStrip ? 0 : Math.exp(-(((x - 565) / 105) ** 2) - ((y + 52) / 95) ** 2) * (0.4 + 0.05 * f.wave(2));
    const groutX = (x + 6) % 60 < 4, groutY = (y + D + 12) % 60 < 4;
    return mix(0.03, 0.3, v ** 1.4) + lamp * (0.2 + s.open * 0.2) + moon + (groutX || groutY ? 0.09 : 0);
  });
  // Floor, with the lit panels smeared across it
  shadeArea(ctx, { x: 0, y: FLOOR - 4, w: f.w, h: PANEL - FLOOR + 4 }, (x, y) => {
    if (y < FLOOR + 2) return 0;
    const glow = Math.exp(-(((x - 360) / 150) ** 2)) * (0.45 + s.open * 0.3);
    return 0.16 + glow + (softNoise(x / 50 + f.wave(1) * 0.1, y / 4, 9) - 0.5) * 0.3;
  });

  // Neighbours: one tumbling, one waiting for a customer.
  for (const [k, x] of [[0, -92], [1, 528]] as const) {
    machineBody(ctx, x, M.w, M.top + 10, 0.52);
    const cx = x + M.w / 2, cy = HOLE.y + 6;
    ctx.fillStyle = lum(0);
    ctx.beginPath(); ctx.arc(cx, cy, HOLE.ring + 5, 0, 7); ctx.fill();
    ctx.fillStyle = lum(0.68);
    ctx.beginPath(); ctx.arc(cx, cy, HOLE.ring, 0, 7); ctx.fill();
    ctx.fillStyle = lum(0.04);
    ctx.beginPath(); ctx.arc(cx, cy, HOLE.r, 0, 7); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, HOLE.r, 0, 7); ctx.clip();
    if (k === 0)
      for (let i = 0; i < 5; i++) {
        const a = f.u * Math.PI * 2 * 3 + i * 1.25;
        ctx.fillStyle = lum([0.75, 0.4, 0.95, 0.55, 0.3][i]);
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46, 32, 21, a + 1, 0, 7); ctx.fill();
      }
    ctx.restore();
  }

  // Yours, brighter than the rest
  const dx = shake(f, s.spin);
  ctx.translate(dx, 0);
  machineBody(ctx, M.x, M.w, M.top, 0.88);
  ctx.fillStyle = lum(0);
  ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.ring + 6, 0, 7); ctx.fill();
  ctx.fillStyle = lum(s.open > 0.5 ? 0.5 : 1);
  ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.ring, 0, 7); ctx.fill();
  ctx.fillStyle = lum(0.62);
  ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.r + 11, 0, 7); ctx.fill();
  ctx.fillStyle = lum(0);
  ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.r + 5, 0, 7); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.r, 0, 7); ctx.clip();
  shadeArea(ctx, { x: HOLE.x - HOLE.r, y: HOLE.y - HOLE.r, w: HOLE.r * 2, h: HOLE.r * 2 }, (x, y) => {
    const q = Math.hypot(x - HOLE.x, y - HOLE.y) / HOLE.r;
    if (q > 1) return null;
    const surface = HOLE.y + HOLE.r - s.water * HOLE.r * 2 + Math.sin(x / 15 + f.u * Math.PI * 2 * 4) * 4;
    if (y > surface && s.water > 0.03) return 0.42 + 0.14 * Math.sin(x / 11 + y / 6 + f.u * Math.PI * 2 * 3);
    return s.open > 0.5 ? mix(0.62, 0.3, q) : 0.05 + 0.16 * q * q;
  });
  ctx.restore();
  ctx.translate(-dx, 0);

  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL + D);
}

// Laundry, about 80 units across, drawn round 0,0.
const TEE = 'M-42,-20 L-17,-37 Q0,-23 17,-37 L42,-20 L33,2 L21,-5 L22,37 Q0,42 -22,37 L-21,-5 L-33,2 Z';
const SOCK = 'M-19,-38 L14,-38 L14,-2 Q16,8 30,12 Q46,18 42,32 Q38,42 18,40 L-6,38 Q-23,34 -21,14 Z';
const TOWEL = 'M-38,-26 Q-14,-36 8,-26 Q26,-20 40,-28 Q34,0 40,26 Q18,34 -4,26 Q-22,20 -40,28 Q-34,0 -38,-26 Z';

function garment(ctx: C2D, f: Frame, d: string, x: number, y: number, rot: number, scale: number, fill: string, line: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  const path = new Path2D(d);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = line;
  ctx.lineWidth = (f.px * 2.6) / scale;
  ctx.stroke(path);
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.restore();
}

/** Rides up the left wall, then falls back across the drum. */
function tumble(u: number, R: number): [number, number] {
  const at = (deg: number): [number, number] => [Math.cos((deg * Math.PI) / 180) * R, Math.sin((deg * Math.PI) / 180) * R];
  if (u < 0.6) return at(50 + (u / 0.6) * 175);
  const v = (u - 0.6) / 0.4;
  const [ax, ay] = at(225), [bx, by] = at(50);
  return [mix(ax, bx, v), mix(ay, by, v * v)];
}

function bubble(ctx: C2D, f: Frame, x: number, y: number, r: number) {
  ctx.strokeStyle = f.c.light;
  ctx.lineWidth = f.px * 1.1;
  ctx.beginPath(); ctx.arc(x, y, Math.max(f.px * 1.5, r), 0, 7); ctx.stroke();
  if (r > 7) {
    ctx.fillStyle = f.c.ink;
    ctx.fillRect(x - r * 0.45, y - r * 0.45, f.px, f.px);
  }
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const s = cycleAt(f.pos);
  ctx.save();
  ctx.translate(0, drop(p));

  // Neon moon on the wall when there is room for it
  if (!p.showStrip) {
    for (const [w, col] of [[f.px * 4.4, c.shade], [f.px * 2.2, f.cycle(1) > 0.62 && f.cycle(1) < 0.65 ? c.mid : c.ink]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D('M582,-112 A62,62 0 1 0 622,-24 A50,50 0 0 1 582,-112 Z'));
    }
    pixelText(ctx, '24', 604, -98, 34, { color: c.accent, weight: 2.4 });
  }

  // Cat asleep on the neighbour's warm lid
  const cx = 612, cy = M.top + 4, breath = f.wave(2) > 0 ? f.px : 0;
  // Two passes: a dark outline, then the pale coat inside it.
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [col, grow] of [[c.dark, 8], [c.light, 0]] as const) {
    ctx.fillStyle = ctx.strokeStyle = col;
    ctx.lineWidth = 9 + grow;
    ctx.beginPath(); ctx.moveTo(cx + 40, cy - 10); ctx.quadraticCurveTo(cx + 66, cy - 8, cx + 62 + f.wave(2) * 5, cy - 30); ctx.stroke();
    ctx.lineWidth = Math.max(1, grow);
    for (const draw of [
      () => ctx.ellipse(cx, cy - 18, 46, 19 + breath, 0, 0, 7),
      () => ctx.arc(cx - 38, cy - 22, 18, 0, 7),
      () => { ctx.moveTo(cx - 55, cy - 28); ctx.lineTo(cx - 53, cy - 48); ctx.lineTo(cx - 39, cy - 38); ctx.lineTo(cx - 25, cy - 48); ctx.lineTo(cx - 21, cy - 28); ctx.closePath(); },
    ]) {
      ctx.beginPath();
      draw();
      ctx.fill();
      if (grow) ctx.stroke();
    }
  }
  ctx.fillStyle = c.dark;
  ctx.fillRect(cx - 49, cy - 20, 9, f.px); ctx.fillRect(cx - 32, cy - 20, 9, f.px);

  const dx = shake(f, s.spin);
  ctx.translate(dx, 0);

  // Display on the panel: the same minutes, and a knob that points at the stage
  const left = Math.max(0, SLOTS - 1 - Math.round(f.pos));
  ctx.fillStyle = c.dark;
  ctx.fillRect(M.x + 98, M.top + 17, 84, 38);
  pixelText(ctx, String(left).padStart(2, '0'), M.x + 118, M.top + 24, 24, { color: s.open > 0.5 && f.cycle(4) > 0.5 ? c.shade : c.accent, weight: 2.5 });
  const kx = M.x + 232, ky = M.top + 36, ka = -2.4 + (f.pos / (SLOTS - 1)) * 4.4;
  ctx.fillStyle = c.dark; ctx.beginPath(); ctx.arc(kx, ky, 18, 0, 7); ctx.fill();
  ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(kx, ky, 14, 0, 7); ctx.fill();
  ctx.strokeStyle = c.dark; ctx.lineWidth = f.px * 1.5;
  ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(kx + Math.sin(ka) * 11, ky - Math.cos(ka) * 11); ctx.stroke();

  // Inside the drum
  ctx.save();
  ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.r, 0, 7); ctx.clip();
  const load: [string, string, number][] = [[TEE, c.light, 0.8], [TOWEL, c.mid, 0.82], [SOCK, c.accent, 0.72], [TEE, c.ink, 0.74], [TOWEL, c.light, 0.7]];
  if (s.spin > 0.55) {
    // Pinned to the wall: bands of colour, too fast to pick out
    const a = f.u * Math.PI * 2 * 11;
    ctx.lineCap = 'butt';
    for (const [r, w, from, len, col] of [[64, 22, 0, 2.0, c.light], [64, 22, 2.2, 1.3, c.mid], [64, 22, 3.7, 0.7, c.accent], [64, 22, 4.6, 1.4, c.ink], [44, 10, 1, 1.7, c.mid], [44, 10, 3.4, 1.9, c.shade], [31, 6, 0.4, 2.2, c.shade]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, r, a + from, a + from + len); ctx.stroke();
    }
  } else if (s.open > 0.5) {
    // A clean pile at rest
    garment(ctx, f, TOWEL, HOLE.x - 30, HOLE.y + 48, 0.2, 0.95, c.mid, c.dark);
    garment(ctx, f, TEE, HOLE.x + 30, HOLE.y + 44, -0.35, 0.9, c.light, c.dark);
    garment(ctx, f, TOWEL, HOLE.x, HOLE.y + 66, 0, 1.1, c.ink, c.dark);
  } else {
    load.forEach(([d, col, k], i) => {
      const [x, y] = tumble(f.cycle(3, i / load.length), HOLE.r * 0.56);
      garment(ctx, f, d, HOLE.x + x, HOLE.y + y + 4, f.u * Math.PI * 2 * (i % 2 ? 2 : 3) + i * 1.7, k, col, c.dark);
    });
  }
  // Suds ride on the water and pile up through the wash
  if (s.suds > 0.05) {
    const surface = HOLE.y + HOLE.r - s.water * HOLE.r * 2;
    for (let i = 0; i < 44; i++) {
      const lift = scatter(i, 3) * 40 * s.suds;
      const x = HOLE.x - HOLE.r + scatter(i, 1) * HOLE.r * 2 + f.wave(1, scatter(i, 5)) * 7;
      const r = (6 + scatter(i, 2) * 11) * clamp(s.suds * 1.6 - scatter(i, 4) * 0.7);
      if (r < 3) continue;
      ctx.fillStyle = i % 4 === 0 ? c.light : c.ink;
      ctx.beginPath(); ctx.arc(x, surface - lift + f.wave(2, scatter(i, 6)) * 3, r, 0, 7); ctx.fill();
    }
  }
  ctx.restore();

  // Glass highlight, or the open door on its hinge
  ctx.lineCap = 'round';
  if (s.open < 0.5) {
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = f.px * 2.4;
    ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.r - 14, 3.35, 4.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(HOLE.x, HOLE.y, HOLE.r - 14, 4.35, 4.5); ctx.stroke();
    ctx.fillStyle = c.dark; ctx.beginPath(); ctx.roundRect(HOLE.x + 91, HOLE.y - 24, 28, 48, 9); ctx.fill();
    ctx.fillStyle = c.shade; ctx.beginPath(); ctx.roundRect(HOLE.x + 95, HOLE.y - 19, 20, 38, 6); ctx.fill();
  } else {
    const ex = HOLE.x - HOLE.ring - 34;
    for (const [w, col] of [[26, c.dark], [17, c.ink]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.ellipse(ex, HOLE.y, 34, HOLE.ring - 12, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = c.dark; ctx.fillRect(ex - 49, HOLE.y - 24, 17, 48);
    ctx.fillStyle = c.shade; ctx.fillRect(ex - 45, HOLE.y - 20, 9, 40);
    // Sparkles off the clean load
    for (let i = 0; i < 6; i++) {
      const u = f.cycle(2, scatter(i, 90));
      const r = 15 * Math.sin(Math.PI * u) * (0.6 + scatter(i, 91) * 0.6);
      const x = HOLE.x - 52 + scatter(i, 92) * 104, y = HOLE.y - 58 + scatter(i, 93) * 70;
      if (r < f.px * 1.4) continue;
      ctx.fillStyle = i % 3 ? c.ink : c.accent;
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
    }
  }

  // Bubbles slip out of the soap drawer while it foams
  if (s.suds > 0.25)
    for (let i = 0; i < 6; i++) {
      const u = f.cycle(1 + (i % 2), scatter(i, 40));
      if (u > 0.9) continue;
      bubble(ctx, f, M.x + 176 + scatter(i, 41) * 76 + Math.sin(u * 8 + i) * 7, M.top - 4 - u * 62, (4 + scatter(i, 42) * 9) * Math.min(1, u * 5));
    }
  // Rattle marks either side in the spin
  if (s.spin > 0.55) {
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = f.px * 1.3;
    for (const side of [-1, 1])
      for (let k = 0; k < 2; k++) {
        if (f.cycle(9, k * 0.5) > 0.6) continue;
        ctx.beginPath(); ctx.arc(M.x + M.w / 2, M.top + 74, M.w / 2 + 15 + k * 12, side > 0 ? -0.22 : Math.PI - 0.14, side > 0 ? 0.14 : Math.PI + 0.22); ctx.stroke();
      }
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(left), 52, 50, 124, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: the odd sock
  garment(ctx, f, SOCK, slotX(STRIP, SLOTS, f.pos) - 3, STRIP.y + STRIP.h - 34, f.wave(2) * 0.12, 0.8, c.accent, c.dark);
  ctx.save();
  ctx.translate(slotX(STRIP, SLOTS, f.pos) - 3, STRIP.y + STRIP.h - 34);
  ctx.rotate(f.wave(2) * 0.12);
  ctx.fillStyle = c.ink;
  ctx.fillRect(-16, -31, 28, 11);
  ctx.restore();
}

export default function MyWash(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const left = SLOTS - 1 - i;
  const status = i >= DONE ? p.done : i >= SPIN ? p.spinning : i >= RINSE ? p.rinsing : i >= WASH ? p.washing : p.filling;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 30, h: 140 } : null, label: 'Minute of the wash', valueText: `${left} ${p.unit} left, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(left), 124) + 24, top: 146, fontFamily: family, fontSize: 34, lineHeight: 1, fontWeight: 500 }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 330, fontFamily: family }}>
          <div style={{ fontSize: p.machine.length > 14 ? 30 : 38, lineHeight: 1.1, fontWeight: 800 }}>{p.machine}</div>
          <div style={{ fontSize: 26, lineHeight: 1.35, fontWeight: 500 }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        ([['Fill', 0], ['Wash', WASH + 1], ['Rinse', RINSE], ['Spin', SPIN + 1]] as const).map(([label, n]) => (
          <div key={label} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, n) - 9, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.76 }}>
            {label}
          </div>
        ))}
    </PixelWidget>
  );
}
