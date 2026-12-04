import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Patent Seal',
  description: 'A scalloped award rosette with ribbon tails and a big check: stick it on anything that just got filed, granted or licensed.',
  tags: ['seal', 'badge', 'patent', 'award', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7EB6', accent: '#8A7BFF', ink: '#8C2D63' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3A1F4A' },
  'die-cut': { border: true },
  gold: { fill: '#F3C969', accent: '#C9A45C', ink: '#6B4A12' },
  mint: { fill: '#9FEAE2', accent: '#FF7EB6', ink: '#1F6B64' },
};

export default function PatentSeal(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Patent seal">
      {/* ribbon tails first, so the rosette overlaps them */}
      <Doodle shape={sk.poly([[100, 150], [130, 160], [104, 236], [90, 214], [68, 222]])} fill={p.accent} />
      <Doodle shape={sk.poly([[156, 150], [126, 160], [152, 236], [166, 214], [188, 222]])} fill={p.accent} />
      <Doodle shape={sk.burst(128, 104, 84, 72, 16)} />
      <Doodle shape={sk.circle(128, 104, 52)} fill="#FDF3F8" hatch={false} />
      <Line shape={sk.poly([[104, 104], [122, 124], [156, 84]], { closed: false })} weight={p.weight * 1.5} />
    </Sticker>
  );
}
