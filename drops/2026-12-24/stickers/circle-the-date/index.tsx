import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Circle the Date',
  description: 'A quick double scribble ring with an underline flick, for circling a fare, a date or a word in a headline.',
  tags: ['circle', 'scribble', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D96C3D', accent: '#E9B44C', ink: '#D96C3D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#2E2A24', accent: '#D96C3D' },
  'die-cut': { border: true },
  pool: { ink: '#2C7873', accent: '#E9B44C' },
  walnut: { ink: '#2E2A24', accent: '#D96C3D' },
};

// Twice round a wide ellipse, drifting outward, with a tail that overshoots.
const RING: Pt[] = Array.from({ length: 46 }, (_, i): Pt => {
  const t = i / 45;
  const a = -2.2 + t * Math.PI * 4.25;
  const grow = 1 + t * 0.11;
  return [128 + Math.cos(a) * 88 * grow, 112 + Math.sin(a) * 58 * grow + Math.sin(a * 0.5) * 5];
});

export default function CircleTheDate(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(RING)} weight={p.weight * 1.25} />
      <Line shape={sk.curve([[66, 206], [110, 198], [156, 197], [194, 200], [168, 208], [128, 214], [112, 218]])} ink={p.accent} weight={p.weight * 1.15} />
    </Sticker>
  );
}
