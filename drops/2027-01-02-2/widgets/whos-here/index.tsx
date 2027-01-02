// Who's Here: your small apps live on a kitchen shelf. Each computer sleeps until
// someone opens its link; then its screen lights the wall and a visitor turns up.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, ease, lum, mix, pixelText, pixelTextWidth, scatter, shadeArea, softNoise, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: "Who's Here Widget",
  description: 'Home-screen card for people who make small apps: three clay computers on a kitchen shelf at night. Each one wakes, lights the wall and gets a visitor when somebody opens its link.',
  tags: ['small apps', 'presence', 'sharing', 'kitchen', 'night', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#1F0E0A',
  shade: '#6E2B1D',
  mid: '#CC5A40',
  light: '#F7D09B',
  ink: '#FFF3DF',
  accent: '#7DB592',
  backdrop: '#B4C4AE',
}).extend({
  awake: num(0, 3, 1, 'Computers awake').default(2),
  app1: text('App 1').default('Van Rota'),
  who1: text('Who is on app 1').default('Ana is swapping Friday'),
  app2: text('App 2').default('Split the Bill'),
  who2: text('Who is on app 2').default('Theo just paid'),
  app3: text('App 3').default('Chore Wheel'),
  who3: text('Who is on app 3').default('Mrs Obi is having a spin'),
  quiet: text('When nobody is on').default('All asleep'),
  quietNote: text('Line under it').default('They wake when someone opens a link'),
  amount: text('Amount on app 2').default('18.50'),
  type: font('Font').default('fraunces'),
  ...widgetParts.title,
  ...widgetParts.number,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'full-house': {
    awake: 3, app1: 'Sunday Lunch', who1: 'Nadia is bringing fish', app2: 'Petrol Kitty', who2: 'Kofi put in his share', app3: 'Who Cooks', who3: 'Ana is having a spin', amount: '12.40',
    dark: '#16201A', shade: '#3C5A45', mid: '#8AA86B', light: '#F3E8B6', ink: '#FFFBE8', accent: '#E8683F', backdrop: '#E5CDB2',
  },
  'all-asleep': { awake: 0, dark: '#1C1320', shade: '#4A3050', mid: '#9A6A8C', light: '#F2C9C0', ink: '#FFEFEA', accent: '#F2A541', backdrop: '#DDB9B4' },
  'one-visitor': {
    awake: 1, app1: 'Reading Pairs', who1: 'Idris is moving a name', type: 'bricolage',
    dark: '#10201F', shade: '#1F5A5E', mid: '#5FA9A6', light: '#FFE3C4', ink: '#F4FBF8', accent: '#FF7A4D', backdrop: '#F0C9A8',
  },
  'just-the-shelf': { showTitle: false, showNumber: false },
  'band-night': {
    awake: 3, app1: 'Door List', who1: 'Jo is letting Wren in', app2: 'Tip Jar', who2: 'Dev added a fiver', app3: 'Set List', who3: 'Mae is picking', amount: '45.00', type: 'gloock',
    dark: '#24060D', shade: '#8C1530', mid: '#E8415A', light: '#FFCFAE', ink: '#FFEBE2', accent: '#F7B32B', backdrop: '#F0B7A4',
  },
};

type C2D = CanvasRenderingContext2D;
const SHELF = 590;

interface Spot { x: number; w: number; h: number; r: number; arch: number; app: 'rota' | 'bill' | 'wheel' }
/** In waking order: the big one in the middle, then right, then left. */
const SPOTS: Spot[] = [
  { x: 352, w: 292, h: 228, r: 52, arch: 92, app: 'rota' },
  { x: 610, w: 168, h: 186, r: 36, arch: 62, app: 'bill' },
  { x: 102, w: 156, h: 150, r: 34, arch: 58, app: 'wheel' },
];
const screenOf = (s: Spot) => {
  const pad = s.w * 0.125;
  return { x: s.x - s.w / 2 + pad, y: SHELF - 14 - s.h + pad, w: s.w - pad * 2, h: s.h - pad * 2 - s.h * 0.11 };
};

/** Computer and its feet, in greys. */
function computer(ctx: C2D, s: Spot, lit: boolean) {
  const x = s.x - s.w / 2, y = SHELF - 14 - s.h;
  const hi = lit ? 0.96 : 0.44, lo = lit ? 0.56 : 0.18;
  // Handle: a loop of clay, thick enough to grab.
  const half = s.w * 0.25, t = s.w * 0.095;
  const loop = (w: number, v: number, dx = 0) => {
    ctx.strokeStyle = lum(v);
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(s.x - half + dx, y + 8);
    ctx.lineTo(s.x - half + dx, y - s.arch * 0.42);
    ctx.ellipse(s.x + dx, y - s.arch * 0.42, half, s.arch * 0.5, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(s.x + half + dx, y + 8);
    ctx.stroke();
  };
  loop(t + 11, 0);
  loop(t, lo + 0.06);
  loop(t * 0.5, hi, -t * 0.16);
  ctx.fillStyle = lum(0);
  for (const k of [-1, 1]) ctx.fillRect(s.x + k * s.w * 0.29 - 20, SHELF - 20, 40, 20);
  ctx.fillStyle = lum(lo * 0.7);
  for (const k of [-1, 1]) ctx.fillRect(s.x + k * s.w * 0.29 - 14, SHELF - 20, 28, 20);
  ctx.beginPath();
  ctx.roundRect(x - 5, y - 5, s.w + 10, s.h + 10, s.r + 5);
  ctx.fillStyle = lum(0);
  ctx.fill();
  const g = ctx.createLinearGradient(x, y, x + s.w * 0.7, y + s.h);
  g.addColorStop(0, lum(hi));
  g.addColorStop(0.35, lum(2 / 3 * (lit ? 1 : 0.5)));
  g.addColorStop(1, lum(lo));
  ctx.beginPath();
  ctx.roundRect(x, y, s.w, s.h, s.r);
  ctx.fillStyle = g;
  ctx.fill();
  // Lugs
  ctx.fillStyle = lum(lit ? 0.95 : 0.34);
  for (const k of [-1, 1]) {
    ctx.beginPath();
    ctx.roundRect(s.x + k * half - t * 0.95, y - 9, t * 1.9, 18, 8);
    ctx.fill();
  }
  const q = screenOf(s);
  ctx.beginPath();
  ctx.roundRect(q.x - 9, q.y - 9, q.w + 18, q.h + 18, s.r * 0.62);
  ctx.fillStyle = lum(lit ? 1 / 3 : 0.1);
  ctx.fill();
}

/** Crockery: [x, kind, size] on the shelf line y. */
function crock(ctx: C2D, x: number, y: number, kind: 'jar' | 'bowls' | 'jug', v: number) {
  const shape = (a: number, b: number, w: number, h: number, r: number, t: number) => {
    ctx.fillStyle = lum(0);
    ctx.beginPath();
    ctx.roundRect(a - 4, b - 4, w + 8, h + 8, r);
    ctx.fill();
    ctx.fillStyle = lum(t);
    ctx.beginPath();
    ctx.roundRect(a, b, w, h, r);
    ctx.fill();
  };
  if (kind === 'jar') {
    shape(x - 27, y - 74, 54, 74, 14, v);
    shape(x - 23, y - 88, 46, 14, 4, v * 0.55);
    ctx.fillStyle = lum(v + 0.25);
    ctx.fillRect(x - 18, y - 62, 7, 42);
  } else if (kind === 'bowls') {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = lum(0);
      ctx.beginPath();
      ctx.ellipse(x, y - 26 - i * 17, 52 - i * 5, 30, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = lum(v + (i % 2 ? 0.22 : 0));
      ctx.beginPath();
      ctx.ellipse(x, y - 26 - i * 17, 48 - i * 5, 25, 0, 0, Math.PI);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = lum(v);
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(x + 30, y - 56, 20, 26, 0, -1.6, 1.6);
    ctx.stroke();
    shape(x - 32, y - 68, 64, 68, 26, v);
    shape(x - 22, y - 104, 40, 44, 8, v);
    ctx.fillStyle = lum(v + 0.25);
    ctx.fillRect(x - 20, y - 50, 7, 30);
  }
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const lights = SPOTS.slice(0, p.awake).map((s, i) => ({ x: s.x, y: SHELF - s.h * 0.62, r: s.w * (i ? 1.15 : 1.02), k: (i ? 0.62 : 0.8) * (0.96 + 0.04 * f.wave(3 + i, i * 0.3)) }));
  const moon = p.awake ? 0.13 : 0.3;
  // Tiled wall, moonlight from a window across the room, and the glow of each lit screen.
  shadeArea(ctx, { x: 0, y: 0, w: f.w, h: f.h }, (x, y) => {
    let v = 0.05 + (y / f.h) * 0.05 + (softNoise(x / 130, y / 130, 4) - 0.5) * 0.06;
    const mx = x - (430 - y * 0.34), my = y - 40;
    if (mx > 0 && mx < 250 && my > 0 && my < 400 && Math.abs(mx - 125) > 7 && Math.abs(my - 190) > 7) v += moon * clamp(1.25 - my / 420);
    for (const l of lights) {
      const d = Math.hypot((x - l.x) / l.r, (y - l.y) / (l.r * 0.94));
      v += l.k * Math.exp(-d * d * 1.5);
    }
    // Grout lines.
    if (y < SHELF && ((x + 20) % 80 < 3 || (y + 50) % 80 < 3)) v *= 0.55;
    // Stop short of the clay's own tone, so the lit bodies stand off the wall.
    return v > 0.34 ? 0.34 + (v - 0.34) * 0.34 : v;
  });

  if (!p.showTitle) {
    const y = 186;
    ctx.fillStyle = lum(0);
    ctx.fillRect(0, y - 3, f.w, 32);
    ctx.fillStyle = lum(0.42);
    ctx.fillRect(0, y, f.w, 7);
    ctx.fillStyle = lum(0.2);
    ctx.fillRect(0, y + 7, f.w, 15);
    crock(ctx, 84, y, 'bowls', 0.3);
    crock(ctx, 192, y, 'jar', 0.24);
    crock(ctx, 268, y, 'jar', 0.4);
    crock(ctx, 392, y, 'jug', 0.3);
    crock(ctx, 510, y, 'jar', 0.34);
    crock(ctx, 622, y, 'bowls', 0.34);
  }

  SPOTS.forEach((s, i) => computer(ctx, s, i < p.awake));

  // The shelf, bright where a screen spills on it.
  shadeArea(ctx, { x: 0, y: SHELF, w: f.w, h: 34 }, (x, y) => {
    const top = y < SHELF + 12;
    let v = top ? 0.3 : 0.14;
    for (const l of lights) v += (top ? 0.66 : 0.3) * l.k * Math.exp(-(((x - l.x) / (l.r * 0.62)) ** 2));
    if (!top && y > SHELF + 30) return 0;
    return v;
  });
  // Under it: cups on hooks, in the dark.
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, SHELF + 34, f.w, 6);
  for (const [i, x] of [60, 180, 300, 420, 540, 660].entries()) {
    const near = lights.reduce((a, l) => a + l.k * Math.exp(-(((x - l.x) / 170) ** 2)), 0);
    const v = 0.16 + near * 0.28 + (i % 2) * 0.1;
    ctx.save();
    ctx.translate(x, SHELF + 34);
    ctx.rotate(f.wave(1, i * 0.27) * 0.035);
    ctx.strokeStyle = lum(0.4);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 11, 8, -1.5, 2.4);
    ctx.stroke();
    // Hung by its handle, a cup lies on its side with the mouth facing out.
    ctx.rotate(-0.16);
    for (const [w, t] of [[18, 0], [10, v + 0.24]] as const) {
      ctx.strokeStyle = lum(t);
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(2, 36, 19, 20, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    const g = ctx.createLinearGradient(0, 36, 0, 92);
    g.addColorStop(0, lum(v + 0.3));
    g.addColorStop(1, lum(v * 0.6));
    ctx.fillStyle = lum(0);
    ctx.beginPath();
    ctx.roundRect(-36, 32, 76, 64, [4, 24, 24, 4]);
    ctx.ellipse(-32, 64, 15, 33, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-32, 36, 68, 56, [2, 20, 20, 2]);
    ctx.fill();
    ctx.fillStyle = lum(v + 0.42);
    ctx.beginPath();
    ctx.ellipse(-32, 64, 11, 29, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = lum(0.02);
    ctx.beginPath();
    ctx.ellipse(-33, 64, 6, 22, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
}

/** Somebody small, from behind, feet on the shelf. `reach` is where the right hand points, from the shoulder. */
function visitor(ctx: C2D, f: Frame, x: number, k: number, o: { top: string; hair: 'bun' | 'hat' | 'curls'; reach?: [number, number]; bob: number }) {
  const { c } = f;
  ctx.save();
  ctx.translate(x, SHELF + 4);
  ctx.scale(k, k);
  const part = (fill: string, draw: () => void) => {
    ctx.beginPath();
    draw();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = (f.px * 2.6) / k;
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number, fill: string) => {
    ctx.lineCap = 'round';
    for (const [lw, col] of [[w + (f.px * 2.6) / k, c.dark], [w, fill]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  };
  const up = Math.round((f.wave(o.bob) * 2) / f.px) * f.px;
  limb(-9, -40, -10, -6, 12, c.shade);
  limb(9, -40, 10, -6, 12, c.shade);
  ctx.translate(0, up);
  limb(-19, -80, -26, -52, 10, o.top);
  part(o.top, () => ctx.roundRect(-21, -92, 42, 56, 14));
  if (o.reach) {
    const [hx, hy] = o.reach;
    limb(18, -80, hx, hy, 10, o.top);
    part(c.mid, () => ctx.arc(hx, hy, 7, 0, 7));
  } else limb(19, -80, 27, -54, 10, o.top);
  part(c.mid, () => ctx.ellipse(0, -113, 18, 19, 0, 0, 7));
  if (o.hair === 'hat') {
    part(c.ink, () => ctx.roundRect(-17, -142, 34, 24, 10));
    part(c.ink, () => ctx.ellipse(0, -119, 32, 8, 0, 0, 7));
    ctx.fillStyle = c.accent;
    ctx.fillRect(-16, -128, 32, 6);
  } else {
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.ellipse(0, -118, 21, 20, 0, 0, 7);
    ctx.fill();
    if (o.hair === 'bun') {
      ctx.beginPath();
      ctx.arc(0, -142, 11, 0, 7);
      ctx.fill();
      ctx.fillStyle = c.accent;
      ctx.fillRect(-8, -136, 16, 5);
    } else
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(Math.cos(Math.PI + (i * Math.PI) / 6) * 20, -117 + Math.sin(Math.PI + (i * Math.PI) / 6) * 20, 8, 0, 7);
        ctx.fill();
      }
  }
  ctx.restore();
}

/** Friday's tile goes from the first row to the last and back. */
const tileAt = (u: number) => ease.inOut(clamp((u - 0.28) / 0.14)) - ease.inOut(clamp((u - 0.78) / 0.14));

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  SPOTS.forEach((s, i) => {
    const q = screenOf(s);
    const lit = i < p.awake;
    // Stamped band: dots and triangles pressed into the clay.
    const by = Math.round((q.y + q.h + 9 + SHELF - 14) / 2 / f.px) * f.px;
    const n = Math.floor(q.w / 30);
    ctx.fillStyle = lit ? c.shade : c.dark;
    for (let k = 0; k < n; k++) {
      const cx = Math.round((q.x + ((k + 0.5) * q.w) / n) / f.px) * f.px;
      if (k % 2) for (let r = 0; r < 4; r++) ctx.fillRect(cx - r * f.px, by + (r - 2) * f.px, (r * 2 + 1) * f.px, f.px);
      else {
        ctx.fillRect(cx - f.px, by - 2 * f.px, f.px * 3, f.px * 4);
        ctx.fillRect(cx - 2 * f.px, by - f.px, f.px * 5, f.px * 2);
      }
    }
    ctx.fillStyle = lit ? c.light : c.dark;
    ctx.beginPath();
    ctx.roundRect(q.x, q.y, q.w, q.h, s.r * 0.42);
    ctx.fill();
    if (!lit) {
      // Asleep: two shut eyes, breathing, and the odd z.
      const ey = q.y + q.h * 0.5 + Math.round(f.wave(1, i * 0.3)) * f.px;
      ctx.strokeStyle = c.mid;
      ctx.lineWidth = f.px * 1.6;
      for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(s.x + k * q.w * 0.2, ey - 5, q.w * 0.075, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
      const u = f.cycle(1, i * 0.37);
      if (u < 0.8)
        for (const z of [0, 1]) {
          const a = u - z * 0.16;
          if (a < 0) continue;
          const r = 9 + z * 5;
          const zx = s.x + s.w * 0.34 + z * 24 + Math.sin(a * 8) * 5, zy = SHELF - s.h - 24 - a * 46 - z * 20;
          ctx.strokeStyle = a > 0.55 ? c.shade : c.light;
          ctx.lineWidth = f.px * 1.3;
          ctx.beginPath();
          ctx.moveTo(zx - r / 2, zy - r / 2);
          ctx.lineTo(zx + r / 2, zy - r / 2);
          ctx.lineTo(zx - r / 2, zy + r / 2);
          ctx.lineTo(zx + r / 2, zy + r / 2);
          ctx.stroke();
        }
      return;
    }
    // A chunk of reflection in the glass.
    ctx.fillStyle = c.ink;
    ctx.fillRect(q.x + 12, q.y + 9, q.w * 0.22, f.px * 1.4);

    if (s.app === 'rota') {
      ctx.fillStyle = c.mid;
      ctx.fillRect(q.x + 84, q.y + 20, 78, 9);
      const rowY = (n: number) => q.y + 42 + n * 31;
      for (let n = 0; n < 3; n++) {
        ctx.fillStyle = c.shade;
        ctx.fillRect(q.x + 84, rowY(n), 24, 21);
        ctx.strokeStyle = c.mid;
        ctx.lineWidth = f.px;
        ctx.strokeRect(q.x + 117, rowY(n) + 1, 76, 19);
      }
      ctx.fillStyle = c.mid;
      ctx.fillRect(q.x + 117, rowY(1), 77, 21);
      const t = tileAt(f.u);
      const ty = mix(rowY(0), rowY(2), t);
      const lift = t > 0.02 && t < 0.98 ? 5 : 0;
      ctx.fillStyle = c.dark;
      ctx.fillRect(q.x + 114 - lift, ty - 3, 83, 27);
      ctx.fillStyle = c.accent;
      ctx.fillRect(q.x + 117 - lift, ty, 77, 21);
      ctx.fillStyle = c.ink;
      ctx.fillRect(q.x + 125 - lift, ty + 8, 42, 5);
      const k = 1.02, vx = q.x + 46;
      visitor(ctx, f, vx, k, { top: c.ink, hair: 'bun', bob: 2, reach: [(q.x + 114 - lift - vx) / k, (ty + 12 - SHELF - 4) / k] });
    } else if (s.app === 'bill') {
      const h = 34, w = pixelTextWidth(p.amount, h);
      const fit = Math.min(1, (q.w - 18) / w);
      if (p.showNumber) pixelText(ctx, p.amount, s.x - (w * fit) / 2, q.y + 22, h * fit, { color: c.dark, weight: 2.9 });
      else
        // Without the amount, the bill is just its lines.
        for (let n = 0; n < 3; n++) {
          ctx.fillStyle = n === 2 ? c.dark : c.mid;
          ctx.fillRect(q.x + 15, q.y + 20 + n * 13, [44, 56, 38][n], 6);
          ctx.fillRect(q.x + q.w - 33, q.y + 20 + n * 13, 18, 6);
        }
      const paid = 3 + (f.u > 0.5 ? 1 : 0);
      for (let n = 0; n < 4; n++) {
        ctx.beginPath();
        ctx.arc(s.x - 39 + n * 26, q.y + 74, 9, 0, 7);
        ctx.fillStyle = n < paid ? (n === 3 ? c.accent : c.mid) : c.light;
        ctx.fill();
        ctx.strokeStyle = c.dark;
        ctx.lineWidth = f.px;
        ctx.stroke();
      }
      visitor(ctx, f, s.x + 46, 0.68, { top: c.accent, hair: 'curls', bob: 3 });
    } else {
      // The wheel kicks round one slice at a time.
      const cx = s.x + 14, cy = q.y + q.h * 0.5, r = q.h * 0.4;
      const step = Math.floor(f.u * 6) + ease.out(clamp(((f.u * 6) % 1) * 2.2));
      for (let n = 0; n < 6; n++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, ((n + step) * Math.PI) / 3, ((n + 1 + step) * Math.PI) / 3);
        ctx.fillStyle = [c.mid, c.ink, c.shade][n % 3];
        if (n === 0) ctx.fillStyle = c.accent;
        ctx.fill();
      }
      ctx.strokeStyle = c.dark;
      ctx.lineWidth = f.px * 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 7);
      ctx.stroke();
      visitor(ctx, f, s.x - 36, 0.68, { top: c.mid, hair: 'hat', bob: 2 });
    }
  });

  // A moth that has noticed.
  if (p.awake) {
    const s = SPOTS[0];
    const x = s.x + 96 + f.wave(1) * 54 + f.wave(3, 0.2) * 16, y = SHELF - s.h - 62 + f.wave(2, 0.1) * 24 + f.wave(5) * 5;
    const open = f.cycle(18) < 0.5 ? 9 : 4;
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.ellipse(x - open * 0.7, y, open, 6, 0.5, 0, 7);
    ctx.ellipse(x + open * 0.7, y, open, 6, -0.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.shade;
    ctx.fillRect(x - f.px / 2, y - 5, f.px, 11);
    // Dust in the light.
    for (let i = 0; i < 9; i++) {
      const u = f.cycle(1, scatter(i, 3));
      if (u > 0.9) continue;
      ctx.fillStyle = i % 3 ? c.light : c.ink;
      ctx.fillRect(s.x - 190 + scatter(i, 4) * 380 + Math.sin(u * 6 + i) * 8, 540 - u * 250 - scatter(i, 5) * 60, f.px, f.px);
    }
  }
}

export default function WhosHere(p: Params) {
  const family = FONTS[p.type];
  const rows = [[p.app1, p.who1], [p.app2, p.who2], [p.app3, p.who3]].slice(0, p.awake);
  const list = rows.length ? rows : [[p.quiet, p.quietNote]];
  const many = list.length > 2;
  return (
    <PixelWidget p={p} size={widget} scene={(ctx, f) => paintScene(ctx, f, p)} pixels={(ctx, f) => paintPixels(ctx, f, p)}>
      {p.showTitle && (
        <div style={{ position: 'absolute', left: 50, top: 44, width: 620, display: 'grid', rowGap: many ? 8 : 14, fontFamily: family }}>
          {list.map(([app, who], i) => (
            <div key={i} style={{ display: many || i ? 'flex' : 'block', alignItems: 'baseline', columnGap: 14, whiteSpace: 'nowrap' }}>
              <div style={{ fontSize: many || i ? 30 : Math.min(54, 900 / app.length), lineHeight: 1.12, fontWeight: 700, letterSpacing: '-0.01em' }}>{app}</div>
              <div style={{ fontSize: 25, lineHeight: 1.3, fontFamily: FONTS.outfit }}>{who}</div>
            </div>
          ))}
        </div>
      )}
    </PixelWidget>
  );
}
