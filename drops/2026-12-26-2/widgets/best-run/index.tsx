// Best-run widget: today's best run through the vault, replayed in cross-section.
// Point at a moment and Stub is on the stairs, in the hall or at the chest, and a
// little shorter each time, because the candle is also the clock.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, scatter, shadeArea, slotX, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Best Run Widget',
  description: 'Home-screen card for a phone game: replays today’s best run through a dithered vault. Scrub the 90 seconds to follow the candle from the stairs to the chest while it burns down and the coins add up.',
  tags: ['game', 'best run', 'score', 'candle', 'dungeon', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#0D0D0F',
  shade: '#4A3823',
  mid: '#A87A38',
  light: '#E8C983',
  ink: '#F3EDE2',
  accent: '#F0A33C',
  backdrop: '#C9B48A',
}).extend({
  title: text('Title').default('Best run today'),
  onStairs: text('Status: stairs').default('Down the stairs'),
  inHall: text('Status: hall').default('Past the saw'),
  atChest: text('Status: chest').default('In the vault'),
  score: num(100, 999, 1, 'Coins banked').default(486),
  now: num(0, 23, 1, 'Moment shown').default(20),
  type: font('Font').default('familjen'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'first-steps': { now: 3, score: 212, title: 'Live: vault 07' },
  'ghost-light': { now: 13, score: 731, title: 'Ghost to beat', inHall: 'Mira is ahead by 4 s', dark: '#021B26', shade: '#0B4A5C', mid: '#1F9E93', light: '#A6F2DC', ink: '#E6FFFA', accent: '#FF7A59', backdrop: '#8FC9C4' },
  'cherry-vault': { now: 23, score: 958, title: 'New record', atChest: 'Out with one second left', dark: '#1F060B', shade: '#6E1424', mid: '#D63A3F', light: '#F9C9A8', ink: '#FFE8E0', accent: '#F7B32B', backdrop: '#E9B9A0', type: 'bricolage' },
  'moss-ruins': { now: 11, score: 340, title: 'Moss Ruins', inHall: 'Mind the saw', dark: '#0E1A14', shade: '#2D5238', mid: '#7DA34C', light: '#E4EDAE', ink: '#EAF2DC', accent: '#FF9F43', backdrop: '#C5D3A2', type: 'bricolage' },
  'just-the-vault': { showNumber: false, showStrip: false, now: 21 },
};

type C2D = CanvasRenderingContext2D;
const SLOTS = 24;
const PANEL = 548; // the strip's panel starts here
const FLOOR = 500;
const STRIP = { x: 48, y: 606, w: 624, h: 68 };
/** Coins picked up in each slot of the run: a trickle, a rush in the hall, then the chest. */
const LOOT = [0.06, 0.1, 0.14, 0.1, 0.2, 0.16, 0.3, 0.42, 0.24, 0.5, 0.36, 0.14, 0.12, 0.3, 0.44, 0.34, 0.2, 0.26, 0.4, 0.84, 1, 0.92, 0.7, 0.4];
const TOTAL = LOOT.reduce((a, b) => a + b, 0);
const STAIRS = 5; // slots at which the hall and the vault begin
const VAULT = 18;

/** With the strip off, the vault moves closer and stands on the bottom of the card. */
const CLOSE = 1.42;
function frameScene(ctx: C2D, p: Params) {
  if (p.showStrip) return;
  ctx.translate(-widget.width * (CLOSE - 1) * 0.62, widget.height - PANEL * CLOSE);
  ctx.scale(CLOSE, CLOSE);
}
const banked = (p: Params, i: number) => Math.round((p.score * LOOT.slice(0, i + 1).reduce((a, b) => a + b, 0)) / TOTAL);

// World x: stairs 0..620, hall 620..1700, vault 1700..2420.
const WORLD: [number, number][] = [[0, 150], [STAIRS, 640], [VAULT, 1830], [20, 1985], [23, 2055]];
function heroX(pos: number) {
  for (let i = 1; i < WORLD.length; i++) if (pos <= WORLD[i][0]) return mix(WORLD[i - 1][1], WORLD[i][1], (pos - WORLD[i - 1][0]) / (WORLD[i][0] - WORLD[i - 1][0]));
  return WORLD[WORLD.length - 1][1];
}
/** Ground under the hero: nine steps down, then flat. */
const STEP = { x: 60, w: 78, h: 17, n: 6 };
const groundY = (x: number) => FLOOR - clamp(STEP.n - Math.floor((x - STEP.x) / STEP.w), 0, STEP.n) * STEP.h;
const camX = (pos: number) => clamp(heroX(pos) - 330, 0, 1700);
/** 1 for a fresh candle, about 0.3 at the end of the run. */
const waxLeft = (pos: number) => mix(1, 0.3, pos / (SLOTS - 1));

const SAW = { x: 1290, r: 58 };
const CHEST = 2190;

function hero(f: Frame) {
  const x = heroX(f.pos);
  const wax = waxLeft(f.pos);
  // In the vault he stands still; on the way he hops on the spot of the selected slot.
  const walk = f.pos < VAULT + 1 ? 1 : 0.35;
  const hop = Math.abs(f.wave(6)) * 13 * walk;
  const body = 44 + wax * 62;
  return { x, y: groundY(x) - hop, wax, body, flameY: groundY(x) - hop - body - 28 };
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const dy = 200; // paint past the top edge; whatever is outside the card is skipped
  frameScene(ctx, p);
  const cam = camX(f.pos);
  const h = hero(f);
  const reach = mix(210, 330, h.wax) * (1 + f.wave(8) * 0.02 + f.wave(5, 0.2) * 0.02);
  const lx = h.x - cam;
  const ly = h.flameY;
  const chestOpen = clamp((f.pos - VAULT) / 1.6);

  // Brick wall lit by the candle. The chest adds its own glow once open.
  const at = (x: number, y: number) => {
    const d = Math.hypot(x - lx, (y - ly) * 1.08) / reach;
    const g = Math.hypot(x - (CHEST - cam), (y - (FLOOR - 120)) * 1.2) / 200;
    return Math.max(clamp(1 - d) ** 1.25 * 0.92, clamp(1 - g) ** 1.3 * 0.75 * chestOpen);
  };
  shadeArea(ctx, { x: 0, y: -dy, w: f.w, h: FLOOR + dy }, (x, y) => {
    const wx = x + cam;
    const row = Math.floor((y + 900) / 34);
    const bx = wx + (row % 2) * 43;
    const col = Math.floor(bx / 86);
    const joint = (y + 900) % 34 < 4 || bx % 86 < 4;
    const v = at(x, y);
    return clamp(v * (joint ? 0.42 : 0.82 + scatter(row * 57 + col, 3) * 0.3) + (joint ? 0 : 0.035));
  });

  ctx.save();
  ctx.translate(-cam, 0);
  // Hall arches: darker recesses with a lit rim.
  for (let i = 0; i < 4; i++) {
    const ax = 860 + i * 262;
    const v = at(ax - cam, FLOOR - 150);
    ctx.fillStyle = lum(0.34 * v + 0.12);
    ctx.beginPath();
    ctx.arc(ax, FLOOR - 170, 92, Math.PI, 0);
    ctx.lineTo(ax + 92, FLOOR);
    ctx.lineTo(ax - 92, FLOOR);
    ctx.fill();
    ctx.fillStyle = lum(0.02);
    ctx.beginPath();
    ctx.arc(ax, FLOOR - 168, 74, Math.PI, 0);
    ctx.lineTo(ax + 74, FLOOR);
    ctx.lineTo(ax - 74, FLOOR);
    ctx.fill();
  }
  // Vault doorway: thick jambs and a raised portcullis.
  for (const px of [1700, 2400]) {
    const v = at(px - cam, FLOOR - 160);
    ctx.fillStyle = lum(0.1 + v * 0.75);
    ctx.fillRect(px - 26, -dy, 52, FLOOR + dy);
    ctx.fillStyle = lum(0.02);
    for (let y = -200; y < FLOOR; y += 46) ctx.fillRect(px - 26, y, 52, 4);
  }
  // Steps and floor, each with a lit lip.
  for (let i = -3; i < STEP.n; i++) {
    const x = STEP.x + i * STEP.w;
    const y = FLOOR - (STEP.n - i) * STEP.h;
    ctx.fillStyle = lum(0.03);
    ctx.fillRect(x, y, STEP.w + 1, FLOOR - y + 10);
    ctx.fillStyle = lum(0.2 + at(x - cam + 30, y) * 0.8);
    ctx.fillRect(x, y, STEP.w, 7);
  }
  ctx.restore();
  shadeArea(ctx, { x: 0, y: FLOOR, w: f.w, h: PANEL - FLOOR }, (x, y) => {
    const wx = x + cam;
    if (y < FLOOR + 7) return 0.16 + at(x, FLOOR) * 0.84;
    const slab = (wx + (y > FLOOR + 27 ? 60 : 0)) % 120 < 4 || Math.abs(y - FLOOR - 27) < 2;
    return slab ? 0 : at(x, y) * 0.5;
  });
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h);
}

/** Path helper: fill a polygon with a dark outline so it stands off the dither. */
function shape(ctx: C2D, f: Frame, fill: string, pts: [number, number][], line = 3) {
  ctx.beginPath();
  pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * line;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

function coin(ctx: C2D, f: Frame, x: number, y: number, r: number, spin: number) {
  const w = Math.max(f.px, r * Math.abs(Math.cos(spin * Math.PI)));
  ctx.fillStyle = f.c.dark;
  ctx.beginPath();
  ctx.ellipse(x, y, w + f.px, r + f.px, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = f.c.accent;
  ctx.beginPath();
  ctx.ellipse(x, y, w, r, 0, 0, 7);
  ctx.fill();
  if (w > r * 0.5) {
    ctx.fillStyle = f.c.light;
    ctx.fillRect(x - w * 0.45, y - r * 0.5, f.px, r);
  }
}

function flame(ctx: C2D, f: Frame, x: number, y: number, s: number, phase = 0) {
  const lick = f.wave(6, phase) * 5 * s;
  for (const [k, col] of [[1.22, f.c.dark], [1, f.c.accent], [0.68, f.c.light], [0.38, f.c.ink]] as const) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + lick * k, y - 60 * s * k - (k > 1 ? 0 : 2));
    ctx.bezierCurveTo(x + 8 * s * k, y - 42 * s * k, x + 22 * s * k, y - 32 * s * k, x + 19 * s * k, y - 14 * s * k);
    ctx.bezierCurveTo(x + 17 * s * k, y + 2 * s * k, x - 17 * s * k, y + 2 * s * k, x - 19 * s * k, y - 14 * s * k);
    ctx.bezierCurveTo(x - 21 * s * k, y - 30 * s * k, x - 5 * s * k, y - 38 * s * k, x + lick * k, y - 60 * s * k - (k > 1 ? 0 : 2));
    ctx.fill();
  }
}

/** Stub: saucer, a body that gets shorter, a slumped top and a flame. */
function stub(ctx: C2D, f: Frame, x: number, y: number, body: number, sack: number) {
  const { c } = f;
  const W = 34;
  const top = y - 10 - body;
  // Loot sack grows as the run goes on.
  if (sack > 0.05) {
    const r = 13 + sack * 19;
    const sx = x - W - r * 0.72;
    const sy = y - r;
    // Gathered neck, round belly, tie.
    shape(ctx, f, c.mid, [[sx - r * 0.3, sy - r * 0.8], [sx - r * 0.55, sy - r * 1.55], [sx, sy - r * 1.35], [sx + r * 0.55, sy - r * 1.55], [sx + r * 0.3, sy - r * 0.8]]);
    for (const [k, col] of [[1, c.dark], [0, c.mid]] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 1.08 + k * f.px * 1.5, r + k * f.px * 1.5, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = c.light;
    ctx.fillRect(sx - r * 0.42, sy - r * 1.06, r * 0.84, f.px * 1.6);
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(sx - r * 0.15, sy + r * 0.05, r * 0.36, 0, 7);
    ctx.fill();
  }
  shape(ctx, f, c.accent, [[x - 52, y - 12], [x + 52, y - 12], [x + 42, y], [x - 42, y]]);
  shape(ctx, f, c.ink, [[x - W, y - 12], [x - W, top + 8], [x - W + 8, top], [x + W - 8, top], [x + W, top + 8], [x + W, y - 12]]);
  ctx.fillStyle = c.light;
  ctx.fillRect(x + W - 12, top + 10, 12, body - 14);
  // Wet top and drips.
  ctx.fillStyle = c.light;
  const drip = Math.min(1, body / 90);
  ctx.fillRect(x - W + 3, top + 2, W * 2 - 6, 8);
  ctx.fillRect(x - W + 6, top + 8, 8, 24 * drip);
  ctx.fillRect(x - 6, top + 8, 7, 9 * drip);
  // Eyes; a blink once per loop.
  const ey = Math.min(y - 30, top + body * 0.52);
  const shut = f.cycle(1, 0.3) > 0.95;
  ctx.fillStyle = c.dark;
  for (const ex of [-9, 13]) ctx.fillRect(x + ex - 4, ey - (shut ? 0 : 7), 9, shut ? f.px : 14);
  ctx.fillRect(x - 2, ey + 12, 10, f.px);
  ctx.fillRect(x - f.px / 2, top - 9, f.px * 1.4, 11);
  flame(ctx, f, x, top - 6, 0.92 + 0.05 * f.wave(8));
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const cam = camX(f.pos);
  const h = hero(f);
  ctx.save();
  frameScene(ctx, p);
  ctx.translate(-cam, 0);

  // Coins waiting in the hall: gone once Stub has passed.
  for (let i = 0; i < 13; i++) {
    const cx = 700 + i * 82;
    if (Math.abs(cx - SAW.x) < 90) continue;
    if (cx < h.x + 26) continue;
    coin(ctx, f, cx, FLOOR - 40 - Math.sin((i % 4) * 1.05) * 46 + f.wave(2, i * 0.13) * 4, 13, f.cycle(2, i * 0.11) * 2);
  }

  // Saw trap, half sunk in the floor.
  ctx.save();
  ctx.beginPath();
  ctx.rect(SAW.x - 90, FLOOR - 120, 180, 122);
  ctx.clip();
  const teeth: [number, number][] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + f.u * Math.PI * 2 * 3;
    const r = SAW.r * (i % 2 ? 0.8 : 1);
    teeth.push([SAW.x + Math.cos(a) * r, FLOOR + 8 + Math.sin(a) * r]);
  }
  shape(ctx, f, c.light, teeth);
  ctx.fillStyle = c.shade;
  ctx.beginPath();
  ctx.arc(SAW.x, FLOOR + 8, 26, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = c.accent;
  for (let i = 0; i < 6; i++) {
    const u = f.cycle(6, scatter(i, 21));
    ctx.fillRect(SAW.x + 40 + u * (30 + scatter(i, 22) * 50), FLOOR - 8 - Math.sin(u * 3) * (20 + scatter(i, 23) * 34), f.px, f.px);
  }

  // Chest: shut until the vault, then open with coins leaping out.
  const open = clamp((f.pos - VAULT) / 1.6);
  const lid = 34 + open * 50;
  if (open > 0.05) {
    shape(ctx, f, c.shade, [[CHEST - 86, FLOOR - 78], [CHEST - 86, FLOOR - 78 - lid], [CHEST - 58, FLOOR - 98 - lid], [CHEST + 58, FLOOR - 98 - lid], [CHEST + 86, FLOOR - 78 - lid], [CHEST + 86, FLOOR - 78]]);
    ctx.fillStyle = c.dark;
    ctx.fillRect(CHEST - 70, FLOOR - 84 - lid * 0.86, 140, lid * 0.86);
    ctx.fillStyle = c.accent;
    for (const s of [-86, 74]) ctx.fillRect(CHEST + s, FLOOR - 82 - lid, 12, lid);
    for (let i = 0; i < 9; i++) coin(ctx, f, CHEST - 56 + i * 14, FLOOR - 84 - Math.sin((i / 8) * Math.PI) * 20 * open, 14, 0);
  } else {
    shape(ctx, f, c.shade, [[CHEST - 86, FLOOR - 78], [CHEST - 82, FLOOR - 108], [CHEST - 56, FLOOR - 122], [CHEST + 56, FLOOR - 122], [CHEST + 82, FLOOR - 108], [CHEST + 86, FLOOR - 78]]);
  }
  shape(ctx, f, c.shade, [[CHEST - 86, FLOOR - 78], [CHEST + 86, FLOOR - 78], [CHEST + 80, FLOOR], [CHEST - 80, FLOOR]]);
  ctx.fillStyle = c.accent;
  ctx.fillRect(CHEST - 88, FLOOR - 82, 176, 10);
  for (const s of [-62, 48]) ctx.fillRect(CHEST + s, FLOOR - 74, 14, 74);
  ctx.fillRect(CHEST - 15, FLOOR - 76, 30, 34);
  ctx.fillStyle = c.dark;
  ctx.fillRect(CHEST - 3, FLOOR - 64, 7, 14);
  if (open > 0.6)
    for (let i = 0; i < 9; i++) {
      const u = f.cycle(2 + (i % 2), scatter(i, 31));
      const dir = (scatter(i, 32) - 0.5) * 210;
      coin(ctx, f, CHEST + dir * u, FLOOR - 100 - Math.sin(u * Math.PI) * (80 + scatter(i, 33) * 70) + u * 84, 11, u * 3 + i);
    }

  // Embers off the flame.
  for (let i = 0; i < 8; i++) {
    const u = f.cycle(2 + (i % 2), scatter(i, 41));
    if (u > 0.9) continue;
    ctx.fillStyle = u < 0.5 ? c.light : c.mid;
    ctx.fillRect(h.x + (scatter(i, 42) - 0.5) * 40 + Math.sin(u * 6 + i) * 9, h.flameY - 34 - u * 90, f.px, f.px);
  }
  stub(ctx, f, h.x, h.y, h.body, clamp(f.pos / 21));
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(banked(p, Math.round(f.pos))), 52, 50, 132, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: LOOT, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: a candle as tall as the wax that is left.
  const mx = slotX(STRIP, SLOTS, f.pos);
  const my = STRIP.y + STRIP.h;
  const tall = mix(16, 44, (waxLeft(f.pos) - 0.3) / 0.7);
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - 9, my - tall, 18, tall);
  ctx.fillStyle = c.light;
  ctx.fillRect(mx - 9, my - tall, 6, Math.min(tall, 14));
  flame(ctx, f, mx, my - tall - 3, 0.5, 0.2);
}

export default function BestRun(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const status = i < STAIRS ? p.onStairs : i < VAULT ? p.inHall : p.atChest;
  const left = Math.round(90 - (i / (SLOTS - 1)) * 89);
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Moment of the run', valueText: `${left} seconds of light left, ${banked(p, i)} coins, ${status}` }}
    >
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 300, fontFamily: family }}>
          <div style={{ fontSize: p.title.length > 15 ? 28 : 34, lineHeight: 1.1, fontWeight: 700 }}>{p.title}</div>
          <div style={{ fontSize: 25, lineHeight: 1.35 }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        ([['90 s', 0], ['60', 8], ['30', 15], ['Out', 23]] as const).map(([label, n]) => (
          <div key={label} style={{ position: 'absolute', left: slotX(STRIP, SLOTS, n) - 60, width: 120, textAlign: 'center', top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.75 }}>
            {label}
          </div>
        ))}
    </PixelWidget>
  );
}
