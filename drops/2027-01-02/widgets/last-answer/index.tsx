// Last Answer widget: you at the Mac at night, and behind it the archive of everything
// you ever wrote. The agent, a glowing cube, rides the library ladder to find the note.
import type { z } from 'zod';
import { FONTS } from '@/lib/fonts';
import { font, select, text } from '@/lib/params';
import type { AssetMeta, WidgetConfig } from '@/lib/types';
import { PixelWidget, clamp, ditherSchema, lum, mix, scatter, shadeArea, widgetParts, type Frame } from '@/kit';

export const meta: AssetMeta = {
  kind: 'widget',
  name: 'Last Answer Widget',
  description: 'Desktop widget for a notes app: you ask at the Mac, and a glowing cube rides the library ladder through everything you ever wrote, then comes back with the answer.',
  tags: ['notes app', 'ai agent', 'library', 'archive', 'desk', 'night', 'pixel art', 'dither', 'widget'],
};

export const widget: WidgetConfig = { width: 720, height: 740, loop: 6 };

export const schema = ditherSchema({
  dark: '#06163D',
  shade: '#12419B',
  mid: '#4C8BF0',
  light: '#CFE2FF',
  ink: '#F2F7FF',
  accent: '#FFDD00',
  backdrop: '#9CC2FF',
}).extend({
  question: text('Your question').default('When do we fly?'),
  looking: text('Status: looking').default('Looking in Porto trip'),
  answer: text('Status: answered').default('Friday, 7:40. From Call with Ines'),
  stage: select(['looking', 'answered'], 'Stage').default('looking'),
  type: font('Font').default('rubikmono'),
  ...widgetParts.title,
});
type Params = z.infer<typeof schema>;

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  answered: { stage: 'answered' },
  'green-room': {
    question: 'When to sow peas?', looking: 'Looking in Garden log', type: 'bricolage',
    dark: '#0A1F16', shade: '#235C3B', mid: '#6FAE5A', light: '#E4F2B8', ink: '#F4FAE2', accent: '#FF9F43', backdrop: '#CFE3A6',
  },
  'late-shift': {
    question: 'What ran out?', answer: 'Limes. From Saturday close', stage: 'answered', type: 'outfit',
    dark: '#24060D', shade: '#7E1830', mid: '#DB4A66', light: '#FFD3C4', ink: '#FFEDE6', accent: '#F7B32B', backdrop: '#F0B5A6',
  },
  'just-the-library': { showTitle: false, dark: '#1A1038', shade: '#4B35A0', mid: '#9A83E8', light: '#F0E6FF', ink: '#FBF8FF', accent: '#FFB3CC', backdrop: '#CDBDF2' },
};

type C2D = CanvasRenderingContext2D;
const ROW = 88; // shelf pitch
const DESK = 622;
const MAC = { x: 84, y: 386, w: 268, h: 176 };
const CUBE = 62;
const LADDER = 84;
const PARKED = 560;

/** Where the cube stands (bottom centre). It rolls along the rail and climbs as it goes. */
function cubeAt(f: Frame, p: Params) {
  if (p.stage === 'answered') return { x: MAC.x + MAC.w - 58, y: MAC.y - 12 - Math.abs(f.wave(3)) * 9 };
  return { x: 540 + 92 * f.wave(1), y: 424 + 78 * f.wave(1, 0.6) };
}

