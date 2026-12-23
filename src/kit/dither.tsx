// Pixel widgets: small live cards whose picture is painted on a coarse pixel grid
// and dithered down to a four-tone ramp, with crisp type on top and a strip you
// can scrub. Assets describe the scene in plain Canvas 2D greys; the kit owns the
// grid, the dithering, the card frame, the clock and the pointer/keyboard input.
import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { z } from 'zod';
import { color, num, select, toggle } from '@/lib/params';
import { clamp, mix } from './anim';

type Ctx = CanvasRenderingContext2D;

export const WIDGET_FPS = 24;
/** Canvas backing pixels per design pixel. */
const BACKING = 2;
/** Card size inside the backdrop when the frame is on. */
const FRAMED = 0.88;

/**
 * Switches for the parts of a widget that can be taken off. Spread the ones the
 * widget has into its schema; the scene itself always stays.
 */
export const widgetParts = {
  title: { showTitle: toggle('Show title').default(true) },
  number: { showNumber: toggle('Show number').default(true) },
  strip: { showStrip: toggle('Show strip').default(true) },
};

/**
 * Shared controls for every pixel widget. Extend it with the widget's own fields:
 *   export const schema = ditherSchema({ dark, shade, mid, light, ink, accent, backdrop }).extend({ ... })
 */
export function ditherSchema(d: { dark: string; shade: string; mid: string; light: string; ink: string; accent: string; backdrop: string; pixel?: number }) {
  return z.object({
    dark: color('Tone 1 (darkest)').default(d.dark),
    shade: color('Tone 2').default(d.shade),
    mid: color('Tone 3').default(d.mid),
    light: color('Tone 4 (lightest)').default(d.light),
    ink: color('Type').default(d.ink),
    accent: color('Accent').default(d.accent),
    backdrop: color('Backdrop').default(d.backdrop),
    pixel: num(2, 8, 1, 'Pixel size').default(d.pixel ?? 3),
    dither: select(['bayer', 'fine', 'noise', 'none'], 'Dither').default('bayer'),
    contrast: num(0.6, 1.6, 0.05, 'Contrast').default(1),
    radius: num(0, 80, 2, 'Corner radius').default(44),
    framed: toggle('Backdrop & shadow').default(true),
    animate: toggle('Animate').default(true),
  });
}
export type DitherParams = z.infer<ReturnType<typeof ditherSchema>>;

// ---- Clock ------------------------------------------------------------------
export interface WidgetClock {
  /** Hold this time (seconds): stills, exports, gallery at rest. */
  time?: number;
  playing: boolean;
  interactive: boolean;
  /** Stills: hold the strip at this point, 0..1 across it. */
  slot?: number;
}
/** Set by the renderer; assets never touch it. */
export const WidgetStage = createContext<WidgetClock>({ time: 0, playing: false, interactive: false });

// ---- Scrubbing ----------------------------------------------------------------
export interface Scrub {
  count: number;
  index: number;
  rest: number;
  set: (i: number) => void;
}
/** Which of `count` slots is selected. Pointing at the strip moves it; leaving returns it to `rest`. */
export function useScrub(count: number, rest: number): Scrub {
  const [picked, set] = useState<number | null>(null);
  const { slot } = useContext(WidgetStage);
  const home = clamp(Math.round(rest), 0, count - 1);
  return { count, rest: home, index: clamp(slot !== undefined ? Math.round(slot * (count - 1)) : (picked ?? home), 0, count - 1), set: (i) => set(i === home ? null : i) };
}

// ---- Painting -----------------------------------------------------------------
export interface Frame {
  /** Card size in design px. All drawing uses these coordinates, whatever the pixel size. */
  w: number;
  h: number;
  /** Seconds into the loop, and the same as 0..1. */
  t: number;
  u: number;
  /** One grid cell in design px: use it for hairlines and 1-cell details. */
  px: number;
  /** Selected slot, eased while it moves (fractional). */
  pos: number;
  /** -1..1 sine making a whole number of `cycles` per loop. */
  wave: (cycles: number, phase?: number) => number;
  /** 0..1 ramp repeating a whole number of `cycles` per loop. */
  cycle: (cycles: number, phase?: number) => number;
  /** The widget's colours, for the `pixels` pass. */
  c: Pick<DitherParams, 'dark' | 'shade' | 'mid' | 'light' | 'ink' | 'accent'>;
}
export type Painter = (ctx: Ctx, f: Frame) => void;

