import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Loop Arrow',
  description: 'A marker arrow that loops once and points right: from the ticket to its PR, or at the "Connect Zendesk" button.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#6A8D3A', ink: '#4E6B28', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1E2A1A' },
  hanko: { ink: '#E85D3F' },
  gold: { ink: '#B08A12' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function LoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Loop arrow">
      <Line
        shape={sk.arrow(
          [[28, 196], [62, 180], [100, 160], [134, 124], [134, 80], [106, 62], [80, 82], [92, 122], [140, 144], [186, 134], [226, 98]],
          34,
        )}
        weight={p.weight * 1.8}
      />
    </Sticker>
  );
}
