// Now-playing widget: tonight's recording in the club cloakroom, with the episode's
// loudness as the strip. Point at a moment and the night moves on: coats leave the
// rail one by one, and the ON AIR lamp burns on the loud parts.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, pixelBars, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Now Playing Widget',
  description: 'Podcast player for the home screen: a dithered cloakroom studio with the episode loudness underneath. Scrub it and coats leave the rail as the night goes on, while the ON AIR lamp follows the loud parts.',
  tags: ['podcast', 'now playing', 'player', 'waveform', 'studio', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#12001F',
  shade: '#4A1187',
  mid: '#B026FF',
  light: '#F2B8FF',
  ink: '#FBEFFF',
  accent: '#FFD600',
  backdrop: '#FF6FA9',
}).extend({
  episode: text('Episode').default('What the bouncer heard'),
  chapter1: text('Chapter 1').default('Doors open'),
  chapter2: text('Chapter 2').default('The full house'),
  chapter3: text('Chapter 3').default('Last coat'),
  minutes: num(4, 180, 1, 'Length (min)').default(48),
  now: num(0, 23, 1, 'Playing now (slot)').default(9),
  type: font('Font').default('familjen'),
  ...widgetParts.title,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'last-coat': { now: 22, dark: '#0B0B0B', shade: '#2F3A33', mid: '#5FBF3A', light: '#E4FFB8', ink: '#F0FFE0', accent: '#FF3DE8', backdrop: '#C6FF00', type: 'chakra' },
  'second-shift': {
    now: 4, episode: 'Dinner after midnight', chapter1: 'Kitchen closes', chapter2: 'Family meal', chapter3: 'Night bus home', minutes: 41,
    dark: '#2A0A10', shade: '#7D1730', mid: '#E3173E', light: '#F9C9AE', ink: '#FFE8E0', accent: '#F7B32B', backdrop: '#F3B9A0', type: 'fraunces',
  },
  'stage-door': {
    now: 14, episode: 'The understudy goes on', chapter1: 'Half-hour call', chapter2: 'Curtain up', chapter3: 'Stage door', minutes: 56,
    dark: '#231942', shade: '#5E4AE3', mid: '#B9A6F5', light: '#FBF1FF', ink: '#FFFFFF', accent: '#F49CBB', backdrop: '#D6CCEC', type: 'bricolage',
  },
  'just-the-studio': { showStrip: false, now: 5 },
  'one-bit': { dither: 'fine', pixel: 4, now: 7, dark: '#1F2A6B', shade: '#1F2A6B', mid: '#F4EFE6', light: '#F4EFE6', ink: '#FFFDF6', accent: '#FF48B0', backdrop: '#FFB3DC', type: 'spacemono' },
};

const SLOTS = 24;
const PANEL = 546;
const FLOOR = 462;
const STRIP = { x: 48, y: 604, w: 624, h: 76 };
const RAIL_Y = 176;
const COATS = 9;
type C2D = CanvasRenderingContext2D;

/** Loudness over the episode: a cold open, a build, the big story near two thirds, a quiet goodbye. */
const LOUD = [0.42, 0.7, 0.36, 0.5, 0.62, 0.3, 0.55, 0.78, 0.46, 0.66, 0.88, 0.52, 0.4, 0.72, 0.95, 1, 0.84, 0.5, 0.64, 0.38, 0.56, 0.3, 0.44, 0.2];
const loudAt = (pos: number) => {
  const i = clamp(Math.floor(pos), 0, SLOTS - 2);
  return mix(LOUD[i], LOUD[i + 1], clamp(pos - i));
};

/** With the strip off, the scene grows from its centre line and sits on the bottom of the card. */
const zoom = (p: Params) => (p.showStrip ? 1 : 1.16);
const place = (ctx: C2D, p: Params) => {
  const k = zoom(p);
  ctx.translate(360 * (1 - k), widget.height * (p.showStrip ? 0 : 1) - (p.showStrip ? 0 : PANEL * k));
  ctx.scale(k, k);
};
const wallTop = (p: Params) => (p.showStrip ? 0 : -(widget.height - PANEL * zoom(p)) / zoom(p));
/** The mirror ball that hangs into the taller room when the strip is off. */
const BALL = { x: 360, y: 214, r: 50 };
const coatX = (i: number) => 74 + i * 72;
/** How far coat i has gone home, 0..1. The last one never leaves. */
const gone = (i: number, pos: number) => {
  const order = [3, 7, 1, 5, 8, 0, 4, 6].indexOf(i);
  return order < 0 ? 0 : clamp((pos - 3 - order * 2.3) / 0.9);
};

function coat(ctx: C2D, f: Frame, i: number, x: number, away: number) {
  const h = 176 + scatter(i, 3) * 58;
  const w = 62 + scatter(i, 4) * 12;
  const tone = [0.6, 0.3, 0.82, 0.44][i % 4];
  const sway = f.wave(1, scatter(i, 5)) * 0.012 + away * 0.2;
  ctx.save();
  ctx.translate(x + away * 60, RAIL_Y - away * 30);
  ctx.rotate(sway);
  ctx.scale(1, 1 - away * 0.2);
  // Coats leave by dimming into the wall, tone by tone.
  const L = (v: number) => lum(mix(v, 0.1, away));
  ctx.fillStyle = L(tone);
  ctx.beginPath();
  ctx.moveTo(-9, 22);
  ctx.lineTo(-w / 2, 38);
  ctx.lineTo(-w / 2 - 6, h * 0.72);
  ctx.lineTo(-w / 2 + 9, h * 0.72);
  ctx.lineTo(-w / 2 + 7, h);
  ctx.lineTo(w / 2 - 7, h);
  ctx.lineTo(w / 2 - 9, h * 0.72);
  ctx.lineTo(w / 2 + 6, h * 0.72);
  ctx.lineTo(w / 2, 38);
  ctx.lineTo(9, 22);
  ctx.fill();
  // Shadow side, sleeve seams, lapels.
  ctx.fillStyle = L(tone * 0.5);
  ctx.beginPath();
  ctx.moveTo(4, 30);
  ctx.lineTo(w / 2 - 12, 48);
  ctx.lineTo(w / 2 - 7, h);
  ctx.lineTo(4, h);
  ctx.fill();
  ctx.fillStyle = L(0.02);
  ctx.beginPath();
  ctx.moveTo(-11, 22);
  ctx.lineTo(0, 62);
  ctx.lineTo(11, 22);
  ctx.fill();
  ctx.fillRect(-w / 2 + 9, 58, f.px, h * 0.72 - 58);
  ctx.fillRect(w / 2 - 12, 58, f.px, h * 0.72 - 58);
  ctx.fillRect(-1, 62, f.px, h - 62);
  ctx.restore();
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const top = wallTop(p);
  ctx.save();
  place(ctx, p);
  const loud = loudAt(f.pos);
  const pulse = loud * (0.8 + 0.2 * f.wave(6));

  // Back wall: lit from the ON AIR lamp on the right, quiet behind the title.
  shadeArea(ctx, { x: 0, y: top, w: f.w, h: FLOOR - top }, (x, y) => {
    const lamp = Math.exp(-(((x - 606) / 210) ** 2) - ((y - 104) / 150) ** 2) * pulse;
    const desk = Math.exp(-(((x - 360) / 300) ** 2) - ((y - 420) / 170) ** 2) * 0.34;
    const n = softNoise(x / 120 + f.wave(1) * 0.1, y / 90, 21) - 0.5;
    return 0.07 + lamp * 0.6 + desk + n * 0.13;
  });
  // Padded panels.
  ctx.fillStyle = lum(0);
  for (let i = 1; i < 6; i++) ctx.fillRect(i * 120, RAIL_Y + 14, f.px, FLOOR - RAIL_Y - 14);

  // Two club beams, swinging slowly.
  for (const [x, a, w] of [[150, 0.3, 60], [470, -0.34, 70]] as const) {
    const ang = a + f.wave(1, x / 700) * 0.09;
    const d = Math.tan(ang) * (FLOOR + 40);
    ctx.fillStyle = lum(0.52, 0.34);
    ctx.beginPath();
    ctx.moveTo(x - 5, RAIL_Y);
    ctx.lineTo(x + 5, RAIL_Y);
    ctx.lineTo(x + d + w, FLOOR);
    ctx.lineTo(x + d - w, FLOOR);
    ctx.fill();
  }

  for (let i = 0; i < COATS; i++) {
    const away = gone(i, f.pos);
    if (away < 0.98) coat(ctx, f, i, coatX(i), away);
  }

  // Floor: checks running to the front, with the desk light on them.
  shadeArea(ctx, { x: 0, y: FLOOR, w: f.w, h: PANEL - FLOOR }, (x, y) => {
    const d = 1 + (y - FLOOR) / 46;
    const u = (x - 360) / (64 * d);
    const v = Math.log(d) * 5.2;
    const check = (Math.floor(u + 50) + Math.floor(v)) % 2;
    const pool = Math.exp(-(((x - 360) / 260) ** 2));
    return (check ? 0.36 : 0.08) + pool * 0.3;
  });

  // Desk.
  ctx.fillStyle = lum(0.02);
  ctx.fillRect(150, 392, 420, 122);
  ctx.fillStyle = lum(0.2);
  ctx.fillRect(158, 404, 404, 104);
  ctx.fillStyle = lum(0.03);
  for (let i = 1; i < 6; i++) ctx.fillRect(158 + i * 67, 404, f.px, 104);
  ctx.fillStyle = lum(1);
  ctx.fillRect(136, 384, 448, 12);
  ctx.fillStyle = lum(0.42);
  ctx.fillRect(136, 396, 448, 5);

  ctx.restore();
  if (p.showStrip) {
    ctx.fillStyle = lum(0);
    ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
    return;
  }
  // Mirror ball: rows of facets sliding round, lit from the upper left.
  ctx.fillStyle = lum(0);
  ctx.fillRect(BALL.x - f.px / 2, 0, f.px, BALL.y - BALL.r);
  shadeArea(ctx, { x: BALL.x - BALL.r, y: BALL.y - BALL.r, w: BALL.r * 2, h: BALL.r * 2 }, (x, y) => {
    const u = (x - BALL.x) / BALL.r;
    const v = (y - BALL.y) / BALL.r;
    const rr = u * u + v * v;
    if (rr > 1) return null;
    if (rr > 0.88) return 0;
    const row = Math.floor(Math.asin(v) * 4 + 20);
    const lon = Math.asin(clamp(u / Math.sqrt(1 - v * v), -1, 1)) * 3.2 + f.u * 12 + (row % 2) * 0.5;
    const glint = scatter(((Math.floor(lon + 24) % 12) + 12) % 12, row);
    return clamp(0.62 - u * 0.3 - v * 0.34 + (glint - 0.5) * 0.7);
  });
}

function outlined(ctx: C2D, f: Frame, fill: string, path: () => void) {
  ctx.beginPath();
  path();
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * 2.6;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const loud = loudAt(f.pos);
  const talk = Math.abs(f.wave(9)) * (0.35 + loud * 0.65);
  ctx.save();
  place(ctx, p);
  // Palettes with no shade tone of their own draw the furniture in outline.
  const flat = c.shade === c.dark;
  if (flat) {
    ctx.fillStyle = c.mid;
    ctx.fillRect(150, 510, 420, f.px);
    for (const x of [150, 254, 358, 462, 566]) ctx.fillRect(x, 400, f.px, 112);
  }

  // Rail with its brackets, and a hook for every coat, even the ones that have left.
  ctx.fillStyle = c.dark;
  ctx.fillRect(28, RAIL_Y - 3, 664, 15);
  ctx.fillStyle = c.light;
  ctx.fillRect(28, RAIL_Y, 664, 6);
  ctx.fillStyle = c.mid;
  ctx.fillRect(28, RAIL_Y + 6, 664, 3);
  for (let i = 0; i < COATS; i++) {
    const away = gone(i, f.pos);
    const x = coatX(i);
    ctx.strokeStyle = c.light;
    ctx.lineWidth = f.px * 1.4;
    ctx.beginPath();
    ctx.arc(x, RAIL_Y - 2, 7, Math.PI, Math.PI * 2.2);
    ctx.lineTo(x, RAIL_Y + 24);
    ctx.stroke();
    if (away > 0.6) {
      // An empty hanger, still swinging a little.
      const s = f.wave(2, scatter(i, 9)) * 3;
      ctx.lineWidth = f.px * 1.7;
      ctx.beginPath();
      ctx.moveTo(x, RAIL_Y + 22);
      ctx.lineTo(x - 28 + s, RAIL_Y + 44);
      ctx.lineTo(x + 28 + s, RAIL_Y + 44);
      ctx.closePath();
      ctx.stroke();
    } else if (away < 0.2) {
      // Cloakroom tag on the lapel.
      ctx.fillStyle = c.dark;
      ctx.fillRect(x + 8, RAIL_Y + 60, 17, 23);
      ctx.fillStyle = c.accent;
      ctx.fillRect(x + 11, RAIL_Y + 63, 11, 17);
    }
  }

  // ON AIR lamp, top right: lit on the loud parts, dark otherwise. It stays put when the room grows.
  ctx.restore();
  const on = loud > 0.5;
  ctx.fillStyle = c.dark;
  ctx.fillRect(534, 74, 144, 60);
  ctx.fillStyle = on ? c.accent : c.shade;
  ctx.fillRect(540, 80, 132, 48);
  ctx.fillStyle = c.dark;
  ctx.fillRect(546, 86, 120, 36);
  ctx.strokeStyle = on ? c.accent : c.mid;
  ctx.lineWidth = 4.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'square';
  // "ON AIR" in strokes on the pixel grid.
  const letter = (x: number, d: string) => {
    ctx.save();
    ctx.translate(x, 94);
    ctx.stroke(new Path2D(d));
    ctx.restore();
  };
  letter(554, 'M0 0H11V20H0Z');
  letter(572, 'M0 20V0L11 20V0');
  letter(600, 'M0 20V5L5.5 0L11 5V20M0 12H11');
  letter(620, 'M2 0V20');
  letter(632, 'M0 20V0H11V10H0M5 10L11 20');

  // Tape machine on the left of the desk: reels turn, tape moves from one to the other.
  ctx.save();
  place(ctx, p);
  const rx = 212;
  if (flat) outlined(ctx, f, c.mid, () => ctx.rect(rx - 58 - f.px, 306 - f.px, 116 + f.px * 2, 78 + f.px));
  outlined(ctx, f, c.shade, () => ctx.rect(rx - 58, 306, 116, 78));
  ctx.fillStyle = c.dark;
  ctx.fillRect(rx - 24, 364, 48, 12);
  ctx.fillStyle = c.accent;
  ctx.fillRect(rx - 20, 367, 40 * clamp(loud * (0.7 + 0.3 * f.wave(8))), 6);
  const through = f.pos / (SLOTS - 1);
  for (const [k, full] of [[-1, 1 - through], [1, through]] as const) {
    const cx = rx + k * 28;
    const r = 13 + full * 11;
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.arc(cx, 334, 26, 0, 7);
    ctx.fill();
    ctx.fillStyle = c.mid;
    ctx.beginPath();
    ctx.arc(cx, 334, r, 0, 7);
    ctx.fill();
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = f.px * 1.3;
    const a = f.u * Math.PI * 2 * 2 * 3;
    for (let s = 0; s < 3; s++) {
      const b = a + (s * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, 334);
      ctx.lineTo(cx + Math.cos(b) * 11, 334 + Math.sin(b) * 11);
      ctx.stroke();
    }
  }

  // Host behind the desk, leaning in on loud parts.
  const lean = loud * 8;
  const hx = 420 - lean;
  const bob = Math.round(f.wave(3) * 1.4) * f.px * 0.6;
  outlined(ctx, f, c.light, () => {
    ctx.moveTo(368, 384);
    ctx.bezierCurveTo(364, 326, 384 - lean * 0.5, 306, 412 - lean, 302);
    ctx.lineTo(438 - lean, 302);
    ctx.bezierCurveTo(470 - lean * 0.5, 306, 486, 330, 484, 384);
  });
  ctx.fillStyle = c.mid;
  ctx.fillRect(420 - lean, 318, f.px, 66);
  for (const y of [330, 350, 370]) ctx.fillRect(412 - lean, y, f.px, f.px);
  outlined(ctx, f, c.ink, () => ctx.roundRect(hx - 25, 238 + bob, 54, 62, 22));
  // Hair in a bun, headphones, face in profile toward the mic.
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.moveTo(hx - 22, 262 + bob);
  ctx.bezierCurveTo(hx - 24, 226 + bob, hx + 34, 222 + bob, hx + 32, 276 + bob);
  ctx.lineTo(hx + 18, 270 + bob);
  ctx.lineTo(hx + 12, 254 + bob);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hx + 26, 232 + bob, 13, 0, 7);
  ctx.fill();
  ctx.fillRect(hx - 17, 264 + bob, 6, 8);
  ctx.fillRect(hx - 23, 281 + bob, 14, Math.max(f.px, talk * 11));
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = f.px * 2.2;
  ctx.beginPath();
  ctx.arc(hx + 4, 262 + bob, 33, Math.PI * 1.28, Math.PI * 1.98);
  ctx.stroke();
  outlined(ctx, f, c.accent, () => ctx.roundRect(hx + 6, 256 + bob, 19, 30, 8));

  // Mic on a boom from the desk.
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = f.px * 3.6;
  ctx.lineJoin = 'round';
  const boom = () => {
    ctx.beginPath();
    ctx.moveTo(318, 384);
    ctx.lineTo(304, 330);
    ctx.lineTo(346, 296);
    ctx.stroke();
  };
  boom();
  ctx.strokeStyle = c.light;
  ctx.lineWidth = f.px * 1.6;
  boom();
  ctx.save();
  ctx.translate(352, 287);
  ctx.rotate(-0.35);
  outlined(ctx, f, c.ink, () => ctx.roundRect(-16, -13, 40, 27, 12));
  ctx.fillStyle = c.mid;
  ctx.fillRect(-5, -11, 6, 23);
  ctx.fillStyle = c.dark;
  for (const x of [6, 12, 18]) ctx.fillRect(x, -7, f.px, 14);
  ctx.restore();

  // Sound leaves the mic: more rings, and further, when it is loud.
  for (let k = 0; k < 3; k++) {
    const u = f.cycle(4, k / 3);
    if (u > 0.25 + loud * 0.7) continue;
    ctx.strokeStyle = u < 0.35 ? c.ink : u < 0.65 ? c.light : c.mid;
    ctx.lineWidth = f.px * 1.7;
    ctx.beginPath();
    ctx.arc(338, 288, 26 + u * 66, Math.PI * 0.82, Math.PI * 1.2);
    ctx.stroke();
  }

  // Mug with a coil of steam on the right of the desk.
  outlined(ctx, f, c.accent, () => ctx.rect(522, 358, 24, 26));
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = f.px * 1.6;
  ctx.beginPath();
  ctx.arc(549, 370, 7, -1.4, 1.4);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const u = f.cycle(2, i / 7);
    ctx.fillStyle = u < 0.5 ? c.light : c.mid;
    if (u < 0.85) ctx.fillRect(532 + Math.sin(u * 8 + i) * 4, 350 - u * 38, f.px * (u < 0.5 ? 2 : 1), f.px);
  }

  // Dust in the club light.
  for (let i = 0; i < 16; i++) {
    const u = f.cycle(1, scatter(i, 40));
    if (f.cycle(3, scatter(i, 43)) > 0.6) continue;
    ctx.fillStyle = i % 4 ? c.light : c.accent;
    ctx.fillRect(40 + scatter(i, 41) * 640, 440 - u * 210 - scatter(i, 42) * 20, f.px, f.px);
  }
  ctx.restore();

  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: LOUD, area: STRIP, now: p.now, past: c.mid, future: flat ? c.mid : c.shade, hollow: flat });
  // Marker: a ticket stub with a bite out of each side.
  const mx = Math.round(slotX(STRIP, SLOTS, f.pos) / f.px) * f.px;
  const by = STRIP.y + STRIP.h;
  const sway = f.wave(2) * 0.05;
  ctx.save();
  ctx.translate(mx, by - 72);
  ctx.rotate(sway);
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  // One tall tag with cut corners and a single play mark: anything finer turns to mush at this size.
  ctx.moveTo(-11, 0);
  ctx.lineTo(11, 0);
  ctx.lineTo(23, 13);
  ctx.lineTo(23, 72);
  ctx.lineTo(-23, 72);
  ctx.lineTo(-23, 13);
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.fillRect(-4, 8, 8, 8);
  ctx.beginPath();
  ctx.moveTo(-10, 28);
  ctx.lineTo(14, 44);
  ctx.lineTo(-10, 60);
  ctx.fill();
  ctx.restore();
}

