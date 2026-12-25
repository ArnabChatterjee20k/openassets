// Mint tracker: the gallery wall in Halle Neun. Every mint fills a quarter of a
// round frame. Point at a slot of the hour and the wall is empty, busy or full.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Mint Live Widget',
  description: 'Live mint counter for a home screen: a dithered gallery hall whose round frames fill up quarter by quarter. Point at a moment of the mint hour to see the wall and the crowd at that time.',
  tags: ['mint', 'nft', 'web3', 'crypto', 'gallery', 'live', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#161311',
  shade: '#5E5145',
  mid: '#AE9D84',
  light: '#F0E6D2',
  ink: '#FAF4E8',
  accent: '#E03F23',
  backdrop: '#F2B90F',
}).extend({
  name: text('Collection').default('Tondo One'),
  supply: num(100, 9999, 1, 'Pieces in total').default(1919),
  opening: text('Status: start').default('Doors just opened'),
  busy: text('Status: under way').default('The hall is packed'),
  done: text('Status: sold out').default('Every frame is full'),
  unit: text('Word after the total').default('minted'),
  startHour: num(0, 23, 1, 'Start hour').default(19),
  now: num(0, 19, 1, 'Slot now (3 min each)').default(9),
  type: font('Font').default('fraunces'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'minted-out': { now: 19, backdrop: '#D9381E', accent: '#F2B90F' },
  'b-sides': {
    name: 'Second Side', supply: 500, opening: 'Needle is down', busy: 'Side B is moving', done: 'Last copy gone', unit: 'claimed', startHour: 20, now: 6, type: 'bricolage',
    dark: '#2A0A10', shade: '#7D1A2D', mid: '#D9707A', light: '#FFE0D2', ink: '#FFF1EA', accent: '#F7B32B', backdrop: '#F5C6AA',
  },
  'kiosk-prints': {
    name: 'Kiosk Prints', supply: 240, opening: 'Shutters are up', busy: 'Queue to the canal', done: 'Sold out, thank you', unit: 'sold', startHour: 11, now: 14, type: 'outfit',
    dark: '#14241F', shade: '#2C6B5C', mid: '#7FBFA6', light: '#F1EBCB', ink: '#FBF8E6', accent: '#E8683A', backdrop: '#E6D3B3',
  },
  'just-the-wall': { showNumber: false, showStrip: false, now: 12 },
};

const SLOTS = 20;
const FLOOR = 440;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const COLS = 5;
const FR = 45; // frame radius
const WEIGHT = [5, 9, 10, 8.4, 8.8, 7, 6.2, 6.8, 5.4, 4.6, 5, 4, 3.4, 3.8, 2.9, 2.4, 2.6, 1.8, 1.3, 0.6];
const SUM = WEIGHT.reduce((a, b) => a + b, 0);
const VALUES = WEIGHT.map((v) => 0.08 + (0.92 * v) / 10);
/** Share of the supply that is gone by the end of slot `pos` (fractional while scrubbing). */
const share = (pos: number) => {
  const i = Math.floor(pos);
  const upTo = (n: number) => WEIGHT.slice(0, n + 1).reduce((a, b) => a + b, 0) / SUM;
  return mix(upTo(i), upTo(Math.min(SLOTS - 1, i + 1)), pos - i);
};
type C2D = CanvasRenderingContext2D;

/** With the strip off, the hall drops to the bottom of the card and the wall grows upward. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
const rowsOf = (p: Params) => (p.showStrip ? 2 : p.showNumber ? 3 : 4);
const frameX = (c: number) => 96 + c * 132;
const frameY = (r: number) => 364 - r * 108;
/** Frames fill in a fixed scattered order, so the wall never fills like a progress bar. */
const orderOf = (n: number) => Array.from({ length: n }, (_, i) => i).sort((a, b) => scatter(a, 5) - scatter(b, 5));

function paintScene(ctx: C2D, f: Frame, p: Params) {
  ctx.translate(0, drop(p));
  const top = -drop(p);
  const rows = rowsOf(p);
  const rail = frameY(rows - 1) - 74;
  // Wall: dark up in the roof, a pool of light under every lamp.
  shadeArea(ctx, { x: 0, y: top, w: f.w, h: FLOOR - top }, (x, y) => {
    const base = y < rail ? 0.03 + 0.07 * clamp((y - rail + 90) / 90) : 0.2;
    if (y < rail) return base;
    let glow = 0;
    for (let c = 0; c < COLS; c++) {
      const d = (y - rail) / (FLOOR - rail);
      const half = 18 + d * 62;
      const off = Math.abs(x - frameX(c)) / half;
      if (off < 1) glow = Math.max(glow, (1 - off * off) * (0.62 - d * 0.22));
    }
    return base + glow + (softNoise(x / 50, y / 50, 7) - 0.5) * 0.08;
  });
  // Roof trusses, quiet behind the type.
  ctx.strokeStyle = lum(0.14);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, rail - 14);
  ctx.lineTo(f.w, rail - 14);
  for (let i = -1; i < 9; i++) {
    ctx.moveTo(i * 90, rail - 14);
    ctx.lineTo(i * 90 + 45, rail - 44);
    ctx.lineTo(i * 90 + 90, rail - 14);
  }
  ctx.moveTo(0, rail - 44);
  ctx.lineTo(f.w, rail - 44);
  ctx.stroke();
  // Skirting and polished floor: lamp pools come back as soft vertical streaks.
  ctx.fillStyle = lum(0.06);
  ctx.fillRect(0, FLOOR - 9, f.w, 9);
  shadeArea(ctx, { x: 0, y: FLOOR, w: f.w, h: PANEL - FLOOR }, (x, y) => {
    const d = (y - FLOOR) / (PANEL - FLOOR);
    let glow = 0;
    for (let c = 0; c < COLS; c++) glow = Math.max(glow, Math.exp(-(((x - frameX(c)) / (30 + d * 22)) ** 2)));
    const n = softNoise(x / 26 + f.wave(1) * 0.2, y / 5, 21);
    return 0.34 - d * 0.16 + glow * (0.36 - d * 0.2) + (n - 0.5) * 0.2;
  });
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL + drop(p));
}

