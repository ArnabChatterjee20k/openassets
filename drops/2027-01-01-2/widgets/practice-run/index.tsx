// Practice Run: your robot arm learning to stack cups overnight, one bar per try.
// Point at a run and the bench shows how that try went, from cups everywhere to a
// full pyramid. The number is the score that decides if the arm goes live tomorrow.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Practice Run',
  description: 'Training tracker for a robot arm: it practises stacking cups under a spotlight while you check its success rate. Scrub the runs to go from cups on the bench to a finished pyramid.',
  tags: ['robot', 'training', 'progress', 'success rate', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#0B181A',
  shade: '#1F4F4D',
  mid: '#3FA7A0',
  light: '#C9EFC4',
  ink: '#F6F8E6',
  accent: '#D4FF3A',
  backdrop: '#FF7A52',
}).extend({
  job: text('Job').default('Stack the cups'),
  early: text('Status: early').default('Knocking them over'),
  middle: text('Status: middle').default('Getting steadier'),
  late: text('Status: ready').default('Ready for tomorrow'),
  now: num(0, 23, 1, 'Latest run').default(16),
  type: font('Font').default('syne'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-tries': { now: 2, job: 'Stack the cups', dark: '#1A0A06', shade: '#7B1F0D', mid: '#F0560F', light: '#FFC46B', ink: '#FFEDE0', accent: '#FFE27A', backdrop: '#3FA7A0' },
  'all-ten': { now: 23, dark: '#170F33', shade: '#4A3A9A', mid: '#8A78FF', light: '#F6C6DA', ink: '#FBF3FF', accent: '#FFD35C', backdrop: '#F49CBB' },
  'canteen-pilot': {
    job: 'Canteen cups', early: 'Dropped a few', middle: 'Keeps its balance', late: 'On shift at seven', now: 12, type: 'bricolage',
    dark: '#1C1A12', shade: '#5B5A2E', mid: '#A9A25A', light: '#F3E6B3', ink: '#FFFBEA', accent: '#FF6B3D', backdrop: '#D9C98F',
  },
  'just-the-bench': { showNumber: false, showStrip: false, now: 19 },
};

const RUNS = 24;
const BENCH = 458;
const PANEL = 540;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const CUP = { w: 58, h: 48 };
const LEFT = 92; // left edge of the pyramid's bottom row
const SCORES = Array.from({ length: RUNS }, (_, i) => clamp(0.06 + 0.92 * (i / (RUNS - 1)) ** 0.85 + (i > 0 && i < RUNS - 1 ? (scatter(i, 5) - 0.55) * 0.2 : 0), 0.04, 1));
type C2D = CanvasRenderingContext2D;

/** With the strip off the bench sits at the card's foot; with the number off too it also grows to fill. */
function place(ctx: C2D, p: Params) {
  const k = p.showStrip || p.showNumber ? 1 : 1.2;
  const dy = p.showStrip ? 0 : widget.height - PANEL * k;
  ctx.translate(0, dy);
  ctx.scale(k, k);
  return { k, top: -dy / k }; // `top`: the card's top edge in scene coordinates
}

/** Bottom-centre of cup k in a 4-3-2-1 pyramid. */
function slot(k: number): [number, number] {
  let row = 0, left = k;
  while (row < 3 && left >= 4 - row) left -= 4 - row++;
  return [LEFT + (row + 1) * (CUP.w / 2 + 2) + left * (CUP.w + 4), BENCH - row * (CUP.h + 1)];
}
/** Cups stacked at a run, fractional while scrubbing. */
const stacked = (pos: number) => 1 + (pos / (RUNS - 1)) * 9;
const FALLEN: [number, number, number][] = [[388, 1, 9], [330, -1, 5.5], [456, 1, 13], [268, 1, 3]];

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const { top } = place(ctx, p);
  const cx = LEFT + 124;
  const sway = f.wave(1) * 5;
  // Without the number there is room for the lamp itself, and its beam.
  const lamp = p.showNumber ? null : top + (p.showStrip ? 96 : 128);
  // Workshop wall under one hard spotlight.
  shadeArea(ctx, { x: 0, y: top, w: f.w, h: BENCH - top }, (x, y) => {
    const d = Math.hypot((x - cx - sway) / 205, (y - 348) / 168);
    const n = (softNoise(x / 90, y / 90, 9) - 0.5) * 0.09;
    const pool = d < 1 ? 0.5 + 0.2 * (1 - d) : clamp(0.5 - (d - 1) * 2.6) * 0.62;
    let beam = 0;
    if (lamp !== null && y > lamp) {
      const t = (y - lamp) / (348 - lamp);
      const edge = 1 - Math.abs(x - cx - sway * t) / mix(44, 205, t);
      if (t < 1 && edge > 0) beam = 0.2 + 0.3 * clamp(edge * 5) * mix(1, 0.7, t);
    }
    return Math.max(0.07 + n + clamp((y - 200) / 900) * 0.3, pool + n, beam + n);
  });
  if (lamp !== null) {
    ctx.fillStyle = lum(0.5);
    ctx.fillRect(cx - f.px / 2, top, f.px, lamp - top - 40);
    ctx.fillStyle = lum(2 / 3);
    ctx.beginPath();
    ctx.moveTo(cx - 14, lamp - 42);
    ctx.lineTo(cx + 14, lamp - 42);
    ctx.lineTo(cx + 54, lamp);
    ctx.lineTo(cx - 54, lamp);
    ctx.fill();
    ctx.fillStyle = lum(1);
    ctx.fillRect(cx - 46, lamp, 92, 9);
  }
  // Pegboard holes and hanging tools on the dark side.
  ctx.fillStyle = lum(0);
  for (let y = 222; y < BENCH - 30; y += 24) for (let x = 438; x < f.w; x += 24) ctx.fillRect(x, y, f.px, f.px);
  const t = lum(0.34);
  ctx.fillStyle = t;
  ctx.strokeStyle = t;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  // spanner
  ctx.fillRect(632, 250, 11, 84);
  ctx.beginPath();
  ctx.arc(637, 244, 15, 0.9, 5.4);
  ctx.stroke();
  // screwdriver
  ctx.fillRect(668, 232, 18, 44);
  ctx.fillRect(674, 276, 6, 58);
  // shelf with parts bins
  ctx.fillRect(606, 378, 114, 7);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = lum([0.5, 0.26, 0.42][i]);
    ctx.fillRect(614 + i * 36, 352 + (i % 2) * 6, 30, 26 - (i % 2) * 6);
  }

  // Bench: lit top edge, drawers below.
  ctx.fillStyle = lum(0.06);
  ctx.fillRect(0, BENCH, f.w, PANEL - BENCH);
  shadeArea(ctx, { x: 0, y: BENCH, w: f.w, h: 18 }, (x) => 0.3 + 0.6 * Math.exp(-(((x - cx) / 210) ** 2)));
  for (const [x, w] of [[28, 196], [238, 196], [448, 244]]) {
    ctx.fillStyle = lum(0.2);
    ctx.fillRect(x, BENCH + 28, w, 44);
    ctx.fillStyle = lum(0.66);
    ctx.fillRect(x + w / 2 - 20, BENCH + 42, 40, 6);
  }
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

/** An upturned cup standing on (x, y), turned by `turn` quarter-ish radians about its base centre. */
function cup(ctx: C2D, f: Frame, x: number, y: number, o: { turn?: number; fill?: string; band?: string; k?: number } = {}) {
  const { c } = f;
  const k = o.k ?? 1;
  const w = CUP.w * k, h = CUP.h * k;
  ctx.save();
  ctx.translate(x, y);
  if (o.turn) {
    ctx.translate(0, -w * 0.42);
    ctx.rotate(o.turn);
    ctx.translate(0, h / 2);
  }
  const shape = (inset: number) => {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + inset, -inset);
    ctx.lineTo(-w * 0.34 + inset, -h + inset);
    ctx.lineTo(w * 0.34 - inset, -h + inset);
    ctx.lineTo(w / 2 - inset, -inset);
    ctx.closePath();
  };
  ctx.fillStyle = c.dark;
  shape(0);
  ctx.fill();
  ctx.fillStyle = o.fill ?? c.ink;
  shape(f.px);
  ctx.fill();
  ctx.save();
  shape(f.px);
  ctx.clip();
  ctx.fillStyle = o.band ?? c.mid;
  ctx.fillRect(-w / 2, -h * 0.62, w, h * 0.24);
  ctx.fillStyle = c.shade;
  ctx.fillRect(w * 0.2, -h, w * 0.1, h);
  ctx.restore();
  ctx.fillStyle = c.dark;
  ctx.fillRect(-w / 2, -f.px * 2.4, w, f.px);
  ctx.restore();
}

