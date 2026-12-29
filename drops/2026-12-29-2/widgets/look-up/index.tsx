// Eye-break widget: one 20-minute round at a desk by the window. As the minutes run
// out the wearer creeps toward the screen and the street outside doubles and fades.
// On the last slot they sit back and look up, and the street is sharp again.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, num, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, lumGradient, mix, pixelBars, pixelText, pixelTextWidth, scatter, shadeArea, slotX, softNoise, useScrub, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Look Up Widget',
  description: 'Eye-break timer from the optician: minutes until you should look away from the screen. Scrub the round and the person at the desk hunches closer while the street outside goes blurry, until the break brings it back.',
  tags: ['eye break', 'screen time', '20-20-20', 'timer', 'optician', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#0A0A0A',
  shade: '#4B4B49',
  mid: '#A3A39E',
  light: '#F5F5F0',
  ink: '#F5F5F0',
  accent: '#E3000F',
  backdrop: '#E3000F',
}).extend({
  title: text('Title').default('Look Up'),
  fresh: text('Status: fresh').default('Eyes are fine'),
  tired: text('Status: tired').default('Getting blurry'),
  rest: text('Status: break').default('Look far away'),
  unit: text('Unit').default('min'),
  restUnit: text('Unit during the break').default('sec'),
  now: num(0, 20, 1, 'Minutes at the screen').default(8),
  type: font('Font').default('familjen'),
  ...widgetParts.title,
  ...widgetParts.number,
  ...widgetParts.strip,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  'break-time': { now: 20, backdrop: '#D9D9D3' },
  'late-shift': { now: 15, dark: '#06141C', shade: '#174258', mid: '#4F9BB5', light: '#E3F4F2', ink: '#E9FAF7', accent: '#FF7A59', backdrop: '#A7C4D4', title: 'Rest your eyes', tired: 'Blink a few times' },
  'study-hour': { now: 4, dark: '#1C2414', shade: '#51692F', mid: '#A9BE72', light: '#FBF5D9', ink: '#FBF8E6', accent: '#E85D3F', backdrop: '#DCE3CC', title: 'Study round', fresh: 'Chapter 4', rest: 'Look out of the window' },
  'gold-hour': { now: 11, dark: '#1A1206', shade: '#5E4520', mid: '#C9A45C', light: '#FBEFD2', ink: '#FBF3E0', accent: '#F2542D', backdrop: '#E8D9B5', type: 'instrument' },
  'just-the-desk': { showNumber: false, showStrip: false, now: 3 },
};

const SLOTS = 21; // minutes 0 to 19, then the break
const BREAK = SLOTS - 1;
const PANEL = 536;
const DESK = 446;
const STRIP = { x: 48, y: 606, w: 624, h: 72 };
/** The window. With number and strip both off it grows tall to fill the wall. */
const windowOf = (p: Params) => (p.showNumber || p.showStrip ? { x: 336, y: 196, w: 338, h: 214 } : { x: 336, y: 6, w: 338, h: 404 });
/** Eye strain climbs through the round and is gone at the break. */
const STRAIN = Array.from({ length: SLOTS }, (_, i) => (i === BREAK ? 0 : (i / (BREAK - 1)) ** 1.25));
const VALUES = STRAIN.map((v) => 0.1 + 0.9 * v);
type C2D = CanvasRenderingContext2D;

const strainAt = (pos: number) => {
  const i = Math.floor(clamp(pos, 0, BREAK));
  return mix(STRAIN[i], STRAIN[Math.min(BREAK, i + 1)], clamp(pos, 0, BREAK) - i);
};
/** 0 while working, 1 on the break. */
const resting = (pos: number) => clamp((pos - (BREAK - 1)) / 1);
/** With the strip off, the room drops to the bottom of the card. */
const drop = (p: Params) => (p.showStrip ? 0 : widget.height - PANEL);

/** The street over the road, inside the window. `a` is how solid it looks. */
function street(ctx: C2D, f: Frame, WIN: ReturnType<typeof windowOf>, dx: number, a: number) {
  ctx.save();
  ctx.translate(WIN.x + dx, WIN.y);
  const base = WIN.h;
  // Far roofs
  ctx.fillStyle = lum(0.6, a);
  for (let i = 0; i < 9; i++) {
    const h = 74 + scatter(i, 3) * 52;
    ctx.fillRect(i * 42 - 14, base - h, 43, h);
  }
  // Near houses with gables
  [[-8, 92, 96], [88, 70, 128], [162, 104, 84], [270, 90, 112]].forEach(([x, w, h], k) => {
    ctx.fillStyle = lum(k % 2 ? 0.2 : 0.32, a);
    ctx.fillRect(x, base - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 6, base - h);
    ctx.lineTo(x + w / 2, base - h - 34);
    ctx.lineTo(x + w + 6, base - h);
    ctx.fill();
    ctx.fillRect(x + w * 0.7, base - h - 36, 11, 30);
    for (let r = 0; r < Math.floor(h / 34); r++)
      for (let c = 0; c < Math.floor((w - 8) / 24); c++) {
        const id = k * 31 + r * 7 + c;
        const blink = scatter(id, 9) > 0.86 && f.cycle(1, scatter(id, 10)) < 0.4;
        ctx.fillStyle = lum(scatter(id, 8) > 0.4 && !blink ? 1 : 0.06, a);
        ctx.fillRect(x + 11 + c * 24, base - h + 12 + r * 32, 11, 16);
      }
  });
  ctx.restore();
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  ctx.translate(0, drop(p));
  const WIN = windowOf(p);
  const s = strainAt(f.pos);
  const breathe = f.wave(1) * 0.02;
  // Wall: dark behind the type, light spilling round the window
  const wx = WIN.x + WIN.w / 2;
  const wy = WIN.y + WIN.h / 2;
  shadeArea(ctx, { x: 0, y: -drop(p), w: f.w, h: DESK + drop(p) }, (x, y) => {
    const d = Math.hypot((x - wx) / 330, (y - wy) / 210);
    return 0.02 + 0.3 * Math.exp(-(d ** 2) * 0.9) + breathe * clamp(1.4 - d);
  });

  // Window: sky, then the street. Tired eyes see it double, and fading.
  ctx.save();
  ctx.fillStyle = lum(0.03);
  ctx.fillRect(WIN.x - 14, WIN.y - 14, WIN.w + 28, WIN.h + 28);
  ctx.beginPath();
  ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h);
  ctx.clip();
  ctx.fillStyle = lumGradient(ctx, WIN.y, WIN.y + WIN.h, [[0, 0.8], [1, 1]]);
  ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  shadeArea(ctx, { x: WIN.x, y: WIN.y, w: WIN.w, h: 110 }, (x, y) => {
    const n = softNoise((x + f.wave(1) * 14) / 74, (y - WIN.y) / 26, 5);
    return n > 0.56 ? 1 : null;
  });
  if (s < 0.06) street(ctx, f, WIN, 0, 1);
  else {
    const off = 5 + s * 21;
    street(ctx, f, WIN, -off, mix(0.62, 0.2, s));
    street(ctx, f, WIN, off + f.wave(1) * 3, mix(0.5, 0.17, s));
  }
  ctx.restore();
  // Frame, mullions, sill with two plants
  ctx.fillStyle = lum(0.06);
  ctx.fillRect(wx - 4, WIN.y, 8, WIN.h);
  ctx.fillRect(WIN.x, WIN.y + 84, WIN.w, 6);
  ctx.fillStyle = lum(0.5);
  ctx.fillRect(WIN.x - 24, WIN.y + WIN.h + 10, WIN.w + 48, 9);

  // Pictures on the wall behind the chair: an eye chart, of course
  ctx.fillStyle = lum(0.36);
  ctx.fillRect(38, 262, 60, 82);
  ctx.fillStyle = lum(0.03);
  ctx.fillRect(56, 272, 22, 5);
  ctx.fillRect(56, 272, 6, 24);
  ctx.fillRect(56, 282, 19, 5);
  ctx.fillRect(56, 291, 22, 5);
  for (let i = 0; i < 3; i++) ctx.fillRect(48 + i * 15, 306, 9, 8);
  for (let i = 0; i < 5; i++) ctx.fillRect(48 + i * 8.5, 326, 4, 5);

  // Desk: lit edge, front panel, drawers
  ctx.fillStyle = lum(0.58);
  ctx.fillRect(236, DESK, 484, 9);
  ctx.fillStyle = lum(0.16);
  ctx.fillRect(236, DESK + 9, 484, 14);
  ctx.fillStyle = lum(0.1);
  ctx.fillRect(560, DESK + 23, 130, PANEL - DESK - 23);
  ctx.fillStyle = lum(0.38);
  ctx.fillRect(570, DESK + 32, 110, 3);
  ctx.fillRect(570, DESK + 60, 110, 3);
  ctx.fillRect(612, DESK + 42, 26, 5);
  ctx.fillRect(612, DESK + 70, 26, 5);
  ctx.fillStyle = lum(0.12);
  ctx.fillRect(256, DESK + 23, 12, PANEL - DESK - 23);

  // Glow of the screen across the desk and toward the face
  shadeArea(ctx, { x: 180, y: 260, w: 226, h: DESK - 260 }, (x, y) => {
    const t = (404 - x) / 210;
    const spread = 26 + t * 74;
    const k = clamp(1 - Math.abs(y - 354) / spread) * clamp(1 - t) * (0.5 + 0.03 * f.wave(5)) * (1 - resting(f.pos) * 0.6);
    return k > 0.07 ? 0.1 + k : null;
  });
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, PANEL, f.w, f.h - PANEL);
}

