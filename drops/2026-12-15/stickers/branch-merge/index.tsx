import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Branch Merge',
  description: 'A hand-drawn git graph: a feature branch curves off main and merges back into a big release commit.',
  tags: ['git', 'branch', 'merge', 'release', 'doodle'],
};

export const schema = stickerSchema({ fill: '#3D5AFE', accent: '#FF3DB4', ink: '#1B2457' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  chrome: { fill: '#AEB6C4', accent: '#3D5AFE', ink: '#262C3A' },
  acid: { fill: '#9BE000', accent: '#FF00E5', ink: '#24330A' },
};

export default function BranchMerge(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Branch merge">
      {/* main line, bottom to top */}
      <Line shape={sk.curve([[80, 222], [80, 150], [80, 72]])} weight={p.weight * 1.7} />
      {/* feature branch leaves main and comes back at the release commit */}
      <Line shape={sk.curve([[80, 196], [118, 190], [158, 170], [180, 134], [170, 98], [134, 74], [100, 64]])} weight={p.weight * 1.7} ink={p.accent} />
      {/* commits */}
      <Doodle shape={sk.circle(80, 212, 15)} />
      <Doodle shape={sk.circle(80, 140, 15)} />
      <Doodle shape={sk.circle(166, 160, 15)} fill={p.accent} />
      <Doodle shape={sk.circle(174, 104, 15)} fill={p.accent} />
      {/* the release: a big starred commit */}
      <Doodle shape={sk.star(80, 58, 36, 17, 5)} />
    </Sticker>
  );
}
