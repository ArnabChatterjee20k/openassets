import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Answer Sparks',
  description: 'Three sparkles of different sizes for a fresh answer, a new feature or a finished job.',
  tags: ['notes', 'doodle', 'sparkle', 'new', 'ai'],
};

export const schema = stickerSchema({ fill: '#FFDD00', accent: '#7FB2FF', ink: '#0F3B8C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', wobble: 0.6 },
  'die-cut': { border: true },
  moss: { fill: '#B5E550', accent: '#FF9F43', ink: '#22452F' },
  lilac: { fill: '#F49CBB', accent: '#A99CF5', ink: '#33249A' },
};

export default function AnswerSparks(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Sparks">
      <Doodle shape={sk.sparkle(106, 138, 88, 0.3)} />
      <Doodle shape={sk.sparkle(192, 68, 42, 0.3)} fill={p.accent} />
      <Doodle shape={sk.sparkle(200, 190, 30, 0.34)} fill={tint(p.accent, 0.45)} />
      <Line shape={[sk.curve([[54, 74], [42, 60]]), sk.curve([[38, 98], [24, 92]])]} />
    </Sticker>
  );
}
