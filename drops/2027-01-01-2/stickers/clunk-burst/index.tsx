import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Clunk Burst',
  description: 'A comic impact burst with flying ticks, to stick behind a new-feature callout or beside a robot that just dropped something.',
  tags: ['burst', 'impact', 'callout', 'doodle', 'sparks'],
};

export const schema = stickerSchema({ fill: '#FF8157', accent: '#FFE27A', ink: '#8A2A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  electric: { fill: '#D4FF3A', accent: '#F1F3E4', ink: '#3E5A12' },
  teal: { fill: '#6CC7BF', accent: '#F6FBD2', ink: '#14504C' },
};

// Uneven rays, so it reads as a hit rather than a badge.
const R = [84, 66, 90, 62, 78, 94, 64, 86, 70];
const burst = (k: number): Pt[] =>
  R.flatMap((r, i): Pt[] => {
    const a = -1.45 + (i / R.length) * Math.PI * 2;
    const b = a + Math.PI / R.length;
    return [
      [128 + Math.cos(a) * r * k, 130 + Math.sin(a) * r * k],
      [128 + Math.cos(b) * 46 * k, 130 + Math.sin(b) * 46 * k],
    ];
  });

export default function ClunkBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Clunk burst">
      <Doodle shape={sk.poly(burst(1))} />
      <Doodle shape={sk.poly(burst(0.52))} fill={p.accent} outline={false} />
      <Line shape={[sk.poly([[44, 52], [62, 68]], { closed: false }), sk.poly([[206, 50], [190, 64]], { closed: false }), sk.poly([[212, 206], [196, 192]], { closed: false }), sk.poly([[40, 204], [58, 190]], { closed: false })]} weight={p.weight * 1.3} />
    </Sticker>
  );
}
