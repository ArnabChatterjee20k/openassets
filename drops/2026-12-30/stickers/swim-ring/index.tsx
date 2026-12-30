import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swim Ring',
  description: 'A fat striped swim ring with a real hole, so it can loop round a letter, a date or a corner.',
  tags: ['swim ring', 'float', 'pool', 'summer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFF6EA', accent: '#FF7A59', ink: '#0B4354' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', fill: '#B9D8D6' },
  'die-cut': { border: true },
  lagoon: { fill: '#D6FFF5', accent: '#17C7A8' },
  lemon: { fill: '#FFF1B8', accent: '#F2B90F', ink: '#5A3D0A' },
};

const C = { x: 128, y: 128, R: 96, r: 44 };

const at = (r: number, deg: number): Pt => [C.x + Math.cos((deg * Math.PI) / 180) * r, C.y + Math.sin((deg * Math.PI) / 180) * r];

/** One stripe of the ring: an annular sector, so the middle stays open. */
function stripe(from: number, to: number): Shape {
  const n = 6;
  const outer = Array.from({ length: n + 1 }, (_, i) => at(C.R, from + ((to - from) * i) / n));
  const inner = Array.from({ length: n + 1 }, (_, i) => at(C.r, to - ((to - from) * i) / n));
  return { pts: [...outer, ...inner], closed: true, sharp: true };
}

export default function SwimRing(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Swim ring">
      {Array.from({ length: 8 }, (_, i) => (
        <Doodle key={i} shape={stripe(i * 45 - 14, i * 45 + 31)} fill={i % 2 ? p.accent : p.fill} outline={false} />
      ))}
      {/* Seams first, then the two round outlines, drawn as smooth circles over the stripes. */}
      {Array.from({ length: 8 }, (_, i) => (
        <Line key={i} shape={sk.curve([at(C.r, i * 45 - 14), at((C.r + C.R) / 2, i * 45 - 11), at(C.R, i * 45 - 14)])} />
      ))}
      <Line shape={sk.circle(C.x, C.y, C.R)} />
      <Line shape={sk.circle(C.x, C.y, C.r)} />
      {/* Valve and a shine. */}
      <Doodle shape={sk.circle(128, 198, 7)} fill={p.ink} outline={false} hatch={false} />
      <Line shape={sk.arc(128, 128, 78, 205, 250)} ink="#FFFFFF" weight={p.weight * 1.2} />
    </Sticker>
  );
}