function shape(ctx: C2D, f: Frame, fill: string, pts: [number, number][], outline = 2.4) {
  ctx.beginPath();
  pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = f.c.dark;
  ctx.lineWidth = f.px * outline;
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** The person at the desk, in profile, facing right. */
function sitter(ctx: C2D, f: Frame) {
  const { c } = f;
  const s = strainAt(f.pos);
  const r = resting(f.pos);
  // Head travels toward the screen as the round goes on; on the break it goes back and up.
  const hx = 172 + s * 66 - r * 12;
  const hy = 318 + s * 24 - r * 10 + f.wave(1) * 1.5;
  const sh: [number, number] = [mix(150, 184, s) - r * 10, 372 + s * 10];

  // Chair
  shape(ctx, f, c.shade, [[92, 372], [106, 370], [118, 470], [104, 474]]);
  shape(ctx, f, c.shade, [[100, 470], [212, 470], [212, 482], [100, 482]]);
  ctx.fillStyle = c.shade;
  ctx.fillRect(150, 482, 10, 36);
  ctx.fillRect(116, 518, 78, 8);
  // Legs under the desk
  shape(ctx, f, c.shade, [[128, 446], [246, 446], [262, 460], [262, 526], [286, 528], [286, 536], [238, 536], [238, 474], [128, 474]]);
  // Torso
  shape(ctx, f, c.light, [[118, 474], [112, 420], [sh[0] - 32, sh[1] + 6], [sh[0] - 12, sh[1] - 12], [sh[0] + 14, sh[1] - 8], [sh[0] + 22, sh[1] + 20], [186, 474]]);
  // Two stripes across the jumper
  ctx.strokeStyle = c.mid;
  ctx.lineWidth = f.px * 2;
  for (const k of [0.4, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(mix(sh[0] - 30, 116, k), mix(sh[1] + 4, 474, k));
    ctx.lineTo(mix(sh[0] + 20, 186, k), mix(sh[1] + 12, 474, k));
    ctx.stroke();
  }
  // Neck and head
  shape(ctx, f, c.light, [[sh[0] - 6, sh[1] - 6], [hx - 12, hy + 14], [hx + 8, hy + 20], [sh[0] + 12, sh[1] - 2]]);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(s * 0.16 - r * 0.2);
  shape(ctx, f, c.light, [[-22, -20], [-4, -32], [18, -26], [25, -10], [25, -2], [34, 7], [26, 11], [26, 20], [16, 29], [-4, 27], [-22, 14]]);
  // Hair: a bob with a fringe
  shape(ctx, f, c.dark, [[-30, 22], [-34, -8], [-24, -32], [0, -42], [20, -35], [27, -21], [6, -21], [-2, -8], [-6, 18], [-12, 26]], 1);
  ctx.fillStyle = c.shade;
  ctx.fillRect(-20, -30, 20, f.px);
  ctx.fillRect(-26, -20, 12, f.px);
  // Red glasses
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = f.px * 1.9;
  ctx.beginPath();
  ctx.arc(16, -5, 10.5, 0, 7);
  ctx.moveTo(5, -8);
  ctx.lineTo(-10, -9);
  ctx.stroke();
  // Eye: open, narrowed when tired, and it blinks
  const shut = s > 0.6 || f.cycle(3, 0.2) < 0.06;
  ctx.fillStyle = c.dark;
  ctx.fillRect(16, shut ? -5 : -9, f.px * 1.6, shut ? f.px : f.px * 2.6);
  // Mouth: a smile on the break
  ctx.fillRect(16, 19, f.px * (r > 0.5 ? 3 : 2), f.px);
  if (r > 0.5) ctx.fillRect(13, 16, f.px, f.px);
  ctx.restore();
  // Arm: typing, or resting in the lap on the break
  const tap = r < 0.5 ? Math.max(0, f.wave(9)) * 5 : 0;
  const el: [number, number] = [mix(182, 206, s) - r * 10, 434];
  const hand: [number, number] = [mix(286, 232, r), 432 - tap];
  shape(ctx, f, c.light, [[sh[0] - 8, sh[1] + 2], [sh[0] + 12, sh[1] + 2], [el[0] + 10, el[1] - 10], [hand[0], hand[1] - 5], [hand[0], hand[1] + 7], [el[0] - 4, el[1] + 10]]);
  shape(ctx, f, c.mid, [[hand[0], hand[1] - 6], [hand[0] + 15, hand[1] - 3], [hand[0] + 15, hand[1] + 6], [hand[0], hand[1] + 7]], 1.6);
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c } = f;
  const s = strainAt(f.pos);
  ctx.save();
  ctx.translate(0, drop(p));

  // A red kite over the roofs: the far thing worth looking at. Tired eyes lose it.
  const WIN = windowOf(p);
  if (s < 0.6) {
    const kx = 588 + f.wave(1) * 16;
    const ky = WIN.y + (WIN.h > 300 ? 146 : 40) + f.wave(2, 0.2) * 7;
    const seen = (i: number) => scatter(i, 91) > (s - 0.22) * 2.6;
    ctx.fillStyle = c.accent;
    const g = f.px;
    for (let j = -6; j <= 8; j++) {
      const half = j < 0 ? 6 + j : ((8 - j) / 8) * 6;
      for (let i = -Math.floor(half); i <= half; i++) if (seen(j * 23 + i + 400)) ctx.fillRect(kx + i * g, ky + j * g, g + 0.5, g + 0.5);
    }
    for (let i = 1; i < 14; i++) if (seen(i + 900) && i % 3) ctx.fillRect(kx - i * 2.4 + Math.sin(i / 2 + f.u * Math.PI * 4) * 4, ky + 24 + i * 4, g, g);
    ctx.fillStyle = c.dark;
    // Glazing bars stay in front of it
    ctx.fillRect(WIN.x, WIN.y + 84, WIN.w, 6);
  }

  // Monitor, seen from the side, on its stand
  shape(ctx, f, c.shade, [[404, 292], [418, 290], [420, 414], [406, 414]]);
  ctx.fillStyle = c.light;
  ctx.fillRect(399, 297, 6, 112);
  shape(ctx, f, c.shade, [[418, 350], [438, 396], [438, 440], [426, 440], [426, 400], [416, 376]], 1.4);
  shape(ctx, f, c.shade, [[392, 438], [456, 438], [456, 446], [392, 446]], 1.4);
  // Keyboard, mug with steam, desk plant
  shape(ctx, f, c.mid, [[278, 440], [350, 440], [352, 446], [276, 446]], 1.2);
  shape(ctx, f, c.accent, [[492, 414], [520, 414], [518, 446], [494, 446]], 1.6);
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = f.px * 1.6;
  ctx.beginPath();
  ctx.arc(522, 429, 8, -1.4, 1.4);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const u = f.cycle(2, i / 7);
    if (u > 0.85) continue;
    ctx.fillStyle = u < 0.45 ? c.light : c.mid;
    ctx.fillRect(505 + Math.sin(u * 8 + i) * 6, 406 - u * 40, f.px, f.px * 2);
  }
  shape(ctx, f, c.mid, [[612, 412], [652, 412], [646, 446], [618, 446]], 1.6);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38 + f.wave(1, i * 0.1) * 0.05;
    const len = 46 - Math.abs(i - 3) * 5;
    const bx = 632;
    const by = 412;
    shape(ctx, f, i % 2 ? c.shade : c.mid, [[bx - 3, by], [bx + Math.cos(a - 0.16) * len * 0.6, by + Math.sin(a - 0.16) * len * 0.6], [bx + Math.cos(a) * len, by + Math.sin(a) * len], [bx + Math.cos(a + 0.16) * len * 0.6, by + Math.sin(a + 0.16) * len * 0.6], [bx + 3, by]], 1.2);
  }
  sitter(ctx, f);
  ctx.restore();

  if (p.showNumber) {
    const left = BREAK - Math.round(f.pos);
    pixelText(ctx, String(left || 20), 52, 50, 138, { color: c.ink, shadow: left ? c.shade : c.accent, offset: 6 });
  }
  if (!p.showStrip) return;
  pixelBars(ctx, f, { values: VALUES, area: STRIP, now: p.now, past: c.mid, future: c.shade });
  // Marker: the glasses themselves, sitting on the strip.
  const mx = slotX(STRIP, SLOTS, f.pos);
  const my = STRIP.y + STRIP.h - 17;
  const x = clamp(mx, STRIP.x + 24, STRIP.x + STRIP.w - 24);
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = f.px * 2;
  for (const side of [-1, 1]) {
    ctx.fillStyle = c.light;
    ctx.beginPath();
    ctx.arc(x + side * 17, my, 13, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.dark;
    ctx.fillRect(x + side * 17 - 1 + (resting(f.pos) > 0.5 ? 1 : 3), my - (resting(f.pos) > 0.5 ? 8 : 2), f.px * 2, f.px * 2);
  }
  ctx.beginPath();
  ctx.moveTo(x - 5, my - 4);
  ctx.lineTo(x + 5, my - 4);
  ctx.stroke();
}

