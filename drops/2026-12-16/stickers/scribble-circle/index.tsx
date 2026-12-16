import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A fast hand-drawn ring, gone round one and a half times, to circle a price, a feature or a frame of a storyboard.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A59', ink: '#FF7A59', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#123845' },
  photophore: { ink: '#14B892' },
  current: { ink: '#1B7FA6' },
  'die-cut': { border: true, style: 'crayon' },
};

// An ellipse that doesn't close: it starts top-right, loops ~1.4 turns and
// drifts outward, the way a real highlighter circle overshoots.
const TILT = -0.12;
const ring: Pt[] = Array.from({ length: 52 }, (_, i) => {
  const t = i / 51;
  const a = -0.9 + t * Math.PI * 2 * 1.32;
  // first lap sits inside, second lap swings wider and ends with a flick
  const grow = 0.9 + t * 0.2;
  const x = Math.cos(a) * 92 * grow;
  const y = Math.sin(a) * 62 * grow - t * 14;
  return [128 + x * Math.cos(TILT) - y * Math.sin(TILT), 132 + x * Math.sin(TILT) + y * Math.cos(TILT)] as Pt;
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={{ pts: ring, closed: false }} weight={p.weight * 1.2} />
    </Sticker>
  );
}
