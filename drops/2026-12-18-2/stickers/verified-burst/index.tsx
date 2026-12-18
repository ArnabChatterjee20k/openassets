import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Verified Burst',
  description: 'A jagged crayon starburst with a big check and two sparkles, to slap on "Verified" or "Done in 15 min" claims.',
  tags: ['burst', 'check', 'verified', 'sparkle', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D4FF3A', accent: '#3FA7A0', ink: '#16302F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#B9E22A' },
  'die-cut': { border: true },
  coral: { fill: '#FF7A57', accent: '#FFE45C', ink: '#5C1E10' },
  mint: { fill: '#9FE3D8', accent: '#FF5A36', ink: '#123A38' },
};

export default function VerifiedBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Verified burst">
      <Doodle shape={sk.burst(124, 134, 92, 70, 13)} />
      <Doodle shape={sk.circle(124, 134, 52)} fill={tint(p.fill, 0.45)} hatch={false} />
      <Line shape={sk.poly([[96, 136], [118, 158], [156, 110]], { closed: false })} weight={p.weight * 1.6} />
      <Doodle shape={sk.sparkle(210, 46, 24)} fill={p.accent} />
      <Doodle shape={sk.sparkle(40, 220, 15)} fill={p.accent} />
    </Sticker>
  );
}
