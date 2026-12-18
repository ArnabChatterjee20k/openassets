import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Fork Arrow',
  description: 'A hand-drawn arrow that splits into two heads, for pointing at "this app goes here, that one goes there" on a landing page.',
  tags: ['arrow', 'fork', 'split', 'route', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2861E', ink: '#F2861E', style: 'marker' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  crayon: { style: 'crayon' },
  pencil: { style: 'pencil', ink: '#2A3A1E' },
  moss: { ink: '#4E8A2B' },
  ink: { ink: '#1E2A1A' },
  'die-cut': { border: true, style: 'crayon' },
};

export default function ForkArrow(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight * 1.3;
  return (
    <Sticker p={p} label="Fork arrow">
      {/* trunk + upper branch in one continuous stroke */}
      <Line shape={sk.arrow([[32, 216], [62, 192], [94, 166], [118, 138], [138, 104], [162, 74], [190, 54], [216, 44]], 26)} weight={w} />
      {/* lower branch peels off the trunk (starts a little before the fork so they overlap) */}
      <Line shape={sk.arrow([[100, 158], [126, 146], [158, 146], [190, 158], [222, 180]], 26)} weight={w} />
    </Sticker>
  );
}
