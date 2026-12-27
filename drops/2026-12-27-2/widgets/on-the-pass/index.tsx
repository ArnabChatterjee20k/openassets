// Open-kitchen widget: tickets on the rail, one bar per quarter-hour of service.
// Point at a quarter-hour and the kitchen is prepping, slammed or being mopped.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'On the Pass Widget',
  description: 'Live kitchen card for a restaurant: open tickets on the rail, two cooks at the pass and plates lining up. Point at a quarter-hour to see prep, the rush or closing time.',
  tags: ['restaurant', 'kitchen', 'orders', 'tickets', 'service', 'opening night', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#2B0F3D',
  shade: '#7A3FA8',
  mid: '#FF6BAE',
  light: '#FFD3E6',
  ink: '#FFF6FB',
  accent: '#4FD1C5',
  backdrop: '#F7DDEB',
}).extend({
  place: text('Restaurant').default('Big Spoon'),
  before: text('Status: before doors').default('Prep, doors at 6'),
  quiet: text('Status: steady').default('Service is on'),
  rush: text('Status: rush').default('Full house'),
  after: text('Status: closed').default('Kitchen closed'),
  unit: text('Unit').default('open tickets'),
  starts: num(0, 23, 1, 'Strip starts at (hour)').default(17),
  now: num(0, 23, 1, 'Quarter-hour now').default(10),
  type: font('Font').default('familjen'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-tickets': { now: 5, dark: '#1B1147', shade: '#4F43C9', mid: '#8A7BFF', light: '#D9D2FF', ink: '#F8F5FF', accent: '#FF6BAE', backdrop: '#CFC8FF' },
  'brunch-rush': {
    place: 'Pip & Pith', before: 'Coffee is on', quiet: 'Eggs are moving', rush: 'Queue out the door', after: 'See you tomorrow', starts: 8, now: 12, type: 'bricolage',
    dark: '#2B1A05', shade: '#B4500A', mid: '#FF9A1F', light: '#FFE08A', ink: '#FFFBEA', accent: '#4CC46A', backdrop: '#FFE7A8',
  },
  'late-diner': {
    place: 'Lucille\'s', before: 'Grill warming up', quiet: 'Counter is open', rush: 'Every stool taken', after: 'Lights out', starts: 18, now: 17, type: 'outfit',
    dark: '#2A0710', shade: '#8E1730', mid: '#E8304A', light: '#FFC9B0', ink: '#FFF1E8', accent: '#F7B32B', backdrop: '#F2B5A0',
  },
  'closing-time': { now: 23, dark: '#07211F', shade: '#17665F', mid: '#4FD1C5', light: '#C9F5EC', ink: '#F4FFFC', accent: '#FF7EB6', backdrop: '#A9E5DB' },
  'just-the-kitchen': { showNumber: false, showStrip: false, now: 11 },
};

const SLOTS = 24;
const TICKETS = [0, 0, 0, 0, 1, 3, 5, 8, 11, 13, 14, 16, 15, 13, 12, 13, 11, 9, 7, 5, 3, 1, 0, 0];
const PEAK = Math.max(...TICKETS);
const VALUES = TICKETS.map((n) => 0.07 + (0.93 * n) / PEAK);
const DOORS = 4;
const CLOSED = 22;
const RAIL = 226;
const PASS = 438; // top of the counter
const PANEL = 536;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const LAMPS = [120, 360, 600];
/** Ticket places, in the gaps between the lamps. */
const HOOKS = [174, 206, 238, 270, 302, 414, 446, 478, 510, 542, 654, 686, 66, 34, 2, 718];
const PLATES = [62, 146, 398, 566, 654]; // the gap at 318 is the burner
type C2D = CanvasRenderingContext2D;

const soft = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const at = (pos: number) => mix(TICKETS[Math.floor(clamp(pos, 0, SLOTS - 1))], TICKETS[Math.ceil(clamp(pos, 0, SLOTS - 1))], pos % 1);
const busy = (pos: number) => at(pos) / PEAK;
/** Lamps: low during prep, up at the doors, off after the last plate. */
const lamps = (pos: number) => mix(0.42, 1, soft((pos - 2) / 2)) * mix(1, 0.1, soft((pos - CLOSED + 0.9) / 1));

/** With the strip off the kitchen zooms in and drops to the bottom of the card. */
function place(ctx: C2D, p: Params) {
  if (p.showStrip) return;
  const s = 1.24;
  ctx.translate((widget.width * (1 - s)) / 2, widget.height - PANEL * s);
  ctx.scale(s, s);
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  ctx.save();
  place(ctx, p);
  const lit = lamps(f.pos);
  const heat = busy(f.pos);
  const drift = f.wave(1) * 0.12;

  // Tiled back wall, dark at the top where the type sits, with a pool under each lamp.
  shadeArea(ctx, { x: -80, y: -120, w: f.w + 160, h: PASS + 120 }, (x, y) => {
    const v = clamp((y - 130) / 300);
    let pool = 0;
    for (const lx of LAMPS) pool = Math.max(pool, Math.exp(-(((x - lx) / (46 + Math.max(0, y - RAIL - 40) * 0.62)) ** 2)));
    const under = soft((y - RAIL - 34) / 50);
    const steam = (softNoise(x / 130 + drift, y / 70 + f.wave(1, 0.25) * 0.1, 7) - 0.5) * (0.12 + heat * 0.34) * v;
    const row = Math.floor(y / 26);
    const joint = y > RAIL + 14 && (((y % 26) + 26) % 26 < 3 || (((x + (row % 2) * 26) % 52) + 52) % 52 < 3) ? 0.13 : 0;
    return 0.03 + lit * (v * 0.24 + under * pool * 0.6) + steam * lit - joint * (0.3 + lit);
  });

  // Pan rack: fills the ceiling when no number stands there.
  if (!p.showNumber && !p.showStrip) {
    ctx.fillStyle = lum(0.4);
    ctx.fillRect(40, 92, 640, 6);
    [84, 172, 268, 356, 452, 548, 636].forEach((x, i) => {
      const r = 20 + (i % 3) * 5;
      const sway = f.wave(1, i * 0.21) * 3;
      // Frying pan hung by its handle: hook, long flat handle, rim, black inside, one glint.
      ctx.fillStyle = lum(0.36);
      ctx.fillRect(x - 2, 88, 5, 12);
      ctx.fillStyle = lum(0.66);
      ctx.beginPath();
      ctx.moveTo(x - 7, 100);
      ctx.lineTo(x + 7, 100);
      ctx.lineTo(x + sway + 5, 146);
      ctx.lineTo(x + sway - 5, 146);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + sway, 140 + r, r, 0, 7);
      ctx.fill();
      ctx.fillStyle = lum(0.08);
      ctx.beginPath();
      ctx.arc(x + sway, 140 + r, r - 6, 0, 7);
      ctx.fill();
      ctx.strokeStyle = lum(0.5);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + sway, 140 + r, r - 12, 3.4, 4.6);
      ctx.stroke();
    });
  }

  // Back shelf: jars and stacked plates.
  ctx.fillStyle = lum(0.02);
  ctx.fillRect(-80, 340, f.w + 160, 9);
  for (let i = 0; i < 26; i++) {
    const x = -60 + i * 33;
    const kind = Math.floor(scatter(i, 5) * 4);
    ctx.fillStyle = lum(0.03 + (kind % 2) * 0.13 * lit);
    if (kind === 0) for (let k = 0; k < 5; k++) ctx.fillRect(x, 335 - k * 5, 25, 3);
    else if (kind === 3) continue;
    else {
      const h = 18 + scatter(i, 6) * 16;
      ctx.fillRect(x, 340 - h, 19, h);
      ctx.fillRect(x + 4, 335 - h, 11, 6);
      ctx.fillStyle = lum(0.62 * lit);
      ctx.fillRect(x + 3, 340 - h * 0.62, 13, h * 0.36);
    }
  }

  // Counter: a bright steel top, then the panelled front.
  ctx.fillStyle = lum(mix(0.3, 1, lit));
  ctx.fillRect(-80, PASS, f.w + 160, 12);
  ctx.fillStyle = lum(0.03);
  ctx.fillRect(-80, PASS + 12, f.w + 160, 5);
  shadeArea(ctx, { x: -80, y: PASS + 17, w: f.w + 160, h: PANEL - PASS - 17 }, (x, y) => {
    const v = (y - PASS - 17) / (PANEL - PASS - 17);
    const rib = (((x % 30) + 30) % 30) / 30;
    return mix(0.42, 0.08, v) * mix(0.35, 1, lit) * (rib < 0.12 ? 0.25 : mix(1.1, 0.72, rib));
  });

  // Diners at the counter, backs to us, sitting down as the room fills.
  [96, 236, 372, 508, 634].forEach((x, i) => {
    const arrive = soft((f.pos - DOORS - [1, 3, 0, 4, 2][i] * 0.7) / 0.9) * (1 - soft((f.pos - 19.4 - [2, 0, 3, 1, 2][i] * 0.55) / 0.8));
    if (arrive <= 0.01) return;
    const y = PANEL + (1 - arrive) * 110;
    const nod = f.wave(1 + (i % 2), i * 0.23) * 3;
    for (const [grow, tone] of [[4, 0.72], [0, 0]] as const) {
      ctx.fillStyle = lum(tone);
      ctx.beginPath();
      ctx.arc(x + nod, y - 52, 21 + grow, 0, 7);
      ctx.fill();
      if (i % 2) {
        ctx.beginPath();
        ctx.arc(x + nod + 3, y - 78, 10 + grow, 0, 7);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.roundRect(x + nod - 22 - grow, y - 54, 44 + grow * 2, 40, 12);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.roundRect(x - 42 - grow, y - 26 - grow, 84 + grow * 2, 90, 26);
      ctx.fill();
    }
  });

  ctx.restore();
  if (p.showStrip) {
    ctx.fillStyle = lum(0);
    ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
  }
}

/** Filled polygon with a dark outline, so figures stand off the dither. */
function shape(ctx: C2D, f: Frame, fill: string, path: () => void) {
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

const limb = (ctx: C2D, f: Frame, pts: [number, number][], color: string, w = 15) => {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [c, lw] of [[f.c.dark, w + f.px * 3], [color, w]] as const) {
    ctx.strokeStyle = c;
    ctx.lineWidth = lw;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
};

function cook(ctx: C2D, f: Frame, x: number, o: { look: number; hair: boolean; jacket: string; shadow: string }) {
  const { c } = f;
  const y = PASS;
  // Jacket
  shape(ctx, f, o.jacket, () => {
    ctx.moveTo(x - 40, y);
    ctx.lineTo(x - 38, y - 52);
    ctx.quadraticCurveTo(x - 36, y - 74, x - 12, y - 78);
    ctx.lineTo(x + 12, y - 78);
    ctx.quadraticCurveTo(x + 36, y - 74, x + 38, y - 52);
    ctx.lineTo(x + 40, y);
  });
  ctx.fillStyle = o.shadow;
  ctx.fillRect(x + 20, y - 58, 12, 58);
  ctx.fillStyle = c.dark;
  for (let i = 0; i < 3; i++) for (const s of [-8, 6]) ctx.fillRect(x + s, y - 52 + i * 17, f.px * 1.2, f.px * 1.2);
  // Neckerchief
  shape(ctx, f, c.accent, () => {
    ctx.moveTo(x - 17, y - 82);
    ctx.lineTo(x + 17, y - 82);
    ctx.lineTo(x + 5, y - 64);
    ctx.lineTo(x - 5, y - 64);
  });
  // Head
  const hx = x + o.look * 3;
  shape(ctx, f, c.mid, () => ctx.roundRect(hx - 19, y - 122, 38, 42, 17));
  ctx.fillStyle = c.dark;
  if (o.hair) {
    ctx.fillRect(hx - 21, y - 114, 7, 26);
    ctx.fillRect(hx + 14, y - 114, 7, 26);
  }
  const shut = f.cycle(2, o.hair ? 0.3 : 0.7) < 0.05;
  for (const e of [-7, 7]) ctx.fillRect(hx + e + o.look * 4 - 2, y - 103 + (shut ? 3 : 0), 5, shut ? 3 : 7);
  ctx.fillRect(hx + o.look * 4 - 5, y - 90, 10, 3);
  // Toque
  shape(ctx, f, o.jacket, () => {
    ctx.moveTo(hx - 18, y - 116);
    ctx.lineTo(hx - 18, y - 130);
    ctx.bezierCurveTo(hx - 34, y - 134, hx - 30, y - 158, hx - 13, y - 154);
    ctx.bezierCurveTo(hx - 9, y - 168, hx + 11, y - 168, hx + 14, y - 154);
    ctx.bezierCurveTo(hx + 31, y - 157, hx + 33, y - 134, hx + 18, y - 130);
    ctx.lineTo(hx + 18, y - 116);
  });
  ctx.fillStyle = o.shadow;
  ctx.fillRect(hx - 17, y - 122, 34, 5);
  ctx.fillRect(hx - 5, y - 148, f.px, 16);
  ctx.fillRect(hx + 7, y - 148, f.px, 16);
}

function plate(ctx: C2D, f: Frame, x: number, i: number, grow: number) {
  const { c } = f;
  const y = PASS - 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, grow);
  if (i % 2) {
    // The house jelly, wobbling.
    const w = f.wave(4, i * 0.3) * 4 + f.wave(6, i * 0.17) * 1.5;
    shape(ctx, f, c.mid, () => {
      // Two fat tiers, so it reads as a moulded jelly and not a cone.
      ctx.moveTo(-28, -5);
      ctx.lineTo(-29 + w * 0.2, -20);
      ctx.quadraticCurveTo(-28 + w * 0.3, -27, -19 + w * 0.4, -28);
      ctx.lineTo(-19 + w * 0.7, -42);
      ctx.quadraticCurveTo(-17 + w, -50, -8 + w, -50);
      ctx.lineTo(8 + w, -50);
      ctx.quadraticCurveTo(17 + w, -50, 19 + w * 0.7, -42);
      ctx.lineTo(19 + w * 0.4, -28);
      ctx.quadraticCurveTo(28 + w * 0.3, -27, 29 + w * 0.2, -20);
      ctx.lineTo(28, -5);
    });
    ctx.fillStyle = c.light;
    for (const fx of [-19, -3, 13]) ctx.fillRect(fx + w * 0.25, -21, f.px * 1.4, 13);
    ctx.fillRect(-11 + w * 0.8, -43, f.px * 1.4, 12);
    ctx.fillRect(5 + w * 0.8, -43, f.px * 1.4, 12);
    shape(ctx, f, c.accent, () => ctx.arc(w * 1.1, -56, 6, 0, 7));
  } else {
    // A cloche; each lifts once per loop to check the plate.
    const u = f.cycle(1, i * 0.29 + 0.1);
    const lift = Math.sin(Math.PI * clamp(u / 0.16)) * 13;
    if (lift > 1) {
      ctx.fillStyle = c.ink;
      ctx.fillRect(-20, -10, 40, 5);
    }
    ctx.translate(0, -lift);
    shape(ctx, f, c.light, () => ctx.ellipse(0, -5, 29, 33, 0, Math.PI, 0));
    ctx.fillStyle = c.shade;
    ctx.beginPath();
    ctx.moveTo(13, -6);
    ctx.quadraticCurveTo(20, -20, 9, -34);
    ctx.quadraticCurveTo(28, -24, 27, -6);
    ctx.fill();
    ctx.fillStyle = c.ink;
    ctx.fillRect(-18, -22, f.px * 1.3, 13);
    ctx.fillRect(-13, -29, f.px * 1.3, 6);
    shape(ctx, f, c.accent, () => ctx.arc(0, -42, 5, 0, 7));
    ctx.translate(0, lift);
  }
  shape(ctx, f, c.ink, () => ctx.roundRect(-35, -5, 70, 6, 3));
  ctx.restore();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  ctx.save();
  place(ctx, p);
  const lit = lamps(f.pos);
  const on = lit > 0.3;
  const heat = busy(f.pos);
  const open = Math.round(at(f.pos));
  const closed = f.pos > CLOSED - 0.2;

  // Rail
  ctx.fillStyle = on ? c.light : c.shade;
  ctx.fillRect(-80, RAIL, f.w + 160, 6);

  // Tickets, oldest one in the accent colour. The newest drops in as you scrub.
  for (let i = 0; i < HOOKS.length; i++) {
    const t = clamp(at(f.pos) - i);
    if (t <= 0.02) continue;
    const x = HOOKS[i];
    const h = (34 + Math.floor(scatter(i, 20) * 4) * 8) * t;
    const sway = f.wave(1 + (i % 2), scatter(i, 21)) * 2.4;
    shape(ctx, f, i === 0 ? c.accent : i % 3 === 1 ? c.light : c.ink, () => {
      ctx.moveTo(x - 11, RAIL + 4);
      ctx.lineTo(x + 11, RAIL + 4);
      ctx.lineTo(x + 11 + sway, RAIL + 4 + h);
      ctx.lineTo(x - 11 + sway, RAIL + 4 + h);
    });
    ctx.fillStyle = c.dark;
    for (let k = 0; k < 4; k++) if (10 + k * 9 < h - 4) ctx.fillRect(x - 6 + sway * 0.5, RAIL + 13 + k * 9, 6 + Math.floor(scatter(i * 5 + k, 22) * 3) * 3, f.px);
  }

  // Heat lamps
  for (const [i, x] of LAMPS.entries()) {
    ctx.fillStyle = c.dark;
    ctx.fillRect(x - 3, RAIL + 4, 7, 14);
    shape(ctx, f, on ? c.mid : c.shade, () => {
      ctx.moveTo(x - 9, RAIL + 14);
      ctx.lineTo(x + 9, RAIL + 14);
      ctx.quadraticCurveTo(x + 14, RAIL + 32, x + 32, RAIL + 42);
      ctx.lineTo(x - 32, RAIL + 42);
      ctx.quadraticCurveTo(x - 14, RAIL + 32, x - 9, RAIL + 14);
    });
    if (on) {
      ctx.fillStyle = c.ink;
      ctx.fillRect(x - 22, RAIL + 44, 44, 5);
      // Rays, stepping in and out
      const reach = 1 + Math.round((f.wave(2, i * 0.33) + 1) * 1.5);
      for (const a of [-24, 0, 24]) for (let k = 0; k < reach; k++) ctx.fillRect(x + a * (1 + k * 0.22) - 1, RAIL + 56 + k * 10, f.px, f.px * 1.4);
    }
  }

  // Cook one: tossing the pan in service, chopping in prep, mopping after close.
  const jacket = on ? c.ink : c.light;
  const jshade = on ? c.light : c.shade;
  if (closed) {
    const x = 236 + f.wave(1) * 46;
    const reach = f.wave(3) * 20;
    cook(ctx, f, x, { look: Math.sign(f.wave(1, 0.25)), hair: true, jacket, shadow: jshade });
    limb(ctx, f, [[x + 40 + reach * 0.4, PASS - 118], [x + 58 + reach, PASS - 4]], c.light, 5);
    limb(ctx, f, [[x + 30, PASS - 58], [x + 48 + reach * 0.6, PASS - 74]], jacket);
    limb(ctx, f, [[x - 30, PASS - 58], [x - 6, PASS - 32], [x + 50 + reach * 0.8, PASS - 40]], jacket);
  } else {
    const x = 226;
    const cooking = f.pos >= DOORS - 0.5;
    const toss = cooking ? Math.max(0, f.wave(3)) : 0;
    cook(ctx, f, x + f.wave(3) * 1.5, { look: 1, hair: true, jacket, shadow: jshade });
    if (cooking) {
      const px = x + 92, py = PASS - 52 - toss * 12;
      // Flames under and around the pan grow with the ticket count.
      for (let i = 0; i < 3; i++) {
        const h = (18 + heat * 30) * (0.6 + 0.4 * Math.abs(f.wave(3 + (i % 4), scatter(i, 40))));
        const fx = px - 24 + i * 24;
        // Fat teardrops: dark edge, bright body, warm core.
        for (const [half, tall, col] of [[14, 1.2, c.dark], [10, 1, c.ink], [5, 0.5, c.mid]] as const) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(fx - half, PASS - 2);
          ctx.bezierCurveTo(fx - half * 1.3, PASS - h * 0.6 * tall, fx, PASS - h * 0.6 * tall, fx + 2, PASS - 2 - h * tall);
          ctx.bezierCurveTo(fx + half * 0.6, PASS - h * 0.7 * tall, fx + half * 1.3, PASS - h * 0.5 * tall, fx + half, PASS - 2);
          ctx.fill();
        }
      }
      // Food in the air
      for (let i = 0; i < 7; i++) {
        const u = f.cycle(3, 0.02 * i);
        if (u > 0.5) continue;
        const a = Math.sin((u / 0.5) * Math.PI);
        ctx.fillStyle = [c.accent, c.ink, c.light][i % 3];
        ctx.fillRect(px - 22 + i * 7 + (u - 0.25) * 10, py - 9 - a * (22 + scatter(i, 44) * 26), 7, 7);
      }
      shape(ctx, f, c.shade, () => {
        ctx.moveTo(px - 38, py - 6);
        ctx.lineTo(px + 38, py - 6);
        ctx.quadraticCurveTo(px + 30, py + 12, px + 16, py + 12);
        ctx.lineTo(px - 16, py + 12);
        ctx.quadraticCurveTo(px - 30, py + 12, px - 38, py - 6);
      });
      ctx.fillStyle = c.light;
      ctx.fillRect(px - 34, py - 6, 68, f.px);
      limb(ctx, f, [[x + 32, PASS - 56], [x + 38, PASS - 34], [px - 38, py - 2]], jacket);
    } else {
      // Knife work
      const chop = Math.abs(f.wave(6)) * 14;
      shape(ctx, f, c.light, () => ctx.rect(x + 34, PASS - 8, 76, 7));
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = c.accent;
        ctx.fillRect(x + 80 + i * 6, PASS - 14 - (i % 2) * 4, 5, 6);
      }
      shape(ctx, f, c.ink, () => ctx.rect(x + 62, PASS - 24 - chop, 34, 12));
      limb(ctx, f, [[x + 32, PASS - 56], [x + 40, PASS - 34 - chop * 0.4], [x + 60, PASS - 20 - chop]], jacket);
    }
    limb(ctx, f, [[x - 32, PASS - 56], [x - 46, PASS - 28], [x - 26, PASS - 12]], jacket);
  }

  // Cook two: finishing plates. In from the doors until the last ticket.
  const here = soft((f.pos - DOORS + 1.6) / 1.2) * (1 - soft((f.pos - 20.6) / 1.2));
  if (here > 0.02) {
    ctx.save();
    ctx.translate((1 - here) * 330, 0);
    const x = 484;
    const shakeT = f.wave(6) * 5 * (f.cycle(1) < 0.6 ? 1 : 0.2);
    cook(ctx, f, x + f.wave(1) * 3, { look: 1, hair: false, jacket, shadow: jshade });
    limb(ctx, f, [[x - 32, PASS - 56], [x - 50, PASS - 30], [x - 30, PASS - 10]], jacket);
    limb(ctx, f, [[x + 32, PASS - 58], [x + 58, PASS - 70], [x + 74, PASS - 84 + shakeT]], jacket);
    shape(ctx, f, c.mid, () => ctx.arc(x + 78, PASS - 88 + shakeT, 7, 0, 7));
    ctx.fillStyle = c.ink;
    for (let i = 0; i < 7; i++) {
      const u = f.cycle(4, scatter(i, 60));
      ctx.fillRect(x + 70 + scatter(i, 61) * 18, PASS - 78 + u * 34, f.px, f.px);
    }
    ctx.restore();
  }

  // Plates on the pass
  PLATES.forEach((x, i) => {
    const order = [4, 1, 2, 0, 3][i];
    const t = clamp(heat * 6.5 - order);
    if (t > 0.05) plate(ctx, f, x, i, soft(t));
  });
  // Steam off the pass
  if (heat > 0.2)
    for (let i = 0; i < 12; i++) {
      const u = f.cycle(2 + (i % 2), scatter(i, 70));
      if (u > 0.85) continue;
      ctx.fillStyle = u < 0.45 ? c.ink : c.light;
      const s = Math.max(f.px, 6 * Math.sin(Math.PI * Math.min(1, u + 0.2)));
      ctx.fillRect(PLATES[i % PLATES.length] + Math.sin(u * 7 + i) * 8, PASS - 56 - u * 60, s, s);
    }

  // Wet-floor sparkle after close: the bell and one light left on.
  if (closed) {
    shape(ctx, f, c.accent, () => ctx.ellipse(560, PASS - 5, 19, 19, 0, Math.PI, 0));
    ctx.fillStyle = c.ink;
    ctx.fillRect(557, PASS - 30, 6, 6);
    ctx.fillRect(549, PASS - 18, f.px, 7);
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(open), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: a cloche that hops.
  const mx = slotX(STRIP, SLOTS, f.pos);
  const my = STRIP.y + STRIP.h;
  const hop = Math.max(0, f.wave(3)) * 7;
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - 27, my - 6, 54, 6);
  ctx.fillStyle = c.light;
  ctx.beginPath();
  ctx.ellipse(mx, my - 9 - hop, 23, 27, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - 14, my - 24 - hop, f.px * 1.4, 11);
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(mx, my - 40 - hop, 6, 0, 7);
  ctx.fill();
}

