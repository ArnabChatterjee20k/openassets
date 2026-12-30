import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Heat Burst',
  description: 'A two-tone burst with loose rays, to sit behind a price or a new badge.',
  tags: ['burst', 'badge', 'new', 'offer', 'rays', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC04A', accent: '#FF6A21', ink: '#8A2A08' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E8A33A', accent: '#D8602A', ink: '#4A2A1E' },
  'die-cut': { border: true },
  pink: { fill: '#FFC2CF', accent: '#FF2E63', ink: '#7A0F2C' },
  frost: { fill: '#D6E9F2', accent: '#E4572E', ink: '#23495C' },
};

export default function HeatBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const n = 10;
  const rays: Pt[][] = Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
    const far = i % 2 ? 94 : 104;
    return [[128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76], [128 + Math.cos(a) * far, 128 + Math.sin(a) * far]];
  });
  return (
    <Sticker p={p} label="Heat burst">
      <Doodle shape={sk.burst(128, 128, 94, 60, n)} fill={p.accent} />
      <Doodle shape={sk.burst(128, 128, 58, 40, n)} />
      {rays.map((r, i) => (
        <Line key={i} shape={sk.curve(r)} />
      ))}
    </Sticker>
  );
}
