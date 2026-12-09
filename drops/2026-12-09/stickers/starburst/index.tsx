import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Starburst',
  description: 'A jagged acid starburst with a magenta core and sparks: the "new" / "filed today" splash behind a price or headline.',
  tags: ['burst', 'starburst', 'new', 'sparkle', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C6FF00', accent: '#FF00E5', ink: '#2E3D00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  magenta: { fill: '#FF7AF0', accent: '#C6FF00', ink: '#4A0044' },
  riso: { fill: '#FFE800', accent: '#0078BF', ink: '#1F2A6B' },
};

export default function Starburst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Starburst">
      <Doodle shape={sk.burst(124, 132, 92, 66, 14)} />
      <Doodle shape={sk.circle(124, 132, 38)} fill={p.accent} />
      <Doodle shape={sk.sparkle(210, 46, 22)} fill={p.accent} />
      <Doodle shape={sk.sparkle(40, 214, 16)} />
      <Doodle shape={sk.circle(222, 202, 7)} fill={p.ink} outline={false} hatch={false} />
    </Sticker>
  );
}
