import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Sparkle Trio',
  description: 'Three crayon sparkles, big, medium and tiny, to make a "verified" moment or a launch headline shine.',
  tags: ['sparkle', 'shine', 'new', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD600', accent: '#E3B8FF', ink: '#5A2A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#FFE45C', ink: '#4A3A10' },
  ultraviolet: { fill: '#C98BFF', accent: '#FF8CC0', ink: '#3A0A66' },
  pink: { fill: '#FF8CC0', accent: '#FFE27A', ink: '#6B0F3A' },
  'die-cut': { border: true },
};

export default function SparkleTrio(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparkles">
      <Doodle shape={sk.sparkle(112, 140, 84)} />
      <Doodle shape={sk.sparkle(194, 70, 38)} fill={p.accent} />
      <Doodle shape={sk.sparkle(196, 190, 22)} fill={p.accent} />
      {/* two little glint ticks off the big one */}
      <Line shape={[sk.curve([[52, 62], [64, 76]]), sk.curve([[36, 96], [54, 100]])]} weight={p.weight * 0.8} />
    </Sticker>
  );
}
