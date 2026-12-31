// Tonight's grooming widget: how many km of trail are fresh, one bar per half-hour
// of the night. Point at a time and Berta moves up the trail, ribs growing behind
// her, until the sun is up and the first skiers are out.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Tonight’s Grooming Widget',
  description: 'Home-screen card for skiers: a pixel-art groomer works up a forest trail overnight. Scrub from dusk to sunrise to watch the ribbed snow grow behind her and the count of fresh kilometres climb.',
  tags: ['ski trail', 'groomer', 'overnight', 'progress', 'winter', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#0F2230',
  shade: '#2F6F8F',
  mid: '#A7C4D4',
  light: '#F6FAFC',
  ink: '#FFF6EC',
  accent: '#F0592B',
  backdrop: '#D3DDE3',
}).extend({
  place: text('Trail centre').default('Storlia Nordic'),
  early: text('Status: evening').default('On Mill Loop'),
  middle: text('Status: night').default('On Lake Loop'),
  late: text('Status: early morning').default('On Ridge Loop'),
  ready: text('Status: finished').default('Ready to ski'),
  unit: text('Unit').default('km fresh'),
  total: num(8, 90, 1, 'Total for the night').default(36),
  now: num(0, 22, 1, 'Half-hour now (0 is 20:00)').default(8),
  type: font('Font').default('syne'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'ready-at-seven': { now: 22, dark: '#3A1533', shade: '#B4476A', mid: '#F5B79B', light: '#FFF6EA', ink: '#FFF6EA', accent: '#FF5A2E', backdrop: '#FBD9C6' },
  'just-started': { now: 1, dark: '#141A3C', shade: '#4754A6', mid: '#A9B4EA', light: '#F7F5FF', ink: '#FFF3E2', accent: '#FF7A3D', backdrop: '#C9D0F2' },
  'pine-valley': {
    place: 'Pine Valley Club', early: 'On the River Trail', middle: 'On Old Mill', late: 'On Summit Loop', ready: 'Open, all trails', now: 14, total: 48, type: 'bricolage',
    dark: '#0E1F18', shade: '#2F7257', mid: '#A5CDB0', light: '#FBFBEC', ink: '#FDF9E3', accent: '#F2A20C', backdrop: '#DDE7D2',
  },
  'just-the-trail': { showNumber: false, showStrip: false, now: 6 },
};

const SLOTS = 23; // 20:00 to 07:00
const DONE = 21; // the slot where the last trail is finished
const PANEL = 536;
const HY = 268; // horizon
const STRIP = { x: 48, y: 604, w: 624, h: 70 };
type C2D = CanvasRenderingContext2D;

// Trail laid in each half-hour: slower on hills, a refuel stop at midnight.
const RATE = [0.5, 0.72, 0.84, 0.9, 0.78, 0.86, 0.94, 0.7, 0.3, 0.62, 0.88, 1, 0.92, 0.8, 0.96, 0.74, 0.58, 0.66, 0.82, 0.76, 0.5, 0.26, 0.08];
const SUM = RATE.reduce((a, b) => a + b, 0);
/** Share of the night's trail finished by the end of slot `i`. */
const share = (i: number) => RATE.slice(0, i + 1).reduce((a, b) => a + b, 0) / SUM;

const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);

// Perspective: d is 1 near the viewer and falls to 0 at the horizon.
const yAt = (d: number) => HY + (610 - HY) * d;
const HW = 330;
const cAt = (d: number) => 432 + (300 - 432) * d + Math.sin((1 - d) ** 1.4 * Math.PI * 1.8) * 105 * Math.sqrt(d);
/** Groomer's place on the trail: even steps look even in log depth. */
const placeAt = (pos: number) => 0.47 * (0.1 / 0.47) ** (Math.min(pos, DONE) / DONE);
/** 0 at night, up to 1 at sunrise; a little left over at dusk. */
const day = (pos: number) => Math.max(clamp((pos - 16.5) / 5.5), clamp(1 - pos / 3.5) * 0.5);

function spruce(ctx: C2D, x: number, y: number, h: number, tone: number, snow: number) {
  for (let k = 0; k < 4; k++) {
    const top = y - h + k * h * 0.2;
    const bot = y - h * (0.66 - k * 0.22);
    const w = h * (0.12 + k * 0.06);
    ctx.fillStyle = lum(tone);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + w, bot);
    ctx.lineTo(x - w, bot);
    ctx.fill();
    // Snow along the left edge
    ctx.fillStyle = lum(snow);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x - w, bot);
    ctx.lineTo(x - w * 0.5, bot - h * 0.03);
    ctx.fill();
  }
  ctx.fillStyle = lum(tone);
  ctx.fillRect(x - h * 0.02, y - h * 0.05, h * 0.04, h * 0.07);
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const off = drop(p);
  ctx.translate(0, off);
  const D = day(f.pos);
  const dg = placeAt(f.pos);
  const gx = cAt(dg), gy = yAt(dg);

  // Sky: dark behind the type, with the glow kept low at the horizon.
  const sun = clamp((f.pos - 17) / 5);
  shadeArea(ctx, { x: 0, y: -off, w: f.w, h: HY + off + 6 }, (x, y) => {
    const v = clamp((y + off) / (HY + off));
    const halo = Math.exp(-(((x - 432) / 250) ** 2) - ((HY - y) / 72) ** 2);
    return 0.02 + v ** mix(2.4, 4, D) * mix(0.2, 0.66, D) + halo * sun * 0.55 + (softNoise(x / 150 + f.wave(1) * 0.1, y / 40, 9) - 0.5) * 0.1 * v;
  });
  if (sun > 0) {
    // Sunrise in rings, like the lettering; it stays below the unit label
    const cy = HY + 34 - sun * 34;
    for (const [r, v] of [[92, 0.55], [80, 0.36], [66, 0.75], [54, 0.4], [42, 1]] as const) {
      ctx.fillStyle = lum(v);
      ctx.beginPath();
      ctx.arc(432, cy, r * (0.5 + sun * 0.34), 0, 7);
      ctx.fill();
    }
  }

  // Snowfield, with soft hollows
  const base = mix(0.4, 0.86, D);
  shadeArea(ctx, { x: 0, y: HY, w: f.w, h: PANEL - HY }, (x, y) => {
    const d = (y - HY) / (610 - HY);
    const n = softNoise(x / (60 + d * 160), y / (12 + d * 40), 31);
    return base + (n - 0.5) * 0.34 + (1 - d) * 0.06;
  });

  // Far trees then near trees, leaving a gap where the trail runs over the rise
  for (let i = 0; i < 30; i++) {
    const x = (i + scatter(i, 3) * 0.7) * 25 - 10;
    if (Math.abs(x - 436) < 34) continue;
    spruce(ctx, x, HY + 8, 38 + scatter(i, 4) * 32, mix(0.2, 0.33, D), mix(0.33, 0.6, D));
  }

  // Trail ahead of her: churned, darker
  const hw = (d: number) => HW * d;
  shadeArea(ctx, { x: 0, y: HY + 4, w: f.w, h: PANEL - HY - 4 }, (x, y) => {
    const d = (y - HY) / (610 - HY);
    const u = (x - cAt(d)) / hw(d);
    if (Math.abs(u) > 1.04) return null;
    if (Math.abs(u) > 1) return base * 0.55;
    if (d < dg) {
      // Lamps throw a pool of light up the trail
      const reach = clamp(1 - (dg - d) / (dg * 0.6)) * (1 - D) * (f.pos < DONE + 0.5 ? 1 : 0);
      const n = softNoise(u * 7, Math.log(d + 0.02) * 9, 17);
      return base * 0.62 + (n - 0.5) * 0.7 + reach * 0.42;
    }
    // Behind her: ribs. Fewer in the distance, so they never turn to noise.
    const ribs = d > 0.3 ? 15 : d > 0.16 ? 9 : 5;
    const c = (((u + 1) / 2) * ribs) % 1;
    const hi = mix(0.8, 1, D), lo = mix(0.3, 0.4, D);
    return c < 0.42 ? lo : hi;
  });

  // Near trees frame the view, clear of the trail
  for (const [x, y, h] of [[-4, 420, 200], [66, 352, 132], [650, 372, 150], [716, 452, 236], [590, 316, 84], [128, 318, 82], [560, 300, 60], [330, 296, 52]] as const) {
    spruce(ctx, x, y, h, 0.02, mix(0.4, 0.8, D));
  }

  // Beam above the snow, as a fan
  if (f.pos < DONE + 0.5 && D < 0.8) {
    const s = hw(dg) / 100;
    ctx.fillStyle = lum(0.72, 0.22 * (1 - D));
    ctx.beginPath();
    ctx.moveTo(gx - 40 * s, gy - 130 * s);
    ctx.lineTo(gx - 130 * s, gy - 235 * s);
    ctx.lineTo(gx + 130 * s, gy - 235 * s);
    ctx.lineTo(gx + 40 * s, gy - 130 * s);
    ctx.fill();
  }
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL + 2);
}