/** One quarter of a framed round: a ground and a figure, clipped to the quarter. */
function quarter(ctx: C2D, f: Frame, x: number, y: number, r: number, k: number, id: number) {
  const { c } = f;
  const grounds = [c.accent, c.ink, c.dark, c.mid];
  const a = grounds[(k + Math.floor(scatter(id, 11) * 4)) % 4];
  const b = a === c.accent ? c.ink : a === c.ink ? (scatter(id, k + 12) > 0.5 ? c.accent : c.dark) : a === c.dark ? c.light : c.dark;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((k * Math.PI) / 2);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, 0, Math.PI / 2);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, r, r);
  ctx.fillStyle = b;
  ctx.beginPath();
  const kind = Math.floor(scatter(id * 5 + k, 13) * 4);
  if (kind === 0) ctx.arc(0, 0, r * 0.55, 0, 7);
  else if (kind === 1) ctx.arc(r * 0.42, r * 0.42, r * 0.24, 0, 7);
  else if (kind === 2) for (const s of [0.14, 0.5]) ctx.rect(0, r * s, r, r * 0.18);
  else {
    ctx.moveTo(0, 0);
    ctx.lineTo(r, 0);
    ctx.lineTo(0, r);
  }
  ctx.fill();
  ctx.restore();
}

interface Guest { x: number; h: number; from: number; to: number; side: 1 | -1; coat: 'light' | 'shade' | 'mid' | 'ink' | 'accent'; hair: 'dark' | 'shade' | 'light'; act: 'look' | 'phone' | 'point' }
const GUESTS: Guest[] = [
  { x: 150, h: 128, from: 0.4, to: 13, side: -1, coat: 'light', hair: 'dark', act: 'look' },
  { x: 214, h: 118, from: 1.4, to: 15, side: -1, coat: 'shade', hair: 'light', act: 'point' },
  { x: 392, h: 132, from: 2.2, to: 17, side: 1, coat: 'accent', hair: 'dark', act: 'phone' },
  { x: 308, h: 122, from: 3.6, to: 12, side: -1, coat: 'mid', hair: 'dark', act: 'look' },
  { x: 474, h: 124, from: 5, to: 16, side: 1, coat: 'light', hair: 'shade', act: 'phone' },
  { x: 74, h: 134, from: 6.2, to: 14, side: -1, coat: 'mid', hair: 'dark', act: 'phone' },
  { x: 552, h: 116, from: 7, to: 16.8, side: 1, coat: 'ink', hair: 'dark', act: 'point' },
];