function paintScene(ctx: C2D, f: Frame, p: Params) {
  const cube = cubeAt(f, p);
  const answered = p.stage === 'answered';
  /** Light on the shelves: the cube is the lantern, the Mac a smaller glow. */
  const light = (x: number, y: number) => {
    const a = Math.exp(-(((x - cube.x) / 165) ** 2) - ((y - cube.y + 30) / 150) ** 2);
    const b = Math.exp(-(((x - MAC.x - MAC.w / 2) / 230) ** 2) - ((y - MAC.y - 70) / 150) ** 2);
    const lit = clamp(a * 0.95 + b * (answered ? 0.75 : 0.42));
    // Keep the wall quiet behind the words.
    return p.showTitle ? lit * clamp((y - 110) / 90) : lit;
  };
  shadeArea(ctx, { x: 0, y: 0, w: f.w, h: DESK }, (x, y) => light(x, y) * 0.3);

  for (let r = 0; r < 8; r++) {
    const base = 62 + r * ROW;
    let x = -8 - scatter(r, 5) * 20;
    for (let i = 0; x < f.w; i++) {
      const id = r * 61 + i;
      const kind = scatter(id, 9);
      const g = light(x + 10, base - 30);
      const tone = (v: number) => lum(0.05 + g * (0.35 + v * 0.75) + v * 0.1);
      if (kind > 0.9) {
        // A pile of loose sheets lying flat.
        const n = 3 + Math.floor(scatter(id, 10) * 4);
        for (let k = 0; k < n; k++) {
          ctx.fillStyle = tone(k % 2 ? 0.75 : 0.35);
          ctx.fillRect(x + 4 + scatter(id + k, 11) * 6, base - 7 - k * 8, 50, 6);
        }
        x += 66;
      } else if (kind > 0.83) {
        // Archive box with a label.
        ctx.fillStyle = tone(0.3);
        ctx.fillRect(x + 2, base - 52, 54, 52);
        ctx.fillStyle = tone(0.95);
        ctx.fillRect(x + 16, base - 36, 26, 14);
        x += 60;
      } else if (kind < 0.07) {
        x += 20; // a gap
      } else {
        const w = 11 + Math.floor(scatter(id, 12) * 4) * 4;
        const h = 44 + scatter(id, 13) * 26;
        const v = scatter(id, 14);
        ctx.fillStyle = tone(v);
        ctx.fillRect(x, base - h, w, h);
        ctx.fillStyle = tone(v > 0.5 ? 0 : 1);
        ctx.fillRect(x + 3, base - h + 10, w - 6, 8);
        x += w + 3;
      }
    }
    // Plank, with its shadow.
    for (let k = 0; k < 18; k++) {
      ctx.fillStyle = lum(0.14 + light(k * 40 + 20, base) * 0.62);
      ctx.fillRect(k * 40, base, 41, 7);
    }
    ctx.fillStyle = lum(0);
    ctx.fillRect(0, base + 7, f.w, 7);
  }
  // Uprights.
  for (const x of [228, 470, 712]) {
    ctx.fillStyle = lum(0.02);
    ctx.fillRect(x - 3, 0, 15, DESK);
    for (let k = 0; k < 16; k++) {
      ctx.fillStyle = lum(0.12 + light(x, k * 40) * 0.5);
      ctx.fillRect(x, k * 40, 8, 41);
    }
  }

  // Desk, lit by the screen.
  ctx.fillStyle = lum(0);
  ctx.fillRect(0, DESK, f.w, f.h - DESK);
  shadeArea(ctx, { x: 0, y: DESK, w: f.w, h: 20 }, (x) => 0.3 + 0.62 * Math.exp(-(((x - MAC.x - MAC.w / 2) / 220) ** 2)));
  shadeArea(ctx, { x: 0, y: DESK + 26, w: f.w, h: f.h - DESK - 26 }, (x, y) => 0.2 * Math.exp(-(((x - MAC.x - MAC.w / 2) / 260) ** 2)) * (1 - (y - DESK) / 130));

  // Papers and an old notebook pile on the desk.
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = lum([0.3, 0.72, 0.18, 0.5][k]);
    ctx.fillRect(560 + [0, 8, -6, 4][k], DESK - 14 * (k + 1), 122 - k * 6, 12);
  }
}

