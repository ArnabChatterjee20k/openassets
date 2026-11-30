import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Flying Envelope',
  description: 'A tilted envelope zooming off with speed lines and a sealed heart: the scan that made it to the inbox.',
  tags: ['email', 'envelope', 'delivered', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD9BF', accent: '#E5487A', ink: '#5B2B45' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#FFD9BF' },
  'die-cut': { border: true },
  sunset: { fill: '#FFB38F', accent: '#FFD27F', ink: '#7A2E2A' },
  frost: { fill: '#E9EEF1', accent: '#2F6F8F', ink: '#17242E' },
};

// Envelope rotated about its centre so it flies up and to the right.
const ROT = (-14 * Math.PI) / 180;
const C: [number, number] = [146, 124];
const r = ([x, y]: [number, number]): [number, number] => {
  const dx = x - C[0], dy = y - C[1];
  return [C[0] + dx * Math.cos(ROT) - dy * Math.sin(ROT), C[1] + dx * Math.sin(ROT) + dy * Math.cos(ROT)];
};

export default function FlyingEnvelope(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const body = [r([78, 76]), r([214, 76]), r([214, 172]), r([78, 172])];
  return (
    <Sticker p={p} label="Flying envelope">
      {/* Speed lines trail behind, drawn first */}
      <Line shape={sk.curve([[24, 128], [52, 122], [74, 116]])} weight={p.weight * 1.1} ink={p.accent} />
      <Line shape={sk.curve([[30, 168], [62, 160], [86, 153]])} weight={p.weight * 1.1} ink={p.accent} />
      <Line shape={sk.curve([[50, 206], [76, 198], [98, 190]])} weight={p.weight * 1.1} ink={p.accent} />
      <Doodle shape={sk.poly(body)} />
      {/* Flap: the V from the top corners down to the middle */}
      <Line shape={sk.poly([r([80, 80]), r([146, 132]), r([212, 80])], { closed: false })} weight={p.weight * 0.85} />
      {/* Wax-seal heart at the flap's point */}
      <Doodle shape={sk.heart(...r([146, 134]), 22)} fill={p.accent} />
    </Sticker>
  );
}
