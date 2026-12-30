import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Warm Underline',
  description: 'Two scribbled lines, flow and return, with a little heat rising off them. Put it under the word that matters.',
  tags: ['underline', 'emphasis', 'highlight', 'heat', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF4D00', accent: '#FFA51F', ink: '#FF4D00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#4A2A1E', accent: '#A65B3A' },
  'die-cut': { border: true },
  pink: { ink: '#FF2E63', accent: '#FFB000' },
  ink: { ink: '#1A0A06', accent: '#FF4D00' },
};

export default function WarmUnderline(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Warm underline">
      <Line shape={sk.curve([[28, 166], [80, 156], [140, 151], [200, 153], [228, 158]])} weight={p.weight * 2.3} />
      <Line shape={sk.curve([[222, 186], [170, 182], [110, 186], [58, 198]])} ink={p.accent} weight={p.weight * 2.3} />
      {[74, 128, 182].map((x, i) => (
        <Line key={x} shape={sk.curve([[x, 130], [x - 18, 116], [x - 8, 102], [x + 16, 90], [x + 8, 74], [x - 10, 62 - (i % 2) * 12]])} weight={p.weight * 1.5} />
      ))}
    </Sticker>
  );
}