/** The groomer from behind; the trail is 200 units wide at her comb. */
function groomer(ctx: C2D, f: Frame, x: number, y: number, s: number) {
  const { c } = f;
  const R = (fill: string, a: number, b: number, w: number, h: number, r = 0) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(a, b, w, h, r);
    ctx.fill();
  };
  const t = f.px / s; // one cell in local units
  ctx.save();
  ctx.translate(x, y - Math.round(Math.max(0, f.wave(12))) * f.px * 0.6);
  ctx.scale(s, s);
  R(c.dark, -98, -76, 52, 78, 12);
  R(c.dark, 46, -76, 52, 78, 12);
  // Cleats climb as the tracks turn
  for (const a of [-94, 50])
    for (let i = 0; i < 4; i++) {
      const yy = -66 + ((i + f.cycle(9)) % 4) * 17;
      if (yy < -12) R(c.shade, a, yy, 44, Math.max(t, 5));
    }
  // Outline, body, cab
  R(c.dark, -76 - t, -98 - t, 152 + t * 2, 78 + t, 8);
  R(c.accent, -76, -98, 152, 76, 7);
  R(c.dark, -60 - t, -170 - t, 120 + t * 2, 78, 12);
  R(c.accent, -60, -170, 120, 78, 10);
  R(c.light, -44, -156, 88, 50, 5);
  // Driver
  R(c.dark, -11, -146, 22, 20, 8);
  R(c.dark, -20, -128, 40, 22, 7);
  R(c.dark, -34, -84, 68, Math.max(t, 6));
  R(c.dark, -34, -68, 68, Math.max(t, 6));
  // Tail lamps and beacon
  R(c.ink, -68, -86, 20, 15, 3);
  R(c.ink, 48, -86, 20, 15, 3);
  R(c.dark, -12 - t, -190 - t, 24 + t * 2, 22, 4);
  R(f.cycle(6) < 0.5 ? c.ink : c.accent, -12, -190, 24, 20, 4);
  // Tiller and comb
  R(c.dark, -106 - t, -36 - t, 212 + t * 2, 32 + t * 2, 6);
  R(c.light, -106, -36, 212, 17, 5);
  R(c.mid, -106, -19, 212, 8);
  ctx.restore();
}

