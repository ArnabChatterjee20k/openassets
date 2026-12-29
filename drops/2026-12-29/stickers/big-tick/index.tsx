import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Big Tick',
  description: 'A fat crayon tick bursting out of its checkbox. Drop it beside a feature, a testimonial or a finished step.',
  tags: ['tick', 'check', 'done', 'checkbox', 'mark'],
};

export const schema = stickerSchema({ fill: '#FFC247', accent: '#FFF6EC', ink: '#6E1238' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E0A03A', ink: '#4A2036' },
  'die-cut': { border: true },
  raspberry: { fill: '#FF6B80', accent: '#FFE3D6' },
  blackcurrant: { fill: '#B07BE0', accent: '#F3E6FF', ink: '#3B1466' },
};

export default function BigTick(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Tick in a box">
      <Doodle shape={sk.rect(42, 74, 140, 140, 24)} fill={p.accent} hatch={false} />
      <Doodle shape={sk.poly([[66, 136], [90, 113], [118, 141], [194, 40], [224, 63], [122, 194]])} />
      <Line shape={[sk.curve([[204, 114], [216, 111], [230, 108]]), sk.curve([[200, 140], [212, 145], [226, 152]]), sk.curve([[152, 56], [147, 42], [142, 28]])]} weight={p.weight * 1.3} />
    </Sticker>
  );
}
