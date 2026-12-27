// RSVP widget: the aquarium hall fills up as guests say yes, one bar per day since
// the invitations went out. Point at a day to see who had replied by then.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'RSVP Tide Widget',
  description: 'Home-screen RSVP counter for couples: chairs in front of a dithered aquarium tank fill up as guests say yes. Point at a day to see the room as it was then.',
  tags: ['wedding', 'rsvp', 'guest list', 'invitation', 'aquarium', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#021B26',
  shade: '#0B5069',
  mid: '#1FA9B0',
  light: '#A6FBE3',
  ink: '#E6FFFA',
  accent: '#FF7A59',
  backdrop: '#8ADFD6',
}).extend({
  couple: text('Couple').default('Ines & Oskar'),
  unit: text('Unit').default('said yes'),
  sent: text('Status: just sent').default('Invites are out'),
  waiting: text('Status: waiting (number of guests first)').default('still to reply'),
  done: text('Status: closed').default('See you on 12 June'),
  invited: num(10, 300, 1, 'Guests invited').default(120),
  now: num(0, 23, 1, 'Day now').default(14),
  type: font('Font').default('rubikmono'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'full-house': { now: 23, dark: '#2B1B2E', shade: '#6E2F55', mid: '#E5637A', light: '#FFD3A6', ink: '#FFE9D6', accent: '#FFD27F', backdrop: '#F2A98C', couple: 'Priya & Tom', done: 'See you on 20 Aug', invited: 86, type: 'outfit' },
  'just-sent': { now: 2, couple: 'Mei & Hana', invited: 64, dark: '#231942', shade: '#4B3A9C', mid: '#A584F0', light: '#FFD6EA', ink: '#F7F0FF', accent: '#2EC4B6', backdrop: '#CDBBF2', type: 'fredoka' },
  'black-tie': { now: 17, couple: 'Amara & Jules', invited: 210, dark: '#0D0D0F', shade: '#4A3D22', mid: '#A88B52', light: '#F3E3B8', ink: '#F3EDE2', accent: '#D8485A', backdrop: '#C9B07A', type: 'bodoni' },
  'just-the-hall': { showNumber: false, showStrip: false, now: 23 },
};

const DAYS = 24;
const PANEL = 536;
const GLASS = 424; // foot of the tank
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
// Replies per day: a rush when the invites land, a lull, a nudge, then the deadline.
const REPLIES = [0.3, 0.95, 1, 0.82, 0.6, 0.42, 0.5, 0.3, 0.2, 0.26, 0.14, 0.1, 0.62, 0.74, 0.44, 0.3, 0.2, 0.12, 0.18, 0.1, 0.24, 0.46, 0.8, 0.56];
const TOTAL = REPLIES.reduce((a, b) => a + b, 0);
const CUM = REPLIES.map((_, i) => REPLIES.slice(0, i + 1).reduce((a, b) => a + b, 0) / TOTAL);
type C2D = CanvasRenderingContext2D;

const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);
/** Top of the tank: lower when a number needs the dark wall above it. */
const tankTop = (p: Params) => (p.showNumber ? 212 : p.showTitle ? 146 : 60) - drop(p);
/** Share of the final yeses in by (fractional) day `pos`. */
const share = (pos: number) => {
  const i = clamp(Math.floor(pos), 0, DAYS - 1);
  return mix(CUM[i], CUM[Math.min(DAYS - 1, i + 1)], pos - i);
};
const yeses = (p: Params, i: number) => Math.round(p.invited * 0.87 * CUM[i]);

// ---- Seats ------------------------------------------------------------------------
interface SeatPos { x: number; y: number; s: number; row: number; order: number }
const SEATS: SeatPos[] = (() => {
  const rows = [
    { y: 462, s: 0.62, n: 5, gap: 50 },
    { y: 498, s: 0.84, n: 4, gap: 66 },
    { y: 548, s: 1.14, n: 3, gap: 92 },
  ];
  const all: Omit<SeatPos, 'order'>[] = [];
  rows.forEach((r, row) => {
    for (const side of [-1, 1]) for (let i = 0; i < r.n; i++) all.push({ x: 360 + side * (52 * (0.7 + r.s * 0.5) + (i + 0.45) * r.gap), y: r.y, s: r.s, row });
  });
  const rank = all.map((_, i) => ({ i, k: scatter(i, 9) + all[i].row * 0.12 })).sort((a, b) => a.k - b.k);
  const order: number[] = [];
  rank.forEach((r, k) => (order[r.i] = k));
  return all.map((s, i) => ({ ...s, order: order[i] }));
})();

function paintSeat(ctx: C2D, f: Frame, seat: SeatPos, i: number, filled: boolean) {
  const { x, y, s, row } = seat;
  const body = [0.16, 0.08, 0][row];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const nod = filled ? Math.round(f.wave(1 + (i % 3), scatter(i, 21)) * 1.2) * f.px : 0;
  if (filled) {
    // Head and shoulders, edged by the light of the tank.
    const long = i % 3 === 0;
    for (const [grow, tone] of [[4.5, 0.74], [0, body]] as const) {
      ctx.fillStyle = lum(tone);
      ctx.beginPath();
      ctx.arc(0, -88 + nod - grow * 0.5, 16 + grow * 0.6, 0, 7);
      if (i % 5 === 2) ctx.arc(0, -108 + nod - grow * 0.4, 8 + grow * 0.5, 0, 7);
      ctx.fill();
      if (long) ctx.fillRect(-16 - grow * 0.4, -90 + nod, 32 + grow * 0.8, 26);
      ctx.beginPath();
      ctx.roundRect(-29 - grow * 0.6, -66 - grow, 58 + grow * 1.2, 80, 18);
      ctx.fill();
    }
  }
  // Chair back: two posts, a rail and slats.
  ctx.fillStyle = lum(filled ? body : 0.05);
  ctx.beginPath();
  ctx.roundRect(-27, -48, 54, 74, 9);
  ctx.fill();
  ctx.strokeStyle = lum(filled ? 0.33 : 0.56);
  ctx.lineWidth = 3.6 / s ** 0.5;
  ctx.beginPath();
  ctx.roundRect(-25, -46, 50, 90, 9);
  ctx.moveTo(-25, -26);
  ctx.lineTo(25, -26);
  ctx.stroke();
  ctx.restore();
}

function whale(ctx: C2D, x: number, y: number, k: number, tail: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.beginPath();
  ctx.moveTo(132, 0);
  ctx.bezierCurveTo(124, -36, 60, -50, 0, -44);
  ctx.bezierCurveTo(-60, -38, -110, -16, -150, -4 + tail * 0.4);
  ctx.lineTo(-196, -48 + tail);
  ctx.bezierCurveTo(-186, -20 + tail, -184, -6 + tail, -174, 4 + tail * 0.8);
  ctx.lineTo(-192, 38 + tail);
  ctx.bezierCurveTo(-166, 26 + tail * 0.6, -140, 12, -100, 14);
  ctx.bezierCurveTo(-40, 32, 100, 40, 132, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -42);
  ctx.lineTo(-40, -74);
  ctx.lineTo(14, -44);
  ctx.moveTo(48, 20);
  ctx.quadraticCurveTo(20, 60, -24, 68);
  ctx.quadraticCurveTo(-8, 40, 0, 22);
  ctx.fill();
  // Whale-shark spots, eye and gills.
  ctx.fillStyle = lum(2 / 3);
  for (let i = 0; i < 27; i++) {
    const sx = -96 + (i % 9) * 22 + (Math.floor(i / 9) % 2) * 11;
    const sy = -30 + Math.floor(i / 9) * 13;
    if (sy > -44 + Math.abs(sx - 20) * 0.26 && sx < 84) ctx.fillRect(sx, sy, 5.5, 5.5);
  }
  ctx.fillRect(104, -10, 6, 6);
  for (const g of [72, 82, 92]) ctx.fillRect(g, -14, 3, 20);
  ctx.restore();
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const d = drop(p);
  ctx.translate(0, d);
  const top = tankTop(p);
  const h = GLASS - top;
  const x0 = 44;
  const w = f.w - 88;

  // Wall: nearly black, with a little spill round the glass.
  shadeArea(ctx, { x: 0, y: -d, w: f.w, h: GLASS + d }, (x, y) => {
    const dy = Math.max(0, top - y);
    const dx = Math.max(0, x0 - x, x - x0 - w);
    return 0.26 * Math.exp(-Math.hypot(dx, dy) / 34);
  });

  // Water: bright at the surface, with moving light.
  shadeArea(ctx, { x: x0, y: top, w, h }, (x, y) => {
    const v = (y - top) / h;
    const n = softNoise(x / 90 + f.wave(1) * 0.2, y / 46 + f.wave(1, 0.25) * 0.14, 31);
    const shaft = Math.sin((x + y * 0.55) / 44 + f.wave(1, 0.1) * 0.7) * 0.5 + 0.5;
    return mix(0.98, 0.4, v ** 0.7) + (n - 0.5) * 0.3 + (shaft ** 3 - 0.3) * 0.26 * (1 - v);
  });

  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, top, w, h);
  ctx.clip();
  // Whale shark: one crossing per loop, mid-tank at rest.
  const go = f.cycle(1, 0.53);
  const k = Math.min(1, h / 215);
  ctx.fillStyle = lum(0.17);
  whale(ctx, mix(x0 - 170, x0 + w + 240, go), top + h * 0.42 + Math.sin(go * 6.3) * 12, k, f.wave(3) * 10);
  // Reef.
  for (const [seed, tone, rise] of [[3, 0.36, 46], [8, 0.14, 26]] as const) {
    ctx.fillStyle = lum(tone);
    ctx.beginPath();
    ctx.moveTo(x0, GLASS);
    for (let i = 0; i <= 40; i++) ctx.lineTo(x0 + (w * i) / 40, GLASS - rise * (0.3 + softNoise(i / 4.2, 1, seed)));
    ctx.lineTo(x0 + w, GLASS);
    ctx.fill();
  }
  // Kelp at both ends.
  ctx.strokeStyle = lum(0.12);
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const kx = x0 + (i < 6 ? 12 + i * 17 : w - 12 - (i - 6) * 17);
    const kh = h * (0.32 + 0.4 * scatter(i, 3)) * (1 - Math.abs((i % 6) - 1) * 0.1);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(kx, GLASS);
    for (let j = 1; j <= 8; j++) ctx.lineTo(kx + Math.sin(j * 0.9 + i + f.wave(1, i * 0.1) * 0.9) * j * 1.5, GLASS - (kh * j) / 8);
    ctx.stroke();
  }
  ctx.restore();

  // Frame and mullions.
  ctx.fillStyle = lum(0.02);
  for (const m of [0.25, 0.75]) ctx.fillRect(x0 + w * m - 4, top, 9, h);
  ctx.strokeStyle = lum(1 / 3);
  ctx.lineWidth = 7;
  ctx.strokeRect(x0 - 3, top - 3, w + 6, h + 6);

  // Polished floor: tank light runs down it, brightest along the aisle.
  shadeArea(ctx, { x: 0, y: GLASS + 4, w: f.w, h: PANEL - GLASS }, (x, y) => {
    const v = (y - GLASS) / (PANEL - GLASS);
    const n = softNoise(x / 26, y / 6 + f.wave(1) * 0.3, 17);
    const side = Math.exp(-(((x - 360) / 330) ** 4));
    const aisle = Math.abs(x - 360) < 32 + v * 44;
    if (aisle) return Math.abs(Math.abs(x - 360) - (32 + v * 44)) < 4 ? 1 / 3 : mix(0.9, 0.6, v);
    return (mix(0.62, 0.16, v) + (n - 0.5) * 0.3) * side;
  });

  const filled = share(f.pos) * SEATS.length;
  SEATS.forEach((s, i) => paintSeat(ctx, f, s, i, s.order < filled - 0.4));
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