/** Skier from behind, striding. Feet at (x, y); about 100 units tall. */
function skier(ctx: C2D, f: Frame, x: number, y: number, s: number, jacket: string, phase: number) {
  const { c } = f;
  const k = f.wave(4, phase);
  const w = Math.max(f.px, 5 * s);
  const seg = (col: string, lw: number, a: number, b: number, a2: number, b2: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + a * s, y + b * s);
    ctx.lineTo(x + a2 * s, y + b2 * s);
    ctx.stroke();
  };
  seg(c.dark, w, -12, 14 + k * 9, -7, -16 + k * 9);
  seg(c.dark, w, 12, 14 - k * 9, 7, -16 - k * 9);
  seg(c.dark, w * 0.7, -30, -46, -38, 8);
  seg(c.dark, w * 0.7, 30, -46, 38, 8);
  seg(c.dark, 11 * s, -8, -4 + k * 4, -6, -34);
  seg(c.dark, 11 * s, 8, -4 - k * 4, 6, -34);
  seg(c.dark, 42 * s, 0, -46, 0, -62);
  seg(jacket, 32 * s, 0, -46, 0, -62);
  seg(jacket, 9 * s, -15, -62, -29, -46 + k * 7);
  seg(jacket, 9 * s, 15, -62, 29, -46 - k * 7);
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(x, y - 90 * s, 15 * s, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.ink;
  ctx.beginPath();
  ctx.arc(x, y - 105 * s, 6 * s, 0, 7);
  ctx.fill();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const off = drop(p);
  const D = day(f.pos);
  ctx.save();
  ctx.translate(0, off);
  // Stars go out toward morning; keep them off the type.
  for (let i = 0; i < 34; i++) {
    const y = 130 + scatter(i, 12) * 100 - off * scatter(i, 14);
    const x = scatter(i, 11) * f.w;
    if (scatter(i, 13) < D * 1.6 || f.cycle(1 + (i % 3), scatter(i, 15)) > 0.8) continue;
    ctx.fillStyle = i % 4 ? c.mid : c.ink;
    ctx.fillRect(x, y, f.px, f.px);
  }
  const d = placeAt(f.pos);
  if (f.pos < DONE + 0.6) {
    const s = (HW * d) / 100;
    groomer(ctx, f, cAt(d), yAt(d), s);
    // Snow dust curling out from the comb
    for (let i = 0; i < 16; i++) {
      const u = f.cycle(3 + (i % 3), scatter(i, 20));
      const side = i % 2 ? 1 : -1;
      if (u > 0.85) continue;
      ctx.fillStyle = u < 0.5 ? c.light : c.mid;
      const r = Math.max(f.px, (4 + scatter(i, 21) * 7) * s * (1 - u));
      ctx.fillRect(cAt(d) + side * (100 + u * 34) * s, yAt(d) - (8 + Math.sin(u * 3) * 30 * scatter(i, 22)) * s, r, r);
    }
  }
  // Morning: the first skiers of the day
  const out = clamp((f.pos - DONE + 0.4) / 1.4);
  if (out > 0.05) {
    const far = mix(0.72, 0.3, out), near = mix(1.1, 0.53, out);
    skier(ctx, f, cAt(far) + HW * far * 0.32, yAt(far), far * 1.75, c.shade, 0.3);
    skier(ctx, f, cAt(near) - HW * near * 0.3, yAt(near), near * 1.75, c.accent, 0);
    ctx.fillStyle = c.dark;
    ctx.fillRect(0, PANEL, f.w, 80);
  }
  // Glints on the finished ribs
  for (let i = 0; i < 12; i++) {
    const dd = mix(d + 0.05, 0.76, scatter(i, 30));
    if (f.cycle(2, scatter(i, 32)) > 0.16) continue;
    const gx = cAt(dd) + (scatter(i, 31) * 1.7 - 0.85) * HW * dd;
    ctx.fillStyle = c.ink;
    ctx.fillRect(gx - f.px, yAt(dd), f.px * 3, f.px);
    ctx.fillRect(gx, yAt(dd) - f.px, f.px, f.px * 3);
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(Math.round(share(Math.round(f.pos)) * p.total)), 52, 50, 134, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: RATE, area: STRIP, now: p.now, past: c.mid, future: c.shade });

  // Marker: the groomer herself, side on
  const mx = slotX(STRIP, SLOTS, f.pos);
  const my = STRIP.y + STRIP.h;
  const B = (col: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = col;
    ctx.fillRect(mx + x, my + y, w, h);
  };
  B(c.accent, -21, -30, 39, 15);
  B(c.accent, -9, -48, 24, 20);
  B(c.ink, 0, -43, 12, 11);
  B(f.cycle(6) < 0.5 ? c.ink : c.accent, -3, -54, 6, 6);
  B(c.mid, -24, -15, 45, 15);
  B(c.dark, -18, -10, 6, 6);
  B(c.dark, -4.5, -10, 6, 6);
  B(c.dark, 9, -10, 6, 6);
  B(c.light, 24, -24, 6, 24);
}

