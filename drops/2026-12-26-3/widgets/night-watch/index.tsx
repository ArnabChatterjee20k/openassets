// Night Watch widget: what the guard caught while you slept. One bar per
// half-hour from 18:00 to 08:00. Point at a slot: the window goes from dusk to
// sunrise, and on a busy half-hour a monitor flares and the dog is up.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, lumGradient, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Night Watch Widget',
  description: 'Overnight security summary: a guard and a dog mind a wall of monitors. Point at a half-hour to see the window turn from dusk to dawn and the alarms they caught.',
  tags: ['security', 'overnight', 'secrets', 'alerts', 'guard', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#2A0A10',
  shade: '#7E1428',
  mid: '#E3173E',
  light: '#F5C6AA',
  ink: '#FFE8E0',
  accent: '#F7B32B',
  backdrop: '#E9B9A0',
}).extend({
  team: text('Workspace').default('Crimp Night Watch'),
  quiet: text('Status: quiet').default('All quiet'),
  busy: text('Status: leak').default('Leak caught, key sealed'),
  morning: text('Status: morning').default('Morning. Nothing got out'),
  unit: text('Unit').default('sealed'),
  now: num(0, 27, 1, 'Half-hour now').default(16),
  type: font('Font').default('sora'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'good-morning': { now: 27, dark: '#3A1730', shade: '#A8324A', mid: '#F07B4F', light: '#FFD9A0', ink: '#FFF4E2', accent: '#FFE14A', backdrop: '#8FC1B5' },
  'grape-shift': { team: 'Pantry Cloud', now: 8, type: 'outfit', dark: '#12001F', shade: '#4B1080', mid: '#B026FF', light: '#FFC2EC', ink: '#FBEFFF', accent: '#FFD600', backdrop: '#C9A6E8' },
  'server-room-green': { team: 'Halden Bank Ops', busy: 'Token revoked', quiet: 'Nothing to report', now: 20, type: 'spacemono', dark: '#0D1B1E', shade: '#1F5A57', mid: '#3FA7A0', light: '#D7F0DC', ink: '#F4FFF6', accent: '#D4FF3A', backdrop: '#A9D3C8' },
  'just-the-desk': { showNumber: false, showStrip: false, now: 16 },
};

const SLOTS = 28;
/** Leaks caught in each half-hour, 18:00 to 08:00. */
const CAUGHT = [2, 1, 3, 1, 0, 1, 2, 1, 5, 2, 1, 0, 1, 3, 1, 2, 9, 4, 1, 0, 6, 2, 1, 0, 1, 2, 1, 3];
const TOTAL = CAUGHT.map((_, i) => CAUGHT.slice(0, i + 1).reduce((a, b) => a + b, 0));
const VALUES = CAUGHT.map((n) => 0.1 + 0.9 * (n / 9));
const BUSY = 4;
const PANEL = 536;
const DESK = 462;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const WIN = { x: 40, y: 226, w: 178, h: 160 };
/** Monitor wall, three over three. */
const SCREENS = Array.from({ length: 6 }, (_, i) => ({ x: 410 + (i % 3) * 94, y: 206 + Math.floor(i / 3) * 80, w: 84, h: 66 }));
/** Wall sign and clock, only when the strip is off and the wall is taller. */
const SIGN = { x: 546, y: 66, r: 74 };
const CLOCK = { x: 129, y: 138, r: 44 };
type C2D = CanvasRenderingContext2D;

const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** 0..1: how much of an alarm there is at this point of the night. */
function alarm(pos: number) {
  const i = Math.floor(pos);
  const hot = (k: number) => (CAUGHT[clamp(k, 0, SLOTS - 1)] >= BUSY ? 1 : 0);
  return mix(hot(i), hot(i + 1), pos - i);
}
/** The screen a slot's leak shows up on. */
const hotScreen = (pos: number) => [1, 2, 4, 5][Math.floor(scatter(Math.round(pos), 7) * 4)];
/** Daylight: 1 at dusk and after sunrise, 0 in the dead of night. */
const day = (pos: number) => Math.max(clamp(1 - pos / 7), clamp((pos - 20) / 6));

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const D = drop(p);
  ctx.translate(0, D);
  const light = day(f.pos);
  const hot = alarm(f.pos);
  const flash = hot * (0.6 + 0.4 * f.wave(6));

  // Back wall, lit by the monitors on the right and the lamp on the desk.
  shadeArea(ctx, { x: 0, y: -D, w: f.w, h: DESK + D }, (x, y) => {
    const tv = Math.exp(-(((x - 545) / 210) ** 2) - ((y - 290) / 150) ** 2);
    const lamp = Math.exp(-(((x - 306) / 90) ** 2) - ((y - 420) / 90) ** 2);
    const win = Math.exp(-(((x - 130) / 150) ** 2) - ((y - 310) / 130) ** 2);
    // With the strip off there is wall above the desk: a lit cap sign hangs there.
    const sign = D ? Math.exp(-(((x - SIGN.x) / 120) ** 2) - ((y - SIGN.y) / 120) ** 2) * (0.62 + 0.08 * f.wave(2)) : 0;
    return 0.03 + sign + tv * (0.36 + flash * 0.3) + lamp * 0.5 + win * light * 0.32 + (softNoise(x / 80, y / 80, 5) - 0.5) * 0.08;
  });

  // Window: sky, sun or moon, and a sleeping town.
  ctx.fillStyle = lum(0.5);
  ctx.fillRect(WIN.x - 9, WIN.y - 9, WIN.w + 18, WIN.h + 18);
  ctx.save();
  ctx.beginPath();
  ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h);
  ctx.clip();
  ctx.fillStyle = lumGradient(ctx, WIN.y, WIN.y + WIN.h, [[0, mix(0.03, 0.42, light)], [1, mix(0.26, 1, light)]]);
  ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  ctx.fillStyle = lum(1);
  if (light < 0.4)
    for (let i = 0; i < 12; i++) {
      if (f.cycle(1 + (i % 3), scatter(i, 21)) < 0.2) continue;
      ctx.fillRect(WIN.x + scatter(i, 22) * WIN.w, WIN.y + scatter(i, 23) * 80, f.px, f.px);
    }
  // The moon crosses over the night; the sun sets, then rises.
  const mu = clamp((f.pos - 4) / 19);
  if (mu > 0 && mu < 1) {
    ctx.beginPath();
    ctx.arc(WIN.x + mix(-10, WIN.w + 10, mu), WIN.y + 84 - Math.sin(mu * Math.PI) * 48, 19, 0, 7);
    ctx.fill();
  }
  const sun = f.pos < 10 ? f.pos / 5 : clamp((27 - f.pos) / 6);
  ctx.beginPath();
  ctx.arc(WIN.x + (f.pos < 10 ? 132 : 60), WIN.y + 78 + sun * 82, 27, 0, 7);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const h = 28 + scatter(i, 25) * 52;
    ctx.fillStyle = lum(0);
    ctx.fillRect(WIN.x + i * 26 - 3, WIN.y + WIN.h - h, 27, h);
    ctx.fillStyle = lum(0.7);
    for (let k = 0; k < 4; k++) if (scatter(i * 9 + k, 26) > 0.45 + light * 0.4 && k * 14 < h - 18) ctx.fillRect(WIN.x + i * 26 + 3 + (k % 2) * 11, WIN.y + WIN.h - h + 8 + k * 13, 6, 6);
  }
  ctx.restore();
  ctx.fillStyle = lum(0.5);
  ctx.fillRect(WIN.x + WIN.w / 2 - 3, WIN.y, 6, WIN.h);
  ctx.fillRect(WIN.x, WIN.y + 74, WIN.w, 6);
  ctx.fillStyle = lum(0.8);
  ctx.fillRect(WIN.x - 16, WIN.y + WIN.h + 8, WIN.w + 32, 9);

  // Monitor wall: each screen has its own feed.
  ctx.fillStyle = lum(0);
  ctx.fillRect(398, 194, 296, 170);
  ctx.fillRect(530, 364, 30, DESK - 364);
  SCREENS.forEach((s, i) => {
    const mine = hot > 0.3 && i === hotScreen(f.pos);
    ctx.fillStyle = lum(mine ? 1 : 0.3 + 0.14 * scatter(i, 30));
    ctx.fillRect(s.x, s.y, s.w, s.h);
    if (mine) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
    ctx.fillStyle = lum(0.95);
    if (i % 3 === 0) {
      // log lines scrolling
      for (let k = 0; k < 8; k++) {
        const y = s.y - 10 + ((k * 11 + f.u * 88) % 88);
        ctx.fillRect(s.x + 8, y, 18 + scatter(k, 31 + i) * 48, 4);
      }
    } else if (i % 3 === 1) {
      // traffic bars
      for (let k = 0; k < 8; k++) {
        const h = 10 + 38 * Math.abs(f.wave(1 + (k % 3), scatter(k, 40 + i)));
        ctx.fillRect(s.x + 7 + k * 9, s.y + s.h - 7 - h, 6, h);
      }
    } else {
      // radar sweep
      const cx = s.x + s.w / 2;
      const cy = s.y + s.h / 2;
      ctx.fillStyle = lum(0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, 7);
      ctx.fill();
      ctx.fillStyle = lum(0.95);
      const a = (f.u * 3 + i * 0.1) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 26, a - 0.9, a);
      ctx.fill();
    }
    ctx.restore();
  });

  // Desk: bright edge, dark front with panels.
  ctx.fillStyle = lum(0.86);
  ctx.fillRect(0, DESK, f.w, 9);
  shadeArea(ctx, { x: 0, y: DESK + 9, w: f.w, h: PANEL - DESK - 9 }, (x, y) => 0.24 - ((y - DESK) / 74) * 0.2 + Math.exp(-(((x - 306) / 120) ** 2)) * 0.14);
  ctx.fillStyle = lum(0.02);
  for (let i = 0; i < 6; i++) ctx.fillRect(i * 124 + 2, DESK + 9, 4, PANEL - DESK);
  // Light pool under the lamp.
  ctx.fillStyle = lumGradient(ctx, 392, DESK, [[0, 1], [1, 0.42]]);
  ctx.beginPath();
  ctx.moveTo(296, 392);
  ctx.lineTo(320, 392);
  ctx.lineTo(352, DESK);
  ctx.lineTo(262, DESK);
  ctx.fill();
  if (p.showStrip) {
    ctx.fillStyle = lum(0);
    ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
  }
}