const clock = (starts: number, slot: number) => {
  const mins = (starts * 60 + slot * 15) % 1440;
  const h = Math.floor(mins / 60);
  return `${h % 12 || 12}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
const hour = (starts: number, slot: number) => clock(starts, slot).replace(':00', '');

export default function OnThePass(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const open = TICKETS[i];
  const status = i < DOORS ? p.before : i >= CLOSED ? p.after : open >= 11 ? p.rush : p.quiet;
  const time = clock(p.starts, i);
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Quarter-hour of service', valueText: `${time}, ${open} ${p.unit}, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(open), 138) + 24, top: 126, width: 110, fontFamily: family, fontSize: 30, lineHeight: 1.05, fontWeight: 600 }}>{p.unit}</div>}
      {p.showTitle && <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 300, fontFamily: family }}>
        <div style={{ fontSize: p.place.length > 14 ? 28 : 38, lineHeight: 1.1, fontWeight: 700 }}>{p.place}</div>
        <div style={{ fontSize: 25, lineHeight: 1.35 }}>{status}</div>
        {p.showStrip && <div style={{ fontSize: 25, lineHeight: 1.35, opacity: 0.72 }}>{time}</div>}
      </div>}
      {p.showStrip && [0, 8, 16].map((n) => (
        <div key={n} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, n) - 9, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.72 }}>
          {hour(p.starts, n)}
        </div>
      ))}
    </PixelWidget>
  );
}
