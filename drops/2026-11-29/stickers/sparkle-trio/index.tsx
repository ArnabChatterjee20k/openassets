import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles, one big and two small, to make a new voice or a "now live" badge glow.',
  tags: ['fathom', 'sparkle', 'new', 'shine', 'doodle'],
};

export const schema = stickerSchema({ fill: '#7FF0D2', accent: '#FF7A59', ink: '#0B4A5A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#2EF2C4' },
  'die-cut': { border: true },
  coral: { fill: '#FFB199', accent: '#2EF2C4', ink: '#8A2F1B' },
  sonar: { fill: '#8FD3EE', accent: '#FFD27F', ink: '#0E3F57' },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 86, 0.3)} />
      <Doodle shape={sk.sparkle(196, 66, 36, 0.32)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 192, 24, 0.34)} />
      <Doodle shape={sk.circle(52, 52, 9)} fill={p.accent} />
    </Sticker>
  );
}
