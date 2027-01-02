import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Circle This',
  description: 'A loose double loop for ringing a word, a price or a detail in a screenshot, with a yellow underline to finish.',
  tags: ['notes', 'doodle', 'circle', 'highlight', 'annotation'],
};

export const schema = stickerSchema({ fill: '#1F5FD0', accent: '#FFDD00', ink: '#1F5FD0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', wobble: 0.6 },
  'die-cut': { border: true },
  yellow: { ink: '#E8B800', accent: '#0F3B8C' },
  cola: { ink: '#D3163A', accent: '#F7B32B' },
};

export default function CircleThis(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Circle this">
      <Line
        weight={p.weight * 1.5}
        shape={sk.curve([[196, 52], [146, 36], [86, 44], [42, 76], [30, 116], [54, 158], [112, 178], [174, 170], [216, 138], [226, 98], [200, 62], [148, 46], [90, 54], [52, 84], [43, 120], [70, 156], [124, 168], [182, 154]])}
      />
      <Line weight={p.weight * 1.9} ink={p.accent} shape={sk.curve([[70, 214], [112, 206], [152, 212], [196, 203]])} />
    </Sticker>
  );
}