/** Two-link arm from the bench to a wrist point, elbow up, holding with two fingers. */
function arm(ctx: C2D, f: Frame, wx: number, wy: number, grip: number, done: boolean) {
  const { c } = f;
  const bx = 540, by = BENCH - 46;
  const L = 196;
  const dx = wx - bx, dy = wy - by;
  const d = Math.min(Math.hypot(dx, dy), L * 2 - 2);
  const base = Math.atan2(dy, dx);
  const ex = bx + Math.cos(base + Math.acos(d / (2 * L))) * L;
  const ey = by + Math.sin(base + Math.acos(d / (2 * L))) * L;
  const limb = (x0: number, y0: number, x1: number, y1: number, t: number) => {
    ctx.lineCap = 'round';
    for (const [col, w, off] of [[c.dark, t + f.px * 2.4, 0], [c.mid, t, 0], [c.ink, t * 0.5, -t * 0.18]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + off);
      ctx.lineTo(x1, y1 + off);
      ctx.stroke();
    }
  };
  const joint = (x: number, y: number, r: number, col: string) => {
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(x, y, r + f.px, 0, 7);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.fillRect(x - f.px, y - f.px, f.px * 2, f.px * 2);
  };
  // Turret.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.roundRect(bx - 48, BENCH - 30, 96, 32, 8);
  ctx.fill();
  ctx.fillStyle = c.mid;
  ctx.beginPath();
  ctx.roundRect(bx - 43, BENCH - 25, 86, 25, 6);
  ctx.fill();
  ctx.fillStyle = c.ink;
  ctx.fillRect(bx - 37, BENCH - 20, 26, 6);
  ctx.fillStyle = done || f.cycle(3) < 0.5 ? c.accent : c.dark;
  ctx.fillRect(bx + 22, BENCH - 19, 9, 9);
  limb(bx, by, ex, ey, 30);
  limb(ex, ey, wx, wy, 24);
  joint(bx, by, 19, c.shade);
  joint(ex, ey, 17, c.shade);
  // Hand: a palm and two fingers reaching down past the cup's rim.
  ctx.fillStyle = c.dark;
  ctx.fillRect(wx - grip / 2 - 13, wy + 2, grip + 26, 18);
  for (const s of [-1, 1]) ctx.fillRect(wx + (s * grip) / 2 + (s < 0 ? -13 : -2), wy + 8, 15, 42);
  ctx.fillStyle = c.ink;
  ctx.fillRect(wx - grip / 2 - 9, wy + 6, grip + 18, 10);
  for (const s of [-1, 1]) ctx.fillRect(wx + (s * grip) / 2 + (s < 0 ? -9 : 1), wy + 12, 8, 34);
  joint(wx, wy, 13, c.accent);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  ctx.save();
  place(ctx, p);
  const q = stacked(f.pos);
  const n = Math.min(10, Math.floor(q + 1e-6));
  const done = n >= 10;
  const shaky = clamp(1 - f.pos / 15);

  // Cups that did not make it, lying where they rolled. Fewer as the runs go on.
  FALLEN.forEach(([x, dir, until], i) => {
    if (f.pos > until) return;
    cup(ctx, f, x + f.wave(1, i * 0.3) * 5 * shaky, BENCH + 2, { turn: dir * (1.42 + f.wave(1, i * 0.3) * 0.1 * shaky), band: i % 2 ? c.shade : c.mid });
  });
  // The pyramid so far. The newest cup still rocks in early runs.
  for (let k = 0; k < n; k++) {
    const [x, y] = slot(k);
    cup(ctx, f, x + (k === n - 1 ? f.wave(6) * 2.2 * shaky : 0), y);
  }

  // Next cup, in the hand: dips towards its place and thinks again.
  const ease = q - Math.floor(q);
  const from = slot(Math.min(9, n));
  const to = slot(Math.min(9, n + 1));
  const sx = mix(from[0], to[0], ease), sy = mix(from[1], to[1], ease);
  if (!done) {
    const dip = 0.5 + 0.5 * f.wave(2);
    const hx = sx + f.wave(5) * 7 * shaky;
    const hy = sy - 18 - dip * 30;
    cup(ctx, f, hx, hy, { fill: c.accent, band: c.dark });
    arm(ctx, f, hx, hy - CUP.h - 17, 40, false);
  } else {
    // Finished: the arm takes a bow beside the pyramid, and the top cup gets its sparkle.
    arm(ctx, f, 404 + f.wave(1) * 10, 238 + f.wave(2) * 12, 52 + f.wave(2) * 8, true);
    const [x, y] = slot(9);
    for (let i = 0; i < 7; i++) {
      const u = f.cycle(2, scatter(i, 21));
      if (u > 0.6) continue;
      const a = -Math.PI * (0.08 + 0.84 * scatter(i, 22));
      const r = 44 + u * 34;
      const s = u < 0.3 ? 2 : 1;
      const px = x + Math.cos(a) * r, py = y - 24 + Math.sin(a) * r * 0.75;
      ctx.fillStyle = c.accent;
      ctx.fillRect(px - f.px * s, py, f.px * (2 * s + 1), f.px);
      ctx.fillRect(px, py - f.px * s, f.px, f.px * (2 * s + 1));
    }
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, `${Math.round(SCORES[clamp(Math.round(f.pos), 0, RUNS - 1)] * 100)}%`, 52, 48, 118, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: SCORES, area: STRIP, now: p.now, past: c.mid, future: c.shade, hollow: true });
  cup(ctx, f, slotX(STRIP, RUNS, f.pos), STRIP.y + STRIP.h, { fill: c.accent, band: c.dark, k: 0.86 });
}

export default function PracticeRun(p: Params) {
  const scrub = useScrub(RUNS, p.now);
  const i = scrub.index;
  const status = i < 7 ? p.early : i < 20 ? p.middle : p.late;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Practice run', valueText: `Run ${i + 1}, ${Math.round(SCORES[i] * 100)}% success, ${status}` }}
    >
      {p.showTitle && (
        <div style={{ position: 'absolute', right: 50, textAlign: 'right', top: 46, width: 330, fontFamily: family }}>
          <div style={{ fontSize: p.job.length > 15 ? 28 : 34, lineHeight: 1.1, fontWeight: 700 }}>{p.job}</div>
          <div style={{ fontSize: 24, lineHeight: 1.4, marginTop: 4 }}>
            Run {i + 1} of {RUNS}
            <br />
            {status}
          </div>
        </div>
      )}
      {p.showStrip &&
        [['Run 1', 0], ['12', 11], ['24', 23]].map(([label, n]) => (
          <div key={label} style={{ position: 'absolute', left: slotX(STRIP, RUNS, Number(n)) - (n === 0 ? 9 : 14), top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.78 }}>
            {label}
          </div>
        ))}
    </PixelWidget>
  );
}
