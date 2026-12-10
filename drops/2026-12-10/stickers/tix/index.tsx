import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tix',
  description: "Chasen's mascot: a cheerful upright ticket stub with notch cheeks and a hanko blush, waving as its ticket gets solved.",
  tags: ['mascot', 'ticket', 'character', 'support', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D3E2AE', accent: '#E85D3F', ink: '#2F4318' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  hojicha: { fill: '#EED68A', accent: '#C9562F', ink: '#5A4310' },
  mint: { fill: '#BFE3D0', accent: '#FF7EB6', ink: '#1F4A3A' },
};

function dense(pts: Pt[], step = 18): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  return out;
}

/** Upright ticket: notches on the left/right edges at the perforation height `py`. */
function body(x0: number, y0: number, w: number, h: number, r: number, py: number, n: number): Pt[] {
  const x1 = x0 + w, y1 = y0 + h;
  const arc = (cx: number, cy: number, rad: number, a0: number, a1: number, steps = 5): Pt[] =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / steps;
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    });
  const P = Math.PI;
  return dense([
    ...arc(x0 + r, y0 + r, r, P, P * 1.5, 3),
    ...arc(x1 - r, y0 + r, r, -P / 2, 0, 3),
    ...arc(x1, py, n, -P / 2, -P * 1.5, 6),
    ...arc(x1 - r, y1 - r, r, 0, P / 2, 3),
    ...arc(x0 + r, y1 - r, r, P / 2, P, 3),
    ...arc(x0, py, n, P / 2, -P / 2, 6),
  ]);
}

export default function Tix(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const PY = 168;
  return (
    <Sticker p={p} label="Tix the ticket">
      {/* legs first so the body overlaps them */}
      <Line shape={[sk.curve([[106, 214], [102, 230], [90, 232]]), sk.curve([[150, 214], [154, 230], [166, 232]])]} weight={p.weight * 1.1} />
      <Doodle shape={sk.curve(body(66, 34, 124, 182, 18, PY, 14), true)} />
      {/* perforation across the bottom stub */}
      <Line shape={[0, 1, 2, 3, 4].map((i) => sk.curve([[86 + i * 18, PY], [94 + i * 18, PY]]))} weight={p.weight * 0.6} />
      {/* waving arm */}
      <Line shape={sk.curve([[190, 110], [210, 96], [218, 72]])} weight={p.weight * 1.1} />
      <Doodle shape={sk.circle(219, 64, 9)} />
      {/* face */}
      {/* eyes keep a thin outline so they survive the hatch-only pencil style */}
      <Doodle shape={sk.ellipse(108, 92, 5, 8)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
      <Doodle shape={sk.ellipse(148, 92, 5, 8)} fill={p.ink} hatch={false} weight={p.weight * 0.6} />
      <Line shape={sk.arc(128, 108, 16, 25, 155)} weight={p.weight * 0.9} />
      <Doodle shape={sk.ellipse(92, 118, 11, 6)} fill={p.accent} outline={false} />
      <Doodle shape={sk.ellipse(164, 118, 11, 6)} fill={p.accent} outline={false} />
      {/* ticket number bar on the stub */}
      <Line shape={sk.curve([[100, 192], [156, 192]])} weight={p.weight * 1.2} />
    </Sticker>
  );
}
