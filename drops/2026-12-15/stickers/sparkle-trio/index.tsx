import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three hand-drawn chrome sparkles, for "freshly polished" moments: new versions, shipped features, clean builds.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C9D0DC', accent: '#3D5AFE', ink: '#262C3A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  pop: { fill: '#FF3DB4', accent: '#3D5AFE', ink: '#5A1240' },
  gold: { fill: '#F2C94C', accent: '#FFFFFF', ink: '#6B4A0A' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(108, 140, 84, 0.3)} />
      <Doodle shape={sk.sparkle(194, 64, 40, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 196, 26, 0.32)} fill={p.accent} />
      <Doodle shape={sk.circle(52, 50, 8)} fill="#FF3DB4" hatch={false} />
    </Sticker>
  );
}
