import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Swoop Arrow',
  description: 'A bouncing hand-drawn arrow, two hops and down, for pointing at a sign-up button, a price or step two of three.',
  tags: ['arrow', 'annotation', 'pointer', 'onboarding', 'mark'],
};

export const schema = stickerSchema({ fill: '#7B2CBF', accent: '#FF4F6D', ink: '#7B2CBF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#4A2036' },
  'die-cut': { border: true },
  raspberry: { ink: '#FF4F6D', accent: '#7B2CBF' },
  plum: { ink: '#3D0E2A', accent: '#FFB627' },
};

export default function SwoopArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Bouncing arrow">
      {/* Two hops, then a dive on to whatever needs pressing. */}
      <Line shape={sk.arrow([[30, 142], [38, 100], [58, 74], [80, 84], [92, 118], [98, 140], [108, 96], [132, 52], [166, 44], [192, 78], [203, 132], [206, 196]], 40)} weight={p.weight * 1.7} />
      {/* Bounce marks under the first landing. */}
      <Line shape={[sk.curve([[76, 160], [66, 169], [54, 180]]), sk.curve([[99, 168], [99, 182], [99, 198]]), sk.curve([[122, 160], [132, 169], [144, 180]])]} ink={p.accent} weight={p.weight * 1.7} />
    </Sticker>
  );
}
