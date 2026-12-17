import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles in gold and champagne: the "just generated" mark for a fresh Lapel widget.',
  tags: ['sparkle', 'magic', 'ai', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#D9B467', accent: '#F1E3BF', ink: '#7A5A22' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3B3326' },
  'die-cut': { border: true },
  blueprint: { fill: '#7FB2FF', accent: '#EAF2FF', ink: '#0F3B8C' },
  cola: { fill: '#E3173E', accent: '#F5C6AA', ink: '#5C0A18' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(110, 140, 86, 0.3)} />
      <Doodle shape={sk.sparkle(192, 72, 42, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 194, 28, 0.3)} fill={tint(p.fill, 0.2)} />
      <Doodle shape={sk.circle(52, 56, 9)} fill={p.accent} />
    </Sticker>
  );
}