function blob(ctx: C2D, f: Frame, fill: string, path: () => void) {
  ctx.beginPath();
  path();
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * 3;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Guard behind the desk, seen from the front. `up` 0 slouched, 1 on their feet. */
function guard(ctx: C2D, f: Frame, x: number, up: number) {
  const { c } = f;
  const y = DESK - up * 30 + Math.round(f.wave(2) * 1.2) * f.px * 0.5;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, -300, f.w, DESK + 300);
  ctx.clip();
  // Body, collar, tie, badge.
  blob(ctx, f, c.mid, () => { ctx.moveTo(x - 58, y + 50); ctx.lineTo(x - 54, y - 34); ctx.quadraticCurveTo(x - 48, y - 62, x - 18, y - 64); ctx.lineTo(x + 18, y - 64); ctx.quadraticCurveTo(x + 48, y - 62, x + 54, y - 34); ctx.lineTo(x + 58, y + 50); });
  blob(ctx, f, c.ink, () => { ctx.moveTo(x - 17, y - 66); ctx.lineTo(x + 17, y - 66); ctx.lineTo(x, y - 36); });
  ctx.fillStyle = c.dark;
  ctx.fillRect(x - 4, y - 56, 8, 60);
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(x + 31, y - 34, 8, 0, 7);
  ctx.fill();
  // Head turns to the screens when something flares.
  const look = up * 7;
  blob(ctx, f, c.light, () => ctx.roundRect(x - 27, y - 118, 54, 54, 20));
  ctx.fillStyle = c.dark;
  const shut = f.cycle(2, 0.3) < 0.05;
  for (const ex of [-11, 11]) ctx.fillRect(x + ex + look - 3, y - 94 + (shut ? 3 : 0), 7, shut ? 3 : 9);
  // Moustache.
  ctx.beginPath();
  ctx.ellipse(x - 7 + look, y - 77, 10, 5, -0.2, 0, 7);
  ctx.ellipse(x + 7 + look, y - 77, 10, 5, 0.2, 0, 7);
  ctx.fill();
  // Cap, with a crown-cap badge.
  blob(ctx, f, c.mid, () => { ctx.moveTo(x - 30, y - 104); ctx.lineTo(x - 38, y - 130); ctx.quadraticCurveTo(x, y - 150, x + 38, y - 130); ctx.lineTo(x + 30, y - 104); });
  blob(ctx, f, c.dark, () => { ctx.moveTo(x - 31, y - 108); ctx.lineTo(x + 31, y - 108); ctx.lineTo(x + 36, y - 98); ctx.lineTo(x - 36, y - 98); });
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(x, y - 122, 7, 0, 7);
  ctx.fill();
  ctx.restore();
  // Mug in the near hand, or a hand slapped on the seal button.
  if (up < 0.5) {
    const lift = Math.max(0, f.wave(1)) * 16;
    blob(ctx, f, c.mid, () => ctx.roundRect(x + 38, DESK - 34 - lift, 32, 18, 9));
    blob(ctx, f, c.ink, () => ctx.rect(x + 58, DESK - 40 - lift, 26, 30));
    for (let i = 0; i < 5; i++) {
      const u = f.cycle(2, i / 5);
      ctx.fillStyle = u < 0.5 ? c.light : c.shade;
      if (u < 0.85) ctx.fillRect(x + 68 + Math.sin(u * 8 + i) * 5, DESK - 48 - lift - u * 34, f.px * 1.5, f.px * 1.5);
    }
  } else {
    blob(ctx, f, c.mid, () => { ctx.moveTo(x + 38, y - 50); ctx.lineTo(x + 58, y - 42); ctx.lineTo(x + 92, DESK - 24); ctx.lineTo(x + 78, DESK - 12); });
    blob(ctx, f, c.accent, () => ctx.rect(x + 70, DESK - 8, 40, 8));
    blob(ctx, f, c.light, () => ctx.roundRect(x + 74, DESK - 26, 32, 17, 8));
  }
}