/** Grey for the `scene` pass: 0 darkest tone, 1/3, 2/3, 1 lightest; anything between is dithered. */
export const lum = (v: number, alpha = 1) => {
  const n = Math.round(clamp(v) * 255);
  return `rgba(${n},${n},${n},${alpha})`;
};

/** Vertical gradient of lum() stops: [[0, 0.2], [1, 0.7]]. */
export function lumGradient(ctx: Ctx, y0: number, y1: number, stops: [number, number][]) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, v] of stops) g.addColorStop(at, lum(v));
  return g;
}

/** Integer hash of (i, j, seed), 0..1. */
const hash = (i: number, j: number, seed: number) => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};

/**
 * Random 0..1 for particle `i`; use a different `salt` per property (x, phase, size).
 * Unlike rand(), values for different salts are uncorrelated, so drops don't clump.
 */
export const scatter = (i: number, salt = 0) => hash(i + 1, salt + 1, 77);

/** Smooth value noise, 0..1, three octaves. */
export function softNoise(x: number, y: number, seed = 1) {
  let sum = 0;
  for (let o = 0, a = 0.57; o < 3; o++, a /= 2) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const at = (i: number, j: number) => hash(ix + i, iy + j, seed + o * 57);
    sum += a * mix(mix(at(0, 0), at(1, 0), sx), mix(at(0, 1), at(1, 1), sx), sy);
    x *= 2;
    y *= 2;
  }
  return clamp(sum);
}

/**
 * Per-cell shading for clouds, water and fog: `fn` returns a lum value, or null to
 * leave the cell. Follows ctx.translate() and ctx.scale(), like any other drawing.
 */
export function shadeArea(ctx: Ctx, area: { x: number; y: number; w: number; h: number }, fn: (x: number, y: number) => number | null) {
  const m = ctx.getTransform();
  const x0 = Math.max(0, Math.floor(area.x * m.a + m.e));
  const y0 = Math.max(0, Math.floor(area.y * m.d + m.f));
  const w = Math.min(ctx.canvas.width, Math.ceil((area.x + area.w) * m.a + m.e)) - x0;
  const h = Math.min(ctx.canvas.height, Math.ceil((area.y + area.h) * m.d + m.f)) - y0;
  if (w <= 0 || h <= 0) return;
  const img = ctx.getImageData(x0, y0, w, h);
  for (let j = 0, i = 0; j < h; j++)
    for (let k = 0; k < w; k++, i += 4) {
      const v = fn((x0 + k + 0.5 - m.e) / m.a, (y0 + j + 0.5 - m.f) / m.d);
      if (v === null) continue;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = clamp(v) * 255;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, x0, y0);
}

