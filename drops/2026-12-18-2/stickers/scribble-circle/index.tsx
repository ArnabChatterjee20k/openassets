import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Scribble Circle',
  description: 'A hasty marker loop gone round one and a half times, for circling a price, a date or the signature line.',
  tags: ['circle', 'annotation', 'highlight', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3FA7A0', ink: '#2E8C86', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#16302F' },
  chartreuse: { ink: '#B8E000' },
  coral: { ink: '#FF5A36' },
  'die-cut': { border: true, style: 'crayon' },
};

// An ellipse traced ~1.4 times, drifting a little each turn like a real hand.
const LOOP: Pt[] = Array.from({ length: 34 }, (_, i) => {
  const t = i / 33;
  const a = (-200 + t * 500) * (Math.PI / 180);
  const rx = 104 - t * 16;
  const ry = 66 - t * 14;
  const tilt = -0.12;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  return [128 + x * Math.cos(tilt) - y * Math.sin(tilt) + t * 10, 132 + x * Math.sin(tilt) + y * Math.cos(tilt) - t * 14];
});

export default function ScribbleCircle(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(LOOP)} weight={p.weight * 1.25} />
    </Sticker>
  );
}
