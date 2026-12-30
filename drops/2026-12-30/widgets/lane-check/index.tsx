// Lane check widget: how many lanes are free, hour by hour. Point at an hour and
// the pool fills or empties, and the day goes from dark to daylight to floodlit.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, select, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, lumGradient, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Lane Check Widget',
  description: 'Home-screen card for a swimming pool: the number of free lanes over a dithered view down the pool. Point at an hour to see it fill, empty and light up after dark.',
  tags: ['swimming pool', 'lanes', 'booking', 'opening hours', 'busy times', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 750, loop: 6 };

export const schema = ditherSchema({
  dark: '#021B26',
  shade: '#0A5068',
  mid: '#17A596',
  light: '#8DF7DF',
  ink: '#E6FFFA',
  accent: '#FF7A59',
  backdrop: '#A9BDBA',
}).extend({
  pool: text('Pool').default('Slab Lido'),
  note: text('After the hour').default('27 °C'),
  unitOne: text('Unit, one').default('lane free'),
  unitMany: text('Unit, many').default('lanes free'),
  crowd: select(['commuters', 'lunch', 'weekend'], 'Busy pattern').default('commuters'),
  opens: num(4, 12, 1, 'Opens at (hour)').default(6),
  now: num(0, 15, 1, 'Hours since opening').default(14),
  type: font('Font').default('spacemono'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'before-work': { now: 1, dark: '#1C1020', shade: '#6B2B4B', mid: '#F0785A', light: '#FFD9A8', ink: '#FFF1E2', accent: '#2EC4B6', backdrop: '#E7B9A0' },
  'quiet-morning': { now: 5, dark: '#0B2A5C', shade: '#1D5FB0', mid: '#5FB0EE', light: '#E4F5FF', ink: '#FFFFFF', accent: '#FF5A36', backdrop: '#F2D9A8', type: 'archivo' },
  'club-pool': {
    pool: 'Wet Room', note: 'Over 18s', crowd: 'weekend', now: 13, opens: 8, type: 'syne',
    dark: '#12001F', shade: '#4B1080', mid: '#B026FF', light: '#FFC2EC', ink: '#FBEFFF', accent: '#FFD600', backdrop: '#C9A6E8',
  },
  'office-baths': {
    pool: 'Tannery Baths', note: '29 °C', crowd: 'lunch', now: 7, opens: 7, type: 'bricolage',
    dark: '#17242E', shade: '#2F6F8F', mid: '#86B4C9', light: '#EEF6F9', ink: '#FFFFFF', accent: '#E4572E', backdrop: '#D3DDE3',
  },
  'just-the-pool': { showNumber: false, showStrip: false },
};

const HOURS = 16;
const LANES = 8;
/** Lanes in use for each hour after opening. */
const BUSY: Record<Params['crowd'], number[]> = {
  commuters: [6, 7, 5, 3, 1, 2, 4, 5, 3, 2, 2, 4, 7, 8, 5, 2],
  lunch: [3, 4, 2, 1, 2, 5, 8, 7, 4, 2, 1, 3, 5, 6, 4, 1],
  weekend: [1, 2, 3, 5, 6, 7, 8, 8, 7, 6, 5, 6, 7, 6, 4, 3],
};
/** The middle lanes fill first. */
const ORDER = [3, 4, 1, 6, 2, 5, 0, 7].reduce<number[]>((at, lane, i) => ((at[lane] = i), at), []);
const PANEL = 540;
const FAR = 276;
const NEAR = 528;
const NEAR_W = 1080;
const STRIP = { x: 48, y: 614, w: 624, h: 72 };
type C2D = CanvasRenderingContext2D;

const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** 0 at night, 1 in full daylight. */
const daylight = (h: number) => smooth((h - 6.6) / 2) * (1 - smooth((h - 16) / 2));
const lerpAt = (list: number[], pos: number) => { const i = Math.floor(clamp(pos, 0, HOURS - 1)); return mix(list[i], list[Math.min(HOURS - 1, i + 1)], clamp(pos - i)); };

/** Scale at depth d: 1 at the near wall, 1/6 at the far one. */
const persp = (d: number) => 1 / (1 + clamp(d, -0.05, 1) * 5);
const FAR_S = 1 / 6;
const yAt = (s: number) => FAR + ((s - FAR_S) / (1 - FAR_S)) * (NEAR - FAR);
const sAt = (y: number) => FAR_S + ((y - FAR) / (NEAR - FAR)) * (1 - FAR_S);
/** u runs 0..1 across the pool. */
const xAt = (u: number, s: number) => 360 + (u - 0.5) * NEAR_W * s;

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const off = drop(p);
  ctx.translate(0, off);
  const day = daylight(p.opens + f.pos);
  const busy = lerpAt(BUSY[p.crowd], f.pos);

  // Sky, kept dark at the top for the type.
  ctx.fillStyle = lumGradient(ctx, -off, FAR, [[0, mix(0, 0.2, day)], [0.45, mix(0.03, 0.36, day)], [1, mix(0.24, 0.9, day)]]);
  ctx.fillRect(0, -off, f.w, FAR + off + 2);
  if (day < 0.4)
    for (let i = 0; i < 26 + off / 8; i++) {
      if (f.cycle(1 + (i % 3), scatter(i, 5)) < 0.12) continue;
      ctx.fillStyle = lum(scatter(i, 3) > 0.7 ? 1 : 0.6, 1 - day * 2.5);
      ctx.fillRect(scatter(i, 1) * f.w, -off + scatter(i, 2) * (190 + off), f.px, f.px);
    }

  // Floodlight beams falling on the water.
  if (day < 0.9)
    for (const side of [-1, 1]) {
      const x = 360 + side * 266;
      ctx.fillStyle = lum(1, 0.16 * (1 - day));
      ctx.beginPath();
      ctx.moveTo(x - 14, 212);
      ctx.lineTo(x + 14, 212);
      ctx.lineTo(360 + side * 60, 430);
      ctx.lineTo(360 - side * 190, 380);
      ctx.fill();
    }

  // Changing rooms along the far end.
  ctx.fillStyle = lum(mix(0.04, 0.3, day));
  ctx.fillRect(0, FAR - 46, f.w, 48);
  ctx.fillStyle = lum(mix(0.3, 0.62, day));
  ctx.fillRect(0, FAR - 50, f.w, 6);
  for (let i = 0; i < 17; i++) {
    const x = 14 + i * 42;
    if (x > 300 && x < 410) continue;
    ctx.fillStyle = lum(i % 5 === 3 ? 0.05 : mix(0.92, 0.12, day));
    ctx.fillRect(x, FAR - 34, 26, 16);
  }

  // Tower: a slab with three boards.
  const lit = mix(0.3, 0.72, day);
  const sideTone = mix(0.1, 0.4, day);
  ctx.fillStyle = lum(lit);
  ctx.fillRect(342, FAR - 176, 34, 178);
  ctx.fillStyle = lum(sideTone);
  ctx.fillRect(376, FAR - 176, 20, 178);
  for (const [y, reach] of [[176, 74], [120, 50], [66, 34]]) {
    ctx.fillStyle = lum(lit);
    ctx.beginPath();
    ctx.moveTo(342 - reach, FAR - y);
    ctx.lineTo(376, FAR - y);
    ctx.lineTo(376, FAR - y + 24);
    ctx.lineTo(342, FAR - y + 24);
    ctx.lineTo(342 - reach, FAR - y + 10);
    ctx.fill();
    ctx.fillStyle = lum(mix(0.68, 0.24, day));
    ctx.beginPath();
    ctx.moveTo(342 - reach, FAR - y + 9);
    ctx.lineTo(342, FAR - y + 21);
    ctx.lineTo(342, FAR - y + 27);
    ctx.lineTo(342 - reach, FAR - y + 13);
    ctx.fill();
  }

  // Deck on both sides, with joints running to the vanishing point.
  ctx.fillStyle = lumGradient(ctx, FAR, PANEL, [[0, mix(0.2, 0.95, day)], [1, mix(0.08, 0.84, day)]]);
  ctx.fillRect(0, FAR, f.w, PANEL - FAR);
  ctx.strokeStyle = lum(mix(0, 0.6, day));
  ctx.lineWidth = f.px;
  ctx.beginPath();
  for (const u of [-0.28, -0.7, -1.3, 1.28, 1.7, 2.3]) {
    ctx.moveTo(xAt(u, FAR_S), FAR);
    ctx.lineTo(xAt(u, 1), NEAR);
  }
  for (const d of [0.06, 0.16, 0.3, 0.52]) {
    ctx.moveTo(0, yAt(persp(d)));
    ctx.lineTo(f.w, yAt(persp(d)));
  }
  ctx.stroke();

  // Water: lit from below at night, plain and flatter by day. Free lanes stay bright and calm.
  const base = mix(0.74, 0.58, day);
  shadeArea(ctx, { x: 0, y: FAR, w: f.w, h: NEAR - FAR }, (x, y) => {
    const s = sAt(y);
    const u = (x - 360) / (NEAR_W * s) + 0.5;
    if (u < 0 || u > 1) return null;
    const lane = Math.min(LANES - 1, Math.floor(u * LANES));
    const inLane = u * LANES - lane;
    const used = clamp(busy - ORDER[lane]);
    const depth = 1 / s;
    const n = softNoise(u * 26 + f.wave(1) * 0.7, depth * 7 + f.wave(1, 0.25) * 0.5, 9);
    const chop = softNoise(u * 60 - f.wave(1, 0.5) * 1.4, depth * 17, 31);
    // The black line on the floor of each lane.
    const line = Math.abs(inLane - 0.5 + (n - 0.5) * 0.12) < 0.055 ? 0.3 : 0;
    const lamp = (1 - day) * 0.3 * Math.exp(-(((u - 0.5) / 0.42) ** 2)) * clamp(1.3 - s);
    return base + lamp + (n - 0.5) * mix(0.26, 0.4, used) + (chop - 0.5) * 0.3 * used - line - used * 0.05;
  });

  // Coping stones round the edge.
  ctx.strokeStyle = lum(mix(0.72, 1, day));
  for (const u of [0, 1]) {
    ctx.fillStyle = lum(mix(0.72, 1, day));
    const o = u ? 0.018 : -0.018;
    ctx.beginPath();
    ctx.moveTo(xAt(u, FAR_S), FAR);
    ctx.lineTo(xAt(u, 1), NEAR);
    ctx.lineTo(xAt(u + o, 1), NEAR);
    ctx.lineTo(xAt(u + o * 2, FAR_S), FAR);
    ctx.fill();
  }
  ctx.fillRect(xAt(-0.03, FAR_S), FAR - 3, NEAR_W * FAR_S * 1.06, 4);

  // Steam hanging over the far end when the air is colder than the water.
  shadeArea(ctx, { x: 120, y: FAR - 26, w: 480, h: 70 }, (x, y) => {
    const v = 1 - Math.abs((y - FAR - 6) / 34);
    const n = softNoise(x / 60 + f.wave(1) * 0.8, y / 20 - f.wave(1, 0.2) * 0.6, 17);
    const edge = clamp(1 - Math.abs(x - 360) / 220);
    return n * v * edge > mix(0.36, 0.62, day) ? 0.84 : null;
  });

  ctx.fillStyle = lum(1);
  ctx.fillRect(0, NEAR, f.w, 5);
  ctx.fillStyle = lum(1 / 3);
  ctx.fillRect(0, NEAR + 5, f.w, PANEL - NEAR - 5);
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

/** Someone swimming: seen from behind on the way out, head-on on the way back. */
function swimmer(ctx: C2D, f: Frame, lane: number, k: number, cap: string) {
  const { c } = f;
  const phase = scatter(lane * 3 + k, 21) * 0.5 + k * 0.5;
  const lap = f.cycle(1, phase);
  const away = lap < 0.5;
  const d = 0.04 + 0.62 * (away ? lap * 2 : 2 - lap * 2);
  const s = persp(d);
  const x = xAt((lane + (away ? 0.3 : 0.7)) / LANES, s);
  const y = yAt(s);
  const r = Math.max(f.px * 1.6, 27 * s);
  const stroke = f.cycle(7, scatter(lane + k * 9, 22));
  // Wake and shoulders.
  ctx.fillStyle = c.ink;
  ctx.fillRect(x - r * 2.1, y + r * 0.42, r * 4.2, Math.max(f.px, r * 0.28));
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.34, r * 1.7, r * 0.52, 0, Math.PI, 0);
  ctx.fill();
  // One arm over at a time.
  const side = stroke < 0.5 ? -1 : 1;
  const a = ((stroke % 0.5) / 0.5) * Math.PI;
  const [hx, hy] = [x + side * r * (1.5 + 0.7 * Math.sin(a)), y + r * 0.2 - Math.sin(a) * r * 1.8];
  ctx.lineCap = 'round';
  for (const [w, col] of [[r * 0.95, c.dark], [r * 0.5, c.light]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(f.px, w);
    ctx.beginPath();
    ctx.moveTo(x + side * r * 1.1, y + r * 0.2);
    ctx.lineTo(hx, hy);
    ctx.stroke();
  }
  // Head.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.3, r + f.px, 0, 7);
  ctx.fill();
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.3, r, 0, 7);
  ctx.fill();
  if (r > 7) {
    ctx.fillStyle = c.dark;
    if (away) ctx.fillRect(x - f.px / 2, y - r * 1.2, f.px, r * 1.5);
    else {
      ctx.fillStyle = c.light;
      ctx.fillRect(x - r * 0.8, y - r * 0.2, r * 1.6, r * 0.75);
      ctx.fillStyle = c.dark;
      ctx.fillRect(x - r * 0.85, y - r * 0.24, r * 1.7, Math.max(f.px, r * 0.3));
    }
  }
  // Kick and spray.
  for (let i = 0; i < 6; i++) {
    const u = f.cycle(6, scatter(i + lane * 7 + k, 24));
    ctx.fillStyle = c.ink;
    const px = Math.max(f.px, 5 * s);
    ctx.fillRect(x + (scatter(i, 25) - 0.5) * r * 5, y + (away ? r * 1.2 : -r * 0.4) - Math.sin(u * Math.PI) * r * 0.9, px, px);
  }
}

function lifeguard(ctx: C2D, f: Frame, x: number, y: number) {
  const { c } = f;
  ctx.fillStyle = c.dark;
  ctx.fillRect(x - 28, y - 104, 60, 106);
  ctx.clearRect(x - 16, y - 58, 34, 20);
  ctx.clearRect(x - 16, y - 28, 34, 30);
  ctx.fillStyle = c.ink;
  for (const lx of [-24, 20]) ctx.fillRect(x + lx, y - 100, 7, 100);
  for (const ly of [-66, -34]) ctx.fillRect(x - 24, y + ly, 50, 6);
  // Seated, watching the water; the head turns with the swimmers.
  ctx.fillStyle = c.dark;
  ctx.fillRect(x - 24, y - 146, 46, 50);
  ctx.beginPath();
  ctx.arc(x - 2, y - 160, 18, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(x - 17, y - 142, 32, 42);
  ctx.fillStyle = c.light;
  ctx.fillRect(x - 32, y - 106, 40, 11);
  ctx.fillRect(x - 32, y - 106, 10, 36);
  ctx.beginPath();
  ctx.arc(x - 2, y - 160, 13, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.ink;
  ctx.fillRect(x - 16, y - 174, 28, 9);
  ctx.fillRect(x - 24 + f.wave(1) * 2, y - 166, 14, f.px);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x - 14 + f.wave(1) * 2, y - 162, 10, f.px * 1.4);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const day = daylight(p.opens + f.pos);
  const busy = lerpAt(BUSY[p.crowd], f.pos);
  ctx.save();
  ctx.translate(0, drop(p));

  // Floodlights.
  for (const side of [-1, 1]) {
    const x = 360 + side * 266;
    ctx.fillStyle = c.dark;
    ctx.fillRect(x - f.px, 214, f.px * 2, FAR - 214);
    ctx.fillRect(x - 21, 202, 42, 20);
    ctx.fillStyle = day < 0.5 ? c.ink : c.shade;
    for (const k of [-1, 0, 1]) ctx.fillRect(x + k * 13 - 4, 207, 9, 10);
  }

  // Lane ropes: floats that ride the chop.
  for (let l = 1; l < LANES; l++)
    for (let i = 0; i < 48; i++) {
      const d = (i / 48) ** 1.7;
      const s = persp(d);
      const y = yAt(s) + f.wave(2, i * 0.09 + l * 0.2) * 2.6 * s;
      const w = Math.max(f.px, 13 * s);
      ctx.fillStyle = c.dark;
      if (s > 0.4) ctx.fillRect(xAt(l / LANES, s) - w / 2, y + w * 0.4, w, f.px);
      ctx.fillStyle = i % 6 < 3 ? c.ink : c.shade;
      ctx.fillRect(xAt(l / LANES, s) - w / 2, y - w * 0.4, w, w * 0.8);
    }

  // A dive off the top board once per loop.
  const u = clamp((f.cycle(1, 0.3) - 0.35) / 0.24);
  const standing = u === 0;
  const dx = standing ? 276 : mix(276, 236, u);
  const dy = FAR - 184 - (standing ? 0 : Math.sin(Math.PI * Math.min(1, u * 1.6)) * 14) + u * u * 184;
  if (u < 1) {
    ctx.fillStyle = c.dark;
    ctx.fillRect(dx - 6, dy - 12, 12, 20);
    ctx.fillStyle = c.ink;
    ctx.fillRect(dx - 3, dy - 3, 6, 10);
    ctx.fillStyle = c.accent;
    ctx.fillRect(dx - 3, dy - 9, 6, 6);
  }

  // Far lanes first, so nearer swimmers cover them.
  const all: { lane: number; k: number; d: number }[] = [];
  for (let lane = 0; lane < LANES; lane++)
    for (const k of [0, 1]) {
      if (busy - ORDER[lane] < (k ? 0.85 : 0.35)) continue;
      const lap = f.cycle(1, scatter(lane * 3 + k, 21) * 0.5 + k * 0.5);
      all.push({ lane, k, d: lap < 0.5 ? lap : 1 - lap });
    }
  all.sort((a, b) => b.d - a.d);
  for (const { lane, k } of all) swimmer(ctx, f, lane, k, lane === 3 && k === 0 ? c.accent : (lane + k) % 2 ? c.ink : c.mid);

  lifeguard(ctx, f, 664, 446);
  ctx.restore();

  const free = LANES - Math.round(busy);
  if (p.showNumber) pixelText(ctx, String(free), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: BUSY[p.crowd].map((v) => v / LANES), area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: a swim cap, bobbing on its line.
  const mx = slotX(STRIP, HOURS, f.pos);
  const my = STRIP.y + STRIP.h - 6 + f.wave(2) * 2;
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.moveTo(mx - 26, my);
  ctx.bezierCurveTo(mx - 32, my - 58, mx + 32, my - 58, mx + 26, my);
  ctx.quadraticCurveTo(mx, my - 11, mx - 26, my);
  ctx.fill();
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - 14, my - 34, 11, f.px * 1.4);
  ctx.fillRect(mx - 17, my - 30, f.px * 1.4, 8);
  ctx.fillStyle = c.dark;
  ctx.fillRect(mx + 3, my - 42, f.px, 32);
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - 30, my + f.px, 60, f.px);
}

const clock = (h: number) => `${((h + 11) % 12) + 1} ${h % 24 < 12 ? 'am' : 'pm'}`;

export default function LaneCheck(p: Params) {
  const scrub = useScrub(HOURS, p.now);
  const free = LANES - BUSY[p.crowd][scrub.index];
  const unit = free === 1 ? p.unitOne : p.unitMany;
  const hour = clock(p.opens + scrub.index);
  const family = FONTS[p.type];
  // Short lines: the tower stands between the number and the title.
  const words = unit.split(' ');
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Hour of the day', valueText: `${hour}, ${free} ${unit}` }}
    >
      {p.showNumber && (
        <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(free), 138) + 24, top: 128, fontFamily: family, fontSize: 28, lineHeight: 1.1, fontWeight: 700 }}>
          {words.map((w) => <div key={w}>{w}</div>)}
        </div>
      )}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 280, fontFamily: family }}>
          <div style={{ fontSize: p.pool.length > 11 ? 29 : 35, lineHeight: 1.15, fontWeight: 700 }}>{p.pool}</div>
          <div style={{ fontSize: 25, lineHeight: 1.35 }}>{hour}{p.note && `, ${p.note}`}</div>
        </div>
      )}
      {p.showStrip && [0, 4, 8, 12].map((n) => (
        <div key={n} style={{ position: 'absolute', left: slotX(STRIP, HOURS, n) - 14, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.75 }}>
          {clock(p.opens + n)}
        </div>
      ))}
    </PixelWidget>
  );
}
