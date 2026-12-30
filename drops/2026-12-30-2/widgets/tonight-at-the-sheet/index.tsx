// Moth-night counter: one lit sheet in a wood from 9 pm to 4 am, one bar per half hour.
// Point at a time and the lamp, the people, the moon and the moths are where they were.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Tonight at the Sheet Widget',
  description: 'Live count from a moth night: a lamplit sheet in a dithered wood fills with moths as the night goes on. Point at a half hour to see who had landed and who had gone home.',
  tags: ['moth', 'nature', 'night', 'count', 'event', 'wildlife', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#0C1712',
  shade: '#2C5A3D',
  mid: '#93BE55',
  light: '#F4ECC2',
  ink: '#F3F6E4',
  accent: '#FF9F43',
  backdrop: '#CBD6B0',
}).extend({
  place: text('Place').default('Hollin Wood'),
  early: text('Status: before the lamp').default('Waiting for dark'),
  busy: text('Status: moths arriving').default('Lamp on, landing now'),
  late: text('Status: winding down').default('Nearly everyone is home'),
  unit: text('Unit').default('moths'),
  total: num(20, 999, 1, 'Count by 4 am').default(628),
  now: num(0, 14, 1, 'Half hour now').default(7),
  type: font('Font').default('familjen'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-arrivals': { now: 3, place: 'Saltmarsh Hide', total: 412, dark: '#1F1026', shade: '#6B2F56', mid: '#E8795E', light: '#FFDDB0', ink: '#FFEFE0', accent: '#FFC247', backdrop: '#F0B79A', type: 'fraunces' },
  'last-look': { now: 13, place: 'Cold Fell', total: 187, dark: '#101C27', shade: '#3A5C76', mid: '#9DBFD0', light: '#F1F4EE', ink: '#F4F8FA', accent: '#F2A65A', backdrop: '#C9D8DF' },
  'members-supper': { now: 8, place: 'The Old Orangery', busy: 'Supper, then the sheet', total: 846, dark: '#14100B', shade: '#5C4120', mid: '#CFA24A', light: '#F8E9BE', ink: '#FBF3DF', accent: '#FF7A3D', backdrop: '#DCC48C', type: 'bodoni' },
  'just-the-sheet': { showNumber: false, showStrip: false, now: 7 },
};

const SLOTS = 15;
const GROUND = 438;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const ARRIVE = [2, 9, 26, 52, 74, 92, 100, 88, 70, 54, 39, 27, 17, 10, 5];
const SUM = ARRIVE.reduce((a, b) => a + b, 0);
/** Share of the night's moths that have come by slot position `pos`. */
const share = (pos: number) => ARRIVE.reduce((s, v, i) => s + v * clamp(pos - i + 1), 0) / SUM;
const count = (p: Params, i: number) => Math.round(p.total * share(i));
const SHEET = { x: 322, y: 214, w: 318, h: 226 };
const LAMP = { x: 446, y: 262 };
type C2D = CanvasRenderingContext2D;

/** With the strip off, the view steps closer and the wood fills the card down to its edge. */
const NEAR = 1.24;
const stage = (ctx: C2D, p: Params) => {
  if (p.showStrip) return;
  ctx.translate(-122, widget.height - PANEL * NEAR);
  ctx.scale(NEAR, NEAR);
};
const topOf = (p: Params) => (p.showStrip ? 0 : -(widget.height - PANEL * NEAR) / NEAR - 4);
const lampOn = (pos: number) => clamp((pos - 0.5) * 3);
/** 1 at dusk and dawn, 0 in the middle of the night. */
const sky = (pos: number) => Math.max(clamp(1 - pos / 2.4), clamp((pos - 12.4) / 2.4) * 0.75);

function poly(ctx: C2D, pts: number[][]) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

/** A trunk with a flared foot and a few branches. */
function tree(ctx: C2D, x: number, w: number, top: number, base: number, seed: number) {
  const lean = (scatter(seed, 1) - 0.5) * 34;
  poly(ctx, [[x + lean, top], [x + lean + w * 0.7, top], [x + w * 0.9, base - 40], [x + w * 1.5, base], [x - w * 0.5, base], [x, base - 40]]);
  for (let i = 0; i < 4; i++) {
    const y = mix(top + 30, base - 150, (i + scatter(seed + i, 2)) / 4);
    const s = (i + seed) % 2 ? 1 : -1;
    const at = x + w * 0.4 + lean * ((base - y) / (base - top));
    const l = 34 + scatter(seed + i, 3) * 50;
    poly(ctx, [[at, y], [at + s * l, y - l * 0.8], [at + s * l * 1.15, y - l * 0.95], [at + s * 4, y - w * 0.35 - 6]]);
  }
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  stage(ctx, p);
  const top = topOf(p);
  const lit = lampOn(f.pos);
  const day = sky(f.pos);
  const hum = 1 + 0.02 * f.wave(9);
  // Sky: a low band of leftover light at each end of the night, mist round the lamp between them.
  shadeArea(ctx, { x: 0, y: top, w: f.w, h: GROUND - top }, (x, y) => {
    const v = (y - top) / (GROUND - top);
    const n = softNoise(x / 130 + f.wave(1) * 0.1, y / 44, 7) - 0.5;
    const glow = lit * Math.exp(-(((x - LAMP.x) / 260) ** 2) - ((y - LAMP.y - 60) / 170) ** 2);
    return 0.02 + day * 0.72 * v ** 1.6 + glow * 0.34 + n * (0.1 + day * 0.18) * v;
  });
  // Wood behind, then the moon: it comes up on the left, clears the trees and sets behind the sheet.
  const crown = p.showStrip ? 176 : top;
  ctx.fillStyle = lum(0.22);
  for (let i = 0; i < 11; i++) tree(ctx, i * 70 - 10 + scatter(i, 5) * 34, 9 + scatter(i, 6) * 7, crown + 26 + scatter(i, 7) * 40, GROUND, i);
  const m = clamp((f.pos - 1.5) / 11);
  const mx = mix(p.showStrip ? 74 : 120, 372, m);
  const my = mix(352, p.showStrip ? 210 : 74, Math.sin(m * Math.PI * 0.86));
  if (f.pos > 1.2) {
    ctx.fillStyle = lum(1);
    ctx.beginPath();
    ctx.arc(mx, my + 20, 24, 0, 7);
    ctx.fill();
    ctx.fillStyle = lum(0.72);
    for (const [dx, dy, r] of [[-7, -5, 6], [8, 6, 5], [5, -10, 3]]) {
      ctx.beginPath();
      ctx.arc(mx + dx, my + 20 + dy, r, 0, 7);
      ctx.fill();
    }
  }
  ctx.fillStyle = lum(0.08);
  for (const [x, w, s] of [[p.showStrip ? 20 : 106, 22, 31], [688, 24, 37]]) tree(ctx, x, w, crown, GROUND + 14, s);
  // Undergrowth closes the horizon.
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = lum(i % 3 ? 0.1 : 0.2);
    ctx.beginPath();
    ctx.ellipse(i * 30 - 8, GROUND + 4, 24, 12 + scatter(i, 9) * 20, 0, 0, 7);
    ctx.fill();
  }

  // Ground, with a pool of light under the sheet and the grass standing in it.
  shadeArea(ctx, { x: 0, y: GROUND, w: f.w, h: PANEL - GROUND }, (x, y) => {
    const k = (y - GROUND) / (PANEL - GROUND);
    const pool = lit * hum * Math.exp(-(((x - 440) / 210) ** 2) - ((y - GROUND - 22) / 46) ** 2);
    const n = softNoise(x / 24, y / 7, 19) - 0.5;
    return Math.max(0, 0.1 + day * 0.12 + pool * 0.62 + n * 0.24 * (1 - k) - k * k * 0.3);
  });

  // Two poles, a rope and the sheet itself.
  ctx.fillStyle = lum(0.05);
  ctx.fillRect(SHEET.x - 16, SHEET.y - 14, 9, SHEET.h + 34);
  ctx.fillRect(SHEET.x + SHEET.w + 8, SHEET.y - 14, 9, SHEET.h + 34);
  ctx.fillRect(SHEET.x - 16, SHEET.y - 6, SHEET.w + 32, 5);
  shadeArea(ctx, { x: SHEET.x - 4, y: SHEET.y, w: SHEET.w + 8, h: SHEET.h + 12 }, (x, y) => {
    const u = (x - SHEET.x) / SHEET.w;
    const v = (y - SHEET.y) / SHEET.h;
    const sway = f.wave(1, v * 0.3) * 2 * v;
    if (x < SHEET.x + sway || x > SHEET.x + SHEET.w + sway) return null;
    if (y > SHEET.y + SHEET.h + 4 + Math.sin(u * 26) * 5) return null;
    const fold = Math.sin(u * 40 + v * 2 + f.wave(1) * 0.3) * 0.09 + Math.sin(u * 17 - v) * 0.07;
    const near = Math.exp(-(((x - LAMP.x) / 190) ** 2) - ((y - LAMP.y) / 170) ** 2);
    return clamp(mix(0.3 + day * 0.2, 0.66 + near * 0.44 * hum, lit) + fold * (1.2 - near * 0.7));
  });
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

/** Moth seen from above: forewings, hindwings, body. `s` is half its wingspan. */
function moth(ctx: C2D, f: Frame, x: number, y: number, s: number, o: { fore: string; hind: string; rot?: number; open?: number; mark?: string; edge?: string; feelers?: boolean }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.rot ?? 0);
  const w = o.open ?? 1;
  const wing = (k: number, grow: number) => {
    const g = 1 + grow;
    poly(ctx, [[0, -s * 0.12 * g], [k * s * 0.62 * g * w, -s * 0.62 * g], [k * s * g * w, -s * 0.6 * g], [k * s * 0.92 * g * w, -s * 0.05 * g], [k * s * 0.5 * g * w, s * 0.2 * g], [0, s * 0.16 * g]]);
  };
  const back = (k: number, grow: number) => {
    const g = 1 + grow;
    poly(ctx, [[0, 0], [k * s * 0.66 * g * w, s * 0.06], [k * s * 0.7 * g * w, s * 0.44 * g], [k * s * 0.36 * g * w, s * 0.7 * g], [0, s * 0.34 * g]]);
  };
  if (o.edge) {
    ctx.fillStyle = o.edge;
    for (const k of [1, -1]) {
      const grow = (f.px * 1.1) / s;
      wing(k, grow);
      back(k, grow);
    }
  }
  ctx.fillStyle = o.hind;
  back(1, 0);
  back(-1, 0);
  ctx.fillStyle = o.fore;
  wing(1, 0);
  wing(-1, 0);
  const dark = f.c.dark;
  if (s > 24) {
    // Big enough to wear its pattern: scalloped bands, eyespots, feathered antennae.
    for (const k of [1, -1]) {
      ctx.fillStyle = o.mark ?? dark;
      for (let i = 0; i < 5; i++) ctx.fillRect(k * s * (0.72 + (i % 2) * 0.07) * w - f.px / 2, -s * 0.52 + i * s * 0.12, f.px, s * 0.12);
      for (let i = 0; i < 4; i++) ctx.fillRect(k * s * (0.27 + (i % 2) * 0.06) * w - f.px / 2, -s * 0.3 + i * s * 0.12, f.px, s * 0.12);
      ctx.beginPath();
      ctx.arc(k * s * 0.52 * w, -s * 0.26, s * 0.13, 0, 7);
      ctx.fill();
      ctx.fillStyle = f.c.ink;
      ctx.beginPath();
      ctx.arc(k * s * 0.52 * w, -s * 0.26, s * 0.065, 0, 7);
      ctx.fill();
      ctx.fillStyle = o.mark ?? dark;
      for (let i = 0; i < 4; i++) ctx.fillRect(k * s * (0.22 + i * 0.12) * w - f.px / 2, s * (0.48 - i * 0.07), s * 0.1, f.px);
    }
  }
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.12, Math.max(f.px * 0.7, s * 0.1), s * 0.46, 0, 0, 7);
  ctx.fill();
  if (o.feelers) {
    ctx.strokeStyle = o.edge ?? dark;
    ctx.lineWidth = f.px;
    for (const k of [1, -1]) {
      ctx.beginPath();
      ctx.moveTo(k * s * 0.04, -s * 0.3);
      ctx.quadraticCurveTo(k * s * 0.12, -s * 0.7, k * s * 0.42, -s * 0.86);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Someone in a coat and a hat, seen from behind or the side. Feet at y. */
function person(ctx: C2D, f: Frame, x: number, y: number, h: number, o: { coat: string; hat: string; face: 1 | -1; walk: number; torch?: boolean; pad?: boolean }) {
  const { c } = f;
  const u = h / 100;
  const step = o.walk ? Math.sin(o.walk * 9) * 9 * u : 0;
  const bob = o.walk ? -Math.abs(Math.sin(o.walk * 9)) * 3 * u : 0;
  const shape = (fill: string, draw: (g: number) => void) => {
    ctx.fillStyle = c.dark;
    draw(f.px * 1.1);
    ctx.fillStyle = fill;
    draw(0);
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = c.dark;
  ctx.fillRect(-10 * u + step, -26 * u, 8 * u, 26 * u);
  ctx.fillRect(3 * u - step, -26 * u, 8 * u, 26 * u);
  ctx.translate(0, bob);
  shape(o.coat, (g) => poly(ctx, [[-12 * u - g, -70 * u - g], [12 * u + g, -70 * u - g], [19 * u + g, -20 * u + g], [-19 * u - g, -20 * u + g]]));
  // Scarf, face and hat.
  shape(c.light, (g) => {
    ctx.beginPath();
    ctx.arc(o.face * 2 * u, -82 * u, 11 * u + g, 0, 7);
    ctx.fill();
  });
  shape(o.hat, (g) => {
    ctx.beginPath();
    ctx.arc(0, -86 * u, 13 * u + g, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-14 * u - g, -88 * u - g, 28 * u + g * 2, 5 * u + g);
  });
  ctx.fillStyle = o.hat;
  ctx.fillRect(-13 * u, -72 * u, 26 * u, 6 * u);
  // Arm: pointing at the sheet, holding a torch or a notebook.
  shape(o.coat, (g) => poly(ctx, [[o.face * 4 * u, -64 * u - g], [o.face * 26 * u + o.face * g, -56 * u - g], [o.face * 26 * u + o.face * g, -48 * u + g], [o.face * 2 * u, -50 * u + g]]));
  if (o.pad) {
    ctx.fillStyle = c.dark;
    ctx.fillRect(o.face > 0 ? 20 * u : -40 * u, -66 * u, 20 * u, 24 * u);
    ctx.fillStyle = c.ink;
    ctx.fillRect(o.face > 0 ? 23 * u : -37 * u, -63 * u, 14 * u, 18 * u);
  }
  if (o.torch) {
    ctx.fillStyle = c.accent;
    ctx.fillRect(o.face * 25 * u - 4 * u, -58 * u, 11 * u, 11 * u);
    ctx.fillStyle = c.light;
    for (let i = 1; i < 11; i++) for (const s of [-1, 1]) ctx.fillRect(o.face * (36 + i * 7) * u, (-52 + i * 2.4 + s * i * 1.9) * u, f.px, f.px);
  }
  ctx.restore();
}

/** Who came: where they stand, when they turn up and when they walk home. */
const CROWD = [
  { x: 262, y: 26, h: 104, come: -1, go: 99, face: 1 as const, pad: true },
  { x: 176, y: 44, h: 112, come: 0.2, go: 10.2, face: 1 as const, torch: true },
  { x: 108, y: 30, h: 100, come: 0.8, go: 8.6, face: 1 as const },
  { x: 138, y: 52, h: 68, come: 0.9, go: 8.4, face: 1 as const },
  { x: 668, y: 46, h: 108, come: 1.4, go: 11.4, face: -1 as const },
];
const HOME = 34; // moths that find a place on the sheet

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  ctx.save();
  stage(ctx, p);
  const lit = lampOn(f.pos);
  const here = share(f.pos);

  // Stars, only when it is properly dark.
  if (sky(f.pos) < 0.35)
    for (let i = 0; i < 16; i++) {
      if (f.cycle(2, scatter(i, 21)) < 0.18) continue;
      const y = p.showStrip ? 206 + scatter(i, 23) * 90 : 30 + scatter(i, 23) * 210;
      ctx.fillStyle = i % 3 ? c.mid : c.ink;
      ctx.fillRect(scatter(i, 22) * (p.showStrip ? 300 : 700), y, f.px, f.px);
    }

  // Moths on the sheet, in the order they landed. Rows keep them from piling up.
  const tones = [[c.shade, c.mid], [c.mid, c.shade], [c.dark, c.shade], [c.shade, c.accent]];
  for (let i = 0; i < HOME; i++) {
    const t = clamp(here * HOME * 1.08 - i);
    if (t <= 0) continue;
    const k = (i * 13) % HOME; // spreads arrivals over the sheet
    const col = k % 7;
    const row = Math.floor(k / 7);
    const tx = SHEET.x + 30 + col * 43 + (scatter(i, 41) - 0.5) * 22 + (row % 2) * 12;
    const ty = SHEET.y + 32 + row * 42 + (scatter(i, 42) - 0.5) * 18;
    if (Math.hypot(tx - LAMP.x, ty - LAMP.y) < 40 || Math.hypot(tx - 556, ty - 352) < 76) continue;
    const s = 11 + scatter(i, 43) * 7;
    const [fore, hind] = tones[i % 4];
    const stir = f.cycle(1, scatter(i, 44)) < 0.12 ? 0.45 : 1;
    moth(ctx, f, mix(tx - 120 + scatter(i, 45) * 240, tx, t), mix(ty - 90, ty, t), s, { fore, hind, rot: (scatter(i, 46) - 0.5) * 1.5, open: t < 1 ? 0.5 : stir });
  }
  // The one everybody came for. It opens its wings now and then.
  const star = clamp((f.pos - 3.4) * 1.4);
  if (star > 0) moth(ctx, f, mix(690, 556, star), mix(170, 356, star), 66, { fore: c.mid, hind: c.accent, edge: c.dark, mark: c.dark, rot: -0.12 + (1 - star) * 0.9, open: star < 1 ? 0.55 : 0.93 - 0.16 * Math.max(0, f.wave(2)), feelers: true });

  // Bulb on its cord.
  ctx.fillStyle = c.dark;
  ctx.fillRect(LAMP.x - f.px / 2, SHEET.y - 4, f.px, 28);
  ctx.fillRect(LAMP.x - 8, SHEET.y + 20, 16, 14);
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, 19, 0, 7);
  ctx.fill();
  ctx.fillStyle = lit > 0.5 ? c.accent : c.shade;
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, 15, 0, 7);
  ctx.fill();
  if (lit > 0.5) {
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.arc(LAMP.x, LAMP.y, 9, 0, 7);
    ctx.fill();
    // How many circle it follows how many are arriving.
    const flying = Math.round(2 + (ARRIVE[Math.round(clamp(f.pos, 0, 14))] / 100) * 11);
    for (let i = 0; i < flying; i++) {
      const a = (f.u * (1 + (i % 3)) * (i % 2 ? -1 : 1) + scatter(i, 51)) * Math.PI * 2;
      const r = 36 + scatter(i, 52) * 74;
      moth(ctx, f, LAMP.x + Math.cos(a) * r * 1.25, LAMP.y + 14 + Math.sin(a) * r * 0.62, 9 + (i % 3) * 2, { fore: i % 3 ? c.shade : c.accent, hind: c.dark, rot: a + Math.PI / 2, open: 0.35 + 0.65 * Math.abs(f.wave(14 + (i % 4), scatter(i, 53))) });
    }
  }

  // People: they walk in, stand about, and go home one after another.
  for (const [i, g] of CROWD.entries()) {
    const inn = clamp((f.pos - g.come) / 1.2);
    const out = clamp((f.pos - g.go) / 1.6);
    if (g.come > 0 && (inn <= 0 || out >= 1)) continue;
    const side = g.face > 0 ? -1 : 1;
    const away = g.come > 0 ? (1 - inn + out) * 300 : 0;
    const moving = away > 0;
    const coats = [c.accent, c.mid, c.shade, c.accent, c.mid];
    const step = p.showStrip ? 0 : side * -24; // the closer view is narrower
    person(ctx, f, g.x + step + side * away, GROUND + g.y, g.h, {
      coat: coats[i], hat: [c.ink, c.shade, c.mid, c.ink, c.shade][i], face: out > 0 ? (side as 1 | -1) : g.face, walk: moving ? away / 60 + f.u * Math.PI * 2 : 0, torch: g.torch && lit > 0.5, pad: g.pad,
    });
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(count(p, Math.round(f.pos))), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: ARRIVE.map((v) => 0.08 + (0.92 * v) / 100), area: STRIP, now: p.now, past: c.mid, future: c.shade });
  moth(ctx, f, slotX(STRIP, SLOTS, f.pos), STRIP.y + STRIP.h - 24, 30, { fore: c.accent, hind: c.light, edge: c.dark, mark: c.dark, open: 0.72 + 0.28 * f.wave(6) });
}

const clock = (i: number) => {
  const h = (21 + Math.floor(i / 2)) % 24;
  return `${h % 12 || 12}${i % 2 ? ':30' : ''} ${h >= 12 ? 'pm' : 'am'}`;
};

export default function TonightAtTheSheet(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const n = count(p, i);
  const status = i < 1 ? p.early : i < 11 ? p.busy : p.late;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Time of night', valueText: `${n} ${p.unit} by ${clock(i)}, ${status}` }}
    >
      {p.showNumber && (
        <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(n), 138) + 26, top: 156, fontFamily: family, fontSize: 30, lineHeight: 1, fontWeight: 600, whiteSpace: 'nowrap' }}>
          {p.unit} by {clock(i)}
        </div>
      )}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 330, fontFamily: family }}>
          <div style={{ fontSize: p.place.length > 14 ? 30 : 36, lineHeight: 1.1, fontWeight: 600 }}>{p.place}</div>
          <div style={{ fontSize: 24, lineHeight: 1.35 }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        [0, 4, 8, 12].map((s) => (
          <div key={s} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, s) - 16, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.75 }}>
            {clock(s)}
          </div>
        ))}
    </PixelWidget>
  );
}