/** Average glyph width in em, so the episode name fits one line beside the lamp. */
const WIDTH: Partial<Record<Params['type'], number>> = { familjen: 0.5, chakra: 0.54, fraunces: 0.55, bricolage: 0.58, spacemono: 0.64 };
const titleSize = (p: Params) => clamp(460 / (Math.max(1, p.episode.length) * (WIDTH[p.type] ?? 0.57)), 28, 40);

const clock = (min: number) => `${Math.floor(min)}:${String(Math.floor((min % 1) * 60)).padStart(2, '0')}`;

export default function NowPlaying(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const chapter = i < 7 ? p.chapter1 : i < 19 ? p.chapter2 : p.chapter3;
  const at = clock((i / (SLOTS - 1)) * p.minutes);
  const family = FONTS[p.type];
  const label = { position: 'absolute' as const, top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 25, fontWeight: 600, letterSpacing: '0.02em', lineHeight: 1, opacity: 0.86, fontVariantNumeric: 'tabular-nums' as const };
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 34, h: 144 } : null, label: 'Position in the episode', valueText: `${at}, ${chapter}` }}
    >
      {p.showTitle && (
        <div style={{ position: 'absolute', left: 48, top: 44, width: 460, fontFamily: family }}>
          <div style={{ fontSize: titleSize(p), lineHeight: 1.08, fontWeight: 700, textWrap: 'balance' }}>{p.episode}</div>
          <div style={{ fontSize: 26, lineHeight: 1.4, opacity: 0.88 }}>{chapter}</div>
        </div>
      )}
      {p.showStrip && (
        <>
          <div style={{ ...label, left: STRIP.x }}>{at}</div>
          <div style={{ ...label, right: widget.width - STRIP.x - STRIP.w }}>{clock(p.minutes)}</div>
        </>
      )}
    </PixelWidget>
  );
}
