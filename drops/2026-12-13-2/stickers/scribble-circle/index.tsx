import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A quick marker loop drawn round one and a half times, for circling your #1 artist or your total minutes.',
  tags: ['circle', 'highlight', 'annotation', 'scribble', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C8553D', ink: '#C8553D', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#3B1F14' },
  saffron: { ink: '#E8912A' },
  sage: { ink: '#4F6D58' },
  'die-cut': { border: true, style: 'crayon' },
};

// An oval loop that doesn't quite close: the second lap drifts outward, like a fast hand.
const loop: Pt[] = Array.from({ length: 33 }, (_, i) => {
  const t = i / 22; // ~1.5 laps
  const a = -2.6 + t * Math.PI * 2;
  // The second lap is rounder, tilted and pushed down-right, as a quick hand would.
  const rx = 98 - t * 10;
  const ry = 58 + t * 14;
  const tilt = -0.12 + t * 0.14;
  const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
  return [128 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 8, 128 + x * Math.sin(tilt) + y * Math.cos(tilt) + t * 4];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop)} weight={p.weight * 1.1} />
    </Sticker>
  );
}
