import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Merge Branch',
  description: 'A chunky hand-drawn git branch: a fix splits off main and merges back, with the head commit in gold. For "drafted → merged" callouts.',
  tags: ['git', 'branch', 'merge', 'pull request', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A8C46E', accent: '#E3B93A', ink: '#2F4318' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  vermilion: { fill: '#F29A84', accent: '#FFE2A8', ink: '#7A2416' },
  ink: { fill: '#DCE3CC', accent: '#E85D3F', ink: '#1E2A1A' },
};

export default function MergeBranch(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight * 2.4;
  return (
    <Sticker p={p} label="Merge branch">
      {/* main line, bottom to top */}
      <Line shape={sk.curve([[84, 214], [84, 128], [84, 44]])} weight={w} />
      {/* the fix branch: splits off, travels right, curves back in */}
      <Line shape={sk.curve([[84, 196], [96, 172], [134, 160], [172, 150], [178, 128], [174, 104], [136, 94], [98, 80], [86, 62]])} weight={w} />
      {/* commits */}
      <Doodle shape={sk.circle(84, 212, 19)} />
      <Doodle shape={sk.circle(177, 124, 18)} />
      {/* merge commit, the moment it lands */}
      <Doodle shape={sk.circle(84, 46, 27)} fill={p.accent} />
      <Doodle shape={sk.circle(84, 46, 9)} fill={p.ink} hatch={false} weight={p.weight * 0.5} />
    </Sticker>
  );
}
