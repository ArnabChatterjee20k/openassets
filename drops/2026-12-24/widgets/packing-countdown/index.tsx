// Packing countdown widget: the bedroom before a trip, one bar per day. Point at a
// day and the case on the bed fills, shuts and gets its tag while the moon wanes.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Packing Countdown Widget',
  description: 'Home-screen countdown to a trip: a suitcase fills up on the bed, day by day. Point at a day to pack the shirts, shoes and camera, and take the sun hat back from the cat.',
  tags: ['travel', 'countdown', 'packing', 'suitcase', 'trip planner', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#0F2523',
  shade: '#2C7873',
  mid: '#8FB9A0',
  light: '#F6DCA2',
  ink: '#FBF1DC',
  accent: '#F07A45',
  backdrop: '#E9B44C',
}).extend({
  trip: text('Trip').default('Palm Springs'),
  packing: text('Status: packing').default('Time to pack'),
  nearly: text('Status: nearly').default('Hat, then lid'),
  ready: text('Status: ready').default('Wheels up today'),
  unit: text('Unit').default('days'),
  now: num(0, 20, 1, 'Day now').default(12),
  type: font('Font').default('syne'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'just-booked': {
    now: 0, trip: 'Marfa, Texas', packing: 'Booked. Case is out',
    dark: '#2B1326', shade: '#8A2F5B', mid: '#E5735C', light: '#FFC98B', ink: '#FFEBD8', accent: '#FFB13D', backdrop: '#F2B8A0',
  },
  'wheels-up': { now: 20, dark: '#3A1710', shade: '#A5432A', mid: '#E08A5B', light: '#FBE3C0', ink: '#FFF4E4', accent: '#1F8A80', backdrop: '#CFE0D2' },
  'riso-lisbon': {
    now: 16, trip: 'Lisbon', packing: 'Still packing', type: 'bricolage',
    dark: '#14205C', shade: '#0078BF', mid: '#FF7CC4', light: '#FFE9A8', ink: '#FFF9EA', accent: '#FF3D7F', backdrop: '#FFD91A',
  },
  'just-the-room': { showNumber: false, showStrip: false, now: 14, packing: 'Case is nearly full' },
};

const DAYS = 21;
const PANEL = 536;
const BED = 440; // top of the mattress
const RIM = 392; // rim of the open case
const CASE = { x: 158, w: 246, h: 66 };
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
const WIN = { x: 474, y: 154, w: 184, h: 176 };
const LAMP = { x: 70, y: 300 };
const VALUES = Array.from({ length: DAYS }, (_, i) => 0.1 + 0.9 * (Math.floor((i / (DAYS - 1)) * 10) / 10) ** 1.15);
type C2D = CanvasRenderingContext2D;
type Pt = [number, number];

/** With the strip off, the room drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** 0 waiting in the room, 1 in the case. Whole on every slot. */
const packed = (pos: number, slot: number) => clamp(pos - slot + 1);
const closing = (pos: number) => clamp((pos - 18) / 2);

function disc(ctx: C2D, x: number, y: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const dy = drop(p);
  ctx.translate(0, dy);
  // Wall: lamplight on the left, night everywhere else.
  const lit = 1 + f.wave(3) * 0.03 + f.wave(7) * 0.02;
  shadeArea(ctx, { x: 0, y: -dy, w: f.w, h: PANEL + dy }, (x, y) => {
    const d = Math.hypot(x - LAMP.x, (y - LAMP.y - 20) * 1.05);
    const paper = Math.floor(x / 36) % 2 ? 0.03 : 0;
    return 0.05 + paper + 0.72 * lit * Math.exp(-((d / 165) ** 2)) + 0.16 * clamp((y - 190) / 260);
  });

  // Window: the moon wanes as the trip gets close.
  const { x, y, w, h } = WIN;
  ctx.fillStyle = lum(0.46);
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = lum(0.12);
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 15; i++) {
    if (f.cycle(1 + (i % 2), scatter(i, 5)) < 0.22) continue;
    ctx.fillStyle = lum(i % 3 ? 0.67 : 1);
    ctx.fillRect(x + 8 + scatter(i, 3) * (w - 16), y + 8 + scatter(i, 4) * (h * 0.6), f.px, f.px);
  }
  const wane = f.pos / (DAYS - 1);
  disc(ctx, x + 124, y + 60, 34, lum(1));
  disc(ctx, x + 136, y + 50, 7, lum(0.72));
  disc(ctx, x + 114, y + 74, 5, lum(0.72));
  if (wane > 0.02) disc(ctx, x + 124 + mix(74, 17, wane), y + 60 - mix(12, 6, wane), 36, lum(0.12));
  // Rooftops and a palm outside.
  shadeArea(ctx, { x, y: y + h - 44, w, h: 44 }, (_, yy) => 0.12 + 0.3 * ((yy - (y + h - 44)) / 44));
  ctx.fillStyle = lum(0);
  ctx.fillRect(x, y + h - 24, w, 24);
  ctx.fillRect(x + 96, y + h - 42, 58, 42);
  const sway = f.wave(1) * 4;
  ctx.strokeStyle = lum(0);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 54, y + h);
  ctx.quadraticCurveTo(x + 50, y + h - 50, x + 58 + sway, y + h - 92);
  ctx.stroke();
  ctx.lineWidth = 7;
  for (const [a, b] of [[-44, 22], [-38, -10], [-14, -28], [22, -26], [42, -6], [42, 26]]) {
    ctx.beginPath();
    ctx.moveTo(x + 58 + sway, y + h - 92);
    ctx.quadraticCurveTo(x + 58 + sway + a * 0.6, y + h - 96 + b - 14, x + 58 + sway * 1.6 + a, y + h - 88 + b);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = lum(0.46);
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x - 18, y + h + 8, w + 36, 10);
  // Curtains breathe.
  for (const side of [0, 1]) {
    for (let i = 0; i < 4; i++) {
      const hem = f.wave(1, i * 0.12) * 4;
      const cx = side ? x + w + 16 - i * 11 : x - 16 + i * 11;
      ctx.fillStyle = lum(i % 2 ? 0.34 : 0.62);
      ctx.beginPath();
      ctx.moveTo(cx - 6, y - 18);
      ctx.lineTo(cx + 6, y - 18);
      ctx.lineTo(cx + 6 + hem, y + h + 30);
      ctx.lineTo(cx - 6 + hem, y + h + 30);
      ctx.fill();
    }
  }
  ctx.fillStyle = lum(0.8);
  ctx.fillRect(x - 32, y - 24, w + 64, 7);

  // Nightstand with a drawer.
  ctx.fillStyle = lum(0.05);
  ctx.fillRect(6, 410, 136, PANEL - 410);
  ctx.fillStyle = lum(0.7);
  ctx.fillRect(0, 404, 148, 9);
  ctx.fillStyle = lum(0.3);
  ctx.fillRect(18, 426, 112, 44);
  ctx.fillRect(18, 480, 112, 44);
  // Bed: headboard, pillow, spread with a stitched diamond pattern.
  ctx.fillStyle = lum(0.04);
  ctx.beginPath();
  ctx.roundRect(690, 330, 60, 220, 14);
  ctx.fill();
  shadeArea(ctx, { x: 150, y: BED, w: f.w - 150, h: PANEL - BED }, (px, py) => {
    if (py < BED + 7) return 0.95;
    const fold = softNoise(px / 46, py / 160, 7) - 0.5;
    const u = Math.abs((((px + py) % 48) + 48) % 48 - 24) < 2.6 || Math.abs((((px - py) % 48) + 48) % 48 - 24) < 2.6;
    return 0.56 + fold * 0.36 - (py - BED) / 330 - (u ? 0.24 : 0);
  });
  ctx.fillStyle = lum(0.05);
  ctx.fillRect(150, BED + 6, f.w, 3);
  shadeArea(ctx, { x: CASE.x - 10, y: BED + 14, w: CASE.w + 26, h: 22 }, () => 0.12);
  ctx.fillStyle = lum(0.98);
  ctx.beginPath();
  ctx.roundRect(566, 404, 134, 38, 16);
  ctx.fill();
  ctx.fillStyle = lum(0.62);
  ctx.fillRect(580, 430, 110, 6);
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const shape = (fill: string, pts: Pt[], line = 2) => {
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.closePath();
    ctx.lineJoin = 'round';
    if (line) {
      ctx.strokeStyle = c.dark;
      ctx.lineWidth = f.px * line;
      ctx.stroke();
    }
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const box = (fill: string, x: number, y: number, w: number, h: number, line = 2) => shape(fill, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], line);
  /** Moves a thing from the room into the case along an arc. */
  const carry = (slot: number, from: Pt, to: Pt, draw: () => void) => {
    const t = packed(f.pos, slot);
    ctx.save();
    ctx.translate(mix(from[0], to[0], t), mix(from[1], to[1], t) - Math.sin(Math.PI * t) * 90);
    draw();
    ctx.restore();
  };

  ctx.save();
  ctx.translate(0, drop(p));

  // Starburst clock: fills the wall when the figures are off.
  if (!p.showStrip) {
    ctx.save();
    ctx.translate(322, 84);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const r = i % 3 === 0 ? 88 : 62;
      ctx.strokeStyle = i % 3 === 0 ? c.light : c.mid;
      ctx.lineWidth = f.px * 1.3;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 38, -Math.cos(a) * 38);
      ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
      ctx.stroke();
      disc(ctx, Math.sin(a) * r, -Math.cos(a) * r, i % 3 === 0 ? 6 : 4, c.accent);
    }
    disc(ctx, 0, 0, 36, c.light);
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = f.px * 1.4;
    for (const [a, r] of [[-0.9, 17], [0.7, 26]]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
      ctx.stroke();
    }
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = f.px;
    const tick = (Math.floor(f.u * 12) / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(tick) * 28, -Math.cos(tick) * 28);
    ctx.stroke();
    ctx.restore();
  }

  // A late flight blinks past the window, clear of the glazing bar.
  const fly = f.cycle(1);
  const jx = WIN.x + WIN.w - 30 - fly * (WIN.w - 60);
  if (Math.abs(jx - WIN.x - WIN.w / 2) > 8) {
    ctx.fillStyle = Math.floor(f.u * 12) % 2 ? c.accent : c.ink;
    ctx.fillRect(jx, WIN.y + 112 - fly * 16, f.px * 1.5, f.px * 1.5);
  }

  // Lamp and a moth that can't leave it alone.
  shape(c.shade, [[LAMP.x - 7, 346], [LAMP.x + 7, 346], [LAMP.x + 22, 378], [LAMP.x + 14, 402], [LAMP.x - 14, 402], [LAMP.x - 22, 378]]);
  ctx.fillStyle = c.mid;
  ctx.fillRect(LAMP.x - 14, 372, 6, 14);
  shape(c.light, [[LAMP.x - 26, 280], [LAMP.x + 26, 280], [LAMP.x + 50, 344], [LAMP.x - 50, 344]]);
  ctx.fillStyle = c.accent;
  ctx.fillRect(LAMP.x - 48, 334, 96, 6);
  const mx = LAMP.x + 26 + Math.cos(f.u * Math.PI * 4) * 40;
  const my = 256 + Math.sin(f.u * Math.PI * 6) * 14;
  const flap = Math.floor(f.u * 48) % 2 ? 9 : 5;
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - flap, my - 3, flap * 2, f.px);
  ctx.fillRect(mx - 2, my - 3, f.px, 8);

  // The cat, minding the hat until it is packed.
  const hatGone = packed(f.pos, 17) > 0.5;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [col, lw] of [[c.dark, 18], [c.mid, 10]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(668, 402);
    ctx.quadraticCurveTo(700, 396, 694 + f.wave(2) * 6, 366 + f.wave(2, 0.25) * 4);
    ctx.stroke();
  }
  const breath = f.wave(2) * 2;
  shape(c.mid, [[588, 410], [592, 384], [612, 366 - breath], [646, 364 - breath], [670, 380], [676, 410]]);
  ctx.fillStyle = c.shade;
  for (const sx of [634, 648, 662]) ctx.fillRect(sx, 372 - breath, 5, 14);
  shape(c.mid, [[580, 344], [588, 356], [606, 356], [614, 344], [618, 372], [610, 388], [584, 388], [576, 372]]);
  const shut = f.cycle(1, 0.3) < 0.05 || (!hatGone && f.pos < 12);
  ctx.fillStyle = c.dark;
  for (const ex of [585, 602]) ctx.fillRect(ex, shut ? 372 : 367, 7, shut ? f.px : 10);
  ctx.fillStyle = c.accent;
  ctx.fillRect(594, 379, 6, 4);
  ctx.restore();

  // ── The case ──
  const shutting = closing(f.pos);
  const { x: X, w: W, h: H } = CASE;
  if (shutting < 0.25) {
    // Open lid: lining with a breeze-block print and an elastic pocket.
    const lh = 128 * (1 - shutting * 0.6);
    box(c.accent, X + 2, RIM - lh, W - 4, lh + 6);
    ctx.fillStyle = c.shade;
    ctx.fillRect(X + 14, RIM - lh + 12, W - 28, lh);
    ctx.fillStyle = c.dark;
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 9; i++) ctx.fillRect(X + 24 + i * 23 + (r % 2) * 11, RIM - lh + 22 + r * 17, 7, 7);
    ctx.fillStyle = c.mid;
    ctx.fillRect(X + 14, RIM - 54, W - 28, 6);
  }
  const shirt = (fill: string, trim: string) => () => {
    box(fill, 0, -15, 74, 15);
    ctx.fillStyle = trim;
    ctx.fillRect(28, -15, 18, 5);
    ctx.fillRect(0, -6, 74, f.px);
  };
  // Everything but the hat disappears under the lid; the hat travels on top.
  if (shutting < 0.25) {
  carry(2, [416, BED],[X + 14, RIM + 6], shirt(c.light, c.accent));
  carry(5, [416, BED - 16], [X + 14, RIM - 10], shirt(c.mid, c.dark));
  carry(8, [416, BED - 32], [X + 14, RIM - 26], shirt(c.ink, c.shade));
  carry(11, [500, BED], [X + 98, RIM + 2], () => {
    for (const s of [0, 1]) {
      shape(s ? c.light : c.mid, [[s * 14, -34 + s * 4], [18 + s * 14, -34 + s * 4], [24 + s * 14, -18], [46 + s * 8, -14], [48 + s * 8, 0], [s * 14, 0]]);
      ctx.fillStyle = c.ink;
      ctx.fillRect(s * 14, -5, 48 - s * 6, 5);
      ctx.fillStyle = c.accent;
      ctx.fillRect(4 + s * 14, -26, 14, 5);
    }
  });
  carry(14, [95, 404], [X + 168, RIM + 4], () => {
    box(c.light, 0, -36, 56, 36);
    box(c.light, 14, -46, 22, 12);
    ctx.fillStyle = c.shade;
    ctx.fillRect(0, -26, 56, 20);
    disc(ctx, 28, -16, 14, c.dark);
    disc(ctx, 28, -16, 8, c.mid);
    ctx.fillStyle = c.accent;
    ctx.fillRect(44, -34, 7, 6);
  });
  }
  const hat = () => carry(17, [597, 350], [X + 128, RIM - 34 - (shutting < 0.25 ? 0 : (1 - shutting) * 56)], () => {
    shape(c.light, [[-24, -4], [-20, -26], [-8, -32], [10, -31], [21, -25], [24, -4]]);
    shape(c.light, [[-46, -4], [-24, -8], [24, -8], [46, -3], [36, 4], [-36, 4]]);
    ctx.fillStyle = c.accent;
    ctx.fillRect(-23, -13, 46, 7);
  });
  if (shutting < 0.25) hat();

  // Tray, latches, handle, starburst sticker.
  box(c.accent, X, RIM, W, H);
  ctx.fillStyle = c.light;
  ctx.fillRect(X, RIM, W, 6);
  if (shutting >= 0.25) {
    // The lid comes down, sits on a sleeve, then shuts.
    const gap = (1 - shutting) * 34;
    ctx.save();
    ctx.translate(X, RIM);
    if (gap > 4) shape(c.ink, [[W - 70, -6], [W - 40, -6], [W - 30, 22], [W - 54, 26]]);
    ctx.rotate((-(1 - shutting) * 12 * Math.PI) / 180);
    box(c.accent, 0, -34, W, 36);
    ctx.fillStyle = c.light;
    ctx.fillRect(0, -4, W, 6);
    ctx.restore();
    hat();
  }
  ctx.fillStyle = c.dark;
  for (const cx of [X, X + W - 18]) ctx.fillRect(cx, RIM + H - 18, 18, 18);
  for (const lx of [X + 40, X + W - 62]) {
    box(c.light, lx, RIM - (shutting > 0.9 ? 10 : 0), 22, 20, 1);
    ctx.fillStyle = c.dark;
    ctx.fillRect(lx + 8, RIM + 10 - (shutting > 0.9 ? 10 : 0), 6, 5);
  }
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = f.px * 2.6;
  ctx.strokeRect(X + W / 2 - 26, RIM + 20, 52, 15);
  const [sx, sy] = [X + W - 50, RIM + 44];
  ctx.fillStyle = c.ink;
  ctx.fillRect(sx - 2, sy - 16, 5, 32);
  ctx.fillRect(sx - 16, sy - 2, 32, 5);
  ctx.fillRect(sx - 8, sy - 8, 5, 5);
  ctx.fillRect(sx + 5, sy - 8, 5, 5);
  ctx.fillRect(sx - 8, sy + 5, 5, 5);
  ctx.fillRect(sx + 5, sy + 5, 5, 5);
  if (shutting > 0.9) {
    // Checked in: the tag swings from the handle.
    ctx.save();
    ctx.translate(X + W / 2 - 14, RIM + 34);
    ctx.rotate(f.wave(2) * 0.2);
    shape(c.ink, [[-13, 14], [0, 4], [13, 14], [13, 54], [-13, 54]]);
    ctx.fillStyle = c.shade;
    ctx.fillRect(-7, 24, 14, 5);
    ctx.fillRect(-7, 34, 14, 5);
    ctx.fillRect(-7, 44, 8, 5);
    ctx.restore();
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(DAYS - 1 - Math.round(f.pos)), 52, 50, 138, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.shade, future: c.mid });
  // Marker: a jet, climbing out of the bar it sits on.
  const jet = slotX(STRIP, DAYS, f.pos);
  ctx.save();
  ctx.translate(jet, STRIP.y + STRIP.h - 30 + f.wave(2) * 3);
  shape(c.ink, [[0, -40], [7, -28], [7, -10], [32, 8], [32, 17], [7, 9], [5, 21], [14, 28], [14, 34], [0, 30], [-14, 34], [-14, 28], [-5, 21], [-7, 9], [-32, 17], [-32, 8], [-7, -10], [-7, -28]], 3);
  ctx.fillStyle = c.accent;
  ctx.fillRect(-3, -20, 6, 38);
  ctx.restore();
}

export default function PackingCountdown(p: Params) {
  const scrub = useScrub(DAYS, p.now);
  const i = scrub.index;
  const left = DAYS - 1 - i;
  const status = i >= DAYS - 1 ? p.ready : i >= 16 ? p.nearly : p.packing;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Day before the trip', valueText: `${left} ${p.unit} to go, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(left), 138) + 26, top: 156, fontFamily: family, fontSize: 32, lineHeight: 1, fontWeight: 700 }}>{p.unit}</div>}
      {p.showTitle && <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 340, fontFamily: family }}>
        <div style={{ fontSize: p.trip.length > 13 ? 28 : 34, lineHeight: 1.15, fontWeight: 700 }}>{p.trip}</div>
        <div style={{ fontSize: 24, lineHeight: 1.35 }}>{status}</div>
      </div>}
      {p.showStrip && [['Booked', 0], ['2 weeks', 6], ['1 week', 13], ['Fly', 20]].map(([label, n]) => (
        <div key={label} style={{ position: 'absolute', left: slotX(STRIP, DAYS, Number(n)) - 11, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.78 }}>
          {label}
        </div>
      ))}
    </PixelWidget>
  );
}