function heart(ctx: C2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s);
  ctx.bezierCurveTo(x - s * 1.7, y - s * 0.2, x - s * 0.9, y - s * 1.3, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.9, y - s * 1.3, x + s * 1.7, y - s * 0.2, x, y + s);
  ctx.fill();
}

function fish(ctx: C2D, x: number, y: number, s: number, dir: number) {
  ctx.beginPath();
  ctx.ellipse(x, y, 9 * s, 5 * s, 0, 0, 7);
  ctx.moveTo(x - 6 * s * dir, y);
  ctx.lineTo(x - 15 * s * dir, y - 6 * s);
  ctx.lineTo(x - 15 * s * dir, y + 6 * s);
  ctx.fill();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const d = drop(p);
  const top = tankTop(p);
  const h = GLASS - top;
  ctx.save();
  ctx.translate(0, d);

  ctx.save();
  ctx.beginPath();
  ctx.rect(44, top, f.w - 88, h);
  ctx.clip();
  // The tank gets busier as people say yes.
  const busy = share(f.pos);
  const fishes = 3 + Math.round(busy * 13);
  for (let i = 0; i < fishes; i++) {
    const dir = i % 3 ? -1 : 1;
    const u = f.cycle(1, scatter(i, 40));
    const x = dir > 0 ? mix(-10, f.w + 10, u) : mix(f.w + 10, -10, u);
    const y = top + h * (0.16 + 0.66 * scatter(i, 41)) + f.wave(2, scatter(i, 42)) * 8;
    ctx.fillStyle = i % 4 === 0 ? c.accent : c.dark;
    fish(ctx, x, y, 1.25 + scatter(i, 43) * 0.5, dir);
  }
  for (let i = 0; i < 20; i++) {
    const u = f.cycle(1 + (i % 3), scatter(i, 50));
    ctx.fillStyle = c.ink;
    const s = f.px * (i % 4 === 0 ? 2 : 1);
    ctx.fillRect(56 + scatter(i, 51) * 604 + Math.sin(u * 9 + i) * 5, GLASS - 10 - u * h, s, s);
  }
  ctx.restore();

  // Fairy lights above the glass.
  for (let i = 0; i < 21; i++) {
    const x = 60 + i * 30;
    const sag = Math.sin(((i % 5) / 5) * Math.PI) * 9;
    const on = f.cycle(2, scatter(i, 60)) > 0.22;
    ctx.fillStyle = on ? c.ink : c.mid;
    ctx.fillRect(x, top - 18 + sag, f.px * 2, f.px * 2);
  }

  // On the last days the couple are at the glass.
  const here = clamp((f.pos - 20.5) / 1.5);
  if (here > 0.02) {
    const y = GLASS + 22;
    const off = mix(70, 0, here);
    const near = Math.max(0, f.wave(1, -0.1)) * 3;
    // Suit.
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.roundRect(366 + off - near, y - 62, 28, 64, 9);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(379 + off - near, y - 74, 12, 0, 7);
    ctx.fill();
    // Dress and veil, outlined so it stands off the bright aisle.
    for (const [g, col] of [[4, c.dark], [0, c.ink]] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(332 - off + near, y - 60 - g);
      ctx.lineTo(350 - off + near + g, y - 60 - g);
      ctx.lineTo(364 - off + near + g, y + g);
      ctx.lineTo(308 - off + near - g, y + g);
      ctx.fill();
    }
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(342 - off + near, y - 72, 11.5, 0, 7);
    ctx.fill();
    if (here > 0.9)
      for (let i = 0; i < 3; i++) {
        const u = f.cycle(1, i / 3 + 0.22);
        ctx.fillStyle = c.dark;
        heart(ctx, 360 + Math.sin(u * 6 + i) * 12, y - 96 - u * 76, 12 * Math.sin(Math.PI * Math.min(1, u + 0.2)) + 3);
        ctx.fillStyle = c.accent;
        heart(ctx, 360 + Math.sin(u * 6 + i) * 12, y - 96 - u * 76, 12 * Math.sin(Math.PI * Math.min(1, u + 0.2)));
      }
  }
  ctx.restore();

  if (p.showNumber) pixelText(ctx, String(yeses(p, Math.round(f.pos))), 52, 48, 128, { color: c.ink, shadow: c.shade, offset: 6 });
  if (!p.showStrip) return;

  pixelBars(ctx, f, { values: REPLIES.map((v) => 0.08 + v * 0.92), area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: a reply, sealed with a heart, bobbing on the tide line.
  const mx = slotX(STRIP, DAYS, f.pos);
  const my = STRIP.y + STRIP.h - 22 + Math.round(f.wave(2) * 1.4) * f.px;
  ctx.fillStyle = c.dark;
  ctx.fillRect(mx - 32, my - 23, 64, 48);
  ctx.fillStyle = c.ink;
  ctx.fillRect(mx - 27, my - 18, 54, 38);
  ctx.strokeStyle = c.shade;
  ctx.lineWidth = f.px * 1.3;
  ctx.beginPath();
  ctx.moveTo(mx - 26, my - 17);
  ctx.lineTo(mx, my + 3);
  ctx.lineTo(mx + 26, my - 17);
  ctx.stroke();
  ctx.fillStyle = c.accent;
  heart(ctx, mx, my + 2, 10);
}

export default function RsvpTide(p: Params) {
  const scrub = useScrub(DAYS, p.now);
  const i = scrub.index;
  const yes = yeses(p, i);
  const left = Math.max(0, p.invited - Math.round(p.invited * CUM[i]));
  const status = i <= 1 ? p.sent : i >= DAYS - 2 ? p.done : `${left} ${p.waiting}`;
  const family = FONTS[p.type];
  const wide = p.type === 'rubikmono';
  const nameSize = Math.min(36, 330 / (p.couple.length * (wide ? 0.86 : 0.54)));
  const line = Math.min(25, 330 / (status.length * (wide ? 0.86 : 0.5)));
  const from = 52 + pixelTextWidth(String(yes), 128);
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Day since the invitations went out', valueText: `Day ${i + 1}: ${yes} ${p.unit}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: from + 24, top: 152, fontFamily: family, fontSize: wide ? 22 : 30, lineHeight: 1, fontWeight: 600, whiteSpace: 'nowrap' }}>{p.unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 48, width: 350, fontFamily: family }}>
          <div style={{ fontSize: p.showNumber ? Math.min(nameSize, wide ? 27 : 36) : nameSize, lineHeight: 1.1, fontWeight: 600, whiteSpace: 'nowrap' }}>{p.couple}</div>
          <div style={{ fontSize: Math.min(line, wide ? 17 : 25), lineHeight: 1.6, whiteSpace: 'nowrap' }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        ([['Sent', 0], ['Nudge', 12], ['Deadline', 23]] as const).map(([label, n]) => (
          <div key={label} style={{ position: 'absolute', ...(n === 23 ? { right: widget.width - STRIP.x - STRIP.w } : { left: slotX(STRIP, DAYS, n) - 9 }), top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: wide ? 15 : 22, lineHeight: 1, opacity: 0.78 }}>
            {label}
          </div>
        ))}
    </PixelWidget>
  );
}
