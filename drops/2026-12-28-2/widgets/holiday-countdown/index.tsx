// Holiday countdown widget: December 1–24 as one build. Point at a day and the
// flat-pack tree is a box of boards, half up, strung with lights, or lit by its star.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Holiday Countdown Widget',
  description: 'Home-screen December countdown: a flat-pack tree goes up in the living room one day at a time. Point at a date to see the boards, the tiers, the lights and, on the 24th, the star.',
  tags: ['holiday', 'countdown', 'advent', 'christmas', 'tree', 'gifts', 'calendar', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#071C46',
  shade: '#164C9F',
  mid: '#5B9BE8',
  light: '#D3E6FF',
  ink: '#F4F8FF',
  accent: '#FFD91A',
  backdrop: '#8FC1F5',
}).extend({
  title: text('Name').default('Dado holiday plans'),
  unboxing: text('Status: first days').default('Boards are out of the box'),
  building: text('Status: building').default('Next tier tonight'),
  lights: text('Status: lights').default('Lights up, presents next'),
  done: text('Status: last day').default('The star is on'),
  unit: text('Unit').default('days to go'),
  cutoff: text('Marked date label').default('Order by 19'),
  now: num(1, 24, 1, 'Today (December)').default(17),
  type: font('Font').default('outfit'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'star-night': { now: 24, dark: '#2A0A10', shade: '#8E1730', mid: '#E4574F', light: '#FFD3B0', ink: '#FFEFE4', accent: '#FFC933', backdrop: '#F0B8A0' },
  'half-built': {
    title: 'Tannery Row Toys', unboxing: 'Workshop opens', building: 'Elves on overtime', lights: 'Wrapping starts', done: 'Doors open at 9', cutoff: 'Last post 19', now: 9, type: 'bricolage',
    dark: '#0C241B', shade: '#23694C', mid: '#7DBB8A', light: '#F3EBC6', ink: '#FBF8E8', accent: '#FF7043', backdrop: '#CFE3C4',
  },
  'studio-party': {
    title: 'Studio party', unboxing: 'Find the box of lights', building: 'Tree’s going up', lights: 'Playlist is open', done: 'Tonight at seven', unit: 'sleeps', cutoff: 'RSVP by 19', now: 20, type: 'fredoka',
    dark: '#1B1238', shade: '#51348F', mid: '#A583E0', light: '#F6D9F0', ink: '#FFF6FD', accent: '#FFE066', backdrop: '#D9C6F2',
  },
  'just-the-room': { now: 24, showNumber: false, showStrip: false },
};

const DAYS = 24;
const FLOOR = 462;
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const TREE_X = 408;
// The plan: which day each part goes up (0-based).
const TIER_DAY = [1, 3, 5, 8, 11, 14];
const LIGHTS_DAY = 16;
const GIFT_DAY = [7, 10, 13, 15, 18, 20, 22];
const STAR_DAY = 23;
/** Things still on the list, day by day: falls unevenly, the way it really goes. */
const LEFT = [1, 0.97, 0.97, 0.9, 0.9, 0.82, 0.84, 0.76, 0.7, 0.7, 0.62, 0.66, 0.58, 0.52, 0.44, 0.46, 0.4, 0.34, 0.36, 0.26, 0.2, 0.16, 0.1, 0.06];
type C2D = CanvasRenderingContext2D;

/** With the strip off, the room drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** 0 before `day`, 1 from it on; eases only while the strip is moving. */
const since = (pos: number, day: number) => clamp(pos - day + 1);
const tiersUp = (pos: number) => TIER_DAY.reduce((n, d) => n + since(pos, d), 0);
const tier = (i: number) => ({ base: FLOOR - 26 - i * 37, half: 116 - i * 16.5, h: 54 });
const TOP = tier(5).base - 54;

function paintScene(ctx: C2D, f: Frame, p: Params) {
  ctx.translate(0, drop(p));
  const y0 = -drop(p);
  const lit = since(f.pos, LIGHTS_DAY);
  const star = since(f.pos, STAR_DAY);
  const breathe = 1 + f.wave(2) * 0.05;

  // Wall: a floor lamp's pool on the left, the tree's own glow as it comes to life.
  shadeArea(ctx, { x: 0, y: y0, w: f.w, h: FLOOR - y0 }, (x, y) => {
    const lamp = Math.exp(-(((x - 112) / 150) ** 2) - ((y - 292) / 105) ** 2) * 0.5;
    const tree = Math.exp(-(((x - TREE_X) / 210) ** 2) - ((y - 330) / 150) ** 2) * 0.42 * lit * breathe;
    // Kept tight on the left and above, so the words up there stay on dark wall.
    const top = Math.exp(-(((x - TREE_X) / (x < TREE_X ? mix(92, 150, clamp((y - 180) / 160)) : 150)) ** 2) - ((y - TOP) / (y < TOP ? 58 : 150)) ** 2) * 0.72 * star * breathe;
    const fall = clamp((y - 150) / 320) * 0.15;
    return 0.06 + fall + lamp + tree + top;
  });
  // Picture rail and skirting.
  ctx.fillStyle = lum(0.33);
  ctx.fillRect(0, FLOOR - 22, f.w, 4);
  ctx.fillStyle = lum(0.12);
  ctx.fillRect(0, FLOOR - 18, f.w, 18);

  // Window: town roofs at night, two lit windows blinking.
  const wx = 566;
  const wy = 196;
  ctx.fillStyle = lum(2 / 3);
  ctx.fillRect(wx - 9, wy - 9, 122, 160);
  ctx.fillStyle = lum(0);
  ctx.fillRect(wx, wy, 104, 142);
  ctx.fillStyle = lum(1 / 3);
  for (const [x, w, h] of [[0, 34, 58], [34, 26, 84], [60, 44, 46]]) {
    ctx.fillRect(wx + x, wy + 142 - h, w, h);
    ctx.beginPath();
    ctx.moveTo(wx + x, wy + 142 - h);
    ctx.lineTo(wx + x + w / 2, wy + 142 - h - 18);
    ctx.lineTo(wx + x + w, wy + 142 - h);
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const on = scatter(i, 3) > 0.35 && !(scatter(i, 4) > 0.7 && f.cycle(1, scatter(i, 5)) < 0.3);
    ctx.fillStyle = lum(on ? 1 : 0);
    ctx.fillRect(wx + 8 + (i % 3) * 34 + (i % 2) * 4, wy + 98 + Math.floor(i / 3) * 15, 9, 9);
  }
  ctx.fillStyle = lum(2 / 3);
  ctx.fillRect(wx + 49, wy, 6, 142);
  ctx.fillRect(wx, wy + 66, 104, 6);
  ctx.fillStyle = lum(0.85);
  ctx.fillRect(wx - 18, wy + 151, 140, 9);

  // Floorboards, brighter under the tree.
  shadeArea(ctx, { x: 0, y: FLOOR, w: f.w, h: PANEL - FLOOR }, (x, y) => {
    const v = (y - FLOOR) / (PANEL - FLOOR);
    const seam = Math.abs(((x - 360) / (1 + v * 0.7) + 720) % 62) < 2.4;
    const pool = Math.exp(-(((x - TREE_X) / 220) ** 2)) * (0.14 + 0.22 * lit + 0.18 * star);
    return (seam ? 0.1 : 0.27) + pool - v * 0.16;
  });
  // Rug.
  ctx.fillStyle = lum(0.36);
  ctx.beginPath();
  ctx.ellipse(TREE_X, FLOOR + 32, 226, 27, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = lum(0.62);
  ctx.beginPath();
  ctx.ellipse(TREE_X, FLOOR + 32, 206, 21, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = lum(0.42);
  ctx.beginPath();
  ctx.ellipse(TREE_X, FLOOR + 32, 186, 16, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

/** Filled polygon with a dark keyline, so shapes stand off the dither. */
function shape(ctx: C2D, f: Frame, fill: string, pts: [number, number][], line = 2.4) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * line;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

function starShape(ctx: C2D, x: number, y: number, r: number, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + rot + (i / 10) * Math.PI * 2;
    const q = i % 2 ? r * 0.48 : r;
    ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  ctx.closePath();
}

function present(ctx: C2D, f: Frame, x: number, y: number, w: number, h: number, box: string, rib: string) {
  shape(ctx, f, box, [[x, y - h], [x + w, y - h], [x + w, y], [x, y]]);
  ctx.fillStyle = rib;
  ctx.fillRect(x + w / 2 - 4, y - h, 8, h);
  ctx.fillRect(x, y - h * 0.66, w, 6);
  for (const s of [-1, 1]) shape(ctx, f, rib, [[x + w / 2, y - h], [x + w / 2 + s * 15, y - h - 15], [x + w / 2 + s * 18, y - h - 2]], 1.6);
}

function paintTree(ctx: C2D, f: Frame) {
  const { c } = f;
  // Base plate and the slot the tiers hang on; there from day one.
  shape(ctx, f, c.shade, [[TREE_X - 9, TOP + 30], [TREE_X + 9, TOP + 30], [TREE_X + 9, FLOOR + 14], [TREE_X - 9, FLOOR + 14]]);
  shape(ctx, f, c.light, [[TREE_X - 48, FLOOR + 12], [TREE_X + 48, FLOOR + 12], [TREE_X + 48, FLOOR + 26], [TREE_X - 48, FLOOR + 26]]);
  for (let i = 0; i < 6; i++) {
    const up = since(f.pos, TIER_DAY[i]);
    if (up <= 0) continue;
    const t = tier(i);
    const y = t.base - (1 - up) * 90;
    const w = t.half;
    const n = t.h;
    // Two halves of a ply profile, folded at the spine: one lit, one in shade.
    shape(ctx, f, c.mid, [[TREE_X, y - n], [TREE_X, y], [TREE_X - w, y], [TREE_X - w * 0.3, y - n]]);
    shape(ctx, f, c.light, [[TREE_X, y - n], [TREE_X, y], [TREE_X + w, y], [TREE_X + w * 0.3, y - n]]);
    ctx.fillStyle = c.shade;
    ctx.fillRect(TREE_X - f.px / 2, y - n, f.px, n);
    // Ply edge
    ctx.fillRect(TREE_X - w + 6, y - f.px * 2, w * 2 - 12, f.px);
  }
  const lit = since(f.pos, LIGHTS_DAY);
  if (lit > 0)
    for (let i = 0; i < 6; i++) {
      const t = tier(i);
      const n = 6 - Math.floor(i * 0.7);
      for (let k = 0; k < n; k++) {
        const s = ((k + 0.5) / n) * 2 - 1;
        if (Math.abs(s) > lit) continue;
        const x = TREE_X + s * (t.half - 14);
        const y = t.base - 16 + (1 - s * s) * 6;
        const on = f.cycle(3, ((i * 2 + k) % 3) / 3) < 0.66;
        ctx.fillStyle = c.dark;
        ctx.fillRect(x - 6, y - 6, 12, 12);
        ctx.fillStyle = on ? c.accent : c.shade;
        ctx.fillRect(x - 3.6, y - 3.6, 8, 8);
      }
    }
  const star = since(f.pos, STAR_DAY);
  if (star > 0) {
    const y = TOP - 14 - (1 - star) * 40;
    ctx.fillStyle = c.accent;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + f.wave(1) * 0.08;
      const r0 = 42 + (i % 2) * 8 + f.wave(3, i / 6) * 4;
      for (let k = 0; k < 4 - (i % 2); k++) ctx.fillRect(TREE_X + Math.cos(a) * (r0 + k * 8), y + Math.sin(a) * (r0 + k * 8), f.px * 1.4, f.px * 1.4);
    }
    starShape(ctx, TREE_X, y, 34);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px * 2.6;
    ctx.stroke();
    ctx.fillStyle = c.accent;
    ctx.fill();
    starShape(ctx, TREE_X, y, 15);
    ctx.fillStyle = c.ink;
    ctx.fill();
  }
}

/** Someone up a stepladder, climbing as the tree does. */
function paintBuilder(ctx: C2D, f: Frame) {
  const { c } = f;
  const up = tiersUp(f.pos);
  const star = since(f.pos, STAR_DAY);
  const lx = 246;
  const base = FLOOR + 22;
  const high = 172;
  // Ladder: back legs, then front rails with rungs.
  const bar = (x1: number, y1: number, x2: number, y2: number, w: number, col: string) => {
    for (const [k, s] of [[w + f.px * 2, c.dark], [w, col]] as const) {
      ctx.strokeStyle = s;
      ctx.lineWidth = k;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  };
  bar(lx + 8, base - high, lx + 58, base - 4, 5, c.shade);
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.7) / 5.2;
    bar(lx - 6 - t * 36, base - high + t * high, lx + 12 - t * 16, base - high + t * high, 5, c.mid);
  }
  bar(lx - 6, base - high, lx - 42, base, 6, c.light);
  bar(lx + 12, base - high, lx - 4, base, 6, c.light);
  bar(lx - 10, base - high, lx + 18, base - high, 9, c.light);

  // Feet move up one rung at a time; before the first tier they're on the floor.
  const climb = clamp(up / 6);
  const fy = mix(base + 2, base - 118, climb) - star * 14;
  const fx = mix(lx + 58, lx + 4, clamp(up)) + climb * 4;
  const bob = Math.round(f.wave(2) * 1.2) * f.px * 0.5;
  const tap = Math.max(0, f.wave(6));
  shape(ctx, f, c.dark, [[fx - 11, fy - 46], [fx + 11, fy - 46], [fx + 12, fy], [fx + 2, fy], [fx, fy - 26], [fx - 3, fy], [fx - 13, fy]]);
  // Jumper with a stripe
  shape(ctx, f, c.accent, [[fx - 15, fy - 92 + bob], [fx + 13, fy - 92 + bob], [fx + 16, fy - 42], [fx - 17, fy - 42]]);
  ctx.fillStyle = c.ink;
  ctx.fillRect(fx - 15, fy - 72 + bob, 29, 6);
  // Reaching arm: tapping a tier home, or both hands up to the star.
  const [hx, hy] = star > 0.5 ? [fx + 66, fy - 134] : up < 0.5 ? [fx + 34, fy - 66] : [fx + 50, fy - 92 - tap * 12];
  bar(fx + 9, fy - 84 + bob, hx, hy + bob, 8, c.accent);
  ctx.fillStyle = c.light;
  ctx.fillRect(hx - 4, hy - 4 + bob, 10, 10);
  if (star <= 0.5 && up >= 0.5) {
    // Mallet
    bar(hx + 2, hy + bob, hx + 10, hy - 20 + bob, 4, c.light);
    shape(ctx, f, c.ink, [[hx, hy - 32 + bob], [hx + 24, hy - 26 + bob], [hx + 22, hy - 14 + bob], [hx - 2, hy - 20 + bob]]);
  } else if (up < 0.5) {
    // Reading the plan
    shape(ctx, f, c.ink, [[hx - 6, hy - 30], [hx + 34, hy - 36], [hx + 36, hy + 2], [hx - 4, hy + 8]]);
    ctx.fillStyle = c.shade;
    for (let k = 0; k < 3; k++) ctx.fillRect(hx + 2, hy - 22 + k * 9, 24 - k * 6, f.px);
  }
  // Head, hair bun
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(fx, fy - 108 + bob, 18, 0, 7);
  ctx.arc(fx - 13, fy - 124 + bob, 9, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.arc(fx + 3, fy - 106 + bob, 12.5, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.fillRect(fx - 12, fy - 121 + bob, 24, 9);
  ctx.fillRect(fx + 8, fy - 107 + bob, 4, 5);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  ctx.save();
  ctx.translate(0, drop(p));

  // The plan, framed on the wall: the finished tree as a line drawing.
  shape(ctx, f, c.light, [[150, 216], [218, 216], [218, 304], [150, 304]]);
  ctx.fillStyle = c.shade;
  ctx.fillRect(157, 223, 54, 74);
  ctx.strokeStyle = c.ink;
  ctx.lineWidth = f.px;
  ctx.beginPath();
  for (const [y, w] of [[250, 9], [266, 14], [282, 19]]) {
    ctx.moveTo(184, y - 18);
    ctx.lineTo(184 - w, y);
    ctx.lineTo(184 + w, y);
    ctx.closePath();
  }
  ctx.moveTo(184, 282);
  ctx.lineTo(184, 291);
  ctx.stroke();

  // Floor lamp
  shape(ctx, f, c.light, [[56, 250], [104, 250], [118, 292], [42, 292]]);
  ctx.fillStyle = c.accent;
  ctx.fillRect(46, 292, 68, 5);
  ctx.fillStyle = c.dark;
  ctx.fillRect(76, 297, 8, FLOOR - 288);
  shape(ctx, f, c.dark, [[58, FLOOR + 6], [102, FLOOR + 6], [106, FLOOR + 14], [54, FLOOR + 14]]);

  // Boards leaning on their box; one goes with every tier.
  const left = 6 - tiersUp(f.pos);
  for (let i = 0; i < 6; i++) {
    const k = clamp(left - i);
    if (k <= 0) continue;
    const h = (56 + ((i * 29) % 40)) * k;
    shape(ctx, f, i % 2 ? c.mid : c.light, [[112 + i * 12, FLOOR - h], [122 + i * 12, FLOOR - h - 4], [128 + i * 12, FLOOR + 12], [116 + i * 12, FLOOR + 12]], 2);
  }
  shape(ctx, f, c.mid, [[104, FLOOR - 22], [194, FLOOR - 22], [190, FLOOR + 20], [108, FLOOR + 20]]);
  ctx.fillStyle = c.shade;
  ctx.fillRect(104, FLOOR - 22, 90, 7);
  starShape(ctx, 149, FLOOR + 3, 12);
  ctx.fillStyle = c.ink;
  ctx.fill();

  paintTree(ctx, f);
  paintBuilder(ctx, f);

  // Presents land one by one, dropping the last few pixels.
  const GIFTS: [number, number, number, number, string, string][] = [
    [540, 26, 62, 52, c.mid, c.ink],
    [612, 24, 50, 76, c.shade, c.accent],
    [482, 40, 50, 36, c.ink, c.shade],
    [668, 30, 40, 44, c.light, c.shade],
    [548, -30, 46, 34, c.accent, c.dark],
    [586, 50, 56, 34, c.shade, c.light],
    [616, -56, 40, 28, c.ink, c.accent],
  ];
  GIFTS.forEach(([x, dy, w, h, box, rib], i) => {
    const t = since(f.pos, GIFT_DAY[i]);
    if (t > 0) present(ctx, f, x, FLOOR + dy - (1 - t) * 70, w, h, box, rib);
  });

  // The cat watches, tail ticking like a clock.
  const cx = 326;
  const cy = FLOOR + 62;
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 18, 17, 21, 0, 0, 7);
  ctx.arc(cx + 4, cy - 44, 13, 0, 7);
  ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + 4 + s * 12, cy - 46);
    ctx.lineTo(cx + 4 + s * 11, cy - 64);
    ctx.lineTo(cx + 4 + s * 1, cy - 54);
    ctx.fill();
  }
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 5);
  ctx.quadraticCurveTo(cx - 40, cy, cx - 42, cy - 20 + f.wave(3) * 9);
  ctx.stroke();
  ctx.fillStyle = c.accent;
  if (f.cycle(1, 0.3) < 0.96) {
    ctx.fillRect(cx + 6, cy - 47, 4, 5);
    ctx.fillRect(cx - 3, cy - 47, 4, 5);
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(DAYS - 1 - Math.round(f.pos)), 52, 50, 130, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: LEFT, area: STRIP, now: p.now - 1, past: c.shade, future: c.mid });
  // Marker: the star, waiting for its day.
  const mx = slotX(STRIP, DAYS, f.pos);
  const my = STRIP.y + STRIP.h - 28 + f.wave(2) * 2;
  starShape(ctx, mx, my, 30, f.wave(1) * 0.12);
  ctx.fillStyle = c.accent;
  ctx.fill();
  starShape(ctx, mx, my, 13, f.wave(1) * 0.12);
  ctx.fillStyle = c.ink;
  ctx.fill();
}

export default function HolidayCountdown(p: Params) {
  const scrub = useScrub(DAYS, p.now - 1);
  const i = scrub.index;
  const left = DAYS - 1 - i;
  const status = i < TIER_DAY[1] ? p.unboxing : i < LIGHTS_DAY ? p.building : i < STAR_DAY ? p.lights : p.done;
  const family = FONTS[p.type];
  const label = { position: 'absolute' as const, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, whiteSpace: 'nowrap' as const, opacity: 0.85 };
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 30, h: 140 } : null, label: 'Day of December', valueText: `December ${i + 1}, ${left} ${p.unit}, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(left), 130) + 24, top: 148, fontFamily: family, fontSize: 32, lineHeight: 1, fontWeight: 500 }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 340, fontFamily: family }}>
          <div style={{ fontSize: p.title.length > 16 ? 32 : 36, lineHeight: 1.15, fontWeight: 800 }}>{p.title}</div>
          <div style={{ fontSize: 25, lineHeight: 1.4 }}>{status}</div>
        </div>
      )}
      {p.showStrip && (
        <>
          <div style={{ ...label, left: STRIP.x + 2 }}>Dec 1</div>
          <div style={{ ...label, left: slotX(STRIP, DAYS, 9) - 12 }}>10</div>
          <div style={{ ...label, right: widget.width - slotX(STRIP, DAYS, 18) - 12 }}>{p.cutoff}</div>
          <div style={{ ...label, right: widget.width - STRIP.x - STRIP.w + 2 }}>24</div>
        </>
      )}
    </PixelWidget>
  );
}
