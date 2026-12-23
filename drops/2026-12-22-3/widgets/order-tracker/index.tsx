// Order tracker widget: the trip from grill to door, one bar per minute. Point at
// a minute and the courier is in the kitchen, on the road or at your door.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, lumGradient, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Order Tracker Widget',
  description: 'Lock-screen order tracker: a courier rides a dithered night street. Point at a minute to see them at the grill, on the road or at your door.',
  tags: ['food delivery', 'order tracking', 'eta', 'courier', 'moped', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#1A0A06',
  shade: '#7B1F0D',
  mid: '#F0560F',
  light: '#FFC46B',
  ink: '#FFEDE0',
  accent: '#FF2E63',
  backdrop: '#F2A541',
}).extend({
  shop: text('Restaurant').default('Brasa Grill'),
  cooking: text('Status: kitchen').default('On the grill'),
  riding: text('Status: road').default('Rosa is on the way'),
  arrived: text('Status: door').default('At your door'),
  unit: text('Unit').default('min'),
  now: num(0, 23, 1, 'Minute now').default(12),
  type: font('Font').default('fraunces'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'on-the-grill': { now: 3, shop: 'Brasa Grill' },
  delivered: { now: 23, dark: '#2A0A10', shade: '#8E1730', mid: '#E3173E', light: '#F5C6AA', ink: '#FFE8E0', accent: '#F7B32B', backdrop: '#E9B9A0' },
  'late-ramen': {
    shop: 'Tanuki Ramen', cooking: 'Broth is on', riding: 'Kenji is riding', now: 16, type: 'outfit',
    dark: '#12001F', shade: '#4B1080', mid: '#B026FF', light: '#FFC2EC', ink: '#FBEFFF', accent: '#FFD600', backdrop: '#C9A6E8',
  },
  'fresh-greens': {
    shop: 'Leaf & Grain', cooking: 'Tossing your bowl', riding: 'Sam is on the way', now: 9, type: 'bricolage',
    dark: '#1C2B1A', shade: '#2F7A3D', mid: '#8CCB5E', light: '#FFF3B8', ink: '#FFFBE6', accent: '#FF7A00', backdrop: '#FFE09A',
  },
  'just-the-ride': { showNumber: false, showStrip: false },
};

const MINUTES = 24;
const RIDE = [7, 20] as const; // leaves the kitchen, reaches the door
const KERB = 452;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const TILE = 720;
const VALUES = Array.from({ length: MINUTES }, (_, i) => 0.1 + 0.9 * (1 - i / (MINUTES - 1)));
type C2D = CanvasRenderingContext2D;

/** With the strip off, the street drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
const riding = (pos: number) => pos > RIDE[0] && pos < RIDE[1];
/** Distance travelled: position in the trip, plus one whole street tile per loop while moving. */
const travel = (f: Frame) => (clamp(f.pos, RIDE[0], RIDE[1]) - RIDE[0]) * 130 + (riding(f.pos) ? f.u * TILE : 0);
const shopX = (pos: number) => 34 - Math.max(0, pos - RIDE[0]) * 420;
const homeX = (pos: number) => 408 + Math.max(0, RIDE[1] - pos) * 420;

/** Repeating row of buildings. x is drawn twice so the tile wraps. */
function street(ctx: C2D, f: Frame, o: { offset: number; seed: number; count: number; base: number; min: number; max: number; tone: number; windows: number }) {
  const w = TILE / o.count;
  const shift = ((o.offset % TILE) + TILE) % TILE;
  for (let k = 0; k < o.count * 2 + 1; k++) {
    const i = k % o.count;
    const x = k * w - shift;
    if (x > f.w || x + w < 0) continue;
    const h = mix(o.min, o.max, scatter(i, o.seed));
    ctx.fillStyle = lum(o.tone);
    ctx.fillRect(x, o.base - h, w + 1, h);
    if (scatter(i, o.seed + 1) > 0.55) {
      // Water tank or stair hut.
      ctx.fillRect(x + w * 0.2, o.base - h - 22, w * 0.3, 14);
      ctx.fillRect(x + w * 0.24, o.base - h - 10, 3, 10);
      ctx.fillRect(x + w * 0.44, o.base - h - 10, 3, 10);
    }
    if (!o.windows) continue;
    const cols = Math.floor((w - 16) / 22);
    for (let r = 0; r < Math.floor((h - 60) / 28); r++)
      for (let c = 0; c < cols; c++) {
        const id = i * 97 + r * 13 + c;
        if (scatter(id, 31) > o.windows) continue;
        const blink = scatter(id, 32) > 0.9 && f.cycle(1, scatter(id, 33)) < 0.3;
        ctx.fillStyle = lum(blink ? 0.33 : scatter(id, 34) > 0.4 ? 0.8 : 0.55);
        ctx.fillRect(x + 12 + c * 22, o.base - h + 16 + r * 28, 11, 15);
      }
  }
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  ctx.translate(0, drop(p));
  const go = travel(f);
  // City glow, with smoke drifting through it.
  const ox = f.wave(1) * 0.12;
  shadeArea(ctx, { x: 0, y: -drop(p), w: f.w, h: KERB + drop(p) }, (x, y) => {
    const v = (y + drop(p)) / (KERB + drop(p));
    const n = softNoise(x / 170 + ox, y / 60 + f.wave(1, 0.25) * 0.05, 13);
    return mix(0.02, 0.74, v ** 1.5) + (n - 0.5) * 0.34 * (0.3 + v);
  });
  street(ctx, f, { offset: (clamp(f.pos, RIDE[0], RIDE[1]) - RIDE[0]) * 26, seed: 3, count: 9, base: KERB, min: 120, max: 236, tone: 0.3, windows: 0 });
  street(ctx, f, { offset: go, seed: 11, count: 5, base: KERB, min: 92, max: 190, tone: 0.09, windows: 0.5 });

  // Kitchen: a hatch full of fire. It throws light across the pavement.
  const kx = shopX(f.pos);
  const fire = 0.9 + 0.1 * f.wave(6);
  if (kx > -420) {
    ctx.fillStyle = lum(0.05);
    ctx.fillRect(kx, KERB - 210, 330, 210);
    ctx.fillRect(kx + 290, KERB - 240, 32, 40);
    ctx.fillStyle = lum(0.24);
    ctx.fillRect(kx, KERB - 210, 330, 8);
    // Sign board.
    ctx.fillStyle = lum(0.62);
    ctx.fillRect(kx + 24, KERB - 192, 282, 34);
    // Awning.
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = lum(i % 2 ? 0.95 : 0.4);
      ctx.beginPath();
      ctx.moveTo(kx + 22 + i * 28.6, KERB - 148);
      ctx.lineTo(kx + 22 + (i + 1) * 28.6, KERB - 148);
      ctx.lineTo(kx + 14 + (i + 1) * 30.2, KERB - 122);
      ctx.arc(kx + 14 + (i + 0.5) * 30.2, KERB - 122, 15.1, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = lumGradient(ctx, KERB - 118, KERB - 44, [[0, 0.5 * fire], [1, 0.98 * fire]]);
    ctx.fillRect(kx + 34, KERB - 112, 170, 66);
    ctx.fillStyle = lum(0.62);
    ctx.fillRect(kx + 226, KERB - 104, 62, 104);
    ctx.fillStyle = lum(0.95);
    ctx.fillRect(kx + 236, KERB - 94, 42, 48);
    ctx.fillStyle = lum(0.24);
    ctx.fillRect(kx + 26, KERB - 46, 186, 8);
    // Cook in the hatch.
    ctx.fillStyle = lum(0.03);
    ctx.fillRect(kx + 84, KERB - 78, 34, 34);
    ctx.beginPath();
    ctx.arc(kx + 101, KERB - 86, 10, 0, 7);
    ctx.fill();
    ctx.fillRect(kx + 91, KERB - 108, 20, 15);
    ctx.fillRect(kx + 112, KERB - 70 + f.wave(3) * 3, 36, 6);
  }

  // Home: brick front, stoop and a door that opens when the courier arrives.
  const hx = homeX(f.pos);
  if (hx < f.w + 20) {
    const here = clamp((f.pos - RIDE[1]) / 1.5);
    ctx.fillStyle = lum(0.12);
    ctx.fillRect(hx, KERB - 226, 330, 226);
    ctx.fillStyle = lum(0.24);
    for (let r = 0; r < 20; r++) for (let c = 0; c < 9; c++) if (scatter(r * 11 + c, 41) > 0.55) ctx.fillRect(hx + c * 38 + (r % 2) * 18, KERB - 220 + r * 11, 20, 3);
    ctx.fillStyle = lum(0.42);
    ctx.fillRect(hx - 8, KERB - 234, 346, 11);
    for (const [wx, wy] of [[30, 200], [128, 200], [226, 200], [30, 108], [226, 108]]) {
      ctx.fillStyle = lum(0.42);
      ctx.fillRect(hx + wx - 5, KERB - wy - 5, 58, 66);
      ctx.fillStyle = lum(wx === 128 ? 0.06 : 0.86);
      ctx.fillRect(hx + wx, KERB - wy, 48, 54);
      ctx.fillStyle = lum(0.06);
      ctx.fillRect(hx + wx + 23, KERB - wy, 3, 54);
      ctx.fillRect(hx + wx, KERB - wy + 24, 48, 3);
    }
    ctx.fillStyle = lum(0.42);
    ctx.fillRect(hx + 118, KERB - 122, 68, 104);
    ctx.fillStyle = lum(mix(0.3, 1, here));
    ctx.fillRect(hx + 125, KERB - 114, 54, 96);
    if (here > 0.5) {
      // Someone waiting in the light.
      ctx.fillStyle = lum(0.03);
      ctx.beginPath();
      ctx.arc(hx + 152, KERB - 84, 10, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(hx + 138, KERB - 72, 28, 54, 8);
      ctx.fill();
    }
    ctx.fillStyle = lum(0.5);
    ctx.fillRect(hx + 104, KERB - 18, 96, 9);
    ctx.fillRect(hx + 92, KERB - 9, 120, 9);
  }

  // Pavement and wet road: the glow comes back as broken horizontal streaks.
  const warm = kx > -420 ? kx + 120 : hx < f.w ? hx + 152 : 270;
  shadeArea(ctx, { x: 0, y: KERB, w: f.w, h: PANEL - KERB }, (x, y) => {
    if (y < KERB + 9) return 0.4;
    if (y < KERB + 13) return 0.04;
    const n = softNoise((x + go) / 60, y / 4, 23);
    const glow = Math.exp(-(((x - warm) / 170) ** 2));
    return 0.1 + glow * 0.34 + (n - 0.5) * (0.3 + glow * 0.5);
  });
  ctx.fillStyle = lum(0.8);
  for (let i = -1; i < 7; i++) ctx.fillRect(i * 120 - (go % 120) + 20, KERB + 60, 56, 5);
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

function steam(ctx: C2D, f: Frame, x: number, y: number, o: { n: number; rise: number; drift: number; size: number; colors: [string, string]; salt: number }) {
  for (let i = 0; i < o.n; i++) {
    const u = f.cycle(2 + (i % 2), scatter(i, o.salt));
    if (u > 0.92) continue;
    ctx.fillStyle = u < 0.5 ? o.colors[0] : o.colors[1];
    const s = Math.max(f.px, o.size * Math.sin(Math.PI * Math.min(1, u + 0.25)));
    ctx.beginPath();
    ctx.arc(x + (scatter(i, o.salt + 1) - 0.5) * 14 - o.drift * u + Math.sin(u * 7 + i) * 5, y - o.rise * u, s, 0, 7);
    ctx.fill();
  }
}

/** Courier on a moped facing right; wheels touch y. */
function moped(ctx: C2D, f: Frame, x: number, y: number, moving: boolean) {
  const { c } = f;
  const hop = moving ? Math.round(Math.max(0, f.wave(12)) * 1.4) * f.px * 0.7 : 0;
  ctx.save();
  ctx.translate(x, y);
  const wheel = (wx: number) => {
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(wx, -20, 21, 0, 7);
    ctx.fill();
    ctx.strokeStyle = c.light;
    ctx.lineWidth = f.px * 1.3;
    ctx.beginPath();
    ctx.arc(wx, -20, 12, 0, 7);
    ctx.stroke();
    const a = moving ? f.u * Math.PI * 2 * 9 : 0.6;
    ctx.beginPath();
    for (const k of [0, Math.PI / 2]) {
      ctx.moveTo(wx - Math.cos(a + k) * 11, -20 - Math.sin(a + k) * 11);
      ctx.lineTo(wx + Math.cos(a + k) * 11, -20 + Math.sin(a + k) * 11);
    }
    ctx.stroke();
  };
  wheel(28);
  wheel(146);
  ctx.translate(0, -hop);
  const shape = (fill: string, pts: [number, number][]) => {
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px * 3;
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  // Fork and front shield, floor, rear body, seat.
  shape(c.ink, [[122, -98], [132, -98], [146, -52], [156, -40], [140, -34], [128, -46]]);
  shape(c.mid, [[8, -50], [30, -62], [66, -60], [78, -34], [132, -36], [128, -24], [66, -20], [46, -28], [22, -40]]);
  shape(c.dark, [[24, -72], [80, -72], [74, -62], [28, -62]]);
  // Hot bag, with the brand's stripe.
  shape(c.accent, [[-14, -130], [36, -130], [36, -74], [-14, -74]]);
  ctx.fillStyle = c.ink;
  ctx.fillRect(-14, -112, 50, 6);
  ctx.fillStyle = c.light;
  ctx.fillRect(-14, -102, 50, 6);
  // Rider: leg, torso, arm, helmet.
  shape(c.shade, [[54, -84], [92, -80], [102, -44], [114, -38], [112, -30], [90, -32], [80, -62], [54, -68]]);
  shape(c.light, [[54, -128], [80, -132], [88, -112], [80, -76], [50, -74]]);
  shape(c.light, [[72, -124], [84, -120], [104, -104], [128, -104], [128, -94], [100, -94], [74, -108]]);
  ctx.fillStyle = c.dark;
  ctx.fillRect(118, -112, 14, 8);
  ctx.beginPath();
  ctx.arc(78, -150, 22, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(78, -151, 18, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.fillRect(80, -156, 17, 11);
  ctx.fillStyle = c.ink;
  ctx.fillRect(86, -153, 8, f.px);
  // Lamp and its beam on the road.
  ctx.fillStyle = c.ink;
  ctx.fillRect(134, -84, 10, 10);
  if (moving)
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = c.light;
      ctx.fillRect(152 + i * 12, -80 + i * 4.2 + (i % 2) * 5, f.px, f.px);
      if (i > 2) ctx.fillRect(152 + i * 12, -78 + i * 1.6, f.px, f.px);
    }
  ctx.restore();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  ctx.save();
  ctx.translate(0, drop(p));
  const moving = riding(f.pos);
  const kx = shopX(f.pos);
  if (kx > -420) {
    // Flames in the hatch, sparks up the chimney.
    for (let i = 0; i < 11; i++) {
      const h = 16 + 16 * Math.abs(f.wave(3 + (i % 4), scatter(i, 50)));
      const x = kx + 42 + i * 14.6;
      if (x > kx + 78 && x < kx + 122) continue;
      for (const [k, col] of [[1, c.mid], [0.55, c.ink]] as const) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x - 7 * k, KERB - 46);
        ctx.quadraticCurveTo(x - 7 * k, KERB - 46 - h * 0.5 * k, x + 2, KERB - 46 - h * k);
        ctx.quadraticCurveTo(x + 8 * k, KERB - 46 - h * 0.4 * k, x + 7 * k, KERB - 46);
        ctx.fill();
      }
    }
    // Knife and fork on the sign: the name itself is in the header.
    ctx.fillStyle = c.dark;
    for (let i = 0; i < 9; i++) ctx.fillRect(kx + 44 + i * 28, KERB - 179, i % 3 === 1 ? 20 : 12, 8);
    steam(ctx, f, kx + 310, KERB - 244, { n: 16, rise: 90, drift: -90, size: 9, colors: [c.light, c.shade], salt: 60 });
  }

  // Courier: parked by the hatch, centred on the road, then at the stoop.
  const arrive = clamp((f.pos - RIDE[1]) / 1.5);
  const leave = clamp((f.pos - RIDE[0] + 2) / 2);
  const x = mix(mix(430, 262, leave), 210, arrive);
  const y = KERB + 58;
  if (moving) {
    ctx.fillStyle = c.light;
    for (let i = 0; i < 9; i++) {
      const u = f.cycle(4 + (i % 3), scatter(i, 70));
      const len = 24 + scatter(i, 71) * 50;
      ctx.fillStyle = i % 3 ? c.mid : c.light;
      ctx.fillRect(x - 40 - u * 240, y - 16 - scatter(i, 72) * 120, len * (1 - u), f.px);
    }
  }
  steam(ctx, f, x + 10, y - 136, { n: 10, rise: moving ? 34 : 70, drift: moving ? 130 : 8, size: 7, colors: [c.ink, c.light], salt: 80 });
  moped(ctx, f, x, y, moving);

  if (arrive > 0.6) {
    // Doorbell rings.
    const bx = homeX(f.pos) + 152;
    for (const phase of [0, 0.5]) {
      const u = f.cycle(3, phase);
      if (u > 0.7) continue;
      ctx.strokeStyle = u < 0.35 ? c.ink : c.accent;
      ctx.lineWidth = f.px * 1.4;
      for (const side of [0, Math.PI]) {
        ctx.beginPath();
        ctx.arc(bx, KERB - 134, 14 + u * 36, side - 0.6, side + 0.6);
        ctx.stroke();
      }
    }
  }

  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(MINUTES - 1 - Math.round(f.pos)), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: a flame that keeps burning until it arrives.
  const mx = slotX(STRIP, MINUTES, f.pos);
  const my = STRIP.y + STRIP.h;
  for (const [k, col] of [[1, c.mid], [0.72, c.light], [0.42, c.ink]] as const) {
    const lick = f.wave(4, k) * 3;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(mx + lick, my - 70 * k);
    ctx.bezierCurveTo(mx + 6 * k + lick, my - 48 * k, mx + 27 * k, my - 38 * k, mx + 25 * k, my - 20 * k);
    ctx.bezierCurveTo(mx + 24 * k, my - 6 * k, mx + 12 * k, my, mx, my);
    ctx.bezierCurveTo(mx - 14 * k, my, mx - 25 * k, my - 8 * k, mx - 25 * k, my - 22 * k);
    ctx.bezierCurveTo(mx - 25 * k, my - 34 * k, mx - 16 * k, my - 36 * k, mx - 14 * k, my - 48 * k);
    ctx.bezierCurveTo(mx - 6 * k, my - 44 * k, mx - 2 * k, my - 54 * k, mx + lick, my - 70 * k);
    ctx.fill();
  }
}

export default function OrderTracker(p: Params) {
  const scrub = useScrub(MINUTES, p.now);
  const i = scrub.index;
  const left = MINUTES - 1 - i;
  const status = i <= RIDE[0] ? p.cooking : i < RIDE[1] ? p.riding : p.arrived;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Minute of the order', valueText: `${left} ${p.unit} left, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(left), 138) + 26, top: 158, fontFamily: family, fontSize: 34, lineHeight: 1, fontWeight: 600 }}>{p.unit}</div>}
      {p.showTitle && <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 330, fontFamily: family }}>
        <div style={{ fontSize: p.shop.length > 14 ? 28 : 36, lineHeight: 1.1, fontWeight: 600 }}>{p.shop}</div>
        <div style={{ fontSize: 25, lineHeight: 1.35 }}>{status}</div>
      </div>}
      {p.showStrip && [['Kitchen', 0], ['Road', RIDE[0] + 1], ['Door', RIDE[1]]].map(([label, n]) => (
        <div key={label} style={{ position: 'absolute', left: slotX(STRIP, MINUTES, Number(n)) - 9, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.72 }}>
          {label}
        </div>
      ))}
    </PixelWidget>
  );
}
