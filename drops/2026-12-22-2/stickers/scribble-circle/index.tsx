import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A hurried rose marker loop to ring the date, the "Free" label or a speaker’s name on an event page.',
  tags: ['circle', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E46C98', ink: '#E46C98', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  violet: { ink: '#5E4AE3' },
  pencil: { style: 'pencil', ink: '#231942' },
  teal: { ink: '#1FA597', weight: 9 },
  'die-cut': { border: true, style: 'crayon', ink: '#5E4AE3' },
};

// A tilted loop that goes round ~1.7 times, overshooting at the end.
const loop = Array.from({ length: 44 }, (_, i): [number, number] => {
  const t = i / 43;
  const a = -0.4 + t * Math.PI * 2 * 1.7;
  const rx = 104 - t * 12;
  const ry = 58 + t * 8;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  const k = -0.18; // tilt
  return [128 + x * Math.cos(k) - y * Math.sin(k) - t * 6, 128 + x * Math.sin(k) + y * Math.cos(k) + t * 8];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(loop)} weight={p.weight * 1.2} />
    </Sticker>
  );
}
