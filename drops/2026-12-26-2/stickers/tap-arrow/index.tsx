import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tap Arrow',
  description: 'An arrow that bounces twice and lands on a coin, for pointing at the pre-order button or a screenshot detail.',
  tags: ['arrow', 'pointer', 'annotation', 'tap', 'coin', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F0B24A', accent: '#F0B24A', ink: '#4A3216', style: 'crayon' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ember: { fill: '#FF6A3D', ink: '#C7361A' },
  'ghost-light': { fill: '#5CCDB6', ink: '#0F6E66' },
};

export default function TapArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Arrow bouncing to a coin">
      <Doodle shape={sk.ellipse(186, 202, 36, 20)} />
      <Line shape={sk.arc(186, 200, 20, 200, 300)} weight={p.weight * 0.6} />
      {/* First bounce, second bounce, then down onto the coin. */}
      <Line shape={sk.curve([[34, 178], [40, 112], [62, 80], [84, 108], [92, 160]])} weight={p.weight * 1.4} />
      <Line
        shape={sk.arrow([[92, 160], [104, 86], [138, 44], [172, 72], [184, 120], [186, 168]], 30)}
        weight={p.weight * 1.4}
      />
      <Line shape={[sk.curve([[74, 184], [80, 174]]), sk.curve([[92, 190], [92, 178]]), sk.curve([[110, 184], [104, 174]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
