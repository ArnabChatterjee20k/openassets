import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Shout Marks',
  description: 'Three hand-drawn emphasis strokes that radiate from a corner: put them next to a headline, a mascot or a "Hey Mynah" to make it speak.',
  tags: ['emphasis', 'annotation', 'mark', 'voice', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E3000F', ink: '#E3000F', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2E2E2B' },
  ink: { ink: '#1E1E1C' },
  blue: { ink: '#3D74D9' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function ShoutMarks(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight * 2.2;
  return (
    <Sticker p={p} label="Shout marks">
      {/* tapered-feeling strokes, drawn long to short, fanning out from the lower left */}
      <Line shape={sk.curve([[60, 150], [110, 112], [168, 60]])} weight={w} />
      <Line shape={sk.curve([[78, 180], [140, 164], [214, 150]])} weight={w} />
      <Line shape={sk.curve([[52, 112], [64, 76], [84, 36]])} weight={w} />
      <Line shape={sk.curve([[96, 212], [150, 214], [200, 228]])} weight={w * 0.75} />
    </Sticker>
  );
}
