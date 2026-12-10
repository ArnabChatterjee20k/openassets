import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Ticket Stub',
  description: 'A tilted support-ticket stub with notches, a torn perforation and a red hanko seal, for "every ticket, handled" moments on the landing page.',
  tags: ['ticket', 'support', 'stub', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C9DB9C', accent: '#E85D3F', ink: '#33461B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  hojicha: { fill: '#E8CF7A', accent: '#6A8D3A', ink: '#5A4310' },
  vermilion: { fill: '#F6B29E', accent: '#1E2A1A', ink: '#7A2416' },
};

/** Splits long edges so the hand-drawn wobble bends them. */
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

/** Rounded ticket with half-circle notches at the perforation (top and bottom edges). */
function ticket(x0: number, y0: number, w: number, h: number, r: number, px: number, n: number): Pt[] {
  const x1 = x0 + w, y1 = y0 + h;
  const arc = (cx: number, cy: number, rad: number, a0: number, a1: number, steps = 5): Pt[] =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / steps;
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    });
  const P = Math.PI;
  return dense([
    ...arc(x0 + r, y0 + r, r, P, P * 1.5, 3),
    ...arc(px, y0, n, P, 0, 6),
    ...arc(x1 - r, y0 + r, r, -P / 2, 0, 3),
    ...arc(x1 - r, y1 - r, r, 0, P / 2, 3),
    ...arc(px, y1, n, 0, -P, 6),
    ...arc(x0 + r, y1 - r, r, P / 2, P, 3),
  ]);
}

const rot = (pts: Pt[], deg: number, cx = 128, cy = 128): Pt[] => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]): Pt => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
};

export default function TicketStub(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const T = -12; // tilt
  const PX = 170; // perforation x
  return (
    <Sticker p={p} label="Ticket stub">
      <Doodle shape={sk.curve(rot(ticket(30, 74, 196, 108, 16, PX, 13), T), true)} />
      {/* perforation: short dashes down the tear line */}
      <Line shape={[0, 1, 2, 3, 4].map((i) => sk.curve(rot([[PX, 96 + i * 16], [PX, 104 + i * 16]], T)))} weight={p.weight * 0.6} />
      {/* ticket number + subject lines */}
      <Line shape={sk.curve(rot([[52, 104], [96, 104]], T))} weight={p.weight * 1.3} />
      <Line shape={[sk.curve(rot([[52, 130], [146, 130]], T)), sk.curve(rot([[52, 152], [124, 152]], T))]} weight={p.weight * 0.8} />
      {/* hanko seal on the stub */}
      <Doodle shape={sk.circle(...(rot([[198, 128]], T)[0] as [number, number]), 17)} fill={p.accent} />
      <Doodle shape={sk.circle(...(rot([[198, 128]], T)[0] as [number, number]), 7)} fill={p.fill} outline={false} hatch={false} />
    </Sticker>
  );
}
