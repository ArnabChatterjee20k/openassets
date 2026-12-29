import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Circle This',
  description: 'An open scribbled ring that goes round nearly three times. Lay it over a date, a price or the one word that matters.',
  tags: ['circle', 'scribble', 'highlight', 'annotation', 'mark'],
};

export const schema = stickerSchema({ fill: '#FF4F6D', accent: '#FFB627', ink: '#FF4F6D' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#4A2036' },
  'die-cut': { border: true },
  blackcurrant: { ink: '#7B2CBF' },
  mango: { ink: '#F09A00' },
};

/** Turns that drift and tilt a little each time round, starting and ending off the ring. */
const ring: Pt[] = Array.from({ length: 66 }, (_, i): Pt => {
  const t = i / 65;
  const a = -2.3 + t * Math.PI * 2 * 2.62;
  const grow = 1 + (t < 0.06 ? (0.06 - t) * 3.2 : 0) + (t > 0.94 ? (t - 0.94) * 3.4 : 0);
  // Each turn swings wider and leans further, so the passes cross instead of piling up.
  const rx = (80 + t * 18 + Math.sin(t * 7) * 3) * grow;
  const ry = (70 - t * 14 + Math.cos(t * 9) * 5) * grow;
  const tilt = -0.3 + t * 0.42;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 130 + x * Math.sin(tilt) + y * Math.cos(tilt)];
});

export default function CircleThis(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribbled circle">
      <Line shape={sk.curve(ring)} weight={p.weight * 1.15} />
    </Sticker>
  );
}
