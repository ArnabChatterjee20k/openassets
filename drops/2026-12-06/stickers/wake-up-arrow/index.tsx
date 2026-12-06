import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Wake-Up Arrow',
  description: 'A swooping hand-drawn arrow that loops once and points up and right, for pointing at an alarm time, a price or the download button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle', 'lull'],
};

export const schema = stickerSchema({ fill: '#E3173E', ink: '#E3173E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#5A1220' },
  linen: { ink: '#FFE8E0', style: 'crayon' },
  amber: { ink: '#F7B32B' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function WakeUpArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Wake-up arrow">
      <Line
        shape={sk.arrow(
          [[34, 200], [62, 186], [96, 172], [124, 150], [132, 122], [116, 104], [96, 114], [100, 140], [130, 150], [168, 134], [198, 100], [218, 62]],
          28,
        )}
        weight={p.weight * 1.35}
      />
    </Sticker>
  );
}
