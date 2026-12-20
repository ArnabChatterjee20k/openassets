import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swoop Arrow',
  description: 'A fast swooping marker arrow that points at the download button, a benchmark or a price.',
  tags: ['arrow', 'annotation', 'pointer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF00E5', ink: '#FF00E5', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#1E2600' },
  ink: { ink: '#0B0B0B' },
  acid: { ink: '#C6FF00' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function SwoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow">
      {/* speed lines trailing the swoop */}
      <Line shape={[sk.curve([[28, 150], [56, 142]]), sk.curve([[36, 180], [62, 168]])]} weight={p.weight * 1.1} />
      <Line
        shape={sk.arrow(
          [[70, 214], [92, 164], [124, 120], [164, 92], [200, 82], [230, 84]],
          42,
        )}
        weight={p.weight * 1.8}
      />
    </Sticker>
  );
}