/** Dog on the desk: asleep on a quiet night, up and barking when a leak lands. */
function dog(ctx: C2D, f: Frame, x: number, up: number) {
  const { c } = f;
  const y = DESK;
  if (up < 0.5) {
    const b = Math.round(f.wave(1.0) * 1.4) * f.px * 0.5;
    blob(ctx, f, c.ink, () => { ctx.moveTo(x - 50, y); ctx.bezierCurveTo(x - 62, y - 44 - b, x + 14, y - 58 - b, x + 34, y - 22); ctx.lineTo(x + 36, y); });
    blob(ctx, f, c.ink, () => ctx.roundRect(x + 8, y - 30, 56, 29, 13));
    blob(ctx, f, c.shade, () => ctx.ellipse(x + 22, y - 18, 9, 15, 0.25, 0, 7));
    ctx.fillStyle = c.dark;
    ctx.fillRect(x + 40, y - 18, 10, 3);
    ctx.fillRect(x + 58, y - 20, 8, 8);
    ctx.fillStyle = c.accent;
    ctx.fillRect(x + 2, y - 26, 6, 24);
    // Zs
    for (let i = 0; i < 2; i++) {
      const u = f.cycle(2, i / 2);
      if (u > 0.85) continue;
      const s = 7 + u * 7;
      const zx = x + 58 + u * 18;
      const zy = y - 44 - u * 46;
      ctx.fillStyle = c.ink;
      ctx.fillRect(zx, zy, s, f.px);
      ctx.fillRect(zx, zy + s, s, f.px);
      for (let k = 0; k <= 4; k++) ctx.fillRect(zx + s - (k / 4) * s, zy + (k / 4) * s, f.px, f.px);
    }
    return;
  }
  const bark = f.cycle(6) < 0.45;
  const hop = bark ? 5 : 0;
  // Sitting body, tail, head up at the screens.
  const tail = f.wave(12) * 8;
  blob(ctx, f, c.ink, () => { ctx.moveTo(x - 36, y - 10); ctx.quadraticCurveTo(x - 62, y - 24, x - 58 + tail, y - 52); ctx.lineTo(x - 50 + tail, y - 50); ctx.quadraticCurveTo(x - 48, y - 28, x - 28, y - 24); });
  blob(ctx, f, c.ink, () => { ctx.moveTo(x - 42, y); ctx.quadraticCurveTo(x - 44, y - 40, x - 4, y - 66); ctx.lineTo(x + 26, y - 60); ctx.lineTo(x + 26, y); });
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 8, y - 22, 3, 22);
  blob(ctx, f, c.ink, () => ctx.roundRect(x - 12, y - 102 - hop, 46, 42, 15));
  blob(ctx, f, c.ink, () => ctx.roundRect(x + 20, y - 88 - hop, 34, 16, 7));
  if (bark) blob(ctx, f, c.mid, () => ctx.roundRect(x + 22, y - 70 - hop, 24, 9, 4));
  blob(ctx, f, c.shade, () => { ctx.moveTo(x - 12, y - 98 - hop); ctx.lineTo(x - 4, y - 124 - hop); ctx.lineTo(x + 10, y - 100 - hop); });
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 16, y - 92 - hop, 7, 7);
  ctx.fillRect(x + 48, y - 92 - hop, 9, 8);
  ctx.fillStyle = c.accent;
  ctx.fillRect(x - 10, y - 62, 38, 7);
}