// Rounded single-stroke glyphs on a 16-unit-tall grid: [width, path].
const GLYPHS: Record<string, [number, string]> = {
  '0': [10, 'M1 5A4 4 0 0 1 9 5V11A4 4 0 0 1 1 11Z'],
  '1': [9, 'M1.6 4L5 1V15M1 15H8.6'],
  '2': [10, 'M1 5A4 4 0 0 1 9 5C9 8.5 1 11.5 1 15H9'],
  '3': [10, 'M1 3.6C1.6 2 3 1 5 1C7.5 1 9 2.5 9 4.4C9 6.5 7.4 7.7 4.4 7.7C7.4 7.7 9 9.2 9 11.4C9 13.6 7.5 15 5 15C3 15 1.6 14 1 12.4'],
  '4': [10.5, 'M6.6 1L1 11H9.6M7 6.6V15'],
  '5': [10, 'M8.4 1H2L1.5 7.4C2.5 6.4 3.6 6 5 6C7.6 6 9 7.9 9 10.4C9 13.1 7.5 15 5 15C3 15 1.6 14 1 12.6'],
  '6': [10, 'M7 1C3.6 3 1 6.6 1 10.7A4 4.3 0 1 0 9 10.7A4 4.3 0 1 0 1 10.7'],
  '7': [10, 'M1 1H9L4 15'],
  '8': [10, 'M5 1A3.5 3.3 0 1 0 5 7.6A3.5 3.3 0 1 0 5 1M5 7.6A4 3.7 0 1 0 5 15A4 3.7 0 1 0 5 7.6'],
  '9': [10, 'M3 15C6.4 13 9 9.4 9 5.3A4 4.3 0 1 0 1 5.3A4 4.3 0 1 0 9 5.3'],
  '°': [6.4, 'M1 3.2A2.2 2.2 0 1 1 5.4 3.2A2.2 2.2 0 1 1 1 3.2'],
  '%': [12, 'M10 1.6L2 14.4M1 3.4A1.6 1.8 0 1 1 4.2 3.4A1.6 1.8 0 1 1 1 3.4M7.8 12.6A1.6 1.8 0 1 1 11 12.6A1.6 1.8 0 1 1 7.8 12.6'],
  ':': [2, 'M1 5.4V5.6M1 11.4V11.6'],
  '.': [2, 'M1 14.9V15'],
  ',': [2.6, 'M1.6 14.6L1 16.4'],
  '-': [7, 'M1 8.4H6'],
  '+': [9, 'M1 8.4H8M4.5 4.9V11.9'],
  '/': [8, 'M7 1L1 15'],
  $: [10, 'M9 4.4C8.5 3 7 2.4 5 2.4C2.6 2.4 1 3.4 1 5.2C1 9 9 7 9 10.8C9 12.6 7.4 13.6 5 13.6C3 13.6 1.5 13 1 11.6M5 0.4V15.6'],
  k: [8, 'M1 1V15M6.6 6.4L1 11M3.4 9.2L7 15'],
  m: [12, 'M1 6.6V15M1 9.4A2.5 2.8 0 0 1 6 9.4V15M6 9.4A2.5 2.8 0 0 1 11 9.4V15'],
  h: [8, 'M1 1V15M1 9.6A3 3 0 0 1 7 9.6V15'],
  x: [8, 'M1 7L7 15M7 7L1 15'],
  ' ': [4, ''],
};
const GLYPH_GAP = 3.6;

/** Width of pixelText() at this height. */
export const pixelTextWidth = (s: string, height: number) =>
  ([...s].reduce((w, ch) => w + (GLYPHS[ch]?.[0] ?? -GLYPH_GAP) + GLYPH_GAP, 0) - GLYPH_GAP) * (height / 16);

/**
 * Chunky rounded figures for the hero number, in the `pixels` pass. Knows
 * 0-9 ° % : . , - + / $ k m h x and space; use HTML type for words.
 * (x, y) is the top-left corner, or the top-right with align 'right'.
 */
export function pixelText(ctx: Ctx, s: string, x: number, y: number, height: number, o: { color: string; shadow?: string; offset?: number; weight?: number; align?: 'left' | 'right' }) {
  const k = height / 16;
  const start = o.align === 'right' ? x - pixelTextWidth(s, height) : x;
  const pass = (stroke: string, dx: number, dy: number) => {
    let cx = start + dx;
    for (const ch of s) {
      const g = GLYPHS[ch];
      if (!g) continue;
      ctx.save();
      ctx.translate(cx, y + dy);
      ctx.scale(k, k);
      ctx.lineWidth = o.weight ?? 2.6;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke;
      ctx.stroke(new Path2D(g[1]));
      ctx.restore();
      cx += (g[0] + GLYPH_GAP) * k;
    }
  };
  if (o.shadow) pass(o.shadow, o.offset ?? height / 30, o.offset ?? height / 30);
  pass(o.color, 0, 0);
}

