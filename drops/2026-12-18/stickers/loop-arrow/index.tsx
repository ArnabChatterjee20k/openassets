import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A hand-drawn arrow that loops once and swings up to point at a "Try Sotto" button, a demo clip or a price.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'cta'],
};

export const schema = stickerSchema({ fill: '#5E4AE3', ink: '#5E4AE3', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#231942' },
  blush: { ink: '#E0628F' },
  mint: { ink: '#1E9E92' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[30, 206], [64, 196], [100, 176], [124, 148], [118, 120], [96, 114], [86, 134], [104, 156], [142, 160], [178, 140], [204, 104], [222, 60]],
          28,
        )}
        weight={p.weight * 1.3}
      />
    </Sticker>
  );
}
