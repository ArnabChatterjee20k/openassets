import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'PR Burst',
  description: 'A crayon starburst badge with a big tick, to slap on new personal records, completed challenges and “goal hit” posts.',
  tags: ['badge', 'burst', 'personal record', 'milestone', 'doodle'],
};

export const schema = stickerSchema({ fill: '#E4572E', accent: '#FBE3D6', ink: '#6E2412' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  glacier: { fill: '#2F6F8F', accent: '#E9EEF1', ink: '#132E3C' },
  gold: { fill: '#E2B23C', accent: '#FFF5D9', ink: '#6A4C0A' },
};

export default function PrBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Personal record burst">
      <Doodle shape={sk.burst(128, 128, 102, 80, 14)} />
      <Doodle shape={sk.circle(128, 128, 60)} fill={p.accent} />
      <Line shape={sk.poly([[100, 130], [120, 152], [160, 104]], { closed: false })} weight={p.weight * 1.7} />
    </Sticker>
  );
}