/** Where slot `i` of a strip is centred. */
export const slotX = (area: { x: number; w: number }, count: number, i: number) => area.x + ((i + 0.5) * area.w) / count;

/**
 * Bar strip for the `pixels` pass. Bars near the selected slot sink to stubs so a
 * marker can stand there; draw the marker yourself at slotX(area, n, f.pos).
 * `past` colours bars up to `now`, `future` the rest; `hollow` cuts out the future
 * bars, for palettes too small to give them their own tone.
 */
export function pixelBars(ctx: Ctx, f: Frame, o: { values: number[]; area: { x: number; y: number; w: number; h: number }; now: number; past: string; future: string; fill?: number; hollow?: boolean }) {
  const n = o.values.length;
  const bw = Math.max(f.px, Math.round(((o.area.w / n) * (o.fill ?? 0.62)) / f.px) * f.px);
  o.values.forEach((v, i) => {
    const near = clamp((Math.abs(i - f.pos) - 0.85) / 1.2);
    const h = Math.max(f.px * 2, clamp(v) * o.area.h * near * near * (3 - 2 * near));
    ctx.fillStyle = i <= o.now ? o.past : o.future;
    const x = Math.round((slotX(o.area, n, i) - bw / 2) / f.px) * f.px;
    const y = Math.round((o.area.y + o.area.h - h) / f.px) * f.px;
    const base = Math.round((o.area.y + o.area.h) / f.px) * f.px;
    ctx.fillRect(x, y, bw, base - y);
    if (o.hollow && i > o.now && base - y > f.px * 2) ctx.clearRect(x + f.px, y + f.px, bw - f.px * 2, base - y - f.px * 2);
  });
}

// ---- Dither ---------------------------------------------------------------------
const bayer = (n: number): number[][] => {
  if (n === 1) return [[0]];
  const b = bayer(n / 2);
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => 4 * b[y % (n / 2)][x % (n / 2)] + [[0, 2], [3, 1]][y < n / 2 ? 0 : 1][x < n / 2 ? 0 : 1]));
};
const matrix = (n: number) => bayer(n).flat().map((v) => (v + 0.5) / (n * n));
const thresholds = {
  bayer: { n: 4, m: matrix(4) },
  fine: { n: 8, m: matrix(8) },
  noise: { n: 64, m: Array.from({ length: 64 * 64 }, (_, i) => hash(i, 0, 5)) },
  none: { n: 1, m: [0.5] },
};

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

function lowRes(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d', { willReadFrequently: true })!;
}

/** Map the grey scene onto the tone ramp. */
function ditherScene(ctx: Ctx, p: DitherParams) {
  const { width: w, height: h } = ctx.canvas;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const ramp = [p.dark, p.shade, p.mid, p.light].map(rgb);
  const { n, m } = thresholds[p.dither];
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      const v = clamp((d[i] / 255 - 0.5) * p.contrast + 0.5) * 3;
      // Canvas greys are 8-bit, so 1/3 and 2/3 land a hair off the tone; snap them to stay solid.
      const near = Math.round(v);
      const k = Math.abs(v - near) < 0.02 ? near : Math.floor(v) + (v % 1 > m[(y % n) * n + (x % n)] ? 1 : 0);
      const c = ramp[k];
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
}

/** Remove anti-aliasing: every cell is either empty or exactly one widget colour. */
function hardenPixels(ctx: Ctx, p: DitherParams) {
  const { width: w, height: h } = ctx.canvas;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const palette = [p.dark, p.shade, p.mid, p.light, p.ink, p.accent].map(rgb);
  const cache = new Map<number, [number, number, number]>();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) {
      d[i + 3] = 0;
      continue;
    }
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let c = cache.get(key);
    if (!c) {
      const dist = (q: [number, number, number]) => (q[0] - d[i]) ** 2 + (q[1] - d[i + 1]) ** 2 + (q[2] - d[i + 2]) ** 2;
      c = palette.reduce((a, b) => (dist(b) < dist(a) ? b : a));
      cache.set(key, c);
    }
    d[i] = c[0];
    d[i + 1] = c[1];
    d[i + 2] = c[2];
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