/** A visitor seen from behind, feet at y. */
function person(ctx: C2D, f: Frame, x: number, y: number, h: number, o: { coat: string; hair: string; act?: Guest['act']; walk: number; cap?: boolean; phase: number }) {
  const { c } = f;
  const u = h / 100;
  const step = o.walk ? Math.sin(f.u * Math.PI * 2 * 12) * 7 * u : 0;
  const nod = o.walk ? Math.abs(step) * -0.25 : f.wave(2, o.phase) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = ctx.lineCap = 'round';
  // Legs.
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = 10 * u;
  ctx.beginPath();
  ctx.moveTo(-6 * u, -38 * u);
  ctx.lineTo(-7 * u - step, -3 * u);
  ctx.moveTo(6 * u, -38 * u);
  ctx.lineTo(7 * u + step, -3 * u);
  ctx.stroke();
  // Coat.
  const body = new Path2D(`M${-14 * u} ${-70 * u + nod}Q${-13 * u} ${-79 * u + nod} 0 ${-79 * u + nod}Q${13 * u} ${-79 * u + nod} ${14 * u} ${-70 * u + nod}L${18 * u} ${-28 * u}H${-18 * u}Z`);
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = f.px * 2.6;
  // Raised arm, behind the coat.
  if (o.act && o.act !== 'look' && !o.walk) {
    const s = o.act === 'phone' ? 1 : -1;
    const lift = o.act === 'point' ? f.wave(2, o.phase) * 4 : 0;
    const hx = 17 * s * u, hy = (o.act === 'phone' ? -100 : -108) * u + lift;
    ctx.lineWidth = 13 * u;
    ctx.beginPath();
    ctx.moveTo(11 * s * u, -70 * u);
    ctx.lineTo(hx + 5 * s * u, -86 * u);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.strokeStyle = o.coat;
    ctx.lineWidth = 7 * u;
    ctx.stroke();
    if (o.act === 'phone') {
      ctx.fillStyle = c.dark;
      ctx.fillRect(hx - 9 * u, hy - 15 * u, 18 * u, 15 * u);
      ctx.fillStyle = f.cycle(1, o.phase) < 0.06 ? c.ink : c.light;
      ctx.fillRect(hx - 6 * u, hy - 12 * u, 12 * u, 9 * u);
    }
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px * 2.6;
  }
  ctx.stroke(body);
  ctx.fillStyle = o.coat;
  ctx.fill(body);
  ctx.fillStyle = c.dark;
  ctx.fillRect(-f.px / 2, -46 * u, f.px, 17 * u);
  // Head.
  ctx.beginPath();
  ctx.arc(0, -89 * u + nod, 12.5 * u, 0, 7);
  ctx.fill();
  ctx.fillStyle = o.hair;
  ctx.beginPath();
  ctx.arc(0, -89 * u + nod, 9 * u, 0, 7);
  ctx.fill();
  if (o.cap) {
    ctx.fillStyle = c.dark;
    ctx.fillRect(-14 * u, -99 * u + nod, 28 * u, 7 * u);
    ctx.fillStyle = c.accent;
    ctx.fillRect(-11 * u, -106 * u + nod, 22 * u, 8 * u);
  }
  ctx.restore();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const rows = rowsOf(p);
  const rail = frameY(rows - 1) - 74;
  const n = rows * COLS;
  const order = orderOf(n);
  const gone = share(f.pos);
  const full = gone > 0.999;
  const filled = full ? n * 4 : Math.min(n * 4 - 1, Math.floor(gone * n * 4));

  ctx.save();
  ctx.translate(0, drop(p));
  // Lamp rail.
  ctx.fillStyle = c.dark;
  ctx.fillRect(0, rail - 4, f.w, 8);
  for (let i = 0; i < COLS; i++) {
    const x = frameX(i);
    ctx.fillStyle = c.dark;
    ctx.fillRect(x - 16, rail - 2, 32, 24);
    ctx.fillStyle = c.ink;
    ctx.fillRect(x - 11, rail + 15, 22, 7);
  }

  // Frames.
  order.forEach((id, rank) => {
    const x = frameX(id % COLS), y = frameY(Math.floor(id / COLS));
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(x + 4, y + 6, FR + 4, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.arc(x, y, FR + 3, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.shade;
    ctx.beginPath();
    ctx.arc(x, y, FR - 2, 0, 7);
    ctx.fill();
    const have = clamp(filled - rank * 4, 0, 4);
    for (let k = 0; k < 4; k++) {
      // The next quarter blinks while its mint is confirming.
      const pending = !full && rank * 4 + k === filled;
      if (k < have || (pending && f.cycle(3) < 0.5)) quarter(ctx, f, x, y, FR - 2, k, id);
    }
    if (have < 4) {
      ctx.fillStyle = c.dark;
      ctx.fillRect(x - f.px / 2, y - 6, f.px, 12);
      ctx.fillRect(x - 6, y - f.px / 2, 12, f.px);
    }
  });

  // Dust in the lamp light.
  ctx.fillStyle = c.light;
  for (let i = 0; i < 14; i++) {
    const u = f.cycle(1, scatter(i, 40));
    const x = frameX(i % COLS) + (scatter(i, 41) - 0.5) * 90 + f.wave(1, scatter(i, 42)) * 8;
    if (f.cycle(2, scatter(i, 43)) < 0.6) ctx.fillRect(x, rail + 26 + u * 150, f.px, f.px);
  }

  // Visitors walk in, stop, and leave by the side they came from.
  GUESTS.forEach((g, i) => {
    const inn = clamp((f.pos - g.from) / 1.4);
    const out = clamp((f.pos - g.to) / 1.4);
    if (inn <= 0 || out >= 1) return;
    const door = g.side < 0 ? -50 : f.w + 50;
    const x = mix(mix(door, g.x, inn), door, out);
    // On the first slots people are still walking up, whatever the scrub position.
    person(ctx, f, x, PANEL - 8 - (i % 3) * 5, g.h, { coat: c[g.coat], hair: c[g.hair], act: g.act, walk: (inn < 1 || out > 0) ? 1 : 0, phase: scatter(i, 50) });
  });
  // The guard never leaves.
  person(ctx, f, 646 + f.wave(1) * 7, PANEL - 6, 136, { coat: c.shade, hair: c.light, walk: 0, cap: true, phase: 0.3 });

  // Sold out: small stars over the wall.
  if (full)
    for (let i = 0; i < 20; i++) {
      const u = f.cycle(2, scatter(i, 60));
      if (u > 0.4) continue;
      const x = 40 + scatter(i, 61) * 640, y = frameY(rows - 1) - 40 + scatter(i, 62) * (rows * 108 - 40);
      const s = Math.round(Math.sin((u / 0.4) * Math.PI) * 4) * f.px;
      ctx.fillStyle = c.ink;
      ctx.fillRect(x - s, y, s * 2 + f.px, f.px);
      ctx.fillRect(x, y - s, f.px, s * 2 + f.px);
    }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, Math.round(gone * p.supply).toLocaleString('en-US'), 52, 40, 84, { color: c.ink, shadow: c.accent, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: a token turning on its edge.
  const mx = slotX(STRIP, SLOTS, f.pos), my = STRIP.y + STRIP.h - 30, r = 29;
  const turn = Math.cos(f.u * Math.PI * 4);
  const w = Math.max(5, Math.abs(turn) * r);
  ctx.fillStyle = c.ink;
  ctx.beginPath();
  ctx.ellipse(mx, my, w, r, 0, 0, 7);
  ctx.fill();
  if (w > 10) {
    ctx.fillStyle = turn > 0 ? c.accent : c.mid;
    ctx.beginPath();
    ctx.ellipse(mx, my, w - 5, r - 5, 0, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.ellipse(mx, my, w - 5, r - 5, 0, Math.PI / 2, Math.PI);
    ctx.lineTo(mx, my);
    ctx.fill();
  }
}

export default function MintLive(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const status = i >= SLOTS - 1 ? p.done : i < 3 ? p.opening : p.busy;
  const family = FONTS[p.type];
  const clock = (slot: number) => `${String((p.startHour + Math.floor((slot * 3) / 60)) % 24).padStart(2, '0')}:${String((slot * 3) % 60).padStart(2, '0')}`;
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Moment of the mint', valueText: `${clock(i)}, ${Math.round(share(i) * p.supply)} ${p.unit}, ${status}` }}
    >
      {p.showNumber && (
        <div style={{ position: 'absolute', left: 52, top: 150, fontFamily: family, fontSize: 24, lineHeight: 1, fontWeight: 600 }}>
          of {p.supply.toLocaleString('en-US')} {p.unit}
        </div>
      )}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' as const } : { left: 50 }), top: 44, width: 264, fontFamily: family }}>
          <div style={{ fontSize: p.name.length > 12 ? 29 : 35, lineHeight: 1.12, fontWeight: 600 }}>{p.name}</div>
          <div style={{ fontSize: 24, lineHeight: 1.3 }}>{status}</div>
        </div>
      )}
      {p.showStrip && [0, 10, 19].map((n) => (
        <div key={n} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, n) - 60, width: 120, textAlign: 'center', top: STRIP.y + STRIP.h + 14, fontFamily: FONTS.outfit, fontSize: 22, lineHeight: 1, opacity: 0.8 }}>
          {clock(n)}
        </div>
      ))}
    </PixelWidget>
  );
}