function paintPixels(ctx: C2D, f: Frame, p: Params) {
  const { c, px } = f;
  const cube = cubeAt(f, p);
  const answered = p.stage === 'answered';
  const box = (x: number, y: number, w: number, h: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };

  // ---- Ladder on its rail ----
  const lx = (answered ? PARKED : cube.x) - LADDER / 2;
  const railY = p.showTitle ? 176 : 92;
  box(0, railY - 4, f.w, 12, c.dark);
  box(0, railY, f.w, px, c.mid);
  for (const dx of [0, LADDER - 8]) {
    box(lx + dx - 3, railY - 8, 14, DESK - railY + 8, c.dark);
    box(lx + dx, railY - 6, 8, DESK - railY + 6, c.light);
    box(lx + dx - 2, railY - 8, 12, 12, c.ink);
  }
  for (let y = railY + 30; y < DESK - 10; y += 34) {
    box(lx + 8, y - 3, LADDER - 16, 12, c.dark);
    box(lx + 8, y, LADDER - 16, 6, c.mid);
  }

  // ---- The Mac, its screen showing the note ----
  const { x: mx, y: my, w: mw, h: mh } = MAC;
  box(mx + mw / 2 - 30, my + mh, 60, DESK - my - mh, c.dark);
  box(mx + mw / 2 - 24, my + mh, 48, DESK - my - mh - 6, c.mid);
  box(mx + mw / 2 - 62, DESK - 10, 124, 10, c.light);
  box(mx - 15, my - 15, mw + 30, mh + 30, c.dark);
  box(mx - 11, my - 11, mw + 22, mh + 22, c.light);
  box(mx - 4, my - 4, mw + 8, mh + 8, c.dark);
  box(mx, my, mw, mh, c.shade);
  box(mx, my, mw, 15, c.mid);
  for (let k = 0; k < 3; k++) box(mx + 7 + k * 12, my + 5, 6, 6, c.dark);
  // Title, two lines of note, then the question as an outline.
  box(mx + 18, my + 28, 96, 11, c.ink);
  box(mx + 18, my + 48, 170, px * 1.5, c.mid);
  box(mx + 18, my + 58, 136, px * 1.5, c.mid);
  box(mx + 18, my + 72, 190, 18, c.ink);
  box(mx + 18 + px, my + 72 + px, 190 - px * 2, 18 - px * 2, c.shade);
  if (answered) {
    // The answer stands up from the line below in blocks, left to right.
    const heights = [2, 3, 1, 3, 2, 2, 3];
    heights.forEach((n, i) => {
      for (let k = 0; k < n; k++) {
        box(mx + 18 + i * 27, my + 128 - k * 13, 22, 11, c.ink);
        box(mx + 40 + i * 27, my + 128 - k * 13, 4, 11, c.mid);
      }
    });
    box(mx + 18 + 2 * 27, my + 128 - 2 * 13 - Math.round(Math.max(0, f.wave(3)) * 2) * px, 22, 11, c.accent);
  } else {
    // The plan of the answer, waiting; a small cube paces along it.
    for (let i = 0; i < 7; i++) {
      box(mx + 18 + i * 27, my + 128, 22, 11, c.mid);
      box(mx + 18 + i * 27 + px, my + 128 + px, 22 - px * 2, 11 - px * 2, c.shade);
    }
    const step = f.cycle(2) * 7;
    box(mx + 18 + Math.floor(step) * 27, my + 108 - Math.round(Math.sin(Math.PI * (step % 1)) * 3) * px, 22, 16, c.accent);
  }

  // ---- Mug with steam ----
  box(420, DESK - 42, 40, 42, c.dark);
  box(423, DESK - 39, 34, 39, c.light);
  box(423, DESK - 39, 9, 39, c.ink);
  ctx.strokeStyle = c.light;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(458, DESK - 21, 11, -1.4, 1.4);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const u = f.cycle(1, i / 9);
    if (u > 0.88) continue;
    const s = Math.max(px, 7 * Math.sin(Math.PI * Math.min(1, u + 0.2)));
    box(438 + Math.sin(u * 8) * 7 - s / 2, DESK - 48 - u * 64, s, s, u < 0.55 ? c.light : c.mid);
  }

  // ---- You, from behind ----
  const breathe = 20 + Math.round(f.wave(2) * 1.2) * px * 0.6;
  const round = (x: number, y: number, w: number, h: number, r: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const hx = 152;
  round(hx - 92, 648 + breathe, 184, 150, 52, c.dark);
  round(hx - 86, 654 + breathe, 172, 150, 48, c.light);
  round(hx - 80, 661 + breathe, 160, 150, 44, c.mid);
  round(hx - 18, 626 + breathe, 36, 44, 8, c.dark);
  round(hx - 13, 626 + breathe, 26, 40, 6, c.light);
  round(hx - 48, 546 + breathe, 96, 100, 44, c.dark);
  round(hx - 43, 551 + breathe, 86, 88, 40, c.light);
  round(hx - 40, 557 + breathe, 80, 82, 38, c.shade);
  // Bun and a few strands.
  round(hx - 23, 524 + breathe, 46, 42, 20, c.dark);
  round(hx - 18, 528 + breathe, 36, 32, 16, c.light);
  round(hx - 16, 533 + breathe, 32, 28, 14, c.shade);
  for (const d of [-22, -4, 16]) box(hx + d, 576 + breathe, px, 44, c.dark);
  // Chair back.
  round(hx - 60, 716, 120, 60, 14, c.dark);
  box(hx - 46, 726, 92, px * 1.5, c.shade);

  // ---- The cube ----
  const s = CUBE;
  const x0 = Math.round(cube.x - s / 2), y0 = Math.round(cube.y - s);
  const d = 13;
  const shape = (fill: string, pts: [number, number][]) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.fill();
  };
  // Rays that turn slowly round it.
  for (let i = 0; i < 12; i++) {
    const a = ((i + f.u * 3) / 12) * Math.PI * 2;
    const r = 66 + 7 * f.wave(3, i / 2);
    for (let k = 0; k < 3; k++) box(cube.x + 5 + Math.cos(a) * (r + k * 9), cube.y - s / 2 - 5 + Math.sin(a) * (r + k * 9), px * 1.2, px * 1.2, k ? c.light : c.accent);
  }
  box(x0 - 5, y0 - d - 5, s + d + 10, s + d + 10, c.dark);
  box(x0, y0, s, s, c.accent);
  shape(c.ink, [[x0, y0], [x0 + d, y0 - d], [x0 + s + d, y0 - d], [x0 + s, y0]]);
  shape(c.mid, [[x0 + s, y0], [x0 + s + d, y0 - d], [x0 + s + d, y0 + s - d], [x0 + s, y0 + s]]);
  const blink = f.cycle(2) > 0.94;
  // It looks where it is going; once back it looks down at you.
  const look = answered ? -5 : Math.round(f.wave(1, 0.25) * 8);
  const down = answered ? 7 : 0;
  for (const e of [17, 38]) box(x0 + e + look, y0 + 21 + down + (blink ? 7 : 0), 8, blink ? px : 17, c.dark);

  // The note it has found, held up beside it.
  const nx = answered ? cube.x + 50 : cube.x - 98, ny = cube.y - 72 + f.wave(3) * 4;
  box(nx - 4, ny - 4, 52, 64, c.dark);
  box(nx, ny, 44, 56, c.ink);
  for (let k = 0; k < 4; k++) box(nx + 7, ny + 9 + k * 11, k === 3 ? 18 : 30, px * 1.3, k === 2 ? c.accent : c.mid);
  box(answered ? nx - 10 : nx + 44, ny + 34, 18, 8, c.dark);

  // Dust in the lamp light.
  for (let i = 0; i < 14; i++) {
    const u = f.cycle(1, scatter(i, 20));
    const x = 380 + scatter(i, 21) * 330 + Math.sin(u * 6.28 + i) * 10, y = 560 - u * 340;
    if (Math.abs(x - cube.x) < 54 && Math.abs(y - cube.y + 30) < 54) continue;
    box(x, y, px, px, u > 0.15 && u < 0.75 ? c.light : c.mid);
  }
}

export default function LastAnswer(p: Params) {
  const status = p.stage === 'answered' ? p.answer : p.looking;
  const family = FONTS[p.type];
  const wide = p.type === 'rubikmono' || p.type === 'pressstart';
  const fit = (s: string, max: number) => Math.min(max, 590 / (Math.max(1, s.length) * (wide ? 0.85 : 0.54)));
  return (
    <PixelWidget p={p} size={widget} scene={(ctx, f) => paintScene(ctx, f, p)} pixels={(ctx, f) => paintPixels(ctx, f, p)}>
      {p.showTitle && (
        <div style={{ position: 'absolute', left: 48, top: 44, width: 630, fontFamily: family, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: fit(p.question, 50), lineHeight: 1.15, fontWeight: 700, letterSpacing: '-0.02em' }}>{p.question}</div>
          <div style={{ fontSize: fit(status, 27), lineHeight: 1.5, fontWeight: 500 }}>{status}</div>
        </div>
      )}
    </PixelWidget>
  );
}