const clock = (i: number) => {
  const m = (20 * 60 + i * 30) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export default function TonightsGrooming(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const km = Math.round(share(i) * p.total);
  const status = i >= DONE ? p.ready : i < 7 ? p.early : i < 14 ? p.middle : p.late;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Time of night', valueText: `${clock(i)}, ${km} ${p.unit}, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(km), 134) + 26, top: 154, fontFamily: family, fontSize: 30, lineHeight: 1, fontWeight: 700, whiteSpace: 'nowrap' }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 360, fontFamily: family }}>
          <div style={{ fontSize: p.place.length > 15 ? 28 : 34, lineHeight: 1.12, fontWeight: 700 }}>{p.place}</div>
          <div style={{ fontSize: 25, lineHeight: 1.4 }}>{status}{p.showStrip ? `, ${clock(i)}` : ''}</div>
        </div>
      )}
      {p.showStrip &&
        [0, 8, 16, 22].map((n) => (
          <div key={n} style={{ position: 'absolute', ...(n === SLOTS - 1 ? { right: widget.width - STRIP.x - STRIP.w } : { left: slotX(STRIP, SLOTS, n) - 10 }), top: STRIP.y + STRIP.h + 14, fontFamily: FONTS.spacemono, fontSize: 21, lineHeight: 1, opacity: 0.8 }}>
            {clock(n)}
          </div>
        ))}
    </PixelWidget>
  );
}
