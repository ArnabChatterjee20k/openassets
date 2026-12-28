import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Tendril Arrow',
  description: 'A bean tendril that corkscrews twice and straightens into an arrow, for pointing at the subscribe box.',
  tags: ['arrow', 'pointer', 'tendril', 'annotation', 'subscribe', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7FA548', accent: '#E85D3F', ink: '#4C7230' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  scarlet: { ink: '#D9492B' },
  lilac: { ink: '#5E4AE3' },
};

/** A corkscrew: each turn moves on by more than its own width, so the loops never tangle. */
const coil = (): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= 40; i++) {
    const turns = (i / 40) * 2;
    const a = -Math.PI / 2 + turns * Math.PI * 2;
    pts.push([38 + turns * 66 + Math.cos(a) * 30, 74 + turns * 14 + Math.sin(a) * 34]);
  }
  return [...pts, [196, 82], [213, 118], [214, 160], [204, 216]];
};

export default function TendrilArrow(p: z.infer<typeof schema>) {
  return (
    <Sticker p={p} label="Curly arrow">
      <Line shape={sk.arrow(coil(), 44)} weight={p.weight * 2.1} />
    </Sticker>
  );
}
