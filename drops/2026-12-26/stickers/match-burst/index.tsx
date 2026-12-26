import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Match Burst',
  description: 'A hand-lettered 2x in a sunny burst, for gifts that are doubled: banners, buttons and story posts.',
  tags: ['burst', '2x', 'gift match', 'double', 'badge', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF9F43', accent: '#FFF3CF', ink: '#5A2E10' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  moss: { fill: '#B5E550', accent: '#F7FBE6', ink: '#24503A' },
  riso: { fill: '#FF48B0', accent: '#FFE800', ink: '#1F2A6B' },
};

export default function MatchBurst(p: z.infer<typeof schema>) {
  const w = p.weight * 2.3;
  return (
    <Sticker p={p} label="2x">
      <Doodle shape={sk.burst(128, 128, 100, 78, 13)} />
      <Doodle shape={sk.circle(128, 128, 62)} fill={p.accent} />
      <Line shape={sk.curve([[86, 114], [90, 100], [106, 96], [119, 105], [117, 121], [102, 138], [87, 155], [103, 153], [124, 154]])} weight={w} />
      <Line shape={[sk.poly([[140, 118], [170, 154]], { closed: false }), sk.poly([[170, 118], [140, 154]], { closed: false })]} weight={w} />
    </Sticker>
  );
}