/** Crown cap seen from the front. */
function cap(ctx: C2D, f: Frame, x: number, y: number, r: number, rot = 0) {
  const { c } = f;
  const ring = (R: number, amp: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const q = R + Math.cos(a * 12 + rot) * amp;
      ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    ctx.fill();
  };
  ring(r + f.px * 1.6, r * 0.1, c.dark);
  ring(r, r * 0.1, c.mid);
  ring(r * 0.66, 0, c.ink);
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.12, r * 0.2, 0, 7);
  ctx.fill();
  ctx.fillRect(x - r * 0.1, y - r * 0.1, r * 0.2, r * 0.48);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const hot = alarm(f.pos);
  ctx.save();
  ctx.translate(0, drop(p));

  if (!p.showStrip) {
    cap(ctx, f, SIGN.x, SIGN.y, SIGN.r, 0);
    // Wall clock: hands follow the slot.
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(CLOCK.x, CLOCK.y, CLOCK.r + 5, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.light;
    ctx.beginPath();
    ctx.arc(CLOCK.x, CLOCK.y, CLOCK.r, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.arc(CLOCK.x, CLOCK.y, CLOCK.r - 7, 0, 7);
    ctx.fill();
    ctx.lineCap = 'round';
    const hours = 18 + f.pos / 2;
    for (const [turn, len, wide, col] of [[hours / 12, 20, 6, c.dark], [hours % 1, 30, 4.5, c.dark], [f.u * 3, 28, f.px, c.mid]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = wide;
      ctx.beginPath();
      ctx.moveTo(CLOCK.x, CLOCK.y);
      ctx.lineTo(CLOCK.x + Math.sin(turn * Math.PI * 2) * len, CLOCK.y - Math.cos(turn * Math.PI * 2) * len);
      ctx.stroke();
    }
  }

  // Desk lamp.
  ctx.fillStyle = c.dark;
  ctx.fillRect(282, DESK - 6, 52, 6);
  blob(ctx, f, c.accent, () => { ctx.moveTo(294, 366); ctx.lineTo(322, 366); ctx.lineTo(338, 394); ctx.lineTo(278, 394); });
  ctx.fillStyle = c.ink;
  ctx.fillRect(284, 394, 48, 5);

  // The screen with the leak: a key that gets a cap stamped on it.
  if (hot > 0.3) {
    const s = SCREENS[hotScreen(f.pos)];
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    ctx.fillStyle = c.mid;
    const w = f.cycle(6) < 0.5 ? 6 : 3;
    ctx.fillRect(s.x - w, s.y - w, s.w + w * 2, w);
    ctx.fillRect(s.x - w, s.y + s.h, s.w + w * 2, w);
    ctx.fillRect(s.x - w, s.y, w, s.h);
    ctx.fillRect(s.x + s.w, s.y, w, s.h);
    const u = f.cycle(2, 0.4);
    if (u < 0.45) {
      ctx.fillStyle = c.dark;
      ctx.beginPath();
      ctx.arc(cx - 17, cy, 12, 0, 7);
      ctx.fill();
      ctx.fillRect(cx - 8, cy - 4, 38, 8);
      ctx.fillRect(cx + 13, cy, 6, 13);
      ctx.fillRect(cx + 24, cy, 6, 13);
      ctx.fillStyle = c.ink;
      ctx.fillRect(cx - 21, cy - 4, 8, 8);
    } else cap(ctx, f, cx, cy, u < 0.5 ? 31 : 24);
  }

  dog(ctx, f, 146, hot);
  guard(ctx, f, 424, hot);

  // Bottle and a dish of tonight's caps at the end of the desk.
  blob(ctx, f, c.shade, () => { ctx.moveTo(640, DESK); ctx.lineTo(640, DESK - 44); ctx.lineTo(650, DESK - 62); ctx.lineTo(650, DESK - 80); ctx.lineTo(662, DESK - 80); ctx.lineTo(662, DESK - 62); ctx.lineTo(672, DESK - 44); ctx.lineTo(672, DESK); });
  ctx.fillStyle = c.ink;
  ctx.fillRect(640, DESK - 36, 32, 20);
  ctx.fillStyle = c.mid;
  ctx.fillRect(647, DESK - 86, 18, 8);
  const sealed = TOTAL[clamp(Math.round(f.pos), 0, SLOTS - 1)];
  for (let i = 0; i < Math.min(12, Math.ceil(sealed / 5)); i++) {
    const row = i < 5 ? 0 : i < 9 ? 1 : 2;
    const col = i - [0, 5, 9][row];
    ctx.fillStyle = c.dark;
    ctx.fillRect(549 + col * 16 + row * 8, DESK - 9 - row * 8, 16, 9);
    ctx.fillStyle = i % 3 === 1 ? c.ink : i % 4 === 2 ? c.accent : c.mid;
    ctx.fillRect(551 + col * 16 + row * 8, DESK - 8 - row * 8, 12, 5);
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(TOTAL[clamp(Math.round(f.pos), 0, SLOTS - 1)]), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  cap(ctx, f, slotX(STRIP, SLOTS, f.pos), STRIP.y + STRIP.h - 24, 24 + f.wave(2), f.wave(1) * 0.8);
}

const clock = (i: number) => {
  const m = 18 * 60 + i * 30;
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${m % 60 ? '30' : '00'}`;
};

export default function NightWatch(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const total = TOTAL[i];
  const status = CAUGHT[i] >= BUSY ? p.busy : i >= 25 ? p.morning : p.quiet;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Half-hour of the night', valueText: `${clock(i)}, ${total} ${p.unit}, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(total), 138) + 24, top: 158, fontFamily: family, fontSize: 32, lineHeight: 1, fontWeight: 600 }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 48, textAlign: 'right' } : { left: 48 }), top: 48, width: 340, fontFamily: family }}>
          <div style={{ fontSize: p.team.length > 15 ? 29 : 34, lineHeight: 1.15, fontWeight: 700 }}>{p.team}</div>
          <div style={{ fontSize: 23, lineHeight: 1.4, marginTop: 4 }}>
            {status}
            <br />
            {clock(i)}
          </div>
        </div>
      )}
      {p.showStrip &&
        [0, 8, 16, 24].map((n) => (
          <div key={n} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, n) - 9, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.75 }}>
            {clock(n)}
          </div>
        ))}
    </PixelWidget>
  );
}