/** Backdrop with a slight dithered falloff and a dithered shadow around the card. */
function paintBackdrop(p: DitherParams, w: number, h: number, card: { x: number; y: number; w: number; h: number; r: number }) {
  const ctx = lowRes(w, h);
  const img = ctx.createImageData(w, h);
  const base = rgb(p.backdrop);
  const dark = rgb(p.dark);
  const deep = base.map((v, i) => mix(v, dark[i], 0.22));
  const { n, m } = thresholds[p.dither === 'none' ? 'bayer' : p.dither];
  const reach = w * 0.055;
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      const qx = Math.abs(x - card.x - card.w / 2) - card.w / 2 + card.r;
      const qy = Math.abs(y - card.y - card.h / 2 - reach * 0.35) - card.h / 2 + card.r;
      const dist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - card.r;
      const v = clamp(1 - dist / reach) * 0.85 + clamp(y / h - 0.45) * 0.3;
      const c = v > m[(y % n) * n + (x % n)] ? deep : base;
      img.data.set([c[0], c[1], c[2], 255], i);
    }
  ctx.putImageData(img, 0, 0);
  return ctx.canvas;
}

// ---- Component --------------------------------------------------------------------
/**
 * A pixel widget. `scene` paints greys (lum) that get dithered; `pixels` paints
 * crisp, undithered shapes over it in the widget's colours. Children are HTML,
 * laid out on the card's design size, for words and labels.
 */
