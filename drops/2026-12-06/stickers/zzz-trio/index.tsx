import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Zzz Trio',
  description: 'Three sleepy Zs drifting up and getting smaller, for bedtime-mode screens, quiet hours and "sleeping" states.',
  tags: ['sleep', 'zzz', 'bedtime', 'doodle', 'lull'],
};

export const schema = stickerSchema({ fill: '#F5C6AA', ink: '#E3173E', style: 'crayon' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#5A1220' },
  linen: { ink: '#FFE8E0' },
  amber: { ink: '#F7B32B' },
  'die-cut': { border: true },
};

/** A Z: top bar, diagonal, bottom bar. */
const zed = (x: number, y: number, s: number): Pt[] => [
  [x, y],
  [x + s, y - s * 0.04],
  [x + s * 0.02, y + s],
  [x + s * 1.04, y + s * 0.98],
];

export default function ZzzTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Zzz">
      <Line shape={sk.poly(zed(36, 132, 86), { closed: false })} weight={p.weight * 1.5} />
      <Line shape={sk.poly(zed(134, 84, 56), { closed: false })} weight={p.weight * 1.2} />
      <Line shape={sk.poly(zed(196, 40, 34), { closed: false })} weight={p.weight} />
    </Sticker>
  );
}