export default function LookUp(p: Params) {
  const scrub = useScrub(SLOTS, p.now);
  const i = scrub.index;
  const onBreak = i === BREAK;
  const left = onBreak ? 20 : BREAK - i;
  const unit = onBreak ? p.restUnit : p.unit;
  const status = onBreak ? p.rest : STRAIN[i] > 0.4 ? p.tired : p.fresh;
  const family = FONTS[p.type];
  return (
    <PixelWidget
      p={p}
      size={widget}
      scene={(ctx, f) => paintScene(ctx, f, p)}
      pixels={(ctx, f) => paintPixels(ctx, f, p)}
      scrub={{ state: scrub, area: p.showStrip ? { ...STRIP, y: STRIP.y - 40, h: 150 } : null, label: 'Minutes at the screen', valueText: `${left} ${unit}, ${status}` }}
    >
      {p.showNumber && <div style={{ position: 'absolute', left: 52 + pixelTextWidth(String(left), 138) + 20, top: 50, fontFamily: family, fontSize: 34, lineHeight: 1, fontWeight: 700 }}>{unit}</div>}
      {p.showTitle && (
        <div style={{ position: 'absolute', ...(p.showNumber ? { right: 50, textAlign: 'right' } : { left: 50 }), top: 46, width: 264, fontFamily: family }}>
          <div style={{ fontSize: p.title.length > 14 ? 28 : 36, lineHeight: 1.1, fontWeight: p.type === 'instrument' ? 400 : 700 }}>{p.title}</div>
          <div style={{ fontSize: 25, lineHeight: 1.35 }}>{status}</div>
        </div>
      )}
      {p.showStrip &&
        (
          [
            ['Start', 0],
            ['10 min', 10],
            ['Break', BREAK],
          ] as const
        ).map(([label, n]) => (
          <div key={label} style={{ position: 'absolute', ...(n === BREAK ? { right: widget.width - STRIP.x - STRIP.w } : { left: slotX(STRIP, SLOTS, n) - 9 }), top: STRIP.y + STRIP.h + 14, fontFamily: family, fontSize: 22, lineHeight: 1, opacity: 0.72 }}>
            {label}
          </div>
        ))}
    </PixelWidget>
  );
}