export function PixelWidget({
  p,
  size,
  scene,
  pixels,
  scrub,
  children,
}: {
  p: DitherParams;
  /** The module's `widget` config. */
  size: { width: number; height: number; loop: number };
  scene: Painter;
  pixels?: Painter;
  /**
   * The strip that selects a slot, in card design px. With `area: null` (strip
   * hidden) nothing can be scrubbed, but the scene still shows the current slot.
   */
  scrub?: { state: Scrub; area: { x: number; y: number; w: number; h: number } | null; label: string; valueText?: string };
  children?: ReactNode;
}) {
  const clock = useContext(WidgetStage);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width: W, height: H, loop } = size;
  const k = p.framed ? FRAMED : 1;
  const index = scrub?.state.index ?? 0;

  // The latest painters, so the running loop never restarts on a re-render.
  const live = useRef({ scene, pixels, index, p });
  live.current = { scene, pixels, index, p };
  const pos = useRef(index);
  const shown = useRef(0);

  const look = JSON.stringify([p.dark, p.backdrop, p.pixel, p.dither, p.radius, p.framed]);
  const stage = useMemo(() => {
    if (typeof document === 'undefined') return null;
    // Whole backing pixels per cell, so the dither pattern stays even.
    const cell = Math.max(1, Math.round(p.pixel * BACKING * k));
    const cw = Math.round(W * BACKING * k);
    const ch = Math.round(H * BACKING * k);
    const cols = Math.ceil(cw / cell);
    const rows = Math.ceil(ch / cell);
    const x = Math.round((W * BACKING - cw) / 2);
    const y = Math.round((H * BACKING - ch) / 2);
    const r = p.radius * BACKING * k;
    const back = p.framed
      ? paintBackdrop(p, Math.ceil((W * BACKING) / cell), Math.ceil((H * BACKING) / cell), { x: x / cell, y: y / cell, w: cw / cell, h: ch / cell, r: r / cell })
      : null;
    return { cell, cw, ch, cols, rows, x, y, r, back, grey: lowRes(cols, rows), crisp: lowRes(cols, rows) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look, W, H]);

  const paint = (time: number) => {
    const out = canvas.current?.getContext('2d');
    if (!out || !stage) return;
    const { p: q, scene: drawScene, pixels: drawPixels } = live.current;
    const t = ((time % loop) + loop) % loop;
    const u = t / loop;
    const px = stage.cell / (BACKING * k);
    const f: Frame = {
      w: W,
      h: H,
      t,
      u,
      px,
      pos: pos.current,
      wave: (n, phase = 0) => Math.sin((u * Math.round(n) + phase) * Math.PI * 2),
      cycle: (n, phase = 0) => (((u * Math.round(n) + phase) % 1) + 1) % 1,
      c: q,
    };
    const run = (ctx: Ctx, draw: Painter, clear: () => void) => {
      ctx.save();
      clear();
      ctx.scale(1 / px, 1 / px);
      draw(ctx, f);
      ctx.restore();
    };
    const { grey, crisp, cols, rows, cell } = stage;
    run(grey, drawScene, () => {
      grey.fillStyle = '#000';
      grey.fillRect(0, 0, cols, rows);
    });
    ditherScene(grey, q);
    if (drawPixels) {
      run(crisp, drawPixels, () => crisp.clearRect(0, 0, cols, rows));
      hardenPixels(crisp, q);
      grey.drawImage(crisp.canvas, 0, 0);
    }
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, out.canvas.width, out.canvas.height);
    if (stage.back) out.drawImage(stage.back, 0, 0, stage.back.width * cell, stage.back.height * cell);
    out.save();
    out.beginPath();
    out.roundRect(stage.x, stage.y, stage.cw, stage.ch, stage.r);
    out.clip();
    out.drawImage(grey.canvas, stage.x, stage.y, cols * cell, rows * cell);
    out.restore();
  };

  const running = clock.time === undefined;
  // Repaint after every render (edits, selection, a new held time); the loop eases `pos` itself.
  useLayoutEffect(() => {
    if (!running) {
      pos.current = index;
      shown.current = clock.time!;
    }
    paint(shown.current);
  });

  const moving = clock.playing && p.animate;
  useLayoutEffect(() => {
    if (!running) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = (now - last) / 1000;
      if (dt < 1 / WIDGET_FPS - 0.004) return;
      last = now;
      const target = live.current.index;
      const gap = target - pos.current;
      if ((!moving || still) && gap === 0) return;
      pos.current = still || Math.abs(gap) < 0.01 ? target : pos.current + gap * (1 - Math.exp(-dt * 14));
      if (moving && !still) shown.current = (shown.current + Math.min(dt, 0.1)) % loop;
      paint(shown.current);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, moving, stage, loop]);

  const place: CSSProperties = { position: 'absolute', left: (W * (1 - k)) / 2, top: (H * (1 - k)) / 2, width: W, height: H, transform: `scale(${k})`, transformOrigin: '0 0' };
  const s = scrub?.state;
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    s!.set(clamp(Math.floor(((e.clientX - r.left) / r.width) * s!.count), 0, s!.count - 1));
  };
  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowLeft: s!.index - 1, ArrowDown: s!.index - 1, ArrowRight: s!.index + 1, ArrowUp: s!.index + 1, Home: 0, End: s!.count - 1, Escape: s!.rest }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    s!.set(clamp(to, 0, s!.count - 1));
  };

  return (
    <div data-pixel-widget="" style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
      <canvas ref={canvas} width={W * BACKING} height={H * BACKING} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
      <div style={{ ...place, color: p.ink, pointerEvents: 'none' }}>{children}</div>
      {scrub?.area && clock.interactive && (
        <div style={{ ...place, pointerEvents: 'none' }}>
          <div
            role="slider"
            tabIndex={0}
            aria-label={scrub.label}
            aria-valuemin={0}
            aria-valuemax={s!.count - 1}
            aria-valuenow={s!.index}
            aria-valuetext={scrub.valueText}
            onPointerMove={pick}
            onPointerDown={pick}
            // Touch has no hover: keep what was tapped.
            onPointerLeave={(e) => e.pointerType === 'mouse' && s!.set(s!.rest)}
            onKeyDown={onKey}
            style={{ position: 'absolute', left: scrub.area.x, top: scrub.area.y, width: scrub.area.w, height: scrub.area.h, pointerEvents: 'auto', touchAction: 'pan-y', cursor: 'pointer', borderRadius: 8, outlineColor: p.ink, outlineOffset: 6 }}
          />
        </div>
      )}
    </div>
  );
}
