// Drive tracker widget: a burned slope that fills with trees as gifts come in,
// one bar per day of December. Point at a day to see how far the hillside had got.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Drive Tracker Widget',
  description: 'Fundraising tracker for a home screen: a volunteer plants a dithered hillside that fills with trees as gifts arrive. Point at a day in December to see how far it had got.',
  tags: ['fundraising', 'donation', 'progress', 'charity', 'trees', 'goal tracker', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#0B1710',
  shade: '#22482F',
  mid: '#5C9A4C',
  light: '#D3EE86',
  ink: '#F1F7DF',
  accent: '#FF9F43',
  backdrop: '#8DB07A',
}).extend({
  campaign: text('Campaign').default('Harrow Ridge'),
  raised: text('Status: so far').default('of 12,000 trees'),
  ahead: text('Status: days ahead').default('if gifts keep pace'),
  done: text('Status: goal met').default('Fully funded'),
  now: num(0, 30, 1, 'Today (0 = the 1st)').default(25),
  type: font('Font').default('mono'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'giving-tuesday': { now: 1, dark: '#1E0F1C', shade: '#5B2A4C', mid: '#D2694F', light: '#FFD9A0', ink: '#FFF0DF', accent: '#FFD23F', backdrop: '#E8A98C' },
  'goal-met': { now: 30, dark: '#10240F', shade: '#2F6B35', mid: '#8CCB5E', light: '#FFF3B8', ink: '#FFFBE6', accent: '#FF7A00', backdrop: '#F3DC9A' },
  mangroves: {
    campaign: 'Sable Bay', raised: 'of 5,000 mangroves', now: 17, type: 'familjen',
    dark: '#021B26', shade: '#0B4F63', mid: '#23A39A', light: '#C8F7DE', ink: '#EAFFF8', accent: '#FF7A59', backdrop: '#9CCFCB',
  },
  'just-the-slope': { showNumber: false, showStrip: false, now: 22 },
};

// ---- the drive -------------------------------------------------------------
const DAYS = 31;
const TODAY = 25;
/** Gifts per day: Giving Tuesday on the 1st, a quiet middle, the year-end rush. */
const GIFTS = [0.86, 0.42, 0.24, 0.17, 0.12, 0.14, 0.2, 0.18, 0.22, 0.2, 0.16, 0.13, 0.15, 0.24, 0.26, 0.23, 0.28, 0.25, 0.2, 0.24, 0.33, 0.36, 0.34, 0.3, 0.27, 0.38, 0.4, 0.5, 0.62, 0.8, 1];
const sum = (n: number) => GIFTS.slice(0, n + 1).reduce((a, b) => a + b, 0);
/** Percent of goal at the end of day `i`: 65 on the 26th, 100 on the 31st. */
const PERCENT = GIFTS.map((_, i) =>
  Math.round(i <= TODAY ? (sum(i) / sum(TODAY)) * 65 : 65 + ((sum(i) - sum(TODAY)) / (sum(DAYS - 1) - sum(TODAY))) * 35),
);
const percentAt = (pos: number) => {
  const i = clamp(Math.floor(pos), 0, DAYS - 1);
  return mix(PERCENT[i], PERCENT[Math.min(DAYS - 1, i + 1)], pos - i);
};

// ---- the slope ---------------------------------------------------------------
const PANEL = 548;
const STRIP = { x: 48, y: 604, w: 624, h: 76 };
type C2D = CanvasRenderingContext2D;

/** With the strip off, the slope drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** Ridge line: climbs to the right, away from the words. */
const ridge = (x: number) => 300 - (x / 720) * 74 - Math.sin(x / 96) * 11 - Math.sin(x / 41 + 1) * 5;

interface Tree { x: number; y: number; s: number; at: number; kind: number }
/** Planting plan: five terraces, far to near. */
const ROWS = [
  { d: 0.05, s: 0.5, n: 19 },
  { d: 0.2, s: 0.66, n: 16 },
  { d: 0.38, s: 0.86, n: 13 },
  { d: 0.6, s: 1.15, n: 9 },
  { d: 0.98, s: 1.75, n: 6 },
];
const terrace = (x: number, d: number) => mix(ridge(x), 500, d);
const TREES: Tree[] = ROWS.flatMap((r, k) =>
  Array.from({ length: r.n }, (_, i): Tree => {
    const x = ((i + 0.5) / r.n) * 740 - 10 + (scatter(i, 100 + k) - 0.5) * 16;
    // Near rows go in first; inside a row, order is loose.
    const at = (4 - k) * 17 + 4 + scatter(i, 110 + k) * 26;
    return { x, y: terrace(x, r.d), s: r.s, at: Math.min(94, at), kind: scatter(i, 120 + k) };
  }),
).sort((a, b) => a.y - b.y);

/** A pine or a round broadleaf, base at (0, 0), about 62 px tall at scale 1. */
function tree(ctx: C2D, t: Tree, grow: number, tone: { body: string; lit: string; trunk: string }, sway: number) {
  const s = t.s * grow;
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.scale(s, s);
  ctx.fillStyle = tone.trunk;
  ctx.fillRect(-3.5, -14, 7, 15);
  // A dark halo keeps each tree clear of the ground and of the row behind.
  ctx.beginPath();
  if (t.kind < 0.62) {
    ctx.moveTo(-26, -5);
    ctx.lineTo(26, -5);
    ctx.lineTo((sway * 39) / 40, -70);
  } else ctx.arc(sway, -34, 25, 0, 7);
  ctx.fill();
  if (t.kind < 0.62) {
    for (const [y, w, h] of [[-9, 21, 26], [-24, 17, 24], [-39, 12, 23]] as const) {
      const lean = (sway * -y) / 40;
      ctx.fillStyle = tone.body;
      ctx.beginPath();
      ctx.moveTo(-w, y);
      ctx.lineTo(w, y);
      ctx.lineTo(lean, y - h);
      ctx.fill();
      ctx.fillStyle = tone.lit;
      ctx.beginPath();
      ctx.moveTo(-w, y);
      ctx.lineTo(-w * 0.2, y);
      ctx.lineTo(lean, y - h);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = tone.body;
    ctx.beginPath();
    ctx.arc(sway, -34, 21, 0, 7);
    ctx.fill();
    ctx.fillStyle = tone.lit;
    ctx.beginPath();
    ctx.arc(sway - 5, -39, 13, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

function stump(ctx: C2D, t: Tree) {
  const w = 8 * t.s;
  ctx.fillStyle = lum(0.03);
  ctx.fillRect(t.x - w / 2, t.y - 9 * t.s, w, 10 * t.s);
  // Some burned trunks still stand.
  if (t.kind > 0.72) {
    ctx.fillRect(t.x - w / 4, t.y - 34 * t.s, w / 2, 30 * t.s);
    ctx.fillRect(t.x, t.y - 25 * t.s, 10 * t.s, 3);
  }
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const dy = drop(p);
  ctx.translate(0, dy);
  const funded = percentAt(f.pos);
  // Dawn comes up behind the ridge as the goal gets close.
  const dawn = funded / 100;
  shadeArea(ctx, { x: 0, y: -dy, w: f.w, h: 320 + dy }, (x, y) => {
    const v = clamp((y + dy) / (300 + dy));
    const glow = Math.exp(-(((x - 610) / 300) ** 2)) * v ** 2.2;
    return mix(0.01, 0.16, v ** 2) + glow * mix(0.26, 0.86, dawn) + v ** 3 * 0.22 * dawn;
  });

  // Hillside: lit from the hut side, rougher towards the front.
  shadeArea(ctx, { x: 0, y: 200, w: f.w, h: PANEL - 200 }, (x, y) => {
    const top = ridge(x);
    if (y < top) return null;
    const d = (y - top) / (PANEL - top);
    const n = softNoise(x / 74, y / 20, 9);
    const lamp = Math.exp(-(((x - 214) / 170) ** 2) - ((y - 486) / 66) ** 2);
    if (y < top + 4) return 0.2 + dawn * 0.36;
    return clamp(mix(0.17, 0.07, d) + dawn * 0.08 + (n - 0.5) * 0.24 + lamp * 0.62);
  });
  // Terrace furrows, broken so they read as dug earth.
  for (const [k, r] of ROWS.entries())
    for (let i = 0; i < 46; i++) {
      if (scatter(i, 130 + k) < 0.3) continue;
      const x = i * 16;
      ctx.fillStyle = lum(0.02);
      ctx.fillRect(x, terrace(x, r.d) + 2, 12, f.px);
    }

  // Nursery hut on the ridge, with its lamp on.
  const hx = 556;
  const hy = terrace(hx + 40, 0.12);
  const box = (x: number, y: number, w: number, h: number, v: number) => {
    ctx.fillStyle = lum(v);
    ctx.fillRect(hx + x, hy + y, w, h);
  };
  for (const t of TREES) {
    if (t.y > hy) break;
    paintTree(ctx, f, t, funded, hx);
  }
  box(0, -46, 92, 48, 0.1);
  box(0, -46, 92, 4, 0.02);
  ctx.fillStyle = lum(2 / 3);
  ctx.beginPath();
  ctx.moveTo(hx - 10, hy - 44);
  ctx.lineTo(hx + 46, hy - 78);
  ctx.lineTo(hx + 102, hy - 44);
  ctx.fill();
  box(70, -86, 11, 26, 1 / 3);
  box(12, -34, 30, 22, 1);
  box(26, -34, 3, 22, 0.05);
  box(56, -34, 22, 36, 0.62);
  for (const t of TREES) if (t.y > hy) paintTree(ctx, f, t, funded, hx);

  // Bare front strip where the volunteer works.
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

function paintTree(ctx: C2D, f: Frame, t: Tree, funded: number, hut: number) {
  // Nothing grows through the hut or in the planter's way.
  if (t.y < 330 && t.x > hut - 18 && t.x < hut + 112 && t.s < 0.8) return;
  if (t.s > 1 && t.x > 60 && t.x < (t.s > 1.5 ? 440 : 300)) return;
  const grow = clamp((funded - t.at) / 5);
  if (grow <= 0) return stump(ctx, t);
  const near = clamp((t.s - 0.5) / 0.7);
  const sway = f.wave(1 + Math.floor(t.kind * 3), t.kind) * 1.6;
  tree(ctx, t, mix(0.45, 1, grow), { trunk: lum(0), body: lum(mix(0.42, 0.62, near)), lit: lum(mix(2 / 3, 0.95, near)) }, sway);
}

/** Volunteer with a headlamp, digging. Feet at (x, y). */
function planter(ctx: C2D, f: Frame, x: number, y: number) {
  const { c } = f;
  // Two digs per loop: lift slowly, drive down fast, rest.
  const u = f.cycle(2);
  const lift = u < 0.4 ? Math.sin((u / 0.4) * (Math.PI / 2)) : u < 0.5 ? 1 - ((u - 0.4) / 0.1) ** 2 : 0;
  const lean = 5 - lift * 7;
  ctx.save();
  ctx.translate(x, y);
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
  // Headlamp beam onto the hole, as sparse pixels.
  ctx.fillStyle = c.light;
  for (let i = 0; i < 26; i++) {
    const k = (i + 1) / 26;
    const sx = 34 + lean + k * 62 + (scatter(i, 140) - 0.5) * 34 * k;
    const sy = -118 + k * 108 - lift * 6;
    if (f.cycle(3, scatter(i, 141)) < 0.72) ctx.fillRect(sx, sy, f.px, f.px);
  }
  // Legs and boots, planted wide.
  shape(c.shade, [[-16, -52], [4, -52], [-4, -8], [-22, -8]]);
  shape(c.shade, [[4, -54], [22, -52], [34, -8], [18, -8]]);
  shape(c.ink, [[-26, -9], [-2, -9], [-2, 0], [-26, 0]]);
  shape(c.ink, [[16, -9], [44, -9], [44, 0], [16, 0]]);
  // Spade: shaft, blade, grip.
  const sx = 78;
  const top = -92 - lift * 26;
  shape(c.light, [[sx - 3, top], [sx + 3, top], [sx + 3, top + 70], [sx - 3, top + 70]]);
  shape(c.ink, [[sx - 12, top + 66], [sx + 12, top + 66], [sx + 11, top + 88], [sx, top + 100], [sx - 11, top + 88]]);
  shape(c.light, [[sx - 11, top - 6], [sx + 11, top - 6], [sx + 11, top + 2], [sx - 11, top + 2]]);
  // Jacket, high-vis stripe, arms.
  shape(c.accent, [[-20 + lean * 0.4, -100], [16 + lean, -104], [26 + lean, -84], [24, -46], [-18, -46]]);
  ctx.fillStyle = c.ink;
  ctx.fillRect(-17, -66, 41, 6);
  shape(c.accent, [[4 + lean, -98], [18 + lean, -98], [44, -78 - lift * 10], [sx - 2, top + 26], [sx + 2, top + 36], [40, -64 - lift * 8], [8, -78]]);
  ctx.fillStyle = c.ink;
  ctx.fillRect(sx - 7, top + 25, 13, 12);
  // Head, beanie and lamp.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(10 + lean, -120, 19, 0, 7);
  ctx.fill();
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.arc(10 + lean, -119, 15, 0, 7);
  ctx.fill();
  shape(c.mid, [[-7 + lean, -124], [-3 + lean, -139], [12 + lean, -144], [24 + lean, -137], [27 + lean, -124]]);
  ctx.fillStyle = c.ink;
  ctx.fillRect(22 + lean, -130, 9, 9);
  ctx.fillStyle = c.dark;
  ctx.fillRect(18 + lean, -118, f.px, f.px * 1.6);
  // Soil thrown as the spade comes up.
  if (u < 0.34)
    for (let i = 0; i < 8; i++) {
      const k = u / 0.34;
      const vx = 10 + scatter(i, 150) * 34;
      const up = 34 + scatter(i, 151) * 44;
      ctx.fillStyle = i % 3 ? c.mid : c.light;
      ctx.fillRect(sx + 6 + vx * k, -6 - up * 4 * k * (1 - k), f.px * 1.5, f.px * 1.5);
    }
  ctx.restore();
}

/** Heart-crowned sapling on the pixel grid: the kit's mark. (x, y) is the foot. */
const HEART = ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'];
function heartTree(ctx: C2D, x: number, y: number, u: number, crown: string, lit: string, trunk: string) {
  ctx.fillStyle = trunk;
  ctx.fillRect(x - u / 2, y - u * 5, u, u * 5);
  ctx.fillRect(x - u * 1.5, y - u, u * 3, u);
  HEART.forEach((row, r) =>
    [...row].forEach((ch, k) => {
      if (ch !== '#') return;
      ctx.fillStyle = r + k < 4 ? lit : crown;
      ctx.fillRect(x + (k - 3.5) * u, y - u * 11 + r * u, u, u);
    }),
  );
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const funded = percentAt(f.pos);
  ctx.save();
  ctx.translate(0, drop(p));
  // Hut window glow and chimney smoke.
  const hx = 556;
  const hy = terrace(hx + 40, 0.12);
  ctx.fillStyle = c.accent;
  ctx.fillRect(hx + 12, hy - 34, 12, 22);
  ctx.fillRect(hx + 30, hy - 34, 12, 22);
  for (let i = 0; i < 7; i++) {
    const u = f.cycle(1, i / 7);
    if (u > 0.86) continue;
    ctx.fillStyle = u < 0.45 ? c.mid : c.shade;
    ctx.beginPath();
    ctx.arc(hx + 76 + Math.sin(u * 6 + i) * 4 + u * 34, hy - 90 - u * 26, 3 + Math.sin(u * Math.PI) * 4, 0, 7); // low and drifting, clear of the date line
    ctx.fill();
  }
  // Fireflies over the planted part: more of them, the more is funded.
  for (let i = 0; i < 16; i++) {
    if (scatter(i, 160) * 100 > funded) continue;
    if (f.cycle(2, scatter(i, 161)) > 0.55) continue;
    ctx.fillStyle = i % 4 ? c.light : c.accent;
    const x = 350 + scatter(i, 162) * 350 + f.wave(1, scatter(i, 163)) * 14;
    ctx.fillRect(x, 330 + scatter(i, 164) * 170 + f.wave(2, scatter(i, 165)) * 7, f.px * 1.3, f.px * 1.3);
  }
  planter(ctx, f, 150, 518);
  // The next two saplings, heeled in beside the hole. Whole cells only, or they break up.
  for (const [x, y] of [[298, 526], [366, 520]]) {
    const u = f.px * 2;
    const sx = (Math.round(x / f.px) + 0.5) * f.px;
    const sy = Math.round(y / f.px) * f.px;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) heartTree(ctx, sx + ox * f.px, sy + oy * f.px, u, c.dark, c.dark, c.dark);
    heartTree(ctx, sx, sy, u, c.mid, c.light, c.dark);
    // A mound of dug earth instead of a foot, so they stand planted.
    ctx.fillStyle = c.shade;
    ctx.fillRect(sx - u * 2.5, sy - u, u * 5, u);
    ctx.fillRect(sx - u * 1.5, sy - u * 1.5, u * 3, u);
  }
  ctx.restore();

  if (p.showNumber) {
    // Three digits have to share the row with the campaign name.
    const full = Math.round(funded) >= 100;
    pixelText(ctx, `${Math.round(funded)}%`, 52, full ? 58 : 50, full ? 102 : 134, { color: c.ink, shadow: c.shade, offset: 6 });
  }
  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: GIFTS, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  const mx = Math.round(slotX(STRIP, DAYS, f.pos) / f.px) * f.px;
  heartTree(ctx, mx, STRIP.y + STRIP.h, 6 + f.wave(2) * 0.25, c.accent, c.ink, c.light);
}

export default function DriveTracker(p: Params) {
  const scrub = useScrub(DAYS, p.now);
  const i = scrub.index;
  const status = PERCENT[i] >= 100 ? p.done : i > p.now ? p.ahead : p.raised;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Day of the drive', valueText: `${i + 1} December, ${PERCENT[i]}% funded` }}
    >
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 48, width: 330, fontFamily: family }}>
          <div style={{ fontSize: p.campaign.length > 14 ? 28 : 34, lineHeight: 1.15, fontWeight: 700, letterSpacing: '-0.02em' }}>{p.campaign}</div>
          <div style={{ fontSize: 22, lineHeight: 1.45 }}>{status}</div>
          {p.showStrip && i !== p.now && <div style={{ fontSize: 22, lineHeight: 1.3 }}>{i + 1} Dec</div>}
        </div>
      )}
      {p.showStrip &&
        ([['1 Dec', 0], ['15', 14], ['31', 30]] as const).map(([label, n]) => (
          <div key={label} style={{ position: 'absolute', left: slotX(STRIP, DAYS, n) - 7, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 21, lineHeight: 1, opacity: 0.75 }}>
            {label}
          </div>
        ))}
    </PixelWidget>
  );
}
