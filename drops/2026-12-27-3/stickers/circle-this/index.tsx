import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Circle This',
  description: 'A scribbled loop, gone round twice, with a double underline. Drop it over the word that matters.',
  tags: ['circle', 'underline', 'highlight', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7B2CBF', accent: '#FFB627', ink: '#7B2CBF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker' },
  pencil: { style: 'pencil', ink: '#3D0E2A', accent: '#FF4F6D' },
  'die-cut': { border: true },
  coral: { ink: '#FF4F6D', accent: '#7B2CBF' },
  plum: { ink: '#3D0E2A', accent: '#FF4F6D' },
};

// Two and a bit turns of an ellipse whose size and tilt drift, like a pen that won't lift.
const LOOP: Pt[] = Array.from({ length: 50 }, (_, i): Pt => {
  const t = i / 49;
  const a = -2.5 + t * Math.PI * 2 * 2.12;
  const rx = 88 + t * 11;
  const ry = 50 + Math.sin(t * 5) * 7 + t * 5;
  const tilt = -0.12 + t * 0.09;
  const x = Math.cos(a) * rx;
  const y = Math.sin(a) * ry;
  return [128 + x * Math.cos(tilt) - y * Math.sin(tilt), 106 + x * Math.sin(tilt) + y * Math.cos(tilt)];
});

export default function CircleThis(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Scribble circle">
      <Line shape={sk.curve(LOOP)} weight={p.weight * 1.25} />
      <Line shape={sk.curve([[58, 196], [100, 189], [150, 188], [206, 184]])} ink={p.accent} weight={p.weight * 1.7} />
      <Line shape={sk.curve([[88, 220], [130, 213], [182, 209]])} ink={p.accent} weight={p.weight * 1.7} />
    </Sticker>
  );
}
