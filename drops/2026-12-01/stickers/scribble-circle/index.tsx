import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A loose oval gone round twice, like a teacher circling the right answer. Drop it around a number, a word or a button.',
  tags: ['circle', 'highlight', 'annotation', 'doodle', 'scribble'],
};

export const schema = stickerSchema({ fill: '#1D4E9E', ink: '#1D4E9E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A2622' },
  vermilion: { ink: '#D9381E' },
  yellow: { ink: '#E0A400', style: 'crayon', weight: 8 },
  'die-cut': { border: true, style: 'crayon' },
};

/** About 1.8 turns of a tilted oval that drifts as it goes round, so the ends don't meet. */
const loop: Pt[] = Array.from({ length: 52 }, (_, i) => {
  const t = i / 51;
  const a = -2.5 + t * Math.PI * 2 * 1.85;
  const rx = 100 - t * 20;
  const ry = 58 + t * 18;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  const rot = -0.16 + t * 0.14;
  return [124 + x * Math.cos(rot) - y * Math.sin(rot) + t * 14, 132 + x * Math.sin(rot) + y * Math.cos(rot) - t * 12];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
