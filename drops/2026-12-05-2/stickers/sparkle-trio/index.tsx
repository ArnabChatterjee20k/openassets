import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles, one big and two small, for the "new" badge, a fresh page or a launch post.',
  tags: ['sparkle', 'new', 'shine', 'doodle', 'mark'],
};

export const schema = stickerSchema({ fill: '#FFE800', accent: '#FF48B0', ink: '#7A5A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  'riso pink': { fill: '#FF48B0', accent: '#0078BF', ink: '#7A1450' },
  'riso blue': { fill: '#5FA8DD', accent: '#FFE800', ink: '#0B3D6B' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(108, 138, 82)} />
      <Doodle shape={sk.sparkle(190, 66, 36)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 190, 24)} />
      <Doodle shape={sk.circle(52, 54, 8)} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
