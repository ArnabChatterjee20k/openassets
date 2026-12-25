import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Bounce Arrow',
  description: 'A coin takes two bounces and its path turns into an arrow. Point it at the mint button.',
  tags: ['arrow', 'coin', 'pointer', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2B90F', accent: '#D9381E', ink: '#3A1710' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', accent: '#3A1710' },
  'die-cut': { border: true },
  blue: { fill: '#F2EBDD', accent: '#1D4E9E', ink: '#12274D' },
  matcha: { fill: '#E9B44C', accent: '#4F7A34', ink: '#22331A' },
};

/** One bounce: a parabola from (x0, y) to (x1, y), h high. */
const hop = (x0: number, x1: number, y: number, h: number): Pt[] =>
  Array.from({ length: 9 }, (_, i): Pt => {
    const t = i / 8;
    return [x0 + (x1 - x0) * t, y - 4 * h * t * (1 - t)];
  });

export default function BounceArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight * 1.5;
  return (
    <Sticker p={p} label="Bouncing arrow">
      {/* Hops grow as it goes, so the path climbs. */}
      <Doodle shape={sk.circle(56, 158, 32)} />
      <Line shape={sk.arc(56, 158, 17, 190, 290)} weight={p.weight * 0.8} />
      <Line shape={sk.curve(hop(96, 144, 188, 62))} ink={p.accent} weight={w} />
      <Line shape={sk.arrow([[144, 188], [148, 158], [156, 126], [170, 94], [190, 68], [218, 48]], 42)} ink={p.accent} weight={w} />
      <Line shape={[sk.poly([[30, 210], [84, 210]], { closed: false }), sk.poly([[118, 210], [172, 210]], { closed: false })]} weight={p.weight} />
    </Sticker>
  );
}
