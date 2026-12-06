import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Mo the Moon',
  description: "Lull's original mascot: Mo, a sleepy crescent moon with closed eyes, rosy cheeks and a little star, for bedtime screens, empty states and good-night posts.",
  tags: ['mascot', 'moon', 'bedtime', 'night', 'character', 'doodle', 'lull'],
};

export const schema = stickerSchema({ fill: '#F5C6AA', accent: '#F7B32B', ink: '#5A1220' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#F5C6AA', ink: '#5A1220' },
  'die-cut': { border: true },
  cherry: { fill: '#E3173E', accent: '#F7B32B', ink: '#2A0A10' },
  gold: { fill: '#E8D9B5', accent: '#C9A45C', ink: '#3A2E1A' },
};

/**
 * A crescent: the part of circle (cx, cy, R) outside circle (ox, oy, r).
 * Outer arc runs the long way round away from the bite; the inner arc closes it.
 */
function crescent(cx: number, cy: number, R: number, ox: number, oy: number, r: number): Shape {
  const d = Math.hypot(ox - cx, oy - cy);
  const b = Math.atan2(oy - cy, ox - cx);
  const a = (R * R - r * r + d * d) / (2 * d);
  const g = Math.acos(a / R);
  const dl = Math.atan2(Math.sqrt(R * R - a * a), d - a);
  const pts: Pt[] = [];
  const n = 30;
  for (let i = 0; i <= n; i++) {
    const t = b + g + ((2 * Math.PI - 2 * g) * i) / n;
    pts.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R]);
  }
  for (let i = 1; i < 18; i++) {
    const t = b + Math.PI + dl - (2 * dl * i) / 18;
    pts.push([ox + Math.cos(t) * r, oy + Math.sin(t) * r]);
  }
  return sk.curve(pts, true);
}

export default function MoTheMoon(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Mo the sleepy moon">
      <Doodle shape={crescent(118, 136, 92, 168, 104, 74)} />
      <Doodle shape={sk.star(204, 186, 22, 10)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 46, 14)} fill={p.accent} outline={false} hatch={false} />
      {/* sleepy face on the thick part of the crescent */}
      <Doodle shape={sk.ellipse(70, 172, 13, 8)} fill="#F28C9B" outline={false} hatch={false} />
      <Line shape={sk.arc(66, 144, 15, 20, 160)} weight={p.weight * 0.95} />
      <Line shape={sk.arc(98, 178, 15, 30, 150)} weight={p.weight * 0.9} />
    </Sticker>
  );
}
